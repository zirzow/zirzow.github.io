---
layout: field-note
title: "On the Beach as a Shell Ambassador"
date: "2026-12-02 00:00:00 -0500"
category: Science & Outreach
author: Amanda Zirzow
description: "What does a Shell Ambassador do? Amanda Zirzow shares how she helps Sanibel beachgoers identify their finds and learn about the animals that made them."
permalink: /journal/science-outreach/shell-ambassador/
tags: ["Shell Ambassador", "Sanibel Island", "shell identification", "mollusks", "coastal ecology", "science education"]
next_read: /collaborations/esa-4dee-microbial-diversity/
image: "/images/journal/photographs/agency-27.webp"
image_alt: "Dune shoreline, Ten Thousand Islands National Wildlife Refuge"
hero_image: "/images/journal/photographs/agency-27.webp"
hero_image_alt: "Dune shoreline, Ten Thousand Islands National Wildlife Refuge"
tile_image: "/images/journal/photographs/agency-27.webp"
tile_image_alt: "Dune shoreline, Ten Thousand Islands National Wildlife Refuge"
hero_caption: "Dune shoreline, Ten Thousand Islands National Wildlife Refuge · Steve Hillebrand, USFWS · Public domain"
banner_source: "https://www.fws.gov/media/beach-dune-shore-line"
---

<style>
.journal-story figure.shell-ambassador-portrait { float:right; width:clamp(140px,28%,205px); max-width:42%; margin:0 0 .85rem 1.25rem; }
.journal-story .shell-ambassador-portrait img { display:block; width:100%; height:auto; }
.journal-story .shell-ambassador-portrait figcaption { font-size:.8rem; line-height:1.4; }
@media(max-width:520px){ .journal-story figure.shell-ambassador-portrait { width:36%; min-width:110px; margin:0 0 .6rem .85rem; } }
.shell-ambassador-intro-end { clear:both; }
</style>

<figure class="shell-ambassador-portrait">
  <img src="/images/journal/covers/science-outreach/shell-ambassador.webp" alt="Amanda Zirzow holding a shell identification guide on a Southwest Florida beach." width="887" height="1200" loading="lazy" decoding="async">
  <figcaption>On the beach with my Shell Ambassador identification guide.</figcaption>
</figure>

Shell Ambassadors are volunteers with the Bailey-Matthews National Shell Museum & Aquarium. On the beaches of Sanibel Island in Southwest Florida, we help visitors identify their finds and learn about the animals that made them.

My “Ask Me, I Know Shells” shirt is one I’m proud to wear on Sanibel beaches. It’s an invitation to stop and talk. Meeting people who have traveled from all over the world is one of the joys of volunteering. Sometimes a conversation starts with a shell held out in someone’s palm. We turn it over together and look for clues to what made it.

Every trip to the beach brings something new. The tide leaves a different mix of shells and seaweed, and each visitor brings their own questions. Is this shell half of a hinged pair? What can a spiral tell us about the animal that lived inside?



<p class="shell-ambassador-intro-end"><a class="az-button" href="https://shellmuseum.org/learn-and-experience/classes/" target="_blank" rel="noopener">Get Shell Ambassador certification</a></p>

## Looking at the animal behind the shell

In the biology classroom, I ask students to look at a structure and think about what it lets an animal do. On the beach, an empty shell makes that question tangible. On a clam shell, the hinge gives you a place to start. On a snail shell, look at the opening where the animal could extend its foot. A name helps you look up the species, and a closer look at the shape gives you a question to take with you.

The beach also gives those questions a setting. A shell turns up among seaweed, bits of driftwood, and other finds left along the tide line. If you find a shell with a living animal inside, leave it where you found it and take a photo if you want to look it up later.

A hermit crab gives a discarded snail shell a second life. In this painting, the crab’s legs and claws extend from the opening of the shell it carries for protection.

<figure class="painted-shells">
  <div class="painted-shells-image">
    <img src="/images/journal/shell-ambassador/the-hermit-crab.webp" alt="A purple hermit crab peers out of an orange spiral shell on a sandy seafloor." loading="lazy" decoding="async">
    <button type="button" class="shell-dot" style="--dot-x:49%;--dot-y:29%" aria-label="Identify shell 1" aria-controls="painted-shell-label" aria-pressed="false" data-name="Horse conch" data-description="A large predatory sea snail that hunts other snails, including lightning whelks and tulip snails. It lives in shallow coastal waters on sand and mud flats and among seagrasses.">1</button>
    <button type="button" class="shell-dot" style="--dot-x:53%;--dot-y:80%" aria-label="Identify shell 2" aria-controls="painted-shell-label" aria-pressed="false" data-name="Florida fighting conch" data-description="A grazing sea snail that feeds on algae. It typically lives on sandy bottoms and in seagrass flats in shallow coastal waters.">2</button>
    <button type="button" class="shell-dot" style="--dot-x:9%;--dot-y:88%" aria-label="Identify shell 3" aria-controls="painted-shell-label" aria-pressed="false" data-name="Crown conch" data-description="A predatory sea snail that eats oysters and other mollusks and sometimes scavenges dead animals. It lives in shallow estuaries, often around mudflats, salt marshes, and oyster reefs.">3</button>
    <div class="painted-shell-popover" aria-hidden="true" hidden></div>
  </div>
  <figcaption><em>The Hermit Crab</em> by Amanda Zirzow, 2021.</figcaption>
  <p id="painted-shell-label" aria-live="polite"><strong>Explore the painted shells</strong><br><span>Hover over or select a numbered dot to learn what each snail eats and where it lives.</span></p>
