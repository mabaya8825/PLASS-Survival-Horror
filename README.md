# PLASS Survival Horror — Blackwater Hollow
An original single-chapter third-person browser game demo. No assets from any commercial game are included.
## Play
Autoplay begins on launch; select Manual or use movement controls to take over. WASD/arrows move, drag the scene to turn, Space fires in the facing direction, E collects, R reloads, H heals. On mobile, use the on-screen directional controls and buttons. Inventory pauses the expedition. Recover three relay fuses, then reach the north gate.
## Run locally
From the extracted folder: `python -m http.server 8000`, then open http://localhost:8000.
## GitHub Pages
Upload the files (not the containing ZIP) into the root of an empty GitHub repository; enable Pages from that branch/root. All references are relative. HTTPS enables the service worker and PWA install support on compatible browsers. The first successful online load caches the app for offline use. This demo is not published.
## Technology
Three.js r160.1 (MIT, license included), procedural original models, CSS HUD, client-side AI, no backend or external assets.
