---
layout: field-note
title: "What Is a TMDL? The Science Behind Water Pollution Limits"
date: "2026-12-03 00:00:00 -0500"
category: Water Quality Explained
author: Amanda Zirzow
description: "Who determines how much pollution a waterbody can receive? Explore pollutant loading, Florida water quality criteria, their scientific foundations and the Caloosahatchee Estuary nitrogen TMDL."
permalink: /journal/water-quality-explained/what-is-a-tmdl/
tags: [TMDL, BMAP, WBID, water quality, watershed restoration, Caloosahatchee, nutrients, toxicology]
next_read: /journal/water-quality-explained/what-is-a-bmap/
image: "/images/journal/photographs/agency-19.webp"
image_alt: "Water sampling at St. Marks National Wildlife Refuge"
hero_image: "/images/journal/photographs/agency-19.webp"
hero_image_alt: "Water sampling at St. Marks National Wildlife Refuge"
tile_image: "/images/journal/photographs/agency-19.webp"
tile_image_alt: "Water sampling at St. Marks National Wildlife Refuge"
hero_caption: "Water sampling at St. Marks National Wildlife Refuge · Lori Lewis, USGS · Public domain"
banner_source: "https://www.usgs.gov/media/images/usgs-water-quality-sampling-st-marks-national-wildlife-refuge"
---

How much pollution can a river, lake or estuary receive before its ecological health begins to deteriorate? Who determines how much is acceptable, and what scientific research supports those decisions?

A **Total Maximum Daily Load (TMDL)** is a pollutant-specific determination of the loading capacity of a waterbody needed to meet applicable water quality standards. It accounts for seasonal variation and includes a margin of safety. Understanding TMDLs requires examining ecology, chemistry, microbiology, toxicology, hydrology and environmental law together. <span class="tmdl-citation">[<a href="#tmdl-ref-1" aria-label="Go to reference 1">1</a>, <a href="#tmdl-ref-2" aria-label="Go to reference 2">2</a>, <a href="#tmdl-ref-3" aria-label="Go to reference 3">3</a>]</span>

<p><a href="/journal/water-quality-explained/what-is-a-bmap/">Read the companion BMAP article</a> · <a href="/water-glossary.html">Search the Water Quality Glossary</a></p>

## 1. What exactly is pollution?

The presence of a substance does not necessarily mean water is polluted. Nitrogen, phosphorus, microorganisms, metals and organic matter occur naturally in aquatic ecosystems. Many are essential to biological processes. Excessive concentrations, unsuitable chemical forms or prolonged exposure, however, can disrupt ecological processes and threaten human health.

The Clean Water Act distinguishes pollution (human-induced alteration of the chemical, physical, biological or radiological integrity of water) from pollutants, a legally defined category that includes sewage, industrial wastes, biological materials, heat and other materials. <span class="tmdl-citation">[<a href="#tmdl-ref-1" aria-label="Go to reference 1">1</a>]</span>

Nitrogen and phosphorus support primary production but excessive enrichment can stimulate blooms. Copper is an essential micronutrient but can become toxic. Fecal indicator bacteria provide information about possible fecal contamination. Organic matter can increase microbial oxygen consumption. Suspended sediment can reduce light penetration. Heat can alter metabolism and oxygen availability.

Not every type of ecological impairment is attributable to a pollutant for which a TMDL is appropriate; altered flow and habitat can also impair waters.

## 2. Who decides how much pollution is allowable?

Under the Clean Water Act, states establish water quality standards for designated uses, identify waters not meeting applicable standards, and generally develop TMDLs subject to EPA review. EPA may establish a TMDL when required under the federal framework. <span class="tmdl-citation">[<a href="#tmdl-ref-2" aria-label="Go to reference 2">2</a>, <a href="#tmdl-ref-3" aria-label="Go to reference 3">3</a>]</span>

<div class="tmdl-flow">
<div><strong>Congress — Clean Water Act</strong><br>Establishes the statutory framework.</div><span aria-hidden="true">↓</span>
<div><strong>U.S. EPA</strong><br>Develops national scientific criteria recommendations, reviews state standards and TMDLs, and establishes TMDLs when required.</div><span aria-hidden="true">↓</span>
<div><strong>Florida DEP</strong><br>Develops state standards, assesses impairment and develops pollutant-specific TMDLs under applicable procedures.</div><span aria-hidden="true">↓</span>
<div><strong>Watershed stakeholders</strong><br>Contribute evidence, participate in public processes and implement applicable restoration responsibilities.</div>
</div>

