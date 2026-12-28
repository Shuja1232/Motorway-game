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
