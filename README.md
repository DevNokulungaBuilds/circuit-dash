# Circuit Dash

A neon endless runner built with vanilla JavaScript and the HTML5 Canvas API. Dodge circuit components as they scroll toward you on a glowing trace line — speed increases the longer you survive.

## Play

Open `index.html` in any modern browser. No build step, no dependencies.

## Controls

| Key | Action |
|-----|--------|
| Space / Tap | Jump |
| Down Arrow | Slide |

## How It Works

- **Rendering** — everything is drawn per-frame on a single `<canvas>` using `requestAnimationFrame`, no libraries.
- **Procedural generation** — obstacles spawn with randomized gaps that shrink as speed increases, so difficulty scales naturally instead of using fixed levels.
- **Collision detection** — simple AABB (axis-aligned bounding box) checks, adjusted dynamically when the player is sliding vs. jumping.
- **Persistence** — high score is saved with `localStorage`, so it survives page reloads.
- **Obstacle types** — resistors and capacitors (jump over), low bars (slide under) — each with distinct hitboxes and neon-styled rendering.

## Why This Project

Built as a smaller, faster-paced counterpart to [Escape the Maze](https://github.com/DevNokulungaBuilds/escape-the-maize) — that project is 3D/WebGL with hand-written shaders; this one is 2D Canvas with procedural difficulty scaling. Different technique, same goal: understanding what's happening under the hood instead of relying on a game engine.

## Possible Improvements

- Additional obstacle patterns and combo scoring
- Sound effects
- Mobile touch controls for sliding (currently jump-only on touch)