Universities, laboratories, environmental organizations, government agencies and consultants contribute scientific research and monitoring data. Scientific evidence informs regulatory decisions, but does not itself establish a legally applicable limit. Public review, designated uses, statutory requirements and regulatory choices also matter.

Florida's principal rules include Chapters 62-302 (surface water quality standards), 62-303 (impaired surface waters) and 62-304 (TMDLs). <span class="tmdl-citation">[<a href="#tmdl-ref-4" aria-label="Go to reference 4">4</a>]</span>

## 3. Concentration versus pollutant load

Concentration describes the amount of a substance per volume; a load describes the mass transported over time.

| Measurement | Example |
| --- | --- |
| Concentration | 1 mg/L total nitrogen |
| Flow | 100 million L/day |
| Pollutant load | 100 kg/day |
| TMDL | Allowable pollutant load for the specified waterbody and pollutant |

For constant concentration and flow:

**Load (kg/day) = concentration (mg/L) × flow (m³/day) ÷ 1,000.**

Equivalently, when flow is expressed in millions of liters per day, multiply concentration directly by that flow. Actual loading estimates integrate varying flows and concentrations over time; multiplying unrelated averages can introduce bias.

<div id="tmdl-calculator" class="tmdl-panel">
<h3>Interactive pollutant loading calculator</h3>
<label for="tmdl-c">Concentration: <output id="tmdl-c-value">1.00</output> mg/L</label>
<input id="tmdl-c" type="range" min="0" max="5" step=".05" value="1">
<label for="tmdl-q">Discharge: <output id="tmdl-q-value">100</output> million L/day</label>
<input id="tmdl-q" type="range" min="0" max="1000" step="10" value="100">
<p aria-live="polite"><strong id="tmdl-load" style="font-size:1.7rem">100 kg/day</strong></p>
<svg viewBox="0 0 320 82" width="100%" aria-label="Illustrative downstream pollutant transport" role="img"><path d="M0 14Q65 34 115 14T220 14T320 14V72Q265 57 210 72T105 72T0 72Z" fill="#a6d4eb"/><g id="tmdl-particles" fill="#986222"></g><path d="M115 43H192m-8-6 8 6-8 6" stroke="#17648e" stroke-width="2" fill="none"/></svg>
<p><small>Illustrative constant-flow calculation, not a regulatory determination.</small></p>
</div>

A storm can increase the total quantity of nutrients transported even when concentrations do not increase. Conversely, dilution can decrease concentrations without necessarily decreasing total pollutant mass.

## 4. How is a TMDL calculated?

**TMDL = sum of wasteload allocations (WLA) + sum of load allocations (LA) + margin of safety (MOS).** <span class="tmdl-citation">[<a href="#tmdl-ref-2" aria-label="Go to reference 2">2</a>, <a href="#tmdl-ref-3" aria-label="Go to reference 3">3</a>]</span>

| Component | Meaning |
| --- | --- |
| WLA | Allocations for point sources, including applicable permitted stormwater discharges |
| LA | Allocations for nonpoint sources and natural background |
| MOS | Accounts for uncertainty; may be explicit or implicit |

A reserve for future growth may also be incorporated. A point source is an identifiable conveyance; nonpoint pollution often comes from diffuse runoff or other dispersed sources. Not all stormwater is legally classified as nonpoint pollution.

<div class="tmdl-panel"><h3>Illustrative watershed pollution budget</h3><div style="display:flex;height:34px;border-radius:6px;overflow:hidden;color:white;text-align:center;font-weight:bold"><span style="width:30%;background:#397caf">30%</span><span style="width:60%;background:#477447">60%</span><span style="width:10%;background:#626975">10%</span></div><p>30 kg/day point sources · 60 kg/day nonpoint and background · 10 kg/day margin of safety</p><small>Hypothetical 100 kg/day allocation only. Actual allocations differ by adopted TMDL.</small></div>

A TMDL sets the pollution budget. A <a href="/journal/water-quality-explained/what-is-a-bmap/">Basin Management Action Plan (BMAP)</a> provides a framework for implementing needed reductions in Florida.

## 5. What parameters are monitored?

