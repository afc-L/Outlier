"""Builds index.html (the playable game) from the source files.
Run: python3 build.py
daily.js is inlined as a snapshot AND loaded live via <script src="daily.js">,
so the hosted site picks up new daily prompts without rebuilding."""
import pathlib, hashlib, json, re
d = pathlib.Path(__file__).parent
s = (d / 'src.html').read_text()
pj = (d / 'vendor' / 'peerjs.min.js').read_text().replace('//# sourceMappingURL=peerjs.min.js.map', '')
parts = {
    '/*PEERJS*/': pj,
    '/*DATA*/': '\n'.join((d / f).read_text() for f in ('data.js', 'data2.js', 'data3.js', 'data4.js', 'data5.js', 'data6.js', 'data7.js', 'extra.js', 'extra2.js', 'extra3.js', 'extra4.js', 'extra5.js')),
    '/*DAILYINLINE*/': (d / 'daily.js').read_text(),
    '/*NOSTR*/': (d / 'vendor' / 'nostrlite.min.js').read_text(),
    '/*MAIN*/': (d / 'main.js').read_text(),
    '/*LAUNCHER*/': (d / 'launcher.js').read_text(),
}
for k, v in parts.items():
    assert '</script' not in v.lower(), k
    assert k in s, k
    s = s.replace(k, v)
build = hashlib.sha256(s.encode()).hexdigest()[:12]
(d / 'index.html').write_text(s)
daily = (d / 'daily.js').read_text()
dates = re.findall(r'date:\s*"(\d{4}-\d{2}-\d{2})"', daily)
latest = max(dates) if dates else ''
added = 0
if latest:
    chunk = daily[daily.index('"' + latest + '"'):]
    added = len(re.findall(r'\["Name ', chunk))
(d / 'version.json').write_text(json.dumps({'build': build, 'date': latest, 'added': added}) + '\n')
print('index.html', len(s), 'bytes, build', build)
