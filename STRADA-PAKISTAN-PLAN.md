# STRADA → M2 Safar: Pakistan motorway conversion

This branch is the isolated conversion workspace for M2 Safar. The existing `main`, `rebuild`, and backup branches remain untouched.

## Product target

A full-length, immersive Pakistani motorway journey that preserves the STRADA source game's visual quality, vehicle simulation, camera system, weather, traffic, touch controls, adaptive graphics and streamed-world architecture. The first player vehicle target is a Toyota Corolla GLi 2018.

This is not a reskin-only exercise. Route geometry, terrain, water, bridges, roadside assets, signs, service areas, traffic fleet, vehicle data and driving calibration must be adapted as one coherent world.

## Source and licence

- Upstream source: https://github.com/Leonxlnx/Strada
- Upstream game: https://strada-passo-sera.lexn8.chatgpt.site/
- Upstream source is MIT licensed. Preserve the upstream copyright and permission notice in substantial copies or distributions.
- Preserve the separate Three.js and QR-code licence notices.
- Do not copy external film/music tracks or private multiplayer host credentials.
- Keep an upstream attribution and asset/licence inventory in this repository.

## Preserve from STRADA

- Three.js renderer, lighting, reflections, weather and fidelity profiles.
- Chunked landscape worker / streaming approach.
- Road and terrain sampling architecture.
- 120 Hz vehicle simulation, chassis, suspension, tyre grip, damage and contact handling.
- Traffic simulation, cameras, cockpit/instrument rendering, touch controls, audio and settings.
- Existing mobile graphics budgets and adaptive resolution. Do not silently lower the visual target to make a conversion appear complete.

## Pakistan world requirements

### Route and geography

Build a surveyed, route-data-driven M-2 corridor from Lahore to Islamabad. Do not invent river crossings or landmark positions. Record source, coordinates, chainage, elevation and confidence for every major feature.

Include the actual motorway corridor's changing landscapes: Lahore-side plains and agricultural land; river and drainage crossings where verified; bridges and interchanges; Sukheki and Bhera areas; the Salt Range climb, cuttings and tunnels; Kallar Kahar and its lake landscape; Balkasar / Chakri corridor; Soan River crossing and Islamabad approach where verified.

Use elevation data and mapped road alignment to create real grades, curves, embankments, cuttings, viaducts, underpasses and tunnels. The road surface, terrain, bridges, banks and water must meet without floating edges or visible seams.

### Rivers, lakes and water

Water is a first-class environment system, not a blue plane. Build verified rivers, streams, nullahs, lakes and seasonal channels with banks, depth, flow direction, shoreline terrain, bridge piers, reflections and water-level transitions. Do not label a stream as a major river. The Ravi, Soan and Kallar Kahar Lake are initial research targets; verify the exact M-2 crossing geometry and route relationship before placement.

### Motorway facilities and roadside life

- Realistic M-Tag / toll plazas, interchanges, lane gantries and Pakistani motorway signs.
- Service/rest areas with parking, fuel stations, restaurant buildings, washrooms, lighting, canopies, landscaped islands and access roads.
- Emergency bays, police / motorway patrol presence, SOS signage, kilometer markers, speed limits and direction boards.
- Pakistani trucks, buses, trailers, vans, SUVs, sedans and motorcycles where legally/physically appropriate for the route.
- Agricultural fields, villages in the distance, trees, power lines, rocky slopes, road cuttings, retaining walls, fences and guardrails.

Facilities should be placed at verified real locations where possible. Clearly mark any fictional filler facilities as fictional until surveyed.

## Vehicle and gameplay target

- First player vehicle: Toyota Corolla GLi 2018, with a proper exterior, interior, cockpit instruments, mirrors, lights and wheel geometry.
- Calibrate acceleration, braking, steering ratio, suspension, tyres, mass, gears and engine response against plausible GLi specifications and real-world behaviour.
- Retain STRADA's camera views, traffic, damage, weather, day/night, sound and touch-control options.
- Add a full motorway trip mode with route progress, next facility, distance remaining, speed limits and optional navigation.
- iPad/iPhone landscape controls must support multi-touch, cancellation/release safety, resize and orientation changes.

## Implementation gates