| Parameter | Typical reporting units | Why it is monitored |
| --- | --- | --- |
| Total nitrogen (TN) | mg/L as N | Nutrient enrichment |
| Total phosphorus (TP) | mg/L as P | Nutrient enrichment |
| Ammonia | mg/L as N | Nutrients and toxicity |
| Nitrate and nitrite | mg/L as N | Nutrients and potential toxicity |
| Orthophosphate | mg/L as P | Readily available phosphorus |
| Total Kjeldahl nitrogen | mg/L as N | Organic and ammonia nitrogen |
| Dissolved oxygen | mg/L | Oxygen available to organisms |
| Oxygen saturation | % | Oxygen relative to equilibrium |
| Biochemical oxygen demand | mg/L | Microbial oxygen consumption |
| *Escherichia coli* | MPN or CFU/100 mL | Fecal contamination indicator |
| Enterococci | MPN or CFU/100 mL | Fecal contamination indicator |
| Chlorophyll *a* | µg/L | Phytoplankton biomass proxy |
| Phycocyanin | Method-dependent | Cyanobacterial pigment indicator |
| Turbidity | NTU or FNU | Light scattering |
| Total suspended solids | mg/L | Suspended material |
| pH | Standard units | Acidity/alkalinity |
| Temperature | °C | Thermal stress and oxygen solubility |
| Salinity | Practical salinity or method-specific units | Osmotic and habitat conditions |
| Specific conductance | µS/cm | Dissolved ionic material |
| Hardness and alkalinity | mg/L as CaCO₃ | Metal toxicity and buffering |
| Metals | µg/L or mg/L | Aquatic and human toxicity |
| Pesticides | µg/L or ng/L | Chemical toxicity |
| PFAS | ng/L or µg/L | Persistent chemical contamination |
| Cyanotoxins | µg/L | Potential harmful algal toxin exposure |
| Streamflow | m³/s or ft³/s | Transport and hydrology |
| Seagrass coverage | Area or % cover | Ecological response |
| Macroinvertebrates | Biological indices | Long-term ecosystem condition |

Not every monitored parameter has a statewide numeric criterion or adopted TMDL. Measurements may characterize background conditions, explain ecological responses or modify the interpretation of toxicity. Explore local data through the <a href="/water-research.html">Research Lab</a> and <a href="/water-map.html">Water Quality Lab</a>.

## 6. What are the allowable limits in Florida?

There is no single universal list of concentrations that defines healthy water in every ecosystem. Applicable standards depend on designated use, waterbody type, geography, natural background and site-specific provisions.

| Florida class | Designated use |
| --- | --- |
| I | Potable water supplies |
| II | Shellfish propagation or harvesting |
| III | Recreation and maintenance of a healthy, well-balanced fish and wildlife population |
| III-Limited | Specified limited fish consumption, recreation or aquatic life uses |
| IV | Agricultural water supplies |
| V | Navigation, utility and industrial uses |

Class I source-water criteria are not identical to finished drinking-water standards. The criteria below are examples, not a comprehensive regulatory lookup; consult the current rules and EPA approval status. <span class="tmdl-citation">[<a href="#tmdl-ref-4" aria-label="Go to reference 4">4</a>]</span>

### Fecal indicator bacteria

| Parameter | Monthly geometric mean | Ten-percent threshold value |
| --- | ---: | ---: |
| *E. coli* — predominantly fresh water | 126/100 mL | 410/100 mL |
| Enterococci — predominantly marine water | 35/100 mL | 130/100 mL |

Interpret these with the sampling, duration and exceedance provisions of Rule 62-302.530 and the applicable assessment rule. Beach advisory thresholds, shellfish harvesting criteria and drinking-water standards are separate.

The EPA's 2012 recreational water quality recommendations evaluate estimated illness rates of 32 or 36 gastrointestinal illness cases per 1,000 primary-contact recreators. The values above correspond numerically to the 36-per-1,000 recommendations. These estimates are population-level associations, not an individual's risk from one sample. Below-threshold water is not necessarily pathogen-free. <span class="tmdl-citation">[<a href="#tmdl-ref-5" aria-label="Go to reference 5">5</a>, <a href="#tmdl-ref-6" aria-label="Go to reference 6">6</a>, <a href="#tmdl-ref-7" aria-label="Go to reference 7">7</a>, <a href="#tmdl-ref-8" aria-label="Go to reference 8">8</a>]</span>

