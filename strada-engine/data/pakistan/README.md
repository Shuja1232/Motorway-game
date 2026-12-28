# M-2 corridor research — first verified pass

This is a route-data research note, not a finished 3D route. Structured working data lives in `data/pakistan/m2-corridor.json`.

## Confirmed geography

- The M-2 crosses the Ravi River near Lahore. A Punjab Environmental Protection Department document explicitly identifies the M-2 Motorway Bridge over the Ravi.
- The M-2 passes through the Salt Range around Kallar Kahar.
- Five full service-area locations are identified on both sides: Sukheki, Sial Mor, Bhera, Kallar Kahar and Chakri.
- A contractor portfolio reports eight river/drain bridges and 24 other concrete structures on the M-2 project. Their individual locations must still be identified before building them.

## Provisional chainages

An OSRM/OpenStreetMap-based travel guide reports approximate distances from Ravi Toll Plaza:
- Sukheki: 87 km
- Sial Mor: 131 km
- Bhera: 192 km
- Kallar Kahar: 236 km
- Chakri: 311 km

These are useful initial navigation markers, not official kilometre-board positions. Each must be reconciled against the actual OSM motorway centreline and official signage.

## Important correction: do not invent rivers

The Ravi is a confirmed M-2 river crossing. The Soan River must not be added as an M-2 bridge just because it is a major river in the wider Potohar region; no reliable evidence has yet established a Soan crossing on this M-2 alignment. The Soan bridge projects found in initial research refer to other roads. Minor streams, nullahs and drains will be included only after geospatial verification.

## Length discrepancy

Sources disagree on total route length: NHMP's current travel advisory describes the M-2 as 367 km; other sources report 357 km or 375 km. The final in-game route length will be measured from the selected official/OSM centreline and reconciled with kilometre markers, rather than hard-coding one unqualified figure.

## Next geospatial work

1. Obtain the M-2 centreline and all nearby waterway/bridge features from OpenStreetMap.
2. Obtain elevation samples or a DEM for the route corridor.
3. Identify the Ravi bridge footprint, every mapped stream/drain crossing, interchanges and both carriageway service-area footprints.
4. Build a route station table with coordinates, chainage, elevation, feature type, source and confidence.
5. Only then generate the new road/terrain path and replace the Italian fictional route.

## Sources

- NHMP current M-2 advisory: https://nhmp.gov.pk/travel-advisory?road=M-2
- Punjab EPD, Ravi River training works EIA (identifies the M-2 Motorway Bridge over the Ravi): https://epd.punjab.gov.pk/system/files/2025%2036.pdf
- Approximate service-area chainages (OSRM/OSM-based): https://explorepakistan.live/destinations/guides/best-rest-areas-on-pakistan-motorways
- FWO service-area list: https://fwosmartmotorways.com/m2.php
- M-2 bridge inventory (contractor portfolio): https://acl.com.pk/portfolio-item/pakistan-motorway-m-2/


## Current machine-readable corridor dataset (2026-12-29)

The first end-to-end connected OSM survey is now committed:

- 357 OSM motorway ways and 8,926 source geometry points were collected inside the expanded Lahore–Islamabad search bounds.
- Two independent carriageway polylines are compiled, approximately 350,122 m and 350,113 m long.
- Each carriageway retains 4,192 / 4,273 surveyed points, respectively.
- A 1,402-point Copernicus DEM 2021 GLO-90 elevation profile covers 350,113 m.
- The surveyed end is at approximately 33.5911 N, 72.8694 E (Thalian / Islamabad approach), not an invented extension to Islamabad city.
- The route engine uses the shorter matched route/elevation coverage, so it cannot drive beyond the DEM-backed survey.

The measured OSM chainage is about 350.1 km, while NHMP's current advisory reports 367 km. This ~17 km difference remains unresolved. It may reflect differences in official start/end chainage or missing OSM geometry; do not stretch or extrapolate the route to hide it. The game currently models the surveyed 350.1 km and labels the end as the surveyed M-2 segment until the discrepancy is reconciled.

## Still not modeled as confirmed geometry

The route dataset does not yet include exact Ravi bridge station, Salt Range/Kallar Kahar terrain footprint, the eight reported river/drain bridges, stream/nullah crossings, or service-area slip-road polygons. The five service-area chainages in `m2-service-areas.json` remain approximate navigation anchors. Those features must be surveyed before being represented as exact real-world structures.


The current DEM profile ranges from 187 m to 836 m above sea level. Its highest sample is at approximately 234.5 km, close to the Kallar Kahar / Salt Range section. This is a DEM-derived terrain high point, not a surveyed boundary for the Salt Range feature.
