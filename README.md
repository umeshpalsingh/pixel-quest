# Pixel Quest

Open index.html in a modern browser. Keep the three JavaScript files in the same folder. The game needs no packages, build step or internet connection.

## Modes

**Start Game** begins a six-level platforming run. Collect coins, stomp slimes or strike them at close range, and reach the glowing portal. A flag marks the checkpoint. On even levels the portal leads to a boss arena. Boss encounters begin with four hearts. Losing a life resets your position and clears hazards while preserving the damage dealt to the boss.

**Boss Rush** puts you into all three fights in order with three shared lives. These runs unlock heroes but do not enter the campaign leaderboard.

## Heroes

Pip is available from the start. Defeating a boss in either mode unlocks a new hero. Equip the new hero after the fight or open Heroes on the title screen.

| Level | Boss | How to dodge | Reward |
| --- | --- | --- | --- |
| 2 | Moss King | Move off the marked spot and jump over the shockwaves. | Fern can jump a second time in midair. |
| 4 | Cinderclaw | Jump the charge and watch for a second fireball. | Flint swings faster and deals hits more frequently. |
| 6 | Nightwing | Stand between the star markers and evade the follow-up dive. | Luna launches a star with each attack. |

## Controls

| Action | Keyboard |
| --- | --- |
| Move or browse heroes | Left and right arrows or A and D |
| Jump | Space, W or up arrow |
| Attack | Hold X or J |
| Pause or return | P or Escape |
| Toggle sound | M |
| Fullscreen | F |

Touch controls appear on supported devices. Scores, unlocked heroes and your selection use local browser storage when available. Keep playing in the same browser at the same file path. Browser settings, clearing site data or moving the game may reset progress.

## Source

- index.html provides the canvas and button container.
- art.js draws character sprites, scenery and the pixel font.
- encounters.js manages boss fights, hero selection, abilities and unlocks.
- game.js runs the platforming loop, menus, procedural stages and Web Audio soundtrack.