### Nitrogen and phosphorus

Florida uses narrative nutrient criteria and numeric interpretations, informed by relationships between nutrient enrichment and undesirable ecological changes. <span class="tmdl-citation">[<a href="#tmdl-ref-9" aria-label="Go to reference 9">9</a>]</span>

| Waterbody or region | Parameter | Example numeric interpretation |
| --- | --- | ---: |
| Spring vents | Nitrate + nitrite as N | 0.35 mg/L |
| Peninsular streams | TN | 1.54 mg/L |
| Peninsular streams | TP | 0.12 mg/L |
| West Central streams | TN | 1.65 mg/L |
| West Central streams | TP | 0.49 mg/L |
| South Florida stream region | TN and TP | No generally applicable regional numeric stream threshold |
| Lakes | TN, TP, chlorophyll *a* | Lake-characteristic dependent |
| Estuaries | TN, TP, chlorophyll *a* | Segment-specific |
| Open coastal waters | Chlorophyll *a* | Region-specific |

The stream thresholds operate within applicable biological assessment and interpretation provisions. The spring criterion uses an annual geometric mean and an exceedance frequency of no more than once in three calendar years. Consult Rules 62-302.531 and .532 for complete applicability, averaging periods and exceptions. Absence of a general regional number does not mean unlimited pollution is permitted.

<div class="tmdl-panel"><h3>Why nutrient enrichment matters</h3><div class="tmdl-eco"><div><strong>Lower enrichment</strong><svg viewBox="0 0 160 120" width="100%" role="img" aria-label="Light reaches submerged plants in clear water"><rect width="160" height="100" fill="#8bc8e0"/><rect y="100" width="160" height="20" fill="#b3a58a"/><path d="M30 0L45 95M75 0L90 95M120 0L135 95" stroke="#ffe18a" stroke-width="3" stroke-dasharray="5 4"/><g stroke="#33794c" stroke-width="3" fill="none"><path d="M25 100q-10-25 0-40m0 40q12-20 8-33M60 100q-10-25 0-40m0 40q12-20 8-33M100 100q-10-25 0-40m0 40q12-20 8-33M140 100q-10-25 0-40"/></g></svg><small>Light supports submerged vegetation.</small></div><div><strong>Excess enrichment</strong><svg viewBox="0 0 160 120" width="100%" role="img" aria-label="Algal shading limits light penetration"><rect width="160" height="100" fill="#809e70"/><rect width="160" height="24" fill="#537f3d"/><rect y="100" width="160" height="20" fill="#9a8a73"/><path d="M30 0L36 24M75 0L81 24M120 0L126 24" stroke="#ffe18a" stroke-width="3"/><g fill="#b3c76b"><circle cx="20" cy="10" r="4"/><circle cx="48" cy="15" r="5"/><circle cx="90" cy="7" r="4"/><circle cx="125" cy="15" r="5"/></g><text x="80" y="68" fill="#fff" font-size="10" text-anchor="middle">Oxygen consumption</text></svg><small>Algal shading and decomposition may reduce habitat quality.</small></div></div></div>

The same nutrient concentration can have different consequences depending on flushing, light, nutrient limitation and ecological communities. Florida's technical work incorporates reference conditions, biological response data, chlorophyll measurements, regional statistical analyses and, for certain coastal criteria, remote sensing. <span class="tmdl-citation">[<a href="#tmdl-ref-9" aria-label="Go to reference 9">9</a>, <a href="#tmdl-ref-10" aria-label="Go to reference 10">10</a>]</span>

### Dissolved oxygen

Oxygen availability influences growth, reproduction, behavior and survival. Although 5 mg/L is a familiar general reference, it is not a universal Florida criterion. Rule 62-302.533 provides criteria incorporating oxygen saturation, waterbody characteristics, region and duration. Temperature and salinity influence oxygen solubility. Consult the rule and its scientific support documents. <span class="tmdl-citation">[<a href="#tmdl-ref-4" aria-label="Go to reference 4">4</a>, <a href="#tmdl-ref-10" aria-label="Go to reference 10">10</a>]</span>

### Other chemical and physical criteria

