// A plain-text summary of the site for AI assistants (llmstxt.org). Built from the CMS content.
import { getContent } from '../lib/content.js';

export async function GET({ site }) {
  const { settings, pages, books } = await getContent();
  const link = (p) => new URL(p.slug === 'home' ? '' : `${p.slug}/`, site).href;
  const offers = (slug) => pages.find((p) => p.slug === slug)?.sections.filter((s) => s._type === 'cards').flatMap((s) => s.items || []) || [];
  const faqs = pages.flatMap((p) => p.sections.filter((s) => s.isFaq).flatMap((s) => s.items || []));

  const body = `# ${settings.siteName}

> ${settings.description}

## Pages
${pages.filter((p) => !p.noindex).map((p) => `- [${p.title}](${link(p)}): ${p.description || ''}`).join('\n')}

## Ways to work with Sheila
${offers('work-with-me').map((s) => `- ${s.title}: ${s.text}`).join('\n')}

## Group programs
${offers('group-programs').map((s) => `- ${s.title}: ${s.text}`).join('\n')}

## Healing experiences
${offers('healing-experiences').map((s) => `- ${s.title}: ${s.text}`).join('\n')}

## Books and cards
${books.map((b) => `- ${b.title} ${b.titleEm || ''}: ${b.summary}`).join('\n')}

## Frequently asked questions
${faqs.map((f) => `### ${f.title}\n${f.text}`).join('\n\n')}

## Contact
- Phone and WhatsApp: ${settings.phoneDisplay}
- Email: ${settings.email}
- Booking: ${new URL('book-a-discovery-call/', site)}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