1. **Source audit and clean import** — map upstream modules, generated assets, build pipeline and licence inventory. Do not rewrite the engine before understanding dependencies.
2. **Runnable upstream baseline** — import/build the unmodified upstream game on this isolated branch and verify its local and GitHub Pages build. Preserve the original baseline commit.
3. **Pakistan route data** — establish sourced alignment, elevation, landmarks, water crossings and facilities; add route verification tests.
4. **One representative M-2 vertical slice** — implement a coherent section with plains-to-hills transition, one verified water crossing, one bridge, one service area, signs and traffic. Preserve STRADA fidelity and driving feel.
5. **Corolla GLi integration** — add model, cockpit, sound/vehicle data and calibration; test all cameras and controls.
6. **Expand the full M-2** — add the remaining verified corridor, facilities, traffic variety and weather/night variants.
7. **Mobile performance and QA** — measure on the user's iPad/iPhone. A successful desktop build is not proof of mobile performance.

## Acceptance criteria

- Upstream baseline remains reproducible.
- Build and upstream tests pass after each meaningful migration.
- No missing assets, broken imports, route discontinuities, floating bridge decks, disconnected water banks or unverified landmark claims.
- Touch controls never stick after pointer cancellation, tab switching or device rotation.
- Graphics profiles remain available; adaptive resolution is used for performance rather than deleting detail.
- Real device frame rate, loading time and memory are measured before declaring the iPad version complete.
- Main M2 Safar game is not replaced until the user approves a tested conversion.

## Current status

Latest verified import/build run: https://github.com/Shuja1232/Motorway-game/actions/runs/52378924644

- [x] Created isolated `strada-pakistan` branch from the current `main`.
- [x] Confirmed upstream MIT and separate Three.js licence notices.
- [x] Audited upstream route, terrain, landscape streaming, renderer, fidelity profiles, chassis and vehicle simulation entry points.
- [x] Import the upstream application, tests, tools, editable art sources, public runtime assets, server source and licences into `strada-engine/` (468 files; about 145.7 MB). Promotional media and separately licensed film soundtrack MP3s are excluded.
- [x] Install dependencies, run the upstream test suite (394 tests passed), and build the unmodified upstream baseline successfully on GitHub Actions.
- [x] Complete a first sourced M-2 geography pass: Ravi River bridge, Salt Range/Kallar Kahar, five service areas and provisional chainages are documented in `strada-engine/data/pakistan/`.
- [x] Compile the first connected OSM survey into two separate M-2 carriageway polylines: 82 ways each, about 119 km each, 1,147 / 1,152 points, with opposing endpoints aligned within 13–14 m. This was the first survey milestone; it was superseded by the extended 350.1 km connected survey recorded below.\n- [x] Fetch 477 terrain-elevation samples at 250 m spacing from the Copernicus DEM 2021 GLO-90 (90 m) via Open-Meteo; source attribution is stored with the data.\n- [x] Add automated topology, coordinate-range, endpoint-alignment and DEM-profile tests; the survey workflow passed these tests.\n- [ ] Convert the surveyed GPS/elevation data into STRADA's streamed 3D road and terrain packets, then add verified bridges, water crossings, interchanges and service areas.\n- [ ] Extend the OSM/DEM survey to the remaining M-2 corridor and reconcile route length and official kilometre markers before replacing the live route.


## Surveyed M-2 road-surface generation (2026-12-29)

- Added `strada-engine/src/m2-road.js`, a renderer-neutral geometry builder using the two independently surveyed OSM carriageways and Copernicus elevation adapter.
- Builds a continuous three-lane surface per direction (3 × 3.75 m lanes) with 1.5 m outer shoulders, lane divider dashes, and continuous edge paint.
- Mesh output is chunk-friendly data (typed positions, UVs, indices, stations) and is kept separate from STRADA's Italian route/renderer until the integration boundary is validated.
- Added `strada-engine/tests/m2-road.test.js` for surface continuity, carriageway separation, station endpoints, finite vertices, and invalid input handling.
- Updated `.github/workflows/survey-m2.yml` so M-2 route/mesh changes run the adapter + mesh tests, full upstream test suite, and production build.
- **Not yet playable:** this is the M-2 road geometry generator, not yet connected to `Renderer.stream()` / `Landscape` / `Drive`. At this historical milestone the OSM survey covered about 119 km; the extended 350.1 km survey and renderer integration are recorded below. Keep the Italian route as the default and do not publish this as a Pakistan build until the integration and coverage checks pass.


## Renderer-streaming road geometry and travel direction (2026-12-29)