| Parameter | Important scientific considerations |
| --- | --- |
| Copper, lead, cadmium, zinc, nickel | Acute/chronic toxicity, bioavailability, hardness or other water chemistry |
| Mercury | Bioaccumulation and food-chain exposure |
| Arsenic | Chemical form and human/aquatic toxicity |
| Selenium | Reproductive toxicity and food-chain accumulation |
| Ammonia | pH, temperature and species sensitivity |
| Pesticides | Chemical-specific toxicology and exposure |
| PFAS | Compound-specific evidence and applicable adopted criteria |
| Turbidity | Natural background and light scattering |
| pH | Natural background and biological tolerance |
| Temperature | Natural thermal conditions and organism tolerance |
| Salinity | Natural variability and habitat requirements |

Florida's general turbidity provision uses a 29 NTU increase relative to natural background, rather than an absolute 29 NTU limit. General Class III pH provisions include freshwater and marine lower bounds of 6.0 and 6.5 respectively and an upper bound of 8.5, with background restrictions and exceptions. Verify the specific rule and classification before applying these values. <span class="tmdl-citation">[<a href="#tmdl-ref-4" aria-label="Go to reference 4">4</a>]</span>

## 7. What research determines these limits?

### Aquatic toxicology

Laboratory studies expose organisms to a range of concentrations and assess mortality, reproduction, development, growth and behavior.

| Endpoint | Meaning |
| --- | --- |
| LC50 | Concentration lethal to 50% of tested organisms |
| EC50 | Concentration producing a defined 50% effect |
| EC10 | Concentration producing a defined 10% effect |
| NOEC | Highest tested concentration without a statistically detected effect |
| LOEC | Lowest tested concentration with a statistically detected effect |

<div class="tmdl-panel"><svg viewBox="0 0 340 205" width="100%" role="img" aria-label="Illustrative concentration response curve"><g stroke="currentColor" fill="none"><path d="M45 13V165H321"/><path d="M45 92.5H166V165M45 150.5H119V165" stroke-dasharray="4 4" opacity=".65"/></g><path d="M45 164C95 164 115 154 137 134S166 92 187 68S231 25 260 21S300 20 321 20" stroke="#b46a37" stroke-width="3" fill="none"/><g fill="currentColor" font-size="10"><text x="35" y="24" text-anchor="end">100</text><text x="35" y="96" text-anchor="end">50</text><text x="35" y="168" text-anchor="end">0</text><text x="13" y="90" transform="rotate(-90 13 90)" text-anchor="middle">Biological effect (%)</text><text x="166" y="178" text-anchor="middle">EC50</text><text x="119" y="145" text-anchor="middle">EC10</text><text x="183" y="195" text-anchor="middle">Increasing pollutant concentration</text></g></svg><small>Conceptual response curve, not experimental data or an adopted criterion.</small></div>

EPA's 1985 guidelines use toxicity information from multiple species to derive aquatic life criteria for acute and chronic exposure. Experimental endpoints are inputs to criterion development, not automatically regulatory limits. <span class="tmdl-citation">[<a href="#tmdl-ref-11" aria-label="Go to reference 11">11</a>]</span>

### Human health toxicology

Human health criteria evaluate exposure through drinking water and consumption of aquatic organisms. EPA's 2000 methodology incorporates reference doses, cancer potency and risk assumptions, body weight, water and fish consumption, bioaccumulation and exposure from other sources. Chemicals accumulating in fish tissue may pose a concern even at low water-column concentrations. <span class="tmdl-citation">[<a href="#tmdl-ref-12" aria-label="Go to reference 12">12</a>]</span>

### Epidemiology

Recreational water studies follow swimmers and compare illness outcomes with microbial measurements. Wade and colleagues investigated freshwater beaches (2006), children's susceptibility (2008) and marine beaches (2010). These studies help establish the empirical relationship between indicator measurements and illness, with uncertainty and site-specific limitations. <span class="tmdl-citation">[<a href="#tmdl-ref-5" aria-label="Go to reference 5">5</a>, <a href="#tmdl-ref-6" aria-label="Go to reference 6">6</a>, <a href="#tmdl-ref-7" aria-label="Go to reference 7">7</a>, <a href="#tmdl-ref-8" aria-label="Go to reference 8">8</a>]</span>

### Ecosystem ecology

Field surveys, experiments and long-term monitoring assess how nutrient enrichment affects phytoplankton, seagrass, macroinvertebrates, fish and oxygen dynamics. Unlike direct toxic effects, enrichment can alter ecosystem functioning through indirect pathways. Florida's nutrient technical documents provide examples of how these relationships inform criteria. <span class="tmdl-citation">[<a href="#tmdl-ref-9" aria-label="Go to reference 9">9</a>, <a href="#tmdl-ref-10" aria-label="Go to reference 10">10</a>]</span>

