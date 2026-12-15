# Pixel Quest

A browser platformer built in vanilla JavaScript with Canvas 2D and Web Audio. Collect coins, dodge or defeat slimes, and reach the portal in each of six procedurally generated stages.

## Play locally

Download or clone the repository and open `index.html` in a browser. Keep both JavaScript files beside it. No packages or build step are required.

| Action | Keyboard |
| --- | --- |
| Move | Left and right arrows or A and D |
| Jump | Space, W or up arrow |
| Attack | X or J |
| Pause | P or Escape |
| Toggle audio | M |
| Fullscreen | F |

Touch controls appear on supported devices. You can also jump on a slime to defeat it. The flag marks the checkpoint for the current stage.

## Source

- `index.html` contains the canvas, page styles and controls container.
- `art.js` draws the sprites, backgrounds, effects and bitmap lettering.
- `game.js` handles procedural generation, movement, collision detection, audio and menus.

The leaderboard keeps the top seven runs in browser local storage when available.
