// One place the site gets its content from.
// With PUBLIC_SANITY_PROJECT_ID set, it reads from Sanity. Without it, from content.json.
import { createClient } from '@sanity/client';
import local from '../content/content.json';
import uiGroups from '../content/ui-text.json';

// Every fixed word on the site has a default, so a blank field in the CMS never leaves a gap.
const defaultText = Object.fromEntries(uiGroups.flatMap(([, fields]) => fields.map(([key, , value]) => [key, value])));
const withDefaults = (data) => {
  const settings = data.settings;
  const edited = Object.fromEntries(Object.entries(settings.text || {}).filter(([, v]) => v));
  return {
    ...data,
    settings: {
      ...settings,
      text: { ...defaultText, ...edited },
      logo: settings.logo || '/assets/mark.png',
      heroVideo: settings.heroVideo || '/assets/moon.mp4',
      heroPoster: settings.heroPoster || '/assets/moon-poster.jpg',
      web3formsKey: settings.web3formsKey || import.meta.env.PUBLIC_WEB3FORMS_KEY || '',
      gaId: settings.gaId || import.meta.env.PUBLIC_GA_ID || '',
      googleVerification: settings.googleVerification || import.meta.env.PUBLIC_GOOGLE_SITE_VERIFICATION || '',
    },
  };
};

const projectId = import.meta.env.PUBLIC_SANITY_PROJECT_ID;
const dataset = import.meta.env.PUBLIC_SANITY_DATASET || 'production';

// Sanity stores images as { _type: 'media', upload, url }. Turn each into a plain URL.
function resolveMedia(value) {
  if (Array.isArray(value)) return value.map(resolveMedia);
  if (!value || typeof value !== 'object') return value;
  if (value._type === 'media') {
    const ref = value.upload?.asset?._ref;
    if (!ref) return value.url || '';
    const [, id, size, ext] = ref.split('-');
    return `https://cdn.sanity.io/images/${projectId}/${dataset}/${id}-${size}.${ext}?auto=format&w=1800&fit=max`;
  }
  // Videos and audio are stored the same way, as { _type: 'mediaFile', upload, url }.
  if (value._type === 'mediaFile') {
    const ref = value.upload?.asset?._ref;
    if (!ref) return value.url || '';
    const [, id, ext] = ref.split('-');
    return `https://cdn.sanity.io/files/${projectId}/${dataset}/${id}.${ext}`;
  }
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, resolveMedia(v)]));
}

async function fromSanity() {
  const client = createClient({ projectId, dataset, apiVersion: '2025-01-01', useCdn: false });
  const data = await client.fetch(`{
    "settings": *[_id == "siteSettings"][0],
    "testimonials": *[_type == "testimonial"] | order(order asc),
    "books": *[_type == "book"] | order(order asc),
    "courses": *[_type == "course"] | order(order asc),
    "pages": *[_type == "page" && hidden != true]{ ..., "slug": slug.current }
  }`);
  if (!data.settings || !data.pages.length) {
    throw new Error('Sanity is connected but has no content yet. Import the seed file (see README.md).');
  }
  return withDefaults(resolveMedia(data));
}

let cache;
export function getContent() {
  if (!projectId) return Promise.resolve(withDefaults(local));
  // While developing, read fresh each time so a refresh shows what was just published.
  if (import.meta.env.DEV) return fromSanity();
  cache ??= fromSanity();
  return cache;
}

export const waLink = (phone, message = 'Hello Sheila, I have a query.') =>
  `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
