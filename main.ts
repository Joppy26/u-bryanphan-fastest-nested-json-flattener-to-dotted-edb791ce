import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const file = readdirSync(inDir).find((f) => f.endsWith('.in'));
const rows = JSON.parse(readFileSync(inDir + '/' + file, 'utf8'));

const NEEDS_QUOTE = /[",\n\r]/;

// Quote a field exactly when it holds a comma, quote, LF or CR.
function quote(s) {
  if (!NEEDS_QUOTE.test(s)) return s;
  return s.indexOf('"') === -1 ? '"' + s + '"' : '"' + s.replace(/"/g, '""') + '"';
}

// Column name -> discovery id. Null prototype, so __proto__ and constructor
// are ordinary keys, and a dotted key merges with the same nested path.
const seen = Object.create(null);
const names = [];
const flatRows = new Array(rows.length);

// Flatten one object into `out` as [columnId, csvCell, columnId, csvCell, ...].
// Nested plain objects recurse with a dotted prefix; an empty object adds
// nothing; arrays stay whole as compact JSON; null is an empty cell that
// still names its column.
// Discovery ids let rows store compact pairs, so one final permutation places every cell under its sorted dotted header without re-walking the JSON.
function walk(obj, prefix, out) {
  for (const key in obj) {
    const v = obj[key];
    const name = prefix === '' ? key : prefix + '.' + key;
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      walk(v, name, out);
      continue;
    }
    let id = seen[name];
    if (id === undefined) {
      id = names.length;
      seen[name] = id;
      names.push(name);
    }
    out.push(
      id,
      v === null ? '' : typeof v === 'string' ? quote(v)
        : Array.isArray(v) ? quote(JSON.stringify(v)) : String(v),
    );
  }
}

for (let i = 0; i < rows.length; i++) {
  const out = [];
  walk(rows[i], '', out);
  flatRows[i] = out;
}

// Default sort: UTF-16 code-unit order over the whole dotted name.
// perm[discoveryId] is the column's position in the sorted header.
const sorted = names.slice().sort();
const n = names.length;
const perm = new Array(n);
for (let i = 0; i < n; i++) perm[seen[sorted[i]]] = i;

const parts = new Array(rows.length + 1);
parts[0] = sorted.map(quote).join(',');
for (let i = 0; i < rows.length; i++) {
  const flat = flatRows[i];
  const cells = new Array(n); // holes join as empty cells
  for (let j = 0; j < flat.length; j += 2) cells[perm[flat[j]]] = flat[j + 1];
  parts[i + 1] = cells.join(',');
}

writeFileSync(outDir + '/' + file.slice(0, -3) + '.out', parts.join('\n') + '\n');
