# Sleigh Scramble

Santa’s gifts fell off the sleigh. Explore a snowy forest at night in this third-person 3D Christmas game. Collect all eight gifts and reach the glowing tree in the middle before the 90-second countdown ends.

## How to play

- Click **Play** or press **Enter** or **Space** to start.
- Move with **WASD** or the **arrow keys**. Hold **Shift** to run.
- Walk into gifts to collect them. The map shows gifts in gold, snowmen in red and the central tree as a triangle.
- Dodge the snowmen when they give chase. Each hit pushes you back and costs one of your three lives. You have two seconds of protection after a hit.
- Return to the tree with every gift to win. Running out of time or lives ends the run.
- Click **Play again** after a run or press **R** to restart at any time.

## Run locally

Use Node.js 22.12 or newer, npm and a browser with WebGL 2.

```sh
npm install
npm run dev
```

Open [localhost:5173](http://localhost:5173). Vite uses port 5173 exclusively. If the game is already running, open that address directly.

Run `npm run build` to create the static site in `dist/`.

## Models and settings

Place Tripo exports in [public/models/](public/models/README.md) as `player.glb`, `gift.glb`, `enemy.glb`, `tree.glb` or `goal.glb`. Reload during development or rebuild before deployment. Each missing file uses its built-in Three.js model. This checkout ships with the built-in models.

Edit [src/config.js](src/config.js) to tune the rules, layout, text, model heights and facing angles.

## Credits

- **Tripo** — 3D models exported to `public/models/` when supplied.
- **Codex** — game code and built-in Three.js models.
