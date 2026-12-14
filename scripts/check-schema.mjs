// Every field in the seed data must exist in the CMS schema, or editors will see "unknown field".
// Run after `npm run seed`.
import { readFileSync } from 'node:fs';
const studio = new URL('../studio/', import.meta.url);
const uiText = readFileSync(new URL('../src/content/ui-text.json', import.meta.url), 'utf8');
const src = readFileSync(new URL('schemaTypes.js', studio), 'utf8')
  .replace(/^import uiGroups .*$/m, `const uiGroups=${uiText};`)
  .replace(/^import .*$/m, 'const defineType=(x)=>x, defineField=(x)=>x;');
const { schemaTypes } = await import('data:text/javascript,' + encodeURIComponent(src));
const byName = Object.fromEntries(schemaTypes.map((t) => [t.name, t]));
const problems = new Set();
function check(obj, typeName) {
  const type = byName[typeName];
  if (!type) return problems.add('missing type ' + typeName);
  for (const [k, v] of Object.entries(obj)) {
    if (k.startsWith('_')) continue;
    const f = type.fields.find((x) => x.name === k);
    if (!f) { problems.add(`${typeName}.${k}`); continue; }
    if (Array.isArray(v)) v.forEach((i) => i && typeof i === 'object' && check(i, i._type));
    else if (v && typeof v === 'object' && !['slug', 'image', 'file'].includes(v._type)) check(v, v._type);
  }
}
readFileSync(new URL('seed.ndjson', studio), 'utf8').trim().split('\n').map(JSON.parse).forEach((d) => check(d, d._type));
console.log(problems.size ? [...problems] : 'All seed fields match the schema.');
