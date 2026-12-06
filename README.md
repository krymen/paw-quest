# Paw Quest · Unit 2 · Animal World

A playful, phone-first English revision game for a 9-year-old preparing for the Unit 2
"Animal World" test: body parts, animal groups, *It's got… / It hasn't got…*,
*Has it got…? Yes, it has. / No, it hasn't.* and *Is it a…? Yes, it is. / No, it isn't.*
Tiger is your guide; every correct answer earns a ⭐ and every 5 stars unlocks an animal sticker.

Games: 📖 Explore · 🔍 Zoom Detective (with a 30-second "Faster, faster!" mode) · 🐝 Spelling Bee ·
✅ Has it got…? · 🧩 Animal Riddles · ✍️ Sentence Builder (word tiles or Pro typing) · 🏠 Group Sort ·
👍 True or False? · 🏆 Exam Challenge (12 mixed questions) · 🎴 Sticker Album.

## Run it

It's a static site with no build step and no network requests.

```sh
python3 -m http.server 8000     # then open http://localhost:8000
```

Opening `index.html` directly (file://) also works. On a phone, use **Share → Add to Home Screen**
to get a full-screen app icon. Progress (stars, stickers, mastered items, sound setting) is kept in
`localStorage` under `paw-quest-unit-2-v1`; "Reset progress" is at the bottom of Base camp.

## Files

- `index.html`, `styles.css`, `app.js` — the app (plain JS, classic scripts).
- `data.js` — all content (`window.UNIT`) and the shared `window.slug()`; `art.js` — body-part SVGs.
- `audio/<slug>.m4a` and `audio/<slug>-slow.m4a` — recorded British English for every text in `UNIT.clips`.
- `manifest.webmanifest`, `icon.svg`, `apple-touch-icon.png`, `icon-512.png` — home-screen icon.

## Regenerate the audio (macOS)

```sh
node tools/make-audio.mjs          # only missing files
node tools/make-audio.mjs --force  # everything
```

It uses `say -v Daniel` and `afconvert`. After changing content in `data.js`, run it again so every
new sentence has a recording. The app only shows 🔊 buttons for texts listed in `UNIT.clips`.
