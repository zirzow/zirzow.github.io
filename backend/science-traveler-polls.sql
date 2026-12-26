-- Science Traveler shared polls; deployed to Zirzow Lab's Supabase project.
-- Anonymous recreational polls. One vote per browser token; no identity verification.
-- Only attraction options and anonymous choice counts are publicly readable; voter IDs are not.
-- Applied migration: science_traveler_polls.
BEGIN;
create table public.science_traveler_polls (
 id uuid primary key,
 choices text[] not null check (cardinality(choices) between 2 and 3 and array_position(choices,null) is null and length(array_to_string(choices,'')) between 2 and 450),
 created_at timestamptz not null default now()
);
create table public.science_traveler_votes (
 poll_id uuid not null references public.science_traveler_polls(id) on delete cascade,
 voter_id uuid not null,
 choice smallint not null check(choice between 0 and 2),
 primary key(poll_id,voter_id)
);
alter table public.science_traveler_polls enable row level security;
alter table public.science_traveler_votes enable row level security;
revoke all on public.science_traveler_polls,public.science_traveler_votes from public,anon,authenticated;
grant select(id,choices,created_at),insert(id,choices) on public.science_traveler_polls to anon,authenticated;
grant select(poll_id,choice),insert(poll_id,voter_id,choice) on public.science_traveler_votes to anon,authenticated;
create policy "Read science polls" on public.science_traveler_polls for select to anon,authenticated using (true);
create policy "Create science polls" on public.science_traveler_polls for insert to anon,authenticated with check (true);
create policy "Read anonymous choices" on public.science_traveler_votes for select to anon,authenticated using (true);
create policy "Vote on active polls" on public.science_traveler_votes for insert to anon,authenticated with check (
 exists(select 1 from public.science_traveler_polls p where p.id=poll_id and p.created_at>now()-interval '7 days' and choice<cardinality(p.choices))
);
create function public.science_traveler_tally(p_poll_id uuid) returns table(choice smallint,votes bigint) language sql stable security invoker set search_path = '' as $$
 select v.choice,count(*) from public.science_traveler_votes v where v.poll_id=p_poll_id group by v.choice
$$;
revoke all on function public.science_traveler_tally(uuid) from public;
grant execute on function public.science_traveler_tally(uuid) to anon,authenticated;
COMMIT;
