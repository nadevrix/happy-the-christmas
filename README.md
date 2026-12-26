# Happy the Christmas

The toys went feral. Get the gifts back to the sleigh. Messily.

Happy the Christmas is a third-person 3D Christmas slasher with cartoon gore. Collect all eight gold-marked gifts and reach the sleigh beside the big tree. Choose a mode and a map on the title screen.

- **Carnage** gives you 90 seconds and three hearts. Both toy factions can hurt you, fight each other and steal weapon drops.
- **Training** keeps the controls on screen. Practice with harmless gingerbread cookies, unlimited time and the same weapon drops.

## How to play

- Click **Play** or press **Enter**. **Play again** keeps your mode and map.
- Move with **WASD** or the **arrow keys**. Hold **Shift** to run.
- Press **Space** to jump. Land on a toy to stomp it flat.
- Switch weapons with **1–4**. Face the toys and **left-click** or press **J** or **F** to attack. Chain kills within 2.6 seconds for a combo.
- In Carnage, plush toys and gingerbread men charge each other within six metres unless you are closer. Defeated toys respawn at the edge after four seconds. Only your own kills count toward the skull counter.
- In Carnage, each hit pushes you back, costs one heart and gives two seconds of protection. Sidestep or jump over red enemy shots.
- Walk into gifts to collect them. The map marks gifts in gold, plush enemies in red, gingerbread men in orange and the central tree with a triangle.
- Deliver all the gifts to win. Running out of time or lives ends a Carnage run.
- Click **Play again** after a run or press **R** to restart at any time.

The original eight-bar score starts with the first menu interaction. The glockenspiel, bass and sleigh bells speed up for the last ten seconds. Use the speaker in the top right to mute or restore both music and effects.

## Weapons

| Key | Weapon | Attack |
| --- | --- | --- |
| 1 | Candy Katana | Slash through nearby toys and split them in half. |
| 2 | Frozen Swordfish | Lunge, skewer a toy and fling it across the clearing. |
| 3 | Tree-Star Shuriken | Throw a spinning star that ricochets between up to three toys. |
| 4 | Gift Bomb | Lob a ticking present. Its 4.5 m blast launches toys and can knock you back. |

Every run starts with the Candy Katana. Watch for a **cyan ring** on the minimap. The first weapon gift lands a few seconds into play and another parachutes down about every eight seconds. Walk into the glowing parcel after it lands to equip it. These drops are separate from the eight gifts you deliver.

Face your target using the movement keys. The coloured ground cone shows reach and spread. Hold **left click**, **J** or **F** to fire. The HUD shows remaining ammunition. Switch back to your loaded weapon with **5**. A new drop replaces the previous gun and an empty gun switches you back to the katana.

| Drop | Ammo | Attack |
| --- | --- | --- |
| Snowball Gatling | 32 | Rapid fire out to 8.5 m. The closest toy shudders and breaks apart. |
| Nutcracker Shotgun | 7 | A wide 10 m blast sends pieces of every toy in the cone flying backwards. |
| Firework Bazooka | 4 | A rocket flies up to 25 m and launches toys within 4.9 m of its colourful explosion. |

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

The browser console exposes `window.game.state` (including mode, weapon, ammo and kills), `window.game.drops`, `window.game.player`, `window.game.begin()`, `window.game.jump()` and `window.game.attack()` for testing.

## Credits

- **Tripo** — plush player, plush enemies, central tree and snowman passenger from `trineo.glb`.
- **Codex** — game code, original Web Audio music and effects, and built-in Three.js models, including the sleigh beneath the snowman.
