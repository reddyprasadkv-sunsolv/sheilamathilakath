import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schemaTypes } from './schemaTypes.js';

const projectId = process.env.SANITY_STUDIO_PROJECT_ID || 'yourprojectid';
const dataset = process.env.SANITY_STUDIO_DATASET || 'production';

export default defineConfig({
  name: 'default',
  title: 'Sheila Mathilakath — Website',
  projectId,
  dataset,
  plugins: [
    structureTool({
      structure: (S) =>
        S.list().title('Website').items([
          S.listItem().title('Menu, contact & booking').id('siteSettings')
            .child(S.document().schemaType('siteSettings').documentId('siteSettings')),
          S.divider(),
          S.listItem().title('Pages').id('pages')
            .child(S.documentList().title('Pages').schemaType('page').filter('_type == "page" && hidden != true').apiVersion('2025-01-01')),
          S.documentTypeListItem('testimonial').title('Testimonials'),
          S.documentTypeListItem('book').title('Shop: books & cards'),
          S.divider(),
          S.listItem().title('Switched-off pages').id('hiddenPages')
            .child(S.documentList().title('Switched-off pages').schemaType('page').filter('_type == "page" && hidden == true').apiVersion('2025-01-01')),
        ]),
    }),
  ],
  schema: { types: schemaTypes },
  document: {
    // There is only one settings document: no creating or deleting it.
    newDocumentOptions: (prev) => prev.filter((o) => o.templateId !== 'siteSettings'),
    actions: (prev, { schemaType }) =>
      schemaType === 'siteSettings' ? prev.filter((a) => !['delete', 'duplicate', 'unpublish'].includes(a.action)) : prev,
  },
});
