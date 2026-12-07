# Outlier daily update

A daily scheduled task:

1. Appends ~5 new categories to `daily.js` (one dated entry, newest last).
2. Adds missing answers to ~5 existing categories in `extra3.js` (or a new `extraN.js` listed in
   `build.py` and `tools/validate.js`), keyed by the category's exact prompt.
3. Runs `node tools/validate.js`, rebuilds with `python3 build.py`, commits and pushes.

GitHub Pages serves `index.html`. Downloaded copies open the live site when online (see
`launcher.js`), carrying the player's progress in the link, so they never need re-downloading.

Category format: `["Name a …", tier0 … tier5]`: 6 comma-separated tiers from most common (10 pts)
to rarest (100 pts), aliases joined with `|`, at least 40 answers, no prompt that already exists
(`node tools/validate.js --list` prints them all). Extra answers use the same 6-tier layout.
