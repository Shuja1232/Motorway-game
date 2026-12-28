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
- Three camera views
- **New:** rain toggle with animated rainfall and denser mist
- **New:** day/night lighting toggle
- Mobile-sized camera and weather controls

## Performance
The world is generated from lightweight Three.js geometry and instanced trees. This keeps the first version relatively small for iPhone/iPad. The quality selector changes renderer pixel ratio and shadows.

## 3D asset plan
The current vehicle bodies are procedural placeholders, not Toyota-licensed or photorealistic vehicle models. The next asset pass should add optimized GLB vehicles and Pakistani roadside props, then test them on iPhone/iPad before increasing detail.

Potential public-domain/CC0 sources to review before integrating:
- [Mint CC0 vehicle models](https://mint.gg/free-3d-car-models)
- [3DAssets.dev CC0 vehicle fleet](https://3dassets.dev/assets/car-park-and-road-vehicle-fleet-hot-hatch-6b2d198f)
- [Codelove CC0 GLB vehicle library](https://models.codelove.in/models/prototype-kit-vehicle/)

Only assets with clear redistribution terms should be committed. Large GLB files should be optimized and loaded on demand.

## Roadmap
1. Replace placeholder traffic/player cars with optimized, licensed GLB models.
2. Add more authentic M-2 interchanges, toll plaza lanes, fuel stations and rest-area layouts.
3. Improve vehicle handling, collisions, traffic lane changes and stopping/fuel interactions.
4. Add rain-wet road reflections and improve night lighting.
5. Test performance and touch controls on iPhone/iPad at each stage.

This is an evolving prototype; features and performance should be tested on the target device after each update.