</figure>

<style>
.painted-shells-image { position: relative; }
.painted-shells-image img { display: block; }
.shell-dot {
  position: absolute;
  left: var(--dot-x);
  top: var(--dot-y);
  transform: translate(-50%, -50%);
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: white;
  font: 700 .9rem/1 system-ui, sans-serif;
  cursor: pointer;
  isolation: isolate;
}
.shell-dot::before {
  content: "";
  position: absolute;
  z-index: -1;
  inset: 7px;
  border: 2px solid white;
  border-radius: 50%;
  background: rgb(9 39 57 / .68);
  box-shadow: 0 1px 5px #0009;
}
.shell-dot:is(:hover, :focus-visible, [aria-pressed="true"])::before {
  background: rgb(9 39 57 / .95);
  border-color: #ffdb80;
}
.shell-dot:focus-visible { outline: 2px solid white; outline-offset: 1px; }
#painted-shell-label {
  margin: .75rem 0 0;
  padding: .65rem .9rem;
  background: var(--az-card);
  border: 1px solid var(--az-edge);
  border-radius: .65rem;
  line-height: 1.5;
}
.painted-shell-popover:not([hidden]) {
  position: absolute;
  z-index: 2;
  left: var(--popover-x);
  top: var(--popover-y);
  transform: translate(-50%, calc(-100% - 20px));
  width: max-content;
  max-width: min(13rem, 80%);
  padding: .35rem .65rem;
  border: 1px solid #ffdb80;
  border-radius: .5rem;
  background: #092739;
  color: #fff;
  font: 700 .85rem/1.35 system-ui, sans-serif;
  text-align: center;
  pointer-events: none;
}
</style>

<script>
(() => {
  const label = document.getElementById('painted-shell-label');
  const title = label.querySelector('strong');
  const description = label.querySelector('span');
  const prompt = { name: title.textContent, description: description.textContent };
  const dots = label.closest('figure').querySelectorAll('.shell-dot');
  const artwork = label.closest('figure');
  const popover = artwork.querySelector('.painted-shell-popover');
  let selected = null;

  function select(dot) {
    selected = dot;
    for (const marker of dots) marker.setAttribute('aria-pressed', String(marker === dot));
    popover.hidden = !dot;
    if (dot) {
      popover.textContent = dot.dataset.name;
      const x = dot.style.getPropertyValue('--dot-x');
      popover.style.setProperty('--popover-x', 'clamp(min(6.5rem, 42%), ' + x + ', max(calc(100% - 6.5rem), 58%))');
      popover.style.setProperty('--popover-y', dot.style.getPropertyValue('--dot-y'));
    }
    show(dot);
  }

  document.addEventListener('click', event => {
    if (selected && !artwork.contains(event.target)) select(null);
  });
  artwork.addEventListener('keydown', event => {
    if (event.key === 'Escape' && selected) select(null);
  });

  function show(dot) {
    const text = dot ? dot.dataset : prompt;
    title.textContent = text.name;
    description.textContent = text.description;
  }

  for (const dot of dots) {
    dot.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') show(dot);
    });
    dot.addEventListener('pointerleave', () => show(selected));
    dot.addEventListener('focus', () => show(dot));
    dot.addEventListener('blur', () => show(selected));
    dot.addEventListener('click', () => {
      select(selected === dot ? null : dot);
    });
  }
})();
</script>

### Watch the painting take shape

<iframe src="https://www.youtube-nocookie.com/embed/nMoPvzEMl88" title="The Hermit Crab painting time-lapse by Amanda Zirzow" width="560" height="315" style="display:block;width:100%;height:auto;aspect-ratio:16/9;border:0" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>

<a href="https://youtu.be/nMoPvzEMl88" target="_blank" rel="noopener">Watch the silent painting time-lapse on YouTube</a>

{% include sanibel-beach-map.html %}

## From the shoreline to the lab

Shell identification is one way into the subject. I’m also interested in what happens when we scan shells in 3D and compare their shapes. Both start with the same habit of looking closely enough to notice a feature you might have walked past.

<a href="/shells.html#research" target="_blank" rel="noopener">Explore the Shell Research Lab</a> · <a href="https://shellmuseum.org/" target="_blank" rel="noopener">Bailey-Matthews National Shell Museum & Aquarium</a>
