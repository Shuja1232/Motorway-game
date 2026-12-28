# M2 Safar — Pakistan Motorway Driving Game

A mobile-first Three.js driving prototype inspired by Pakistan's M-2 motorway, from Lahore towards Islamabad.

## Play
Open `m2-safar.html` in a browser or deploy this repository with Cloudflare Pages. The current game uses a procedural 3D world so it can run without downloading a large asset pack.

## Current features
- Lahore ↔ Islamabad route with named motorway locations and Urdu labels
- Touch controls for steering, accelerator and brake; keyboard controls also work
- Sedan, crossover and hatchback player choices
- AI traffic, buses and trucks
- Service areas, shops, fuel and roadside scenery
- Three exterior camera views plus a prototype cockpit/dashboard view
- Synthesized engine sound and dual-tone horn (no separate audio download)
- Toggleable headlights with forward spot beams and illuminated headlamp lenses
- Increased AI traffic count from 60 to 104 vehicles
- **New:** rain toggle with animated rainfall and denser mist
- **New:** day/night lighting toggle
- **New:** CC0 realistic sedan GLB (1.9 MB, embedded PBR textures) is requested from Mint's CDN for the Sedan choice and ordinary sedan traffic; procedural fallback remains if the CDN is unavailable. This is a generic sedan, not a Toyota/Corolla model.
- Mobile-sized camera and weather controls

## V2.2 mobile rendering update
- Disabled real-time shadow maps on mobile to address the large dark rectangular shadow artifact reported on iPhone.
- The sedan GLB is normalized to a 4.55 m length from its measured bounding box, with shadow casting/receiving disabled on the model.
- This update is committed to all three Pages entry files. It has not yet been verified on the user's iPhone; the live-device check is still required.

## Performance
The world is generated from lightweight Three.js geometry and instanced trees. This keeps the first version relatively small for iPhone/iPad. The quality selector changes renderer pixel ratio and shadows.

## 3D asset plan
The first external vehicle asset is now integrated: a generic CC0 realistic sedan GLB from Mint (not a Toyota/Corolla model). It is loaded on demand from Mint's CDN through Three.js r128 GLTFLoader, with the original procedural model retained as a fallback. Next: add distinct SUV/hatchback/bus/truck GLBs and then authentic Pakistani roadside props. The browser build still needs real iPhone/iPad testing.

Potential public-domain/CC0 sources to review before integrating:
- [Mint CC0 vehicle models](https://mint.gg/free-3d-car-models)
- [3DAssets.dev CC0 vehicle fleet](https://3dassets.dev/assets/car-park-and-road-vehicle-fleet-hot-hatch-6b2d198f)
- [Codelove CC0 GLB vehicle library](https://models.codelove.in/models/prototype-kit-vehicle/)

Only assets with clear redistribution terms should be committed. Large GLB files should be optimized and loaded on demand.

## Roadmap
1. Add distinct optimized GLB models for crossover, hatchback, bus and truck; validate the sedan GLB's orientation and scale on iPhone/iPad.
2. Add more authentic M-2 interchanges, toll plaza lanes, fuel stations and rest-area layouts.
3. Improve vehicle handling, collisions, traffic lane changes and stopping/fuel interactions.
4. Add rain-wet road reflections and improve night lighting.
5. Improve cockpit realism with model-specific interior geometry, mirrors and gauges; tune horn/engine audio.
6. Test performance, audio activation and touch controls on iPhone/iPad at each stage.

This is an evolving prototype; features and performance should be tested on the target device after each update.
