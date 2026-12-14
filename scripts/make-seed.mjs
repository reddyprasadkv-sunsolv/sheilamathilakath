// Turns src/content/content.json into studio/seed.ndjson, ready to import into Sanity.
import { readFileSync, writeFileSync } from 'node:fs';

const content = JSON.parse(readFileSync(new URL('../src/content/content.json', import.meta.url)));
const itemType = { finder: 'finderItem', stats: 'statItem', cards: 'cardItem', timeline: 'timelineItem', accordion: 'accordionItem', meditations: 'meditationItem' };
const arrayType = { navigation: 'navItem', legalLinks: 'navItem', bookingOptions: 'bookingOption', buttons: 'button', cards: 'pathCard', columns: 'tagColumn', prices: 'priceItem', children: 'navSubItem', questions: 'quizQuestion', answers: 'quizAnswer', results: 'quizResult' };
const objectType = { button: 'button', textLink: 'navItem', headerButton: 'navItem', text: 'uiText' };
const imageKeys = ['image', 'cover', 'shareImage', 'logo', 'heroPoster'];
const fileKeys = ['heroVideo', 'audio'];
const local = (kind, path) => ({ _type: kind, _sanityAsset: `${kind}@${new URL('../public' + path, import.meta.url)}` });
const asset = (type, kind, path) => (path?.startsWith('/assets/') ? { _type: type, upload: local(kind, path) } : { _type: type, url: path });
let n = 0;

function convert(obj, sectionType) {
  const out = {};
  for (const [key, value] of Object.entries(obj)) {
    if (imageKeys.includes(key)) out[key] = asset('media', 'image', value);
    else if (fileKeys.includes(key)) out[key] = asset('mediaFile', 'file', value);
    else if (Array.isArray(value) && typeof value[0] === 'object') {
      out[key] = value.map((item) => {
        const type = key === 'sections' ? item._type : key === 'items' ? itemType[sectionType] : arrayType[key];
        if (!type) throw new Error(`No Sanity type for "${key}" in ${sectionType}`);
        return { _key: `k${++n}`, _type: type, ...convert(item, key === 'sections' ? type : sectionType) };
      });
    } else if (value && typeof value === 'object' && !Array.isArray(value)) {
      out[key] = { _type: objectType[key], ...convert(value, sectionType) };
    } else out[key] = value;
  }
  return out;
}

const docs = [
  { _id: 'siteSettings', _type: 'siteSettings', ...convert(content.settings) },
  ...content.pages.map(({ slug, ...page }) => ({ _id: `page-${slug}`, _type: 'page', slug: { _type: 'slug', current: slug }, ...convert(page) })),
  ...['testimonials', 'books', 'courses'].flatMap((name) =>
    content[name].map((doc, i) => ({ _id: `${name.slice(0, -1)}-${i + 1}`, _type: name.slice(0, -1), ...convert(doc) }))),
];

writeFileSync(new URL('../studio/seed.ndjson', import.meta.url), docs.map((d) => JSON.stringify(d)).join('\n') + '\n');
console.log(`Wrote studio/seed.ndjson with ${docs.length} documents.`);
