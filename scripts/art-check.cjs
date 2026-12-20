// Verifica l'arte SVG in src/components/art e genera scripts/art-preview.html.
// Uso: node scripts/art-check.cjs
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ART = path.join(__dirname, '..', 'src', 'components', 'art');

/** Carica un file .ts semplice togliendo la sintassi TS (type, annotazioni di export const). */
function loadTs(file) {
  let src = fs.readFileSync(path.join(ART, file), 'utf8');
  src = src.replace(/export type [^;]+;/g, '');
  src = src.replace(/export const (\w+)\s*:[^=]+=/g, 'exports.$1 =');
  src = src.replace(/export const (\w+)\s*=/g, 'exports.$1 =');
  const exp = {};
  vm.runInNewContext(src, { exports: exp }, { filename: file });
  return exp;
}

/** Controllo di buona formazione XML minimale con stack di tag. */
function wellFormed(svg) {
  const errs = [];
  const re = /<(\/?)([A-Za-z][\w:-]*)((?:\s+[\w:-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>/y;
  const stack = [];
  let i = 0;
  while (i < svg.length) {
    const lt = svg.indexOf('<', i);
    const text = svg.slice(i, lt < 0 ? svg.length : lt);
    if (/[<>]/.test(text)) errs.push('stray angle bracket in text');
    if (/&(?!(amp|lt|gt|quot|apos|#\d+|#x[0-9a-f]+);)/i.test(text)) errs.push('bad entity');
    if (lt < 0) break;
    re.lastIndex = lt;
    const m = re.exec(svg);
    if (!m) { errs.push('malformed tag at ' + lt + ': ' + svg.slice(lt, lt + 40)); break; }
    const [, close, name, attrs, self] = m;
    const seen = new Set();
    for (const a of attrs.matchAll(/([\w:-]+)\s*=/g)) {
      if (seen.has(a[1])) errs.push(`duplicate attr ${a[1]} on <${name}>`);
      seen.add(a[1]);
    }
    if (close) {
      if (self) errs.push('bad closing tag');
      const top = stack.pop();
      if (top !== name) errs.push(`mismatched </${name}> (open: ${top})`);
    } else if (!self) stack.push(name);
    i = re.lastIndex;
    if (stack.length === 0 && i < svg.length && svg.slice(i).trim()) { errs.push('content after root'); break; }
  }
  if (stack.length) errs.push('unclosed: ' + stack.join(','));
  if (!/^<svg[\s>]/.test(svg)) errs.push('root is not <svg>');
  return errs;
}

const FORBIDDEN = [/<script/i, /<text/i, /href\s*=\s*["']http/i, /<image/i, /<foreignObject/i, /\son\w+\s*=/i, /url\((?!#)/i];

const results = [];
function check(group, name, svg, viewBox, maxBytes) {
  const errs = typeof svg === 'string' ? wellFormed(svg) : ['not a string'];
  if (typeof svg === 'string') {
    const vb = /<svg[^>]*viewBox="([^"]+)"/.exec(svg);
    if (!vb || vb[1] !== viewBox) errs.push(`viewBox ${vb && vb[1]} != ${viewBox}`);
    for (const f of FORBIDDEN) if (f.test(svg)) errs.push('forbidden ' + f);
    const ids = [...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    for (const id of ids) if (!id.startsWith(name.toLowerCase().replace(/[^a-z]/g, '').slice(0, 2)) && group !== 'texture') errs.push('id not prefixed: ' + id);
    for (const ref of svg.matchAll(/url\(#([^)]+)\)/g)) if (!ids.includes(ref[1])) errs.push('dangling ref ' + ref[1]);
    if (Buffer.byteLength(svg) > maxBytes) errs.push(`too big ${Buffer.byteLength(svg)} > ${maxBytes}`);
  }
  results.push({ group, name, bytes: typeof svg === 'string' ? Buffer.byteLength(svg) : 0, errs, ids: typeof svg === 'string' ? [...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]) : [] });
}

const av = loadTs('avatars.ts');
const ci = loadTs('classIcons.ts');
const tx = loadTs('textures.ts');

const BOT_IDS = ['ciuffo', 'pina', 'gigi', 'tobia', 'rocco', 'clelia', 'volpe', 'uncino', 'margherita', 'notaio', 'aurora', 'dante', 'ombra', 'kappa', 'iris', 'doge', 'nucleo', 'custom'];
const CLASS_KEYS = ['brilliant', 'great', 'best', 'excellent', 'good', 'book', 'forced', 'inaccuracy', 'mistake', 'miss', 'blunder'];
const RES_KEYS = ['win', 'checkmated', 'resign', 'timeout', 'draw'];
const missing = [];
for (const id of BOT_IDS) if (!av.BOT_AVATARS[id]) missing.push('BOT_AVATARS.' + id);
for (const k of CLASS_KEYS) if (!ci.CLASS_ICON_SVG[k]) missing.push('CLASS_ICON_SVG.' + k);
for (const k of RES_KEYS) if (!ci.RESULT_BADGE_SVG[k]) missing.push('RESULT_BADGE_SVG.' + k);
if (!av.COACH_AVATAR) missing.push('COACH_AVATAR');
if (!Array.isArray(av.PROFILE_AVATARS) || av.PROFILE_AVATARS.length !== 16) missing.push('PROFILE_AVATARS x16');
if (!av.PROFILE_AVATARS.some((p) => p.id === 'default')) missing.push('PROFILE_AVATARS default');
for (const k of ['WOOD_LIGHT', 'WOOD_DARK', 'WOOD_FRAME']) if (!tx[k]) missing.push(k);

for (const [k, v] of Object.entries(av.BOT_AVATARS)) check('bot', k, v, '0 0 128 128', 4096);
check('coach', 'coach', av.COACH_AVATAR, '0 0 128 128', 4096);
const pids = new Set();
for (const p of av.PROFILE_AVATARS) {
  if (pids.has(p.id)) missing.push('duplicate profile id ' + p.id);
  pids.add(p.id);
  check('profile', p.id, p.svg, '0 0 128 128', 4096);
}
for (const [k, v] of Object.entries(ci.CLASS_ICON_SVG)) check('class', k, v, '0 0 32 32', 2048);
for (const [k, v] of Object.entries(ci.RESULT_BADGE_SVG)) check('result', k, v, '0 0 32 32', 2048);
for (const [k, v] of Object.entries(tx)) check('texture', k, v, '0 0 100 100', 4096);

// id unici su tutta la pagina (quando vengono inseriti inline insieme)
const allIds = new Map();
for (const r of results) for (const id of r.ids) {
  if (allIds.has(id)) r.errs.push(`id "${id}" also used by ${allIds.get(id)}`);
  else allIds.set(id, r.name);
}

let fail = missing.length > 0;
let lastGroup = '';
for (const r of results) {
  if (r.group !== lastGroup) { console.log(`\n[${r.group}]`); lastGroup = r.group; }
  const ok = r.errs.length === 0;
  if (!ok) fail = true;
  console.log(`  ${ok ? 'OK  ' : 'FAIL'} ${r.name.padEnd(12)} ${String(r.bytes).padStart(5)} B${ok ? '' : '  ' + r.errs.join('; ')}`);
}
const total = results.reduce((a, r) => a + r.bytes, 0);
const byGroup = {};
for (const r of results) { byGroup[r.group] = byGroup[r.group] || { n: 0, max: 0 }; byGroup[r.group].n++; byGroup[r.group].max = Math.max(byGroup[r.group].max, r.bytes); }
console.log('\nSummary:', Object.entries(byGroup).map(([g, v]) => `${g} ${v.n} (max ${v.max} B)`).join(', '), `| total ${total} B`);
if (missing.length) console.log('Missing/invalid exports:', missing.join(', '));

// ---- preview ----
const uri = (s) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
const img = (s, sz, t) => `<figure><img src="${uri(s)}" width="${sz}" height="${sz}" alt="${t}"><figcaption>${t}</figcaption></figure>`;
const row = (items, sz) => `<div class="row">${items.map(([t, s]) => img(s, sz, t)).join('')}</div>`;
const bots = Object.entries(av.BOT_AVATARS).concat([['coach', av.COACH_AVATAR]]);
const prof = av.PROFILE_AVATARS.map((p) => [p.id, p.svg]);
const cls = Object.entries(ci.CLASS_ICON_SVG);
const res = Object.entries(ci.RESULT_BADGE_SVG);
let board = '';
for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
  const light = (r + c) % 2 === 0;
  board += `<div style="background-image:url('${uri(light ? tx.WOOD_LIGHT : tx.WOOD_DARK)}');background-size:100% 100%"></div>`;
}
const html = `<!DOCTYPE html><html lang="it"><head><meta charset="utf-8"><title>MoliChess art preview</title>
<style>body{background:#0d0f12;color:#cfd6df;font:13px system-ui,sans-serif;margin:20px}h2{font-size:14px;margin:22px 0 8px;color:#8fb3ff}
.row{display:flex;flex-wrap:wrap;gap:10px}figure{margin:0;text-align:center}figcaption{font-size:11px;opacity:.7}
.light{background:#f3f3f3;padding:8px;color:#333}
.frame{display:inline-block;padding:18px;background-image:url('${uri(tx.WOOD_FRAME)}');background-size:100% 100%}
.board{display:grid;grid-template-columns:repeat(8,56px);grid-template-rows:repeat(8,56px)}</style></head><body>
<h2>Bot + coach 128px</h2>${row(bots, 128)}
<h2>Bot + coach 40px</h2>${row(bots, 40)}
<h2>Profile 128px</h2>${row(prof, 128)}
<h2>Profile 40px</h2>${row(prof, 40)}
<h2>Class icons 32px</h2>${row(cls, 32)}
<h2>Class icons 14px</h2>${row(cls, 14)}
<div class="light">${row(cls, 14)}</div>
<h2>Result badges 32px / 16px</h2>${row(res, 32)}${row(res, 16)}
<h2>Wood</h2><div class="frame"><div class="board">${board}</div></div>
</body></html>`;
fs.writeFileSync(path.join(__dirname, 'art-preview.html'), html);
console.log('Preview written: scripts/art-preview.html');
process.exit(fail ? 1 : 0);
