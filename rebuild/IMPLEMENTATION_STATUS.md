# M2 Safar rebuild — implementation status

## Implemented in the current playable slice
- Continuous curved 3D motorway spline with two separated carriageways, shoulders and lane markings.
- Rolling Salt Range-style terrain and distant ridgelines.
- Roadside guardrails, posts, trees and Pakistani motorway direction boards.
- Traffic vehicles and a first-person driver camera with a basic dashboard/bonnet silhouette.
- Mobile touch steering, accelerator, brake and pause controls.
- Vite production build configured for relative asset paths.

## Not yet complete
- The terrain is procedural, not yet derived from surveyed M-2 elevation data.
- Vehicle cockpit and traffic models are placeholders, not an authentic Toyota Corolla GLi.
- No validated real-world physics, AI lane changing, weather, rain reflections or night lighting yet.
- A successful CI build is not proof of iPhone/iPad performance or visual fidelity.

Next milestones: replace placeholder car/cockpit with properly licensed detailed models, align a real Salt Range elevation slice, then tune driving physics and mobile performance.
