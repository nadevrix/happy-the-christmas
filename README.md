# Slay Bells

The toys went feral. Get the gifts back to the sleigh. Messily.

Slay Bells is a third-person 3D Christmas slasher with cartoon gore. Collect all eight gold-marked gifts and reach the sleigh beside the big tree. Choose a mode and a map on the title screen.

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

## Online

The Worker serves `dist/` and routes `/room` to one global Arena. The room and [standalone client](src/net.js) work independently. The game menu and Battle Royale simulation still need the integration below after the branches merge.

Build first, then start a local room with a short countdown.

```sh
npm run build
npx wrangler dev --port 8787 --var COUNTDOWN_SECONDS:3
```

Open [localhost:8787](http://localhost:8787) for the built game. With the room empty, run `node server/test-room.mjs` in another terminal. It uses three WebSockets across two rounds, including the 12-second results screen and a host disconnect. For a separate Vite frontend, set `VITE_ROOM_URL=ws://127.0.0.1:8787/room` before starting Vite. The default is the page's own host with `/room` and secure WebSockets on HTTPS.

For the team release, run `npm run build && npx wrangler deploy` from the merged project. Point the QR code at the published HTTPS home page. Wrangler applies the SQLite class migration from `wrangler.jsonc`. Live rounds last only as long as the room stays connected.

### Wire the game after merging

1. In `src/game.js`, import `{ connect } from './net.js'`. Inside `createGame`, keep one connection for the online menu selection. Route `ui.onPlay` and the Enter handler to the join function below. Keep local modes on `begin()`. Disable local restarts while connected. The callback names below are game hooks to implement.

   ```js
   let net
   function joinOnline(name) {
     if (net && net.phase !== 'closed') return
     net = connect(name)
     net.on('welcome', msg => {
       drawLobby(net.lobby)
       if (msg.late) loadRound(msg.round, true)
       if (msg.ranking) showResults(msg.ranking)
     })
     net.on('lobby', () => drawLobby(net.lobby))
     net.on('start', round => loadRound(round, false))
     net.on('host', ({ list }) => { if (net.isHost) restoreBots(list) })
     net.on('action', ({ id, action }) => replayAction(id, action.type, action.data))
     net.on('hit', ({ target, hp }) => setHearts(target, hp))
     net.on('death', ({ id, by, weapon, left }) => eliminate(id, by, weapon, left))
     net.on('end', ({ ranking }) => showResults(ranking))
     net.on('close', returnToMenu)
   }
   ```

2. In `src/ui.js`, show connected names using `textContent`. Show the clock from `Math.max(0, Math.ceil((net.lobby.endsAt - net.now()) / 1000))` when a deadline exists. Update it in the render loop even outside gameplay. The second player starts a 60-second countdown. Dropping below two cancels it. Everyone present at the deadline plays. During `playing`, lobby updates only refresh the roster. Late arrivals watch until the next `start`.

3. In `loadRound`, set the merged Battle Royale mode and `state.map = round.map` (currently index 0) before the map reset in `begin()`. Seed spawn and loot generation with `round.seed`. Assign slots in `[...round.players, ...round.bots]` order. Each fighter has `{ id, name, bot, hp, kills }`. Bind the local pawn by `net.id` and keep a map from fighter IDs to scene objects in `src/stage.js`. Hide fighters with zero hearts. For spectators, follow a living fighter and disable local input. The server adds bots up to 12 fighters and starts each with three hearts.

4. In `src/main.js`, expose an online frame hook from `createGame` and call it once after the fixed simulation steps, before `scene.update`. For a living local pawn, use the following call. The client limits pose traffic to about 12 updates per second.

   ```js
   const { x, y, z } = player.position
   net.sendState({
     x, y: y + state.height, z, ry: player.rotation.y, weapon: state.weapon,
     anim: state.air ? 'jump' : state.swing ? 'swing' : state.speed ? 'run' : 'idle',
     hp: state.lives,
   })
   ```

   For each remote, read `const p = net.interpolate(id)`. When present, apply `model.position.set(p.x, p.y, p.z)`, `model.rotation.y = p.ry`, weapon and animation. The client buffers `states` batches automatically. Only `net.isHost` runs bot AI and calls `net.sendBots(list)` with the same pose fields plus each bot's `id`. Keep running bots if the host's own pawn dies. On host transfer, restore living bots from the latest poses in `list` before the next simulation step.

5. In the online update, use `net.now()` for the round clock and linearly interpolate the two surrounding `round.ring` entries by `at` (server epoch milliseconds). Multiply their interpolated `radius` by the arena radius. At a blizzard damage tick, the controller of each exposed fighter calls `net.reportHit({ target: id, by: id, dmg: 1, weapon: 'ring' })`.

6. In `attack()`, `src/ranged.js` and `src/drops.js`, call `net.sendAction('swing', { weapon }, id)`, `net.sendAction('shot', { weapon, x, y, z, ry }, id)` or `net.sendAction('pickup', { dropId, weapon }, id)` when the local fighter or a hosted bot acts. Replay remote effects once. For melee, projectile, stomp and bot collisions, only the attacker's controller calls `net.reportHit({ target: victimId, by: attackerId, dmg: 1, weapon })`. The server checks ownership and applies damage. Clients determine collisions. Update hearts on `hit` and trigger kill effects, placement and spectator mode on `death`. Disable local respawns, gift victories and local timeout endings online.

7. On `end`, stop simulation and show `ranking` in place order. The last fighter wins. At `ROUND_SECONDS` (default 240), survivors rank by hearts, kills, then roster order. After 12 seconds the room returns to `waiting` or `countdown` automatically. Keep the socket open for replay. Call `net.close()` when leaving online mode. Each `net.on` returns an unsubscribe function.

## Models and settings

Place Tripo exports in [public/models/](public/models/README.md) as `player.glb`, `gift.glb`, `enemy.glb`, `rival.glb`, `tree.glb`, `sleigh.glb` or `goal.glb`. Reload during development or rebuild before deployment. Each missing file uses its built-in Three.js model. Gingerbread men, gifts and forest pines use built-in models.

Edit [src/config.js](src/config.js) to tune the rules, layout, text, model heights and facing angles.

The browser console exposes `window.game.state` (including mode, weapon, ammo and kills), `window.game.drops`, `window.game.player`, `window.game.begin()`, `window.game.jump()` and `window.game.attack()` for testing.

## Credits

- **Tripo** — plush player, plush enemies, central tree and snowman passenger from `trineo.glb`.
- **Codex** — game code, original Web Audio music and effects, and built-in Three.js models, including the sleigh beneath the snowman.