### Hydrological and water quality modeling

Models connect sources, rainfall, land use, wastewater discharges, groundwater, streamflow, tidal circulation, biological uptake and sediment interactions. Researchers calibrate against observed data and, where possible, evaluate performance against independent observations. Scenario simulations estimate the effects of alternative pollution reductions. Model assumptions and uncertainty are important reasons for a margin of safety. <span class="tmdl-citation">[<a href="#tmdl-ref-2" aria-label="Go to reference 2">2</a>, <a href="#tmdl-ref-13" aria-label="Go to reference 13">13</a>]</span>

## 8. Local case study: The Caloosahatchee River and Estuary

The tidal Caloosahatchee Estuary was identified as impaired for nutrients associated with elevated chlorophyll *a*. Florida adopted a nitrogen TMDL in 2009 for WBIDs 3240A, 3240B and 3240C downstream of S-79 Franklin Lock and Dam. <span class="tmdl-citation">[<a href="#tmdl-ref-13" aria-label="Go to reference 13">13</a>, <a href="#tmdl-ref-14" aria-label="Go to reference 14">14</a>]</span>

<div class="tmdl-panel"><h3>Adopted total nitrogen TMDL</h3><p style="font-size:2rem;font-weight:750;margin:.3em 0">9,086,094 lb/year</p><p>Approximately 4,121 metric tonnes per year; a 22.8% reduction from the modeled baseline.</p><p>Modeled baseline: 100%</p><div style="height:24px;background:#90949b;border-radius:5px"></div><p>Target: 77.2% of modeled baseline</p><div style="display:flex;height:24px;border-radius:5px;overflow:hidden"><span style="width:77.2%;background:#397caf"></span><span style="width:22.8%;background:#d6a46e"></span></div><small>Source: Rule 62-304.800(2); modeled baseline flows and concentrations from 2003–2005. This is the adopted target, not a measurement of current loading.</small></div>

Despite the word “daily,” the adopted target here is expressed annually. Dividing by 365 does not create a separate enforceable daily limit. The 2009 technical report evaluates the relationship between nutrient loading and chlorophyll *a*, including modeled flows and concentrations. Read the report and adopted rule to understand the model, baseline and allocation assumptions. <span class="tmdl-citation">[<a href="#tmdl-ref-13" aria-label="Go to reference 13">13</a>, <a href="#tmdl-ref-14" aria-label="Go to reference 14">14</a>]</span>

## 9. Does meeting a TMDL guarantee a healthy ecosystem?

No. A nitrogen TMDL addresses a particular impairment. Meeting it does not establish that bacterial, toxicological or other ecological standards are met. Long-term monitoring is necessary to evaluate ecological recovery. Changing land use, freshwater discharge, climate variability and sediment nutrient release can influence outcomes. Annual compliance also does not rule out short-term stress.

## 10. Where are all Florida's allowable limits?

The complete applicable criteria cannot be reduced to one universal number per pollutant. These official rules provide the regulatory tables, formulas, waterbody-specific provisions and assessment procedures.

<div class="tmdl-scroll">
<table><thead><tr><th>Official rule</th><th>Scope</th></tr></thead><tbody>
<tr><td><a href="https://flrules.org/gateway/RuleNo.asp?ID=62-302.530" target="_blank" rel="noopener">62-302.530</a></td><td>Surface water criteria table: bacteria, metals, organic chemicals and physical parameters</td></tr>
<tr><td><a href="https://flrules.org/gateway/RuleNo.asp?ID=62-302.531" target="_blank" rel="noopener">62-302.531</a></td><td>Freshwater numeric nutrient interpretations</td></tr>
<tr><td><a href="https://flrules.org/gateway/RuleNo.asp?ID=62-302.532" target="_blank" rel="noopener">62-302.532</a></td><td>Estuarine and coastal nutrient interpretations</td></tr>
<tr><td><a href="https://flrules.org/gateway/RuleNo.asp?ID=62-302.533" target="_blank" rel="noopener">62-302.533</a></td><td>Dissolved oxygen criteria</td></tr>
<tr><td><a href="https://flrules.org/gateway/ChapterHome.asp?Chapter=62-303" target="_blank" rel="noopener">Chapter 62-303</a></td><td>Identification of impaired waters</td></tr>
<tr><td><a href="https://flrules.org/gateway/ChapterHome.asp?Chapter=62-304" target="_blank" rel="noopener">Chapter 62-304</a></td><td>Adopted pollutant- and watershed-specific TMDLs</td></tr>
</tbody></table></div>