- The M-2 mesh generator now supports bounded station intervals, so the renderer can request individual 80 m chunks instead of allocating the entire surveyed segment at once.
- Lane paint is emitted as real 11 cm-wide geometry, not coincident zero-width vertex pairs. Asphalt and paint triangle winding is covered by upward-facing normal tests.
- Added direction-aware sampling for both journeys. The OSM compiler normalizes both carriageway polylines from Lahore toward Islamabad; `sampleM2Travel` reverses chainage and heading for Islamabad-to-Lahore driving.
- CI confirmed a full upstream STRADA test suite and production build passed on commit `99a5b0c2` (before the additional winding/direction assertions). Newer geometry and direction assertions are being re-run after the lane-paint width correction.
- Still not connected to the live renderer/Drive; this is a validated geometry and route-data layer, not a playable Pakistan build.


## CI reliability improvement

- Split deterministic code validation into `.github/workflows/validate-m2.yml`; it runs M-2 tests, the complete STRADA test suite, and the production build without contacting Overpass.
- Kept the external OSM refresh in `.github/workflows/survey-m2.yml`, triggered only by survey-tool changes. This prevents a temporary Overpass 504 from blocking ordinary geometry/code validation.
- Latest mesh work now includes real-width paint ribbons and an upward-facing triangle assertion. The dedicated validation run is in progress.


## Three.js hand-off layer

- Added `strada-engine/src/m2-road-three.js` to convert a bounded M-2 mesh packet into disposable Three.js `BufferGeometry` objects for asphalt and lane paint, including computed normals and bounding spheres.
- This keeps the route/mesh generator renderer-neutral while giving the STRADA renderer a direct geometry hand-off. The adapter is tested; it has not yet been attached to `Renderer.stream()`.


## First Pakistan route build and renderer pipeline milestone

- Added `route-pakistan.js` as an isolated, API-compatible M-2 route provider. It is explicitly limited to the currently surveyed ~350.1 km and does not claim the full 367 km advisory distance.
- Added a Vite alias/build target (`npm run build:pakistan`) so the Pakistan route can be built separately without replacing the Italian default.
- The Pakistan route provider now drives the existing route API (heading, grade, elevation, road points, terrain queries, route length and sectors) from the surveyed M-2 centreline and Copernicus profile.
- The STRADA road-data/corridor pipeline now switches to the M-2 three-lane asphalt geometry and M-2-specific asphalt shader when `M2_ROUTE` is active. The original two-lane shader and road path remain the default.
- Main route loading text and local save key are separated for Pakistan mode.
- CI passed on commit `23890611`: all 356 upstream STRADA tests, all M-2/route adapter tests, the default production build, and the isolated Pakistan production build.
- The latest follow-up optimization lets streamed runtime chunks omit unused separate paint buffers because lane markings are rendered by the M-2 shader. That optimization is awaiting the next validation run.
- Still outstanding before a public playable preview: successful browser smoke test, Pakistani vehicle/traffic liveries and models, in-world service-area slip roads/buildings/facilities, verified signs/bridges/water crossings, and reconciliation of the remaining ~16.9 km between the mapped 350.1 km and NHMP's provisional 367 km advisory length.


## Full-corridor OSM extension attempt (2026-12-29)

- Expanded the OSM query westward to include the Islamabad end; the query now returns 357 M-2 motorway ways / 8,926 geometry points.
- The connected-component compiler successfully reconstructed two independent carriageways, each approximately 350 km long (176 and 175 ways), with Lahore and far-end carriageway endpoint separations of 13 m and 16 m.
- The resulting 1,402-point elevation request was rate-limited by Open-Meteo after the first 600 samples (HTTP 429), so the new route/elevation pair has not yet been committed as the active game dataset.
- Increased DEM retry backoff and added a delay between batches; survey refreshes are now serialized to avoid concurrent duplicate requests.
- The previous ~119 km dataset remains active until the extended route and matching elevation profile both validate and commit. Official advisory length and OSM chainage still need reconciliation before calling the corridor complete.


## Pakistani motorway facilities data

- Added `strada-engine/data/pakistan/m2-service-areas.json` with the five named M-2 service areas: Sukheki, Sial Mor, Bhera, Kallar Kahar and Chakri.
- Each entry includes an approximate chainage, both carriageway directions, and a gameplay facility target (fuel, parking, restaurants, mosque, washrooms and workshop).
- Exposed the inventory as `M2_SERVICE_AREAS` from the Pakistan route module and added tests for its order, dual-side coverage and approximate status.
- These are route-planning anchors, not yet rendered facilities; exact slip-road footprints and current tenant/facility details remain to be verified before modeling.


## Pakistan-mode gameplay integration and UI isolation

