# Environment upgrade
- Photo materials with normal maps: asphalt (markings and tyre wear), shoulders, fields, barrier, rock, walls.
- Photographic sky and HDR lighting; dimmed at night, greyed in rain.
- 3D trees (3 types, 2 detail levels) and leaf-cluster bushes, instanced in 500 m chunks.
- Continuous Salt Range heightfield.
- Guardrails, concrete median, solar lamps, power lines, contact shadows.
- Fixes: partly painted textures, per-dash draw calls, far traffic still drawn.
- three.js and loaders now bundled in vendor/.

## Tested (headless Chromium, software rendering)
JavaScript syntax; no page errors or HTTP 404s; start, Salt Range and service area renders (159-284 draw calls, 0.28-0.61 M triangles); throttle moves the car; night/rain flags apply.

## Not tested
iPhone/iPad frame rate and memory; night and rain appearance; touch controls; play/ and m2-safar.html in a browser; loading the external car models.

## Still missing
Detailed service-area, petrol station and shop models (walls only gained a concrete texture); new sign designs; grass tufts; drainage and embankments; KTX2 compression; real vehicle assets.

## Deploy
Upload every file including assets/ and vendor/. Serve over http(s); opening the file directly will not load textures.
