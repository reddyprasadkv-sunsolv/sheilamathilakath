// Structured data (schema.org) so search engines and AI assistants understand each page.
export function pageSchema(page, content) {
  const { settings } = content;
  const base = settings.siteUrl.replace(/\/$/, '');
  const url = `${base}/${page.slug === 'home' ? '' : page.slug + '/'}`;
  const abs = (path) => new URL(path, base).href;
  const portrait = content.pages.find((p) => p.slug === 'about')?.sections.find((s) => s._type === 'split')?.image;

  const graph = [
    {
      '@type': 'Person', '@id': `${base}/#sheila`, name: settings.siteName, url: `${base}/about/`,
      jobTitle: 'Life Coach, Healer and Author', image: portrait ? abs(portrait) : undefined,
      sameAs: [settings.youtube, settings.linkedin].filter(Boolean),
      knowsAbout: ['Life coaching', 'NLP', 'Trauma release', 'Sound healing', 'Meditation', 'Relationship coaching'],
    },
    {
      '@type': 'ProfessionalService', '@id': `${base}/#practice`, name: `${settings.siteName} — Coaching & Healing`, url: base,
      description: settings.description, image: abs(settings.shareImage), telephone: `+${settings.phone}`, email: settings.email,
      founder: { '@id': `${base}/#sheila` }, areaServed: 'Worldwide', knowsLanguage: 'en',
    },
    { '@type': 'WebSite', '@id': `${base}/#website`, url: base, name: settings.siteName, inLanguage: 'en' },
    { '@type': 'WebPage', '@id': url, url, name: page.title, description: page.description, isPartOf: { '@id': `${base}/#website` }, about: { '@id': `${base}/#sheila` } },
  ];

  if (page.slug !== 'home') {
    graph.push({ '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${base}/` },
      { '@type': 'ListItem', position: 2, name: page.title.split(' — ')[0], item: url },
    ] });
  }

  for (const s of page.sections || []) {
    if (s._type === 'accordion' && s.isFaq) {
      graph.push({ '@type': 'FAQPage', mainEntity: (s.items || []).map((i) => ({ '@type': 'Question', name: i.title, acceptedAnswer: { '@type': 'Answer', text: i.text } })) });
    } else if (s._type === 'accordion') {
      for (const i of (s.items || []).filter((x) => x.bookingName)) {
        graph.push({ '@type': 'Service', name: i.title, description: i.text, provider: { '@id': `${base}/#practice` } });
      }
    }
    if (s._type === 'booksBlock') {
      for (const b of content.books.filter((x) => !/card/i.test(x.title + ' ' + x.titleEm))) {
        graph.push({ '@type': 'Book', name: `${b.title} ${b.titleEm || ''}`.trim(), author: { '@id': `${base}/#sheila` }, description: b.summary, image: b.cover ? abs(b.cover) : undefined, url: b.buyLink || undefined });
      }
    }
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}
