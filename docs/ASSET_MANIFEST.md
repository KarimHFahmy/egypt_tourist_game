# Sprite manifest

Every visual element is its own procedurally drawn sprite. Nothing is AI-generated; the art lives in code, so git history is the backup of the "originals". This manifest is the source of truth, grouped by layer, back to front.

## Battle & title scenery (`js/art_scene.js`)

Before this pass, each battle background was one baked canvas with the skyline painted in. It is now composed at runtime from individual pieces placed by slot and hash.

| Layer | Scroll factor | Pieces (each its own sprite) |
|---|---|---|
| Sky | 0 | gradient per region, sun / moon with bloom, stars (night) |
| Clouds | 0.04 + self-drift | `cloud` ×4 variants |
| Far range (dominant) | 0.08–0.12 | `dune` (Giza, Siwa), `mesa` (Siwa), `theban` limestone cliffs (Luxor), `granite` peaks (Sinai, Aswan), `skyline` hazy towers (Capital), `domes` far skyline (Cairo), `sea` horizon + `pharos` (Alexandria), `hiero_wall` (tomb) |
| Near ridge | 0.20–0.35 | `dune`, `granite`, `rock_ridge`, `cairo_house` ×6, `glass_tower` ×5, `mudbrick` (Siwa), `pyramid` ×3 (Giza), `pylon`, `nubian` ×4, `column` (tomb) |
| Mid dressing | 0.45–0.6 | `palm` ×3, `acacia`, `minaret`, `obelisk`, `column`, `felucca`, `lamp`, `fanous`, `torch`, `balloon` (sky) |
| Ground plane | 0 (static) | perspective gradient, furrows, grit |
| Playfield | 1.0 | platforms, foe, hero, Meshmesh (`battle.js`) |
| Foreground whip | 1.7 | `frond`, `reeds`, `rockfg`: occasional, blurred, never interactive |

## Overworld (`js/world.js`, `js/art_*.js`)

| Layer | Pieces |
|---|---|
| Ground | ~30 tile types (`art_tiles.js`), neighbour-aware; painterly light patches; contact shadows |
| Shadows | one buffer: props + people, down-right (sun top-left), plus cloud shadows |
| Objects | ~50 props/landmarks (`art_props.js`), y-sorted with people |
| People | HD characters ×35 looks × 4 directions × 3 frames (`art_hd.js`), Meshmesh ×4 dirs × 2 frames |
| Foreground framing | `frond` / `lantern string` / `cobweb` corner pieces that crop off the screen edge, slight counter-parallax, blurred |
| Light grade | per-region wash, sun rays, bloom, vignette, tilt-shift |

## UI

Seal medallions ×7, item icons ×7, dialog portraits (rendered from the HD characters), framed panels in CSS.
