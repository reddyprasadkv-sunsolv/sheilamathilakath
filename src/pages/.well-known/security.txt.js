// RFC 9116. The expiry date renews itself every time the site is rebuilt.
import { getContent } from '../../lib/content.js';

export async function GET({ site }) {
  const { settings } = await getContent();
  const expires = new Date(Date.now() + 364 * 24 * 60 * 60 * 1000).toISOString();
  const body = `Contact: mailto:${settings.email}
Expires: ${expires}
Preferred-Languages: en
Canonical: ${new URL('.well-known/security.txt', site)}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
