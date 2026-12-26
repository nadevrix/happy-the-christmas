# Slay Bells

The toys went feral. Get the gifts back to the sleigh. Messily.

Slay Bells is a third-person 3D Christmas slasher with cartoon gore. Collect all eight gifts and reach the sleigh beside the big tree before the 90-second countdown ends.

## How to play

- Choose a map, then click **Play** or press **Enter**. **Play again** keeps your last selection.
- Move with **WASD** or the **arrow keys**. Hold **Shift** to run.
- Press **Space** to jump. Land on a toy to stomp it flat.
- Switch weapons with **1–4**. Face the toys and **left-click** or press **J** or **F** to attack. Chain kills within 2.6 seconds for a combo.
- Plush toys and gingerbread men charge each other within six metres unless you are closer. Defeated toys respawn at the edge after four seconds. Only your own kills count toward the skull counter.
- Both factions chase you. Each hit pushes you back, costs one of three lives and gives two seconds of protection.
- Walk into gifts to collect them. The map marks gifts in gold, plush enemies in red, gingerbread men in orange and the central tree with a triangle.
- Deliver all the gifts to win. Running out of time or lives ends the run.
- Click **Play again** after a run or press **R** to restart at any time.

## Weapons

| Key | Weapon | Attack |
| --- | --- | --- |
| 1 | Candy Katana | Slash through nearby toys and split them in half. |
| 2 | Frozen Swordfish | Lunge, skewer a toy and fling it across the clearing. |
| 3 | Tree-Star Shuriken | Throw a spinning star that ricochets between up to three toys. |
| 4 | Gift Bomb | Lob a ticking present. Its 4.5 m blast launches toys and can knock you back. |

## Maps

- **Silent Night** is the original snowy forest under moonlight.
- **Frozen Lake** has fewer trees and slippery ice under a sunset sky. Start turning early.
- **Workshop on Fire** has 16 enemies, orange fog and rising embers.

## Run locally

Use Node.js 22.12 or newer, npm and a browser with WebGL 2.

```sh
npm install
npm run dev
```

Open [localhost:5173](http://localhost:5173). Vite uses port 5173 exclusively. If the game is already running, open that address directly.

Run `npm run build` to create the static site in `dist/`.

## Models and settings

Place Tripo exports in [public/models/](public/models/README.md) as `player.glb`, `gift.glb`, `enemy.glb`, `rival.glb`, `tree.glb`, `sleigh.glb` or `goal.glb`. Reload during development or rebuild before deployment. Each missing file uses its built-in Three.js model. Gingerbread men, gifts and forest pines use built-in models.

Edit [src/config.js](src/config.js) to tune the rules, layout, text, model heights and facing angles.

The browser console exposes `window.game.state.kills`, `window.game.player`, `window.game.begin()`, `window.game.jump()` and `window.game.attack()` for testing.

## Credits

- **Tripo** — plush player, plush enemies, central tree and snowman passenger from `trineo.glb`.
- **Codex** — game code and built-in Three.js models, including the sleigh beneath the snowman.
