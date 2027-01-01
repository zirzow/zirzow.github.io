---
layout: field-note
title: "What Is CERP? Restoring the Flow of the Everglades"
date: "2026-12-03 00:00:00 -0500"
category: Water Quality Explained
author: Amanda Zirzow
description: "Explore the Comprehensive Everglades Restoration Plan and compare historic, managed and planned water flow across South Florida using interactive geographic maps."
permalink: /journal/water-quality-explained/what-is-cerp/
tags: [CERP, Everglades, Lake Okeechobee, Caloosahatchee, water quality, restoration, hydrology]
next_read: /journal/water-quality-explained/what-is-a-tmdl/
image: "/images/journal/photographs/agency-18.webp"
image_alt: "Water sampling in Shark River Slough, Everglades National Park"
hero_image: "/images/journal/photographs/agency-18.webp"
hero_image_alt: "Water sampling in Shark River Slough, Everglades National Park"
tile_image: "/images/journal/photographs/agency-18.webp"
tile_image_alt: "Water sampling in Shark River Slough, Everglades National Park"
hero_caption: "Water sampling in Shark River Slough, Everglades National Park · M3 Research Laboratory, USGS · Public domain"
banner_source: "https://www.usgs.gov/media/images/water-quality-and-mercury-sampling-shark-river-slough-everglades-national-park-florida"
---

The Everglades is not simply a wetland at the southern end of Florida. It is part of an interconnected hydrological system extending from the Kissimmee basin through Lake Okeechobee and the wetlands to Florida Bay. The movement of water connects inland landscapes, coastal estuaries, wildlife habitats and human communities.

The **Comprehensive Everglades Restoration Plan (CERP)** is a federal–state framework authorized by Congress in the Water Resources Development Act of 2000. The U.S. Army Corps of Engineers (USACE) and the State of Florida, with the South Florida Water Management District (SFWMD) as a principal partner, work together on projects intended to restore and protect the greater Everglades ecosystem while addressing other water resource needs. The program was established as a programmatic 50/50 federal–state partnership. <span class="cerp-citation">[<a href="#cerp-ref-1">1</a>, <a href="#cerp-ref-2">2</a>]</span>

## How has the flow of water changed?

The following original interactive illustration compares three broad hydrological scenarios on a modern geographic basemap. Scroll or use the zoom controls, drag to move, and toggle the county and water management district boundaries. By default, all three maps move together.

<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" crossorigin="anonymous">
<link rel="stylesheet" href="/cerp-flow.css?v=1">
<div id="cerp-flow-explorer">
<h3>Everglades water flow: then, now and envisioned</h3>
<div class="cerp-tools">
<label><input type="checkbox" data-cerp-sync checked> Synchronize maps</label>
<label><input type="checkbox" data-cerp-counties> County boundaries</label>
<label><input type="checkbox" data-cerp-districts> Water management districts</label>
<button type="button" data-cerp-pause>Pause arrows</button>
<button type="button" data-cerp-reset>Reset views</button>
</div>
<div class="cerp-legend"><span style="--key:#087bb8">Historic</span><span style="--key:#c26820">Managed</span><span style="--key:#00865c">Restoration concept</span><span class="dashed" style="--key:#00865c">Reduced-release objective</span><span class="dashed" style="--key:#394d61">Counties</span><span style="--key:#823fb0">Water districts</span></div>
<p data-cerp-status role="status">Toggle administrative boundaries to explore jurisdictions.</p>
<div class="cerp-grid" data-cerp-maps></div>
<noscript>JavaScript is required for interactive maps. The three scenarios are described below.</noscript>
<p><small><strong>Interpretation:</strong> This is an original conceptual visualization by Zirzow Lab, informed by USACE and SFWMD restoration descriptions, not a hydrodynamic simulation or official project map. Arrow locations are approximate; speed, count and width are illustrative and do not represent measured discharge or predicted volumes. Historic flow is shown over modern geography and boundaries. Managed and planned scenarios vary with season, operations, project completion and weather. County and district layers are provided by external GIS services. <span class="cerp-citation">[<a href="#cerp-ref-1">1</a>, <a href="#cerp-ref-3">3</a>, <a href="#cerp-ref-5">5</a>, <a href="#cerp-ref-6">6</a>, <a href="#cerp-ref-7">7</a>, <a href="#cerp-ref-8">8</a>]</span></small></p>
</div>
<script defer src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" crossorigin="anonymous"></script>
<script defer src="/cerp-flow.js?v=1"></script>

