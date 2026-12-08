// Validates all prompt data. Usage:
//   node tools/validate.js          -> check everything, exit 1 on problems
//   node tools/validate.js --list   -> print every existing prompt (one per line)
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(['data.js', 'data2.js', 'data3.js', 'data4.js', 'data5.js', 'data6.js', 'data7.js', 'extra.js', 'extra2.js', 'extra3.js', 'extra4.js', 'extra5.js'].map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n') + '\nthis.RAW = RAW;', ctx, { filename: 'base-data' });
try { vm.runInContext(fs.readFileSync(path.join(root, 'daily.js'), 'utf8'), ctx, { filename: 'daily.js' }); }
catch (e) { console.error('daily.js does not run: ' + e.message); process.exit(1); }
const daily = ctx.window.OUTLIER_DAILY || [];
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/&/g, ' and ').trim().replace(/^the\s+/, '').replace(/[^a-z0-9+#]/g, '');
const all = ctx.RAW.map(c => ({ c, src: 'base' }));
const errors = [], dates = new Set();
daily.forEach((day, i) => {
  if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day.date)) errors.push(`daily entry #${i + 1}: bad date ${JSON.stringify(day && day.date)}`);
  if (dates.has(day.date)) errors.push(`daily: date ${day.date} appears twice`);
  dates.add(day.date);
  if (!Array.isArray(day.cats) || !day.cats.length) errors.push(`daily ${day.date}: cats must be a non-empty array`);
  else day.cats.forEach(c => all.push({ c, src: 'daily ' + day.date }));
});
if (process.argv.includes('--list')) { for (const { c } of all) console.log(c[0]); process.exit(0); }
const seen = new Map();
for (const { c, src } of all) {
  const where = `${src}: ${JSON.stringify(c && c[0])}`;
  if (!Array.isArray(c) || c.length < 5 || c.length > 7 || !c.every(x => typeof x === 'string')) { errors.push(`${where}: must be ["Prompt", 4 to 6 tier strings]`); continue; }
  const [p, ...tiers] = c;
  if (!/^Name (a|an|something|any) /.test(p)) errors.push(`${where}: prompt should start with "Name a/an ..."`);
  const k = norm(p);
  if (seen.has(k)) errors.push(`${where}: duplicate prompt (also in ${seen.get(k)})`); else seen.set(k, src);
  let n = 0; const keys = new Map();
  tiers.forEach((t, ti) => t.split(',').forEach(item => {
    const al = item.split('|').map(x => x.trim()).filter(Boolean);
    if (!al.length) return; n++;
    for (const a of al) { const ak = norm(a); if (keys.has(ak) && keys.get(ak) !== ti && src !== 'base') errors.push(`${where}: "${a}" is in tier ${keys.get(ak)} and tier ${ti}`); if (!keys.has(ak)) keys.set(ak, ti); }
  }));
  if (!tiers[0].trim()) errors.push(`${where}: tier 0 (most common answers) is empty`);
  if (src !== 'base' && n < 40) errors.push(`${where}: only ${n} answers; daily categories need at least 40`);
}
const extra = ctx.window.OUTLIER_EXTRA || {}, prompts = new Set(all.map(({ c }) => norm(c[0])));
let extraN = 0;
for (const [k, v] of Object.entries(extra)) {
  if (!prompts.has(norm(k))) errors.push(`extra: no category with prompt ${JSON.stringify(k)}`);
  if (!Array.isArray(v) || v.length > 6 || !v.every(x => typeof x === 'string')) errors.push(`extra ${JSON.stringify(k)}: must be up to 6 tier strings`);
  else v.forEach(t => t.split(',').forEach(i => { if (i.trim()) extraN++; if (/^\s*\|/.test(i) || /\|\s*$/.test(i)) errors.push(`extra ${k}: empty alias in "${i}"`) }));
}
console.log(`${extraN} extra answers for ${Object.keys(extra).length} categories`);
console.log(`${all.length} categories (${ctx.RAW.length} base + ${all.length - ctx.RAW.length} daily across ${daily.length} days)`);
if (errors.length) { console.error('PROBLEMS:\n- ' + errors.join('\n- ')); process.exit(1); }
console.log('OK');
