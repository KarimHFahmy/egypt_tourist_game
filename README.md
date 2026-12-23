# أختام المحروسة — *The Seals of Al-Mahrousa*

A retro, Game-Boy-Advance-style top-down RPG set across Egypt, written entirely in **Egyptian Arabic (عامية مصرية)**.
Walk the streets of old Cairo, solve the Sphinx's riddles, cross the Nile on a felucca, and battle spirits from Egyptian folklore and myth, from Cairo's alley ifrits and En-Naddaha up to Apophis, the serpent who swallows the sun.

> لعبة مغامرات بستايل ألعاب الجيم بوي القديمة، بتلف بيك مصر كلها: من خان الخليلي وباب زويلة، للأهرامات وأبو الهول والمتحف المصري الكبير، لإسكندرية وسيوة والأقصر وأسوان وسيناء، لحد البرج الأيقوني في العاصمة الإدارية.

## Play

**Play online:** https://karimhfahmy.github.io/egypt_tourist_game/ (English: add `?lang=en`). GitHub Pages serves the `docs/` folder on `main`. After changing the game, run `node tools/build.js` (it rebuilds `docs/`) and merge to `main`.

Open `index.html` in any modern browser. No build step or install is needed.
For a single file you can share, run `node tools/build.js` and open `dist/mahrousa.html`.

| Button | Keyboard | Phone |
|---|---|---|
| Move | Arrows / WASD | D-pad |
| أ (confirm / talk) | Z · Enter · Space | أ |
| ب (back / hold to run) | X · Esc · Shift | ب |
| Menu | M · C · Tab | القايمة |

**Language:** Egyptian Arabic by default. Switch to English from the title menu or the in-game menu, or open `index.html?lang=en`.

**Phone app:** on the live site, use *Add to Home Screen* (Safari's Share menu on iPhone, or Chrome's menu / install prompt on Android). It then opens fullscreen from its own icon and plays offline. The install files (`manifest.webmanifest`, `sw.js`, `icons/`) are added to the site build by `tools/build.js`.

The game saves to the browser (`localStorage`). To save, use the menu or sit at any café.

## The story

On the morning of a total solar eclipse, a box in your grandfather's Khan el-Khalili bazaar bursts open. **Seven seals of Ra** (the locks that held Apophis, the serpent of chaos) fly off across Egypt, and the spirits sealed with them escape.
Your grandfather gives you the **Eye of Horus** amulet. **Meshmesh**, his cat, turns out to be descended from Bastet and starts talking. Together you have to collect the seals before the **Eclipse Cult** does. The cult is led by **Azzam**, a tech tycoon who turned the Iconic Tower into a giant obelisk.

| # | Region | Landmark & seal | Guardian |
|---|---|---|---|
| 1 | Cairo | Bab Zuweila, Al-Muizz St., Khan el-Khalili, Al-Azhar | Ifrit of Bab Zuweila |
| 2 | Giza | Pyramids, Sphinx riddles, Grand Egyptian Museum | Priest of the Pyramid |
| 3 | Alexandria | Qaitbay Citadel (the Pharos site), Bibliotheca, Corniche & tram | The Bride of the Sea |
| 4 | Siwa | Shali fortress, Oracle of Amun, Cleopatra's Spring | Commander of Cambyses' lost army |
| 5 | Luxor | Karnak, Avenue of Sphinxes, Valley of the Kings, balloons | Shadow of Anubis |
| 6 | Aswan & Nubia | Nubian village, Abu Simbel sun alignment, Philae | Sobek |
| 7 | Sinai | St Catherine's, Mount Sinai, Dahab's Blue Hole | Djinn of the Blue Hole |
| ★ | New Capital | Iconic Tower, mosque & cathedral | Azzam, then Apophis |

Each landmark has a **plaque** with real history and the game's legend. Every spirit you meet goes into the **Book of Tales (دفتر الحكايات)** with its folklore.

## Systems

- Grid movement with Pokémon-style tall grass. Papyrus, halfa grass, haunted alleys and desert shrubs all trigger random encounters.
- Trainer battles: cult members spot you in their line of sight.
- Turn-based battles with 5 elements: **Sun > Shadow > Nile > Sand > Sun**, plus neutral *Tale*. Stat stages, crits, drain moves, items, and a cat that jumps in to help.
- Levels and new moves, plus one signature move per seal.
- **Spirit friends:** a freed spirit can come with you (up to 3, chosen in the Book of Tales). Each has its own call, once per battle: burns, curses, sleep, shields, healing (`D.calls` in `js/data.js`).
- **Meshmesh evolves:** street cat → temple cat (3 seals) → Bastet's form (7 seals), with a transformation scene, new looks, stronger help in battle and, at the end, one extra life per battle (`js/evolve.js`). Preview: `?map=siwa&seals=3&cat=0` or `?map=capital&seals=7&cat=0`.
- **Phone layout:** in portrait the world fills the screen and the controls float over it, only while walking. Menus, talk and battles are tapped directly (`G.resize` in `js/core.js`, `padState` in `js/main.js`). Menu → Graphics switches to a lighter mode; slow devices step down by themselves.
- **Current goal** at the bottom of the pause menu (`G.goal` in `js/story.js`).
- **Save codes** move a game between phones or browsers: menu → Save code, then "I have a save code" on the title screen.
- Shops (ful cart, kiosks), café healing (tea with mint, of course), feluccas between the Nile banks, and a microbus travel map of Egypt.
- Riddles and quizzes from the Sphinx, Hypatia and the Oracle.

