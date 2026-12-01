# أختام المحروسة — Style Guide

Every sprite, tile, scene piece and effect follows this page. It was derived from the game's best existing art: the HD characters in `js/art_hd.js` and the landmarks in `js/art_props.js`.

## Style sentence

**HD pixel art, sunlit Egypt.** Shapes are drawn in vector, then snapped to a pixel grid at the screen's density (alpha binarised, no soft edges on sprites). Shading is chunky and cel-like with distinct highlight and shadow shapes, not airbrush. Near objects get a selective outline tinted from their own colour. Far objects get no outline.

## Palette anchors

| Job | Name | Hex |
|---|---|---|
| Light & celebration (seals, UI frames, sun) | Pharaoh gold | `#e8b64c` / hi `#ffe39a` |
| Night, UI panels, ink & outlines | Kohl indigo | `#1a1230` / ink `#1b1028` |
| Sand, stone, warm ground | Desert sand | `#e9c98d` |
| Water, Nile, magic of the Nile element | Nile blue | `#2f86c0` |
| Faience accents, mystery, lore | Faience turquoise | `#3fc1b0` |
| Fabric, awnings, the warm accent | Lapis & carnelian | `#2c4fa8` / `#c0392b` |
| Text on panels | Papyrus cream | `#fbf1dc` |

## Semantic colour (never swap these)

- **Green** `#5cc66a`: health OK, correct answer.
- **Amber** `#e8b64c`: health warning, time, score, celebration.
- **Red** `#e0533d`: low health, danger.
- **Element colours:** Sun `#ffc94a`, Nile `#57b6ff`, Sand `#e8a263`, Shadow `#b07cff`, Tale `#e9e0cf`.
- **Purple/pink glow** `#ff5d9e` / `#c49bff` means the Eclipse Cult or corrupted magic, and nothing else.

## Lighting rules (one world, one sun)

1. **Shared warm undertone.** Every scene ends with a warm key-light wash from the top, a cool fill from the bottom, and a vignette (`drawLighting` in `world.js`, and the battle light pool).
2. **One light direction: the sun is top-left.**
   - Sprites get a rim light on the top and left edges and core shadow on the bottom and right (`U.outline`).
   - Battlers get a warm radial highlight at the top-left and a cool shadow at the bottom-right.
   - Landmarks are lit on their left faces (pyramids, pylons, towers).
   - **Cast shadows fall down and to the right** (`SK`, `SY` in `world.js`).
3. **Real value range.** At least three values per material: highlight plane, mid, and core shadow.
4. **Aerial perspective.** The farther back a scenery layer sits, the paler, hazier and less saturated it is (haze alpha per layer in `art_scene.js`). Far layers are unoutlined. Only the playfield and near layers get outlines.
5. **Code light grade.** A warm wash plus a vignette is applied over the composed scene. In battles, an extra soft light pool sits on the two combatants.

## Focal hierarchy

The playfield (the hero, NPCs, the foe) must be the brightest, highest-contrast thing on screen.
- Backgrounds stay calmer: they are hazed and darkened at the edges.
- If a background layer wins the squint test, dim the background. Never brighten the subject.

## Readability

Background and scenery layers never use shapes that gameplay treats as interactive.
- No NPC-like figures in backdrops.
- No plaque or sign shapes in backdrops.

Interactive things live only on the playfield.
