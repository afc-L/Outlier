# Outlier daily prompts

A daily scheduled task appends ~5 new categories to `daily.js` (dated entry, newest last),
runs `node tools/validate.js`, rebuilds with `python3 build.py` (which also writes `version.json`; downloaded copies compare it with their own build and offer an update), and commits and pushes; GitHub Pages serves `index.html`, which also loads `daily.js` live.

Category format: `["Name a …", tier0 … tier5]` — 6 comma-separated tiers from most common (10 pts)
to rarest (100 pts), aliases joined with `|`, at least 40 answers, no prompt that already exists
(`node tools/validate.js --list` prints them all).
