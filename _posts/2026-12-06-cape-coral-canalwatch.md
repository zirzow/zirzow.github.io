---
layout: field-note
title: "Who Watches Cape Coral’s Canals? Meet the Canalwatch Volunteers"
date: "2026-12-06 00:00:00 -0500"
category: Water Quality Explained
author: Amanda Zirzow
description: "Meet Cape Coral’s Canalwatch volunteers, explore water-quality monitoring stations, and find details for a free Cape Coral Friends of Wildlife talk."
permalink: /journal/water-quality-explained/cape-coral-canalwatch/
tags: [Cape Coral, Canalwatch, citizen science, water quality]
image: "/images/journal/photographs/agency-22.webp"
image_alt: "Florida canal comparison"
hero_image: "/images/journal/photographs/agency-22.webp"
hero_image_alt: "Florida canal comparison"
tile_image: "/images/journal/photographs/agency-22.webp"
tile_image_alt: "Florida canal comparison"
hero_caption: "Florida canal comparison • Faka Union Canal from above · USGS · Public domain"
banner_source: "https://www.usgs.gov/media/images/aerial-view-faka-union-canal-florida"
---

If you’ve ever stood beside a Cape Coral canal and wondered what a sample could tell you about the water, there’s a group of local volunteers who take that question literally. Through the City of Cape Coral’s **Canalwatch Volunteer Program**, residents collect water samples and record conditions at local monitoring sites. The program began in 1995, and the City’s laboratory analyzes samples collected through the program. [CHNEP Water Atlas program profile](https://chnep.wateratlas.usf.edu/programs/canalwatch/)

## Free Canalwatch talk at Rotary Park on December 8

I’m sharing this event because I’d like more people to know about Cape Coral’s volunteer water monitoring program. Cape Coral Friends of Wildlife is hosting City environmental biologist Harry Phillips at its December meeting. He’ll explain how the City’s Canalwatch program works and what volunteers’ samples can tell us about local waterways. The event is free and open to everyone.

**Tuesday, December 8, 2026 · Rotary Park, 5505 Rose Garden Road, Cape Coral, FL 33914**

- **6:30 p.m.** Networking
- **7:00 p.m.** Canalwatch presentation with Harry Phillips
- **8:00 p.m.** Cape Coral Friends of Wildlife general meeting

[Open the Science & Community Outreach calendar](https://calendar.google.com/calendar/u/0?cid=MTY3OTBjOWYwMGMyYTZkMzM2MzVlYjZjYzMwYmEyYTdlMTBjMWRmNThiZGRjZjliZDY2Mjc3NTgxNDAzYTExNEBncm91cC5jYWxlbmRhci5nb29nbGUuY29t)

## Explore Canalwatch monitoring stations

Scroll over the map to zoom in or out. Use the arrows above the map to browse sampling dates from the Water Atlas export, or jump to a date with the menu. Only stations with a matching reading on the displayed date are colored. Select **Latest per station** to return to the overview. Choose a measurement and select a station to see the reported readings and their sample date. Select a pin to open its sampling history below the map, or use the station menu. Toggle station numbers to label the pins, and turn on **Show historical stations** to include their readings and dates, including station 11D.

<link rel="stylesheet" href="{{ '/assets/measles/leaflet.css' | relative_url }}">
<link rel="stylesheet" href="{{ '/assets/canalwatch/map.css' | relative_url }}?v=10">
<figure id="canalwatch" data-stations="{{ '/assets/canalwatch/stations.json' | relative_url }}" data-measurements="{{ '/assets/canalwatch/measurements.json' | relative_url }}">
  <div class="cw-controls">
    <label>Measurement <select id="cw-parameter" disabled><option>Loading measurements…</option></select></label>
    <label>Sample dates <select id="cw-recency"><option value="0">Any date</option><option value="365">Past year</option><option value="730">Past two years</option></select></label>
    <label><input type="checkbox" id="cw-history"> Show historical stations</label>
    <label><input type="checkbox" id="cw-labels"> Show station numbers</label>
    <button type="button" id="cw-reset">Reset map view</button>
    <button type="button" id="cw-export" disabled>Export displayed readings as CSV</button>
  </div>
  <div id="cw-map" aria-label="Cape Coral Canalwatch station map"></div>
  <p id="cw-legend" aria-live="polite"></p>
  <div class="cw-controls"><label>Find a station <select id="cw-station" disabled><option>Select a station</option></select></label></div>
  <p id="cw-details" aria-live="polite">Select a station to see its available data.</p>
  <section id="cw-trend" aria-labelledby="cw-trend-title" hidden>
    <h3 id="cw-trend-title">Station sampling history</h3>
    <div class="cw-controls">
      <label>Chart measurement <select disabled></select></label>
      <label><input type="checkbox" id="cw-reference"> Show dashed red high-value reference</label>
      <button type="button" id="cw-print" disabled>Print / Save PDF</button>
      <button type="button" id="cw-chart-export" disabled>Export chart CSV</button>
    </div>
    <div class="cw-controls">
      <label><input type="checkbox" id="cw-month-lines"> Monthly gridlines</label>
      <label><input type="checkbox" id="cw-seasons"> Wet and dry seasons</label>
      <label>X-axis date labels
        <select id="cw-date-labels">
          <option value="3">Fewer</option>
          <option value="5" selected>Standard</option>
          <option value="9">More</option>
          <option value="15">Most</option>
        </select>
      </label>
    </div>
    <fieldset class="cw-date-range" disabled>
      <legend>Sampling date range</legend>
      <div class="cw-date-labels">
        <span>From <span id="cw-date-from-label"></span></span>
        <span>Through <span id="cw-date-through-label"></span></span>
      </div>
      <div class="cw-date-slider">
        <div class="cw-date-track" aria-hidden="true"></div>
        <input type="range" id="cw-date-from" aria-label="First sampling date" min="0" max="0" value="0">
        <input type="range" id="cw-date-through" aria-label="Last sampling date" min="0" max="0" value="0">
      </div>
      <button type="button" id="cw-date-reset">Show all dates</button>
    </fieldset>
    <p role="status"></p>
    <figure class="cw-figure" hidden>
      <div class="cw-plot"></div>
      <figcaption class="cw-figure-notes">
        <strong class="cw-figure-title"></strong>
        <span class="cw-figure-caption"></span>
      </figcaption>
    </figure>
    <output aria-live="polite"></output>
    <p><a id="cw-station-source" href="https://chnep.wateratlas.usf.edu/data-download/" target="_blank" rel="noopener">Open the station in the Water Atlas</a></p>
  </section>
  <figcaption>
    <p><strong>About this visualization.</strong> Use this map to explore monitoring locations and reported measurements. Marker colors compare readings within the display and should never be used to judge swimming safety or compliance with water quality standards.</p>
    <p><strong>Data source and updates.</strong> The City of Cape Coral’s Canalwatch program collects the data, and the CHNEP Water Atlas publishes it. Map pins use a December 6, 2026 station inventory. Date navigation uses the December 9, 2026 Water Atlas export of individual <code>CANALWATCH_WQ</code> readings, which covers May 3, 1995 through December 3, 2025 across the mapped stations. Station charts request available sampling history from the Water Atlas when opened. For the most up-to-date published records and individual sample results, use the <a href="https://chnep.wateratlas.usf.edu/data-download/" target="_blank" rel="noopener">CHNEP Water Atlas Data Download and Graphing tool</a> and select <strong>Cape Coral Canal Watch</strong>. The original download also includes source notes. See the <a href="https://chnep.wateratlas.usf.edu/programs/canalwatch/" target="_blank" rel="noopener">Canalwatch program page</a> for program and contact information.</p>
    <p><strong>How to cite this map.</strong> Zirzow, A. (2026, December 6). <cite>Cape Coral Canalwatch monitoring stations</cite> [Interactive map]. Zirzow Lab. Retrieved [your access date], from <a id="cw-website-citation" href="https://zirzowlab.org/journal/water-quality-explained/cape-coral-canalwatch/#canalwatch">https://zirzowlab.org/journal/water-quality-explained/cape-coral-canalwatch/#canalwatch</a>.</p>
    <p>If you use the measurements in a report, also cite the City of Cape Coral’s <em>Cape Coral Canal Watch</em> dataset (CANALWATCH_WQ) via the CHNEP Water Atlas. Include the station ID, measurement, sampling dates, and your download date so readers can find the records.</p>
  </figcaption>
</figure>
<script defer src="{{ '/assets/measles/leaflet.js' | relative_url }}"></script>
<script defer src="{{ '/assets/canalwatch/trends.js' | relative_url }}?v=10"></script>
<script defer src="{{ '/assets/canalwatch/map.js' | relative_url }}?v=6"></script>

## What can a water sample tell us?

A single reading captures one place at one time. Repeated sampling helps reveal patterns and gives you a way to ask better questions. Do readings change after rain? Are two parts of the canal system behaving differently? A series collected at the same station gives those comparisons context.

**Nitrogen and phosphorus** are nutrients. Their measurements tell us how much of each was in the sample. **Chlorophyll a** helps estimate how much algae is in the water. **Secchi depth** measures how far down a black-and-white disk remains visible. Algae, suspended sediment, and the natural color of the water can all affect that visibility. The map’s color scale describes relative readings. For example, a higher Secchi depth means the disk remained visible deeper in the water. [CHNEP Water Atlas program profile](https://chnep.wateratlas.usf.edu/programs/canalwatch/)

### What counts as a typical or high reading?

The table uses each active station’s latest available reading in the [December 6, 2026 Canalwatch map snapshot](/assets/canalwatch/stations.json), regardless of sample date. For measurements with several stations, **typical** means the span between the 25th and 75th percentiles, and **high** means above the 75th percentile. Tied readings can make the typical span a single value. Sample dates vary by station and measurement, so these are comparisons within the snapshot. To assess a change at your canal, compare readings from that station at similar times of year and, where applicable, similar tides.

| Parameter | Typical in this snapshot | High in this snapshot and what it can mean | Reference |
| --- | --- | --- | --- |
| **Total nitrogen (TN)** | 0.38–0.51 mg/L (33 stations) | **Above 0.51 mg/L.** More nitrogen overall can support excess algal growth when nitrogen limits growth. | [EPA estuarine nutrient guidance](https://www.epa.gov/sites/default/files/2018-10/documents/nutrient-criteria-manual-estuarine-coastal.pdf), [Florida estuary nutrient criteria](https://flrules.org/gateway/ruleNo.asp?id=62-302.532) |
| **Total Kjeldahl nitrogen (TKN)** | 0.28–0.50 mg/L (33 stations) | **Above 0.50 mg/L.** More nitrogen is present as organic nitrogen and ammonia combined. The combined result does not show how much was ammonia. | [USDA NRCS nitrogen definitions](https://directives.nrcs.usda.gov/sites/default/files2/1712930942/17157.pdf#page=12) |
| **Nitrate as nitrogen (NO₃–N)** | 0.06 mg/L (33 stations) | **Above 0.06 mg/L.** More nitrogen is present as nitrate, a dissolved nutrient algae can use. | [EPA estuarine nutrient guidance](https://www.epa.gov/sites/default/files/2018-10/documents/nutrient-criteria-manual-estuarine-coastal.pdf) |
| **Nitrate + nitrite as nitrogen (NO₃ + NO₂ as N)** | 0.10 mg/L (33 stations) | **Above 0.10 mg/L.** The combined concentration of nitrate and nitrite is higher. This measure already includes nitrate. | [USDA NRCS nitrogen definitions](https://directives.nrcs.usda.gov/sites/default/files2/1712930942/17157.pdf#page=12) |
| **Total phosphorus (TP)** | 0.04–0.10 mg/L (26 stations) | **Above 0.10 mg/L.** More phosphorus can support excess algal growth when phosphorus limits growth. | [EPA estuarine nutrient guidance](https://www.epa.gov/sites/default/files/2018-10/documents/nutrient-criteria-manual-estuarine-coastal.pdf), [Florida estuary nutrient criteria](https://flrules.org/gateway/ruleNo.asp?id=62-302.532) |
| **Chlorophyll a** | 1.1–1.9 µg/L (11 stations, latest readings from 2010–2019) | **Above 1.9 µg/L.** This generally suggests more suspended algae. Chlorophyll a alone cannot identify the algae or tell you whether toxins are present. | [EPA estuarine nutrient guidance](https://www.epa.gov/sites/default/files/2018-10/documents/nutrient-criteria-manual-estuarine-coastal.pdf) |
| **Secchi disk depth** | 2.75–4.50 ft (26 stations) | **Above 4.50 ft.** The disk stayed visible deeper, indicating greater water clarity. Low readings can reflect algae, suspended sediment, or natural water color. | [EPA estuarine nutrient guidance](https://www.epa.gov/sites/default/files/2018-10/documents/nutrient-criteria-manual-estuarine-coastal.pdf) |
| **Salinity** | 6–19 ppt (4 stations) | **Above 19 ppt.** The water is saltier than most readings in this small comparison. Tides and freshwater inflows can shift salinity. NOAA describes brackish estuarine waters as roughly 0.5–35 ppt. | [NOAA estuary guidance](https://oceanservice.noaa.gov/education/tutorial_estuaries/est01_whatis.html) |
| **Dissolved oxygen (DO)** | One station reading of 4.6 mg/L. A typical range requires more data. | A high concentration depends on temperature and salinity. Above **100% saturation**, water holds more oxygen than it would at equilibrium, which can happen during daytime photosynthesis. Low oxygen is usually the concern for aquatic life. | [EPA dissolved oxygen factsheet](https://www.epa.gov/system/files/documents/2021-07/parameter-factsheet_do.pdf), [Florida dissolved oxygen criteria](https://flrules.org/gateway/ruleNo.asp?id=62-302.533) |
| **Water temperature** | One station reading of 30 °C (86 °F). A typical range requires more data. | Compare warm readings with the same station and season. Warm water holds less dissolved oxygen, and abrupt warming can stress some aquatic organisms. | [USGS temperature and water](https://www.usgs.gov/water-science-school/science/temperature-and-water) |

For nutrients, **1 mg/L = 1,000 µg/L**. The table’s cutoffs describe the station readings. For a regulatory comparison, use Florida’s applicable waterbody criteria and required averaging periods. [Florida surface water quality standards](https://flrules.org/gateway/ChapterHome.asp?Chapter=62-302)

Interested in volunteering with the City’s program? Ask Canalwatch coordinator Harry Phillips about volunteer opportunities at [hphillips@capecoral.gov](mailto:hphillips@capecoral.gov) or (239) 574-0785, ext. 1742. [CHNEP Water Atlas volunteer information](https://chnep.wateratlas.usf.edu/programs/canalwatch/)

<details id="canalwatch-developer-notes">
  <summary>Developer notes and data sources</summary>
  <h3>Station inventory and measurement snapshot</h3>
  <p>The browser loads <a href="/assets/canalwatch/stations.json">stations.json</a>, a December 6, 2026 snapshot compiled from the <a href="https://gis.waterinstitute.usf.edu/arcgis/rest/services/Maps/CHNEPMaps_Data/MapServer/0" target="_blank" rel="noopener">Water Atlas ArcGIS station layer</a> and the Water Atlas station-level <code>SampleDetails</code> endpoint. The ArcGIS query requested GeoJSON in WGS 84 (<code>outSR=4326</code>). The snapshot stores station ID, waterbody name, latitude, longitude, and active status for 307 stations (36 active and 271 historical). Available active-station summaries include the parameter code, units, latest result and sample date, qualifier, sample count, and period-of-record minimum and maximum. Leaflet draws the station points over OpenStreetMap tiles.</p>
  <h3>Filters and marker classification</h3>
  <p>The map loads the selected measurement from the individual Water Atlas export. The default is total nitrogen in mg/L. The date menu and arrows use only days with readings for the measurement, recency filter, and station visibility settings. When a station has multiple readings for one day, its marker uses the median of the reported values. The station details and map CSV retain individual results and qualifiers. Alternate microgram-per-liter views of nutrients convert the source mg/L values by multiplying by 1,000.</p>
  <p>For <em>n</em> matching readings, the map sorts values and takes the nearest-rank cutoffs at <code>ceil(0.25 × n)</code>, <code>ceil(0.50 × n)</code>, and <code>ceil(0.75 × n)</code> using one-based ranks. A reading equal to a cutoff stays in the lower band. Tied cutoffs can leave a band empty. When you browse individual dates, the map keeps the overview cutoffs for the current measurement and filters so a given value keeps the same color. The ascending colors are <code>#16A34A</code>, <code>#EAB308</code>, <code>#DC2626</code>, and <code>#8B0000</code>. Missing readings use <code>#89949A</code>.</p>
  <h3>Station histories and CSV export</h3>
  <p>Selecting a station starts a Water Atlas Data Download API request using <code>CANALWATCH_WQ|&lt;station ID&gt;</code> and CHNEP site ID <code>14</code>. The browser calls <code>create</code>, looks up the station’s parameter IDs and period of record with <code>list</code>, sets that period with <code>update</code>, then calls <code>graph</code> with the request ID and selected parameter ID. The SVG chart plots the API’s aggregated <code>ResultValue</code> against <code>SampleDate</code>, sorts by date, and connects returned values across gaps without filling missing dates. The map’s recency filter applies to the map readings. The chart uses its own date controls. Station requests and chart results are cached in memory for the current page load.</p>
  <p>The chart CSV contains one row per plotted value for the selected station, measurement, and date range, including values that share a date. The map CSV contains one row per individual reading for the displayed station dates, including qualifiers, time, and depth where reported.</p>
  <p><a href="https://chnep.wateratlas.usf.edu/programs/canalwatch/" target="_blank" rel="noopener">Canalwatch program</a> · <a href="https://chnep.wateratlas.usf.edu/data-download/" target="_blank" rel="noopener">Water Atlas data download</a> · <a href="https://api.wateratlas.usf.edu/Docs" target="_blank" rel="noopener">Water Atlas API documentation</a></p>
</details>