## Graphics

The renderer uses an "HD-2D" approach: pixel art stays crisp, and lighting is layered on top at full screen resolution.
- **HD sprites.** Characters, Meshmesh and spirits are vector-drawn, then pixelated at the screen's own density. People differ in age, build, face, hair, beard, clothes and what they carry (`js/art_hd.js`, looks in `js/maps.js`), and their portraits talk and change expression with what they say (`G.art.moodOf`).
- **Depth.** Every building, landmark and person casts a soft shadow, and the ground gets contact shadows and painterly light patches.
- **Post-processing.** Each region has its own colour grade, plus drifting sun rays, bloom on lamps and torches, a vignette, and tilt-shift depth-of-field. Slow devices drop the heaviest effects automatically.
- **Battles.** High-resolution animated skies, textured platforms, glowing attack effects and impact rings.
- **Living streets** (`js/life.js`). A day passes in about 15 minutes of walking, from dawn to a night lit by lamps, stalls and floodlit monuments; battles happen at the same hour. Passers-by stroll about (they never block the way), palms bend in the wind, water flows and glints, and feet leave prints, dust and splashes. The capital stays under the eclipse. Preview any hour with `?map=giza&time=22`.
- **Battle animation.** Every fighter acts: wind-up and throw, lunge, recoil, dodge, cheer, and freed spirits melt into light. The camera follows the action and closes in on strong moves (`ANIM`, `pose`, `look` and `castAt` in `js/battle.js`). Camera moves, shake and hit pauses are off when the device asks for reduced motion.
- **Dialog portraits** for the whole cast.

## Language support

All ~870 game strings have English translations in `js/i18n_en.js`.
- Templates are tagged (`` tx`…${x}…` ``) so whole sentences translate with `{0}` placeholders.
- Text is translated at display time, so the language can be switched mid-game.
- English switches the UI to left-to-right and Western digits.
- Translation sources live in `tools/i18n/` (`en_*.txt`, numbered against `keys_v1.json`). Re-merge them with `node tools/i18n/merge.js js/i18n_en.js`.

## Promo videos

`media/mahrousa_ar.mp4` (2:08) and `media/mahrousa_en.mp4` (2:17) are LinkedIn trailers (1080×1350). In-game text auto-advances only after each line has been on screen long enough to read.
- They are rendered frame-perfectly by `tools/video/director.js`, which runs the game on a virtual clock and captures 30 fps.
- The soundtrack comes from `tools/video/music.js`, which renders the game's own chiptune engine offline.
- To rebuild: `node tools/video/director.js en frames_en`, then `node tools/video/music.js <lang>`, then encode with ffmpeg.

## Tech

Vanilla JavaScript and HTML5 Canvas with no dependencies. **Every pixel and every note is generated in code**:

- `js/art_tiles.js`: procedural, neighbour-aware ground tiles (shorelines, cliffs, curbs) and animated water.
- `js/art_props.js`: size, solid tiles and lights of every building, landmark and object.
- `js/art_build.js`: how they look: cut stone, worn plaster, ribbed domes, carved reliefs, mashrabiya, and windows that light up after dark (`lit()`).
- `js/art_sprites.js`: chibi characters built from a "look" (galabeya, hijab, tarboush, turban, shemagh…), auto-outlined.
- `js/art_spirits.js`: how the folklore spirits look: fur, scales, feathers, bandages, smoke.
- `js/art_battle.js`: lighting, outline and pixelation of the spirits, plus the battle backdrops.
- `js/audio.js`: a Web Audio chiptune sequencer that writes songs in the Egyptian maqamat (Hijaz, Kurd, Nahawand, Bayati) over darbuka *maqsoum* and *saidi* rhythms.
- `js/world.js`, `js/life.js`, `js/battle.js`, `js/ui.js`, `js/story.js`, `js/maps.js`: the engine, battles, the UI (DOM overlay for crisp Arabic text) and the story.

Debug shortcut: `index.html?map=luxor&lvl=20&seals=4` drops you straight into a map.