### Historic flow

Prior to extensive drainage and flood-control engineering, rainfall and runoff moved through the Kissimmee River basin into Lake Okeechobee. Water spilling south supported expansive marshes, with slow, shallow sheetflow toward the southern Everglades and Florida Bay. Seasonal rainfall, topography and evaporation influenced this movement; it was not a uniform conveyor belt. <span class="cerp-citation">[<a href="#cerp-ref-1">1</a>, <a href="#cerp-ref-5">5</a>]</span>

### Managed flow today

Canals, levees, pumps and control structures have changed water storage, timing and distribution. Lake Okeechobee is connected to the Caloosahatchee on the west and St. Lucie on the east, while managed deliveries also move south. Water operations depend on lake levels, flood risk, water supply, environmental needs and infrastructure capacity. Local watershed runoff also contributes to estuarine conditions; not every freshwater pulse originates in the lake. <span class="cerp-citation">[<a href="#cerp-ref-1">1</a>, <a href="#cerp-ref-3">3</a>, <a href="#cerp-ref-8">8</a>]</span>

### Planned restoration

CERP aims to improve water delivery to the natural system through coordinated storage, treatment and conveyance projects. An important objective is increasing appropriate southward deliveries while reducing damaging releases to the northern estuaries. The plan does not eliminate all eastward and westward flow, nor does it recreate a completely pre-development landscape. <span class="cerp-citation">[<a href="#cerp-ref-3">3</a>, <a href="#cerp-ref-4">4</a>, <a href="#cerp-ref-8">8</a>]</span>

## Why is restoring water flow more complicated than sending water south?

Four closely related characteristics matter:

| Characteristic | Ecological significance |
| --- | --- |
| Quantity | Too much or too little water can alter habitats and salinity. |
| Timing | Wet and dry season patterns influence reproduction, vegetation and wildlife. |
| Distribution | Water must reach appropriate marshes, sloughs and coastal receiving waters. |
| Quality | Nutrients and other contaminants can damage sensitive ecosystems even when water quantity is appropriate. |

Wetland hydroperiod is the duration and seasonal pattern of inundation. Changes in hydroperiod influence plant communities, aquatic prey and habitat availability. In estuaries, freshwater inflows affect salinity, nutrient transport and the conditions experienced by seagrasses, oysters and fish.

## How do restoration projects work together?

**Storage:** Reservoirs retain water during periods when supplies exceed immediate delivery capacity, enabling more flexible operations later.

**Treatment:** Stormwater treatment areas use managed wetlands and biological processes to reduce phosphorus before water reaches nutrient-sensitive receiving waters.

**Conveyance:** Canals, pumps, structures and modified barriers help route water toward intended habitats. Projects to reconnect wetlands can improve sheetflow rather than simply move water through a narrow channel.

The EAA Reservoir and Central Everglades Planning Project are important examples of this combination of storage, treatment and conveyance. The Western Everglades Restoration Project addresses connectivity and freshwater flow in the western system. These projects have distinct purposes and implementation schedules. <span class="cerp-citation">[<a href="#cerp-ref-3">3</a>, <a href="#cerp-ref-4">4</a>, <a href="#cerp-ref-5">5</a>, <a href="#cerp-ref-8">8</a>]</span>

## Why does CERP matter for Southwest Florida?

