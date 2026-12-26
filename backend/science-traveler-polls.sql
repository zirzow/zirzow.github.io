-- Science Traveler shared polls (Supabase/PostgreSQL).
-- Deployment is pending backend provisioning. No service key belongs in the website.
-- Anonymous casual polls: one vote per browser-generated random voter token, not identity verification.
begin;

create table public.science_traveler_polls (
  id uuid primary key default gen_random_uuid(),
  choices text[] not null check (cardinality(choices) between 2 and 3),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '7 days')
);
create table public.science_traveler_votes (
  poll_id uuid not null references public.science_traveler_polls(id) on delete cascade,
  voter_token uuid not null,
  choice_index integer not null check (choice_index between 0 and 2),
  created_at timestamptz not null default now(),
  primary key (poll_id, voter_token)
);
alter table public.science_traveler_polls enable row level security;
alter table public.science_traveler_votes enable row level security;
revoke all on public.science_traveler_polls, public.science_traveler_votes from public, anon, authenticated;

-- Only expose aggregate counts and public attraction names, never individual voter tokens.
create function public.science_traveler_poll_results(p_id uuid)
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select pg_catalog.jsonb_build_object(
    'id', p.id, 'choices', p.choices, 'expires_at', p.expires_at,
    'closed', p.expires_at <= now(),
    'counts', (
      select pg_catalog.jsonb_agg(
        (select count(*) from public.science_traveler_votes v
          where v.poll_id = p.id and v.choice_index = g.i) order by g.i
      ) from pg_catalog.generate_series(0, cardinality(p.choices)-1) as g(i)
    )
  )
  from public.science_traveler_polls p where p.id = p_id
$$;

create function public.science_traveler_create_poll(p_choices text[])
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  new_id uuid;
  normalized text[];
begin
  if p_choices is null or cardinality(p_choices) not between 2 and 3
    or array_ndims(p_choices) is distinct from 1 then
    raise exception 'Select two or three attractions';
  end if;
  select array_agg(btrim(c) order by i) into normalized
    from unnest(p_choices) with ordinality as u(c,i);
  if exists (select 1 from unnest(normalized) as u(c)
    where c is null or length(c) not between 1 and 150) then
    raise exception 'Invalid attraction name';
  end if;
  insert into public.science_traveler_polls(choices)
    values(normalized) returning id into new_id;
  return public.science_traveler_poll_results(new_id);
end
$$;

create function public.science_traveler_cast_vote(p_id uuid, p_voter_token uuid, p_choice_index integer)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  option_count integer;
  cutoff timestamptz;
begin
  select cardinality(choices), expires_at into option_count, cutoff
    from public.science_traveler_polls where id = p_id;
  if not found then raise exception 'Poll not found'; end if;
  if cutoff <= now() then raise exception 'Poll is closed'; end if;
  if p_voter_token is null or p_choice_index is null
    or p_choice_index < 0 or p_choice_index >= option_count then
    raise exception 'Invalid vote';
  end if;
  -- A repeated click/network retry returns the same tally; it never adds another vote.
  insert into public.science_traveler_votes(poll_id,voter_token,choice_index)
    values(p_id,p_voter_token,p_choice_index)
    on conflict(poll_id,voter_token) do nothing;
  return public.science_traveler_poll_results(p_id);
end
$$;

revoke all on function public.science_traveler_poll_results(uuid) from public;
revoke all on function public.science_traveler_create_poll(text[]) from public;
revoke all on function public.science_traveler_cast_vote(uuid,uuid,integer) from public;
grant execute on function public.science_traveler_poll_results(uuid) to anon, authenticated;
grant execute on function public.science_traveler_create_poll(text[]) to anon, authenticated;
grant execute on function public.science_traveler_cast_vote(uuid,uuid,integer) to anon, authenticated;
commit;

-- Before production activation: run migration and multi-client tests, add service-side abuse limits,
-- establish expired-poll cleanup and connect the frontend to the project's public RPC endpoint.
