# Models

Drop the GLB files downloaded from Tripo here, named after their role. The game picks them up on reload; a role without a file uses a simple built-in shape.

| File | Role | Height in the game |
|---|---|---|
| `player.glb` | Playable plush (peluche1) | 1.8 m |
| `gift.glb` | Map gifts and parachute drops (regalo) | 0.9 m |
| `enemy.glb` | Plush faction (peluche2) | 2.0 m |
| `plush3.glb` | Plush fighter (peluche3) | 1.9 m |
| `llama.glb` | Llama fighter (la llama electrocutada) | 2.1 m |
| `saltena.glb` | Healing snack (la salteña viva) | 0.7 m |
| `rival.glb` | Gingerbread faction | 1.85 m |
| `tree.glb` | The forest (copied many times: keep it light) | 4.5 m |
| `goal.glb` | The big tree in the middle (arbol) | 9 m |
| `sleigh.glb` | Snowman passenger (trineo) on a built-in sleigh | 3 m |

The 3 m height includes the runners and passenger. Set `MODELS.sleigh.passenger` to `false` for a complete sleigh GLB.

Sizes and facing are set in `src/config.js` (`MODELS`), not in the file.

Tripo supplied the eight models listed with source names. They were simplified with glTF Transform and use 1024 px WebP textures.