The Caloosahatchee River and Estuary is influenced by freshwater from its own watershed and managed upstream deliveries. Excessive freshwater inflows may depress estuarine salinity and transport nutrients; insufficient inflows can contribute to elevated salinity. The ecological objective is not simply zero discharge, but appropriate quantity, timing and quality.

CERP and local watershed restoration are complementary rather than interchangeable. A <a href="/journal/water-quality-explained/what-is-a-tmdl/">TMDL</a> establishes pollutant-specific loading targets, while a <a href="/journal/water-quality-explained/what-is-a-bmap/">BMAP</a> coordinates implementation of reductions. CERP addresses broader system-scale hydrological and ecological restoration. Water movement alone cannot guarantee compliance with pollution limits.

## Who manages water in Florida?

Florida has five water management districts: Northwest Florida, Suwannee River, St. Johns River, Southwest Florida and South Florida. District boundaries do not necessarily follow county lines. Toggle both overlays in the maps above to see how jurisdiction and geography intersect. The overlays show modern administrative areas, not historic watershed or CERP project limits. <span class="cerp-citation">[<a href="#cerp-ref-7">7</a>]</span>

## How is restoration success evaluated?

Monitoring can include discharge, water levels, hydroperiod, salinity, nutrients, dissolved oxygen, vegetation, wildlife and ecological responses. Long-term observations and modeling help distinguish restoration effects from climate and operational variability. No single indicator captures the health of an entire ecosystem.

Explore the <a href="/water-map.html">Water Quality Lab</a>, <a href="/water-research.html">Research Lab</a> and <a href="/water-glossary.html">Water Quality Glossary</a> for related monitoring tools and terminology.

## References and further reading

<ol>
<li id="cerp-ref-1"><a href="https://www.saj.usace.army.mil/Missions/Environmental/Ecosystem-Restoration/" target="_blank" rel="noopener">U.S. Army Corps of Engineers — South Florida Ecosystem Restoration</a></li>
<li id="cerp-ref-2"><a href="https://www.sfwmd.gov/our-work/cerp-project-planning/cerp-implementation" target="_blank" rel="noopener">South Florida Water Management District — CERP implementation</a></li>
<li id="cerp-ref-3"><a href="https://www.saj.usace.army.mil/CEPPEAA/" target="_blank" rel="noopener">U.S. Army Corps of Engineers — Central Everglades Planning Project, EAA Reservoir</a></li>
<li id="cerp-ref-4"><a href="https://www.sfwmd.gov/our-work/cerp-project-planning/eaa-reservoir" target="_blank" rel="noopener">South Florida Water Management District — EAA Reservoir</a></li>
<li id="cerp-ref-5"><a href="https://www.saj.usace.army.mil/WERP/" target="_blank" rel="noopener">U.S. Army Corps of Engineers — Western Everglades Restoration Project</a></li>
<li id="cerp-ref-6"><a href="https://services2.arcgis.com/TQnmvJ4NICOaocHd/ArcGIS/rest/services/Florida_Admin_Boundaries/FeatureServer/1" target="_blank" rel="noopener">Florida Counties GIS layer — ArcGIS service metadata</a></li>
<li id="cerp-ref-7"><a href="https://geoweb.sfwmd.gov/agsext1/rest/services/WaterManagementSystem/WMD_Boundaries/FeatureServer/0" target="_blank" rel="noopener">SFWMD / Florida DEP — Water Management District boundaries GIS layer</a></li>
<li id="cerp-ref-8"><a href="https://www.saj.usace.army.mil/Missions/Environmental/Ecosystem-Restoration/Central-Everglades-Planning-Project/" target="_blank" rel="noopener">U.S. Army Corps of Engineers — Central Everglades Planning Project</a></li>
</ol>

*Independent educational resource. The maps are explanatory schematics, not official operational forecasts, engineering plans or regulatory determinations.*
