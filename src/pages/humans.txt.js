import { getContent } from '../lib/content.js';

export async function GET() {
  const { settings } = await getContent();
  const body = `/* TEAM */
Owner: ${settings.siteName}
Contact: ${settings.email}
Design and development: Sunsolv Technologies

/* SITE */
Last update: ${new Date().toISOString().slice(0, 10)}
Language: English
Built with: Astro, Sanity
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
