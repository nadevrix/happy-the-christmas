# Slay Bells — notes for the coding agent

## The job

Codex Community Hackathon, Santa Cruz (Bolivia), today. The challenge, from the organizers:

> In teams of two, build a **3D video game inspired by Christmas**. Use **Codex** to develop the game and **Tripo** to create characters, objects or scenery. Story, genre and mechanics are free.

- **Hard deadline: handed in before 17:00 (Bolivia time).** Run `date` and plan for the time left. A small game that works beats a big one that does not.
- What is delivered is a **gameplay video of at most 2 minutes** plus a live demo. What matters is what shows on screen in the first seconds: a clear goal, things happening, Christmas everywhere, the Tripo models visible, a win and a lose.
- Answer the person in Spanish, short. Code, comments and on-screen text in English.

## Stack and layout

Vite + three.js, plain JavaScript modules, one static page. A Cloudflare Worker serves the build and a single Durable Object runs online rounds. No framework, no physics engine, no accounts.

- `src/config.js` : game text, local settings (time, lives, counts, speeds) and which model file plays each role. Mode and map presets, controls, weapons, supply drops, the original score and animation settings live here.
- Keep the other modules small with one job each and a one-line comment on top saying what each holds.
- `index.html`, `package.json`, `package-lock.json` and `vite.config.js` define the entry page, dependencies, strict port and GLB inventory.
- `wrangler.jsonc` defines static assets, the SQLite-backed Arena binding and round durations.
- `server/worker.js` handles /room, lobby timers, host selection and WebSocket broadcasts. `server/round.js` owns the roster, ring schedule, hearts, deaths and ranking.
- `src/net.js` is the standalone WebSocket client with clock sync and pose interpolation. See README's Online section for game integration.
- `server/test-room.mjs` tests three clients across two rounds with Node's global WebSocket.
- `src/main.js` starts the game and advances the simulation.
- `src/game.js` handles mode rules, controls, movement, jumps, stomps, toy duels, respawns and win/loss conditions.
- `src/stage.js` animates the cast and places the sleigh beside the tree. `src/camera.js` frames the action.
- `src/world.js`, `src/sky.js` and `src/forest.js` handle the clearing, weather and trees.
- `src/models.js` loads GLBs and selects fallbacks built with `src/shapes.js`, `src/characters.js`, `src/gingerbread.js` and `src/trees.js`.
- `src/cane.js` anchors the equipped weapon to the animated hand, limits its size and poses the menu candy cane.
- `src/weapons.js` builds all seven weapons. `src/attacks.js` handles melee targeting, ricochets and bombs.
- `src/drops.js` manages parachutes, pickup sites and enemy loadouts.
- `src/ranged.js` handles aiming, gunfire, rockets, fireworks and enemy projectiles.
- `src/stunts.js` animates clipped halves, flattened toys, launches, trails and explosions.
- `src/acting.js` builds toy weapons and animates the player and enemy poses.
- `src/gore.js` handles blood, splats and debris. `src/particles.js` handles pickup confetti and snow trails.
- `src/sound.js` manages the shared audio context, mute control and sound effects. `src/music.js` schedules the Web Audio loop and tempo changes.
- `src/ui.js` and `src/style.css` provide mode and map selection, menus, training controls, ammunition, combos and minimap.
- `public/models/` : the Tripo models (GLB). See its `README.md` for the file names.
- `README.md` : what the game is, how to play, how to run, credits (Tripo for the models, Codex for the code).

Keep this section true: when a file is added or changes its job, update the list.

## Tripo models

- Each role (`player`, `gift`, `enemy`, `rival`, `tree`, `goal`, `sleigh`, and any new one) looks for `public/models/<role>.glb`. If the file is missing the game uses a simple built-in shape for that role, so it always runs. Check that a file exists before loading it (the dev server answers a missing file with the HTML page).
- Every model is scaled to the height set in `config.js` and rested on the ground, whatever size it was exported at; a `turn` value rotates one that faces the wrong way. A rigged model plays its first animation.
- Tripo models are heavy. A role drawn many times (trees) must stay cheap: few copies or `THREE.InstancedMesh`.

## Run and check

```
npm run dev          # http://localhost:5173 . If the port already answers, the game is already running: do not start another
npm run build        # must pass before you say something is done
npx wrangler dev --port 8787 --var COUNTDOWN_SECONDS:3  # built game and local online room
node server/test-room.mjs  # second terminal, empty local room
node ../tools/look.mjs http://localhost:5173 --wait 3                  # the start screen
node ../tools/look.mjs http://localhost:5173 --click "Play" --wait 4   # in play
```

`look.mjs` opens the page in a hidden browser and prints the path of a small JPEG, the visible text and the console and network errors. **Open the image and look at it** after every visible change, and fix the errors before going on.

Expose `window.game` with at least `state` (phase, time, lives, what is left to collect, kills), `begin()`, `jump()`, `attack()` and `player`, so a run can be tested from the console.

## How to work with this little time

- Small steps, each one leaving the game playable.
- Spend the time where the video shows it: models in place and well sized, one mechanic that makes it this team's game, then juice (particles on pickup, a shake on hit, sounds made with the Web Audio API, a countdown that turns red).
- No secrets in the code.

## Before handing in

- `npm run build` passes and the console is clean.
- A run can be won and can be lost, and playing again works both times.
- `README.md` is complete.
