// Verifica src/data/openings.ts: legalità delle mosse (chess.js), formato ECO,
// campi obbligatori, nomi e sequenze duplicati, ordinamento per ECO.
// Uso: node scripts/verify-openings.cjs
const fs = require('fs');
const path = require('path');
const { Chess } = require('chess.js');

const file = path.join(__dirname, '..', 'src', 'data', 'openings.ts');
let src = fs.readFileSync(file, 'utf8');
src = src.replace(/^import[^\n]*\n/gm, '');
src = src.replace(/export\s+const\s+OPENINGS\s*:\s*Opening\[\]\s*=/, 'return ');
const OPENINGS = new Function(src)();

const errors = [];
const warnings = [];
const names = new Map();
const seqs = new Map();
const LEVELS = ['principiante', 'intermedio', 'avanzato'];
const SIDES = ['white', 'black', 'both'];
let prevEco = '';

OPENINGS.forEach((o, i) => {
  const tag = `#${i} ${o.eco} "${o.name}"`;
  if (!/^[A-E][0-9]{2}$/.test(o.eco)) errors.push(`${tag}: ECO non valido`);
  if (o.eco < prevEco) errors.push(`${tag}: non in ordine ECO (precedente ${prevEco})`);
  prevEco = o.eco;
  for (const k of ['name', 'family', 'moves', 'description']) {
    if (typeof o[k] !== 'string' || !o[k].trim()) errors.push(`${tag}: campo ${k} mancante`);
  }
  if (!SIDES.includes(o.side)) errors.push(`${tag}: side non valido`);
  if (!LEVELS.includes(o.level)) errors.push(`${tag}: level non valido`);
  if (!Array.isArray(o.ideas) || o.ideas.length < 2 || o.ideas.length > 5) errors.push(`${tag}: ideas deve avere 2-5 voci`);
  if (o.moves !== o.moves.trim() || /\s{2,}/.test(o.moves)) errors.push(`${tag}: spazi non validi in moves`);
  if (/\d+\./.test(o.moves)) errors.push(`${tag}: numeri di mossa in moves`);

  const chess = new Chess();
  const toks = o.moves.split(' ');
  for (let j = 0; j < toks.length; j++) {
    let mv = null;
    try { mv = chess.move(toks[j]); } catch (e) { mv = null; }
    if (!mv) { errors.push(`${tag}: mossa illegale "${toks[j]}" alla semimossa ${j + 1}`); break; }
    if (mv.san !== toks[j]) errors.push(`${tag}: SAN non canonica "${toks[j]}" (atteso "${mv.san}")`);
  }
  if (toks.length < 4 || toks.length > 30) warnings.push(`${tag}: ${toks.length} semimosse`);

  if (names.has(o.name)) errors.push(`${tag}: nome duplicato (vedi #${names.get(o.name)})`);
  names.set(o.name, i);
  if (seqs.has(o.moves)) errors.push(`${tag}: sequenza duplicata (vedi #${seqs.get(o.moves)})`);
  seqs.set(o.moves, i);
});

const fams = {};
OPENINGS.forEach((o) => { fams[o.family] = (fams[o.family] || 0) + 1; });
console.log(`Aperture: ${OPENINGS.length}`);
console.log(`Famiglie (${Object.keys(fams).length}):`);
Object.entries(fams).forEach(([f, n]) => console.log(`  ${f}: ${n}`));
warnings.forEach((w) => console.log('AVVISO ' + w));
errors.forEach((e) => console.log('ERRORE ' + e));
console.log(errors.length ? `\n${errors.length} errori` : '\nOK: 0 errori');
process.exit(errors.length ? 1 : 0);