EPA also maintains <a href="https://www.epa.gov/wqc/national-recommended-water-quality-criteria-aquatic-life-criteria-table" target="_blank" rel="noopener">aquatic life criteria recommendations</a> and <a href="https://www.epa.gov/wqc/national-recommended-water-quality-criteria-human-health-criteria-table" target="_blank" rel="noopener">human health criteria recommendations</a>. These are scientific recommendations, not automatically adopted Florida standards.

## 11. Explore Florida's interactive restoration map

Use the official Florida DEP map to locate your waterbody, identify its WBID and explore impaired waters, TMDLs and BMAP boundaries. Consult the applicable adopted rule and technical report for actual loading limits.

<iframe src="https://fdep.maps.arcgis.com/home/webmap/viewer.html?webmap=1b4f1bf4c9c3481fb2864a415fbeca77" title="Florida DEP interactive map of impaired waters, TMDLs and BMAPs" loading="lazy" style="display:block;width:100%;height:clamp(420px,70vh,700px);border:1px solid var(--az-edge);border-radius:10px" allowfullscreen></iframe>
<p><a class="az-button" href="https://fdep.maps.arcgis.com/home/webmap/viewer.html?webmap=1b4f1bf4c9c3481fb2864a415fbeca77" target="_blank" rel="noopener">Open full-size DEP map ↗</a></p>
<p><small>Source: Florida DEP / ArcGIS. If the embedded map does not load, use the full-size link.</small></p>

## 12. Test your understanding

<div id="tmdl-quiz" class="tmdl-panel"></div>
<noscript>Question: Two rivers have the same nitrogen concentration but one has twice the discharge. Which transports more nitrogen? Answer: The river with twice the discharge.</noscript>

## Conclusion

Understanding water pollution requires knowing what was measured, how it was measured, which organisms or people are being protected, how pollutants move through water and what evidence supports the criterion.

TMDLs translate scientific evidence into watershed-scale restoration targets. Their effectiveness depends on reliable data, transparent assumptions, appropriate implementation and continued monitoring of chemical, physical and biological conditions.

Continue reading: <a href="/journal/water-quality-explained/what-is-a-bmap/">What Is a BMAP?</a> · <a href="/water-glossary.html">Water Quality Glossary</a>.

## Scientific literature and regulatory references