- Opposing traffic now uses the second independently surveyed carriageway at matching Lahore-to-Islamabad chainage, with reversed heading, grade and banking for Islamabad-to-Lahore traffic.
- Traffic uses local right-hand lane coordinates on both carriageways. Overtaking/following logic ignores the physically separated opposing stream; vehicle collision checks do not treat the median as a shared lane.
- Both carriageways are included in the road reflection clipping data.
- Pakistan mode now displays Pakistan M-2 route labels and the dynamic surveyed distance/sector count instead of the Italian 24 km / Passo Sera route labels. Italian scenic-start shortcuts are hidden in Pakistan mode.
- Journey bookmarks, sector records, ghost replays, photo-plate state and general settings use separate Pakistan keys; the original STRADA profile remains isolated.
- The latest validation run `52389893943` passed the dedicated M-2 tests, full upstream test suite, default STRADA build and isolated Pakistan build.
- The extended ~350 km OSM + elevation dataset has been generated and passed route tests/full upstream tests/default build once, but that survey run's push raced with code commits. The survey workflow now rebases before pushing and archives the generated JSON files as a recovery artifact. A fresh serialized survey is running.


## Extended route dataset committed

- The rebase-enabled survey workflow completed successfully on 2026-12-29 and committed the 350.1 km connected dual-carriageway geometry plus the matching Copernicus GLO-90 elevation profile to `strada-pakistan`.
- Measured carriageway lengths: 350,122 m and 350,113 m. The matched elevation coverage is 350,113 m with 1,402 samples.
- The mapped endpoint is approximately 33.5911088 N, 72.8694744 E near Thalian / Islamabad approach. The game route remains bounded at this surveyed endpoint.
- Updated `m2-corridor.json` to distinguish the NHMP 367 km provisional advisory length from the 350.1 km OSM-measured dataset; the ~16.9 km discrepancy is explicitly unresolved.
- The latest validation workflow is being rerun against the newly committed 350 km data and the route-map changes.


## Long-route replay and route-map corrections

- Updated the route map to profile the full active route length, scale its elevation chart to the actual route elevation range, and mark the five approximate service areas.
- Replaced the original fixed 24 km / 4 km marker assumptions with the active route length and dynamic 20 km sectors.
- Fixed the inherited ghost replay codec for long routes: the original 24-bit centimetre field could only represent about 167.8 km. Pakistan mode now stores 3 cm distance units and a 10 m route tag while preserving the original 16-byte sample size; original STRADA replay format remains unchanged.
- Added tests for 350 km replay distance encoding and route-length validation.
- Added a headless Chromium smoke test to load the actual Pakistan build with software WebGL, wait for the game-ready state, check the Pakistan route label, and archive a screenshot artifact for inspection.


## Status correction — extended route and traffic integration

The earlier 119 km statements above describe the initial survey milestone only. The active branch now contains the extended, validated 350.1 km dual-carriageway dataset. Opposing traffic placement is already wired to the second surveyed carriageway with reversed heading, grade and banking; it is no longer an outstanding item. The five service areas are presently represented in the route map and route-sector labels, not yet as fully modeled in-world rest-stop complexes. The current validation run has passed route/mesh tests, all upstream tests and both production builds; its Chromium browser smoke test is the remaining gate.


## Runtime startup fixes and route-specific feature isolation

- Browser testing traced the first renderer crash to the upstream sign glyph table: lower-case Pakistani place names were not in its glyph map, and the layout reducer destructured an undefined glyph. The sign renderer now normalizes Unicode text, supports the full A–Z alphabet plus route punctuation, and safely falls back for unknown characters. Regression tests cover Lahore, Sukheki, Sial Mor, Bhera, Kallar Kahar, Salt Range, Chakri, Islamabad and M-2.
- The next runtime pass identified that the upstream Italian bridge, tunnel and ridge surveys cannot be paired with empty Pakistan route feature inventories. Pakistan mode now uses empty, safe scene roots for those features rather than loading mismatched Italian survey files.
- Italian lake/basin, village, cableway, fort, port, waterfall, observatory and river/coast geometry are also disabled in Pakistan mode until their Pakistan replacements are surveyed. Generic vegetation/terrain layers and the cockpit remain available.
- Exact Ravi bridge, Kallar Kahar Lake, other waterway crossings, service-area buildings and Pakistani traffic models remain to be implemented from verified sources; no Italian structure is being passed off as a Pakistan feature.
- The latest validation is rerunning the headless Chromium smoke test after these changes.
