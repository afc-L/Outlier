# Outlier

A trivia race to Saturn. Name something in a category; the rarer your valid answer, the more fuel
your rocket gets. 7 rounds, solo or online with friends (most points wins).

- Play: https://afc-l.github.io/outlier/ (a downloaded `index.html` opens that site when online, and plays offline otherwise).
- Edit: change `src.html`, `main.js`, or the `data*.js` files, then run `python3 build.py`.
- Check prompts: `node tools/validate.js`.
- New prompts are added to `daily.js` every day. See `AUTOMATION.md`.

PeerJS (MIT) and a small nostr-tools build (Unlicense) are bundled in `vendor/`. Online play connects players directly when the network allows, and otherwise relays messages through public Nostr relays over secure websockets, which school and work networks usually allow.