<ol>
<li id="tmdl-ref-1"><a href="https://www.law.cornell.edu/uscode/text/33/1362" target="_blank" rel="noopener">Clean Water Act, 33 USC §1362 — definitions.</a></li>
<li id="tmdl-ref-2"><a href="https://www.epa.gov/tmdl/developing-total-maximum-daily-loads-tmdls" target="_blank" rel="noopener">EPA — Developing Total Maximum Daily Loads.</a></li>
<li id="tmdl-ref-3"><a href="https://www.ecfr.gov/current/title-40/chapter-I/subchapter-D/part-130/section-130.7" target="_blank" rel="noopener">40 CFR §130.7 — TMDLs and individual water quality-based effluent limitations.</a></li>
<li id="tmdl-ref-4"><a href="https://flrules.org/gateway/ChapterHome.asp?Chapter=62-302" target="_blank" rel="noopener">Florida Administrative Code — Chapter 62-302, Surface Water Quality Standards.</a></li>
<li id="tmdl-ref-5"><a href="https://www.epa.gov/wqc/recreational-water-quality-criteria-and-methods" target="_blank" rel="noopener">EPA (2012) — Recreational Water Quality Criteria.</a></li>
<li id="tmdl-ref-6"><a href="https://pubmed.ncbi.nlm.nih.gov/16393653/" target="_blank" rel="noopener">Wade et al. (2006) — freshwater recreational exposure and gastrointestinal illness.</a></li>
<li id="tmdl-ref-7"><a href="https://pubmed.ncbi.nlm.nih.gov/18379427/" target="_blank" rel="noopener">Wade et al. (2008) — swimming-associated illness and children's susceptibility.</a></li>
<li id="tmdl-ref-8"><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC2990738/" target="_blank" rel="noopener">Wade et al. (2010) — marine recreational water epidemiology.</a></li>
<li id="tmdl-ref-9"><a href="https://floridadep.gov/dear/water-quality-standards/content/numeric-nutrient-criteria-development" target="_blank" rel="noopener">Florida DEP — Numeric Nutrient Criteria Development.</a></li>
<li id="tmdl-ref-10"><a href="https://floridadep.gov/dear/water-quality-standards/content/surface-water-quality-support-documents" target="_blank" rel="noopener">Florida DEP — Surface Water Quality Support Documents.</a></li>
<li id="tmdl-ref-11"><a href="https://www.epa.gov/wqc/guidelines-deriving-numerical-national-water-quality-criteria-protection-aquatic-organisms-and" target="_blank" rel="noopener">EPA (1985) — Guidelines for Deriving Numerical National Water Quality Criteria for the Protection of Aquatic Organisms and Their Uses.</a></li>
<li id="tmdl-ref-12"><a href="https://www.epa.gov/wqc/human-health-water-quality-criteria-and-methods-toxics" target="_blank" rel="noopener">EPA (2000) — Methodology for Deriving Ambient Water Quality Criteria for the Protection of Human Health.</a></li>
<li id="tmdl-ref-13"><a href="https://floridadep.gov/dear/water-quality-evaluation-tmdl/documents/caloosahatchee-estuary-wbids-3240a-3240b-and-3240c" target="_blank" rel="noopener">Florida DEP (2009) — Caloosahatchee Estuary Nutrient TMDL technical report.</a></li>
<li id="tmdl-ref-14"><a href="https://flrules.org/gateway/RuleNo.asp?ID=62-304.800" target="_blank" rel="noopener">Florida Administrative Code — Rule 62-304.800, Caloosahatchee River Basin TMDLs.</a></li>
<li id="tmdl-ref-15"><a href="https://www.nationalacademies.org/read/25853/chapter/5" target="_blank" rel="noopener">National Academies (2020) — Progress Toward Restoring the Everglades.</a></li>
<li id="tmdl-ref-16"><a href="https://floridadep.gov/dear/water-quality-restoration/content/impaired-waters-tmdls-and-basin-management-action-plans" target="_blank" rel="noopener">Florida DEP — Interactive restoration map.</a></li>
</ol>

*Independent educational resource. Numerical examples are not a substitute for applicable current standards, EPA approval status, site-specific criteria or regulatory assessment procedures.*

<style>
.tmdl-citation{white-space:normal;font-size:.88em}.tmdl-citation a{text-decoration:underline;text-underline-offset:2px}.journal-story li[id^='tmdl-ref-']{scroll-margin-top:100px}.journal-story li[id^='tmdl-ref-']:target{outline:2px solid var(--az-accent);outline-offset:4px;border-radius:3px;background:var(--az-soft)}
.tmdl-panel,.tmdl-flow>div{padding:1rem;border:1px solid var(--az-edge);border-radius:12px;background:var(--az-card);margin:1rem 0}.tmdl-flow{display:grid;gap:.2rem;text-align:center}.tmdl-flow>div{margin:.2rem 0}.tmdl-panel input[type=range]{display:block;width:100%;margin:.5rem 0 1rem;accent-color:var(--az-accent)}.tmdl-panel label{display:block}.tmdl-eco{display:grid;grid-template-columns:1fr 1fr;gap:1rem}.tmdl-eco svg{display:block;margin:.5rem 0}.tmdl-scroll{overflow-x:auto}.journal-story table{width:100%;border-collapse:collapse}.journal-story th,.journal-story td{padding:.45rem;border-bottom:1px solid var(--az-edge);text-align:left;overflow-wrap:anywhere}.tmdl-panel fieldset{border:1px solid var(--az-edge);border-radius:8px;padding:.8rem;margin:1rem 0;min-width:0}.tmdl-panel legend{font-weight:700}.tmdl-panel fieldset label{padding:.25rem 0}.tmdl-panel button{font:inherit;cursor:pointer;padding:.45rem .8rem;border:1px solid var(--az-edge);border-radius:6px;background:var(--az-card);color:var(--az-ink)}
</style>
<script defer src="/tmdl-education.js?v=1"></script>
