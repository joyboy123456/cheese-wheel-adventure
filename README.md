# Cheese Wheel Adventure 🧀

An original early 3D browser platformer created for Starfield Labs’ Ultimate AI Game Hackathon. Play for free: https://game.xmyin.com/ (alternative: https://cheese-wheel-adventure.joyboy488.chatgpt.site/).

## How to run
Download `cheese-wheel-source.zip`, extract it, change into the extracted directory, and run `python3 -m http.server 8080 --directory dist`. Open http://localhost:8080. The ZIP contains the complete runnable static build, Blender `.blend` project, generation script, exported GLB and local Three.js runtime with MIT license. The same complete runnable source is also available directly in this repository under dist/ and models/. Clone the repository and run the same local server command without extracting the ZIP.

## Controls
- Keyboard: A/Left arrow moves right, D/Right arrow moves left. Hold and release Space for a charged jump; Shift accelerates.
- Controller: left stick/D-pad (reversed), hold/release A to jump, RT or X boosts.
- Touch: on-screen reversed directions, boost, and charged jump, including multitouch.

Collect optional rings, cross nine platforms in three stages, reach the final flag; checkpoint respawns and restart are available.

## AI and technical workflow
The original mouse, cheese wheel and reversed-control mechanic were conceived and directed by Xinman Yin. OpenAI ChatGPT Dot / coding agent implemented the web game, designed the geometry generation and Blender Python script, created the animation logic and worked on validation. Blender 4.3.2 generated the original editable 3D character, geometric cheese holes, independent rig nodes and GLB. Three.js/WebGL render the game in-browser, with a small deterministic physics module and Web Audio synthesized effects. No external AI inference, account, API key or payment is required to play. No ElevenLabs assets were used in this early build; the Creator code is requested to explore original audio for further development. All characters and game scenes were created for this project; Three.js is MIT-licensed (license included). The initial prototype was built on 23 December 2026 during the event window. Physics simulation checked charged jump heights, movement reversal and a complete route; the published game was opened to verify actual 3D rendering. The game is an early prototype, not a claim of cross-device certification.
