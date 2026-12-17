import { defineType, defineField } from 'sanity';
import uiGroups from '../src/content/ui-text.json';

// Short helpers so each content type reads like a list of fields.
const str = (name, title, extra = {}) => defineField({ name, title, type: 'string', ...extra });
const text = (name, title, extra = {}) => defineField({ name, title, type: 'text', rows: 3, ...extra });
const bool = (name, title) => defineField({ name, title, type: 'boolean' });
const num = (name, title) => defineField({ name, title, type: 'number' });
const media = (name, title) => defineField({ name, title, type: 'media' });
const mediaFile = (name, title) => defineField({ name, title, type: 'mediaFile' });
const strings = (name, title) => defineField({ name, title, type: 'array', of: [{ type: 'string' }] });
const paragraphs = (name, title) => defineField({ name, title, type: 'array', of: [{ type: 'text' }] });
const list = (name, title, type) => defineField({ name, title, type: 'array', of: [{ type }] });
const one = (name, title, type) => defineField({ name, title, type });
const object = (name, title, fields, preview) =>
  defineType({ name, title, type: 'object', fields, preview: preview || { select: { title: fields[0].name } } });

const heading = [str('eyebrow', 'Small label above heading'), str('heading', 'Heading'), str('headingEm', 'Heading: highlighted words')];
const theme = str('theme', 'Background', {
  options: { list: [{ title: 'Cream (default)', value: 'default' }, { title: 'Sand', value: 'sand' }, { title: 'Night', value: 'dark' }] },
});
const anchor = str('anchor', 'Anchor ID (for links like #finder)');
const payLink = defineField({ name: 'razorpayLink', title: 'Razorpay payment link', type: 'string', description: 'Paste the link from your Razorpay dashboard, e.g. https://rzp.io/l/…' });

const section = (name, title, fields) =>
  defineType({
    name, title, type: 'object', fields,
    preview: { select: { heading: 'heading', text: 'text' }, prepare: (v) => ({ title, subtitle: v.heading || v.text }) },
  });

const sections = [
  section('hero', 'Top banner', [
    str('variant', 'Layout', { options: { list: [
    { title: 'Full screen picture or video', value: 'full' }, { title: 'Shorter picture banner', value: 'short' },
    { title: 'Words beside a picture', value: 'editorial' }, { title: 'Words only', value: 'minimal' },
  ] } }), bool('video', 'Use the moonlit sea video'), media('image', 'Background image'),
    str('notice', 'Notice badge'), ...heading, text('lead', 'Introduction'), list('buttons', 'Buttons', 'button'),
  ]),
  section('dawn', 'Sunrise quote', [text('text', 'Quote')]),
  section('finder', '“Where are you right now?”', [anchor, ...heading, text('lead', 'Introduction'), list('items', 'Choices', 'finderItem')]),
  section('stats', 'Numbers strip', [list('items', 'Numbers', 'statItem')]),
  section('split', 'Image beside text', [
    theme, anchor, str('imageSide', 'Image side', { options: { list: ['left', 'right'] } }), media('image', 'Image'), str('imageAlt', 'Image description (for SEO and screen readers)'),
    ...heading, text('lead', 'Introduction'), paragraphs('paragraphs', 'Paragraphs'), one('textLink', 'Text link', 'navItem'), one('button', 'Button', 'button'),
    str('instagram', 'Instagram video link (shown instead of the photo)'), str('videoTitle', 'Video description')]),
  section('pathCards', 'Large image cards', [theme, anchor, ...heading, list('cards', 'Cards', 'pathCard')]),
  section('imageBand', 'Full-width photo', [media('image', 'Photo'), str('imageAlt', 'Photo description'), str('heading', 'Heading'), text('text', 'Text'), one('button', 'Button', 'button')]),
  section('testimonialsBlock', 'Testimonials', [theme, ...heading, list('quotes', 'Quotes for this page only (leave empty to show the shared testimonials)', 'pageQuote')]),
  section('cards', 'Cards', [theme, str('layout', 'Layout', { options: { list: [
    { title: 'Card grid', value: 'grid' }, { title: 'Large two-column tiles', value: 'tiles' }, { title: 'Numbered contents list', value: 'index' },
  ] } }), anchor, ...heading, text('lead', 'Introduction'), list('items', 'Cards', 'cardItem')]),
  section('timeline', 'Timeline / steps', [theme, anchor, ...heading, text('lead', 'Introduction'), list('items', 'Steps', 'timelineItem')]),
  section('tagColumns', 'Two columns of tags', [theme, list('columns', 'Columns', 'tagColumn')]),
  section('tagCloud', 'Tag cloud', [theme, ...heading, strings('tags', 'Tags')]),
  section('accordion', 'Expandable list / FAQ', [theme, anchor, bool('isFaq', 'This is an FAQ (shows in Google results data)'), bool('openFirst', 'Open the first item'), ...heading, text('lead', 'Introduction'), strings('tags', 'Tags'), list('items', 'Items', 'accordionItem')]),
  section('pricing', 'Inclusions & pricing', [theme, ...heading, strings('included', 'What is included'), str('editionTitle', 'Dates / edition'), text('editionNote', 'Note'), list('prices', 'Prices', 'priceItem'), payLink, one('button', 'Button', 'button')]),
  section('booksBlock', 'Books list', [str('note', 'Note under the books')]),
  section('coursesBlock', 'Courses list', [theme, anchor, ...heading, text('lead', 'Introduction')]),
  section('community', 'Community invitation', [...heading, text('lead', 'Introduction'), list('buttons', 'Buttons', 'button')]),
  section('cta', 'Closing call to action', [...heading, text('lead', 'Text'), one('button', 'Button', 'button')]),
  section('bookingForm', 'Booking form', [...heading, text('lead', 'Introduction')]),
  section('textPage', 'Plain text page', [str('heading', 'Heading'), str('headingEm', 'Heading: highlighted words'), paragraphs('paragraphs', 'Paragraphs (start one with ## to make it a heading)')]),
  section('signup', 'Sign up for updates', [anchor, str('listName', 'List name (shown in the email you receive)'), ...heading, text('lead', 'Introduction')]),
  section('quiz', 'Quiz', [list('questions', 'Questions', 'quizQuestion'), list('results', 'Results', 'quizResult')]),
  section('meditations', 'Meditations', [theme, anchor, ...heading, text('lead', 'Introduction'), list('items', 'Meditations', 'meditationItem')]),
];

// All fixed wording on the site, grouped. A blank field shows the standard wording.
const uiText = defineType({
  name: 'uiText', title: 'Wording', type: 'object',
  fieldsets: uiGroups.map(([title], i) => ({ name: `g${i}`, title, options: { collapsible: true, collapsed: true } })),
  fields: uiGroups.flatMap(([, fields], i) => fields.map(([name, title, value]) => str(name, title, { placeholder: value, fieldset: `g${i}` }))),
});

const objects = [
  uiText,
  object('mediaFile', 'Video or audio', [
    defineField({ name: 'upload', title: 'Upload', type: 'file', options: { accept: 'video/mp4,audio/*' } }),
    str('url', 'Or file address', { description: 'Used only when nothing is uploaded.' }),
  ], { select: { title: 'url' } }),
  object('media', 'Image', [
    defineField({ name: 'upload', title: 'Upload', type: 'image', options: { hotspot: true } }),
    str('url', 'Or image address', { description: 'Used only when nothing is uploaded.' }),
  ], { select: { media: 'upload', title: 'url' } }),
  object('button', 'Button', [
    str('label', 'Label'), str('href', 'Link (e.g. /coaching/ or https://…)'), str('waMessage', 'Or: WhatsApp message to pre-fill'),
    str('style', 'Style', { options: { list: [{ title: 'Orange', value: 'sun' }, { title: 'Outline', value: 'line' }] } }), bool('breathe', 'Opens the breathing exercise'),
  ]),
  object('navItem', 'Link', [str('label', 'Label'), str('href', 'Link'), list('children', 'Dropdown items', 'navSubItem')]),
  object('navSubItem', 'Dropdown item', [str('label', 'Label'), str('href', 'Link'), str('note', 'Small line under the label')]),
  object('bookingOption', 'Booking option', [str('name', 'Name'), str('note', 'Price or note'), payLink]),
  object('finderItem', 'Choice', [str('label', 'Feeling'), text('quote', 'Sheila’s reply'), str('service', 'Suggested service'), strings('points', 'Points'), str('link', 'Learn-more link')]),
  object('statItem', 'Number', [str('value', 'Number'), str('label', 'Description')]),
  object('pathCard', 'Card', [str('title', 'Title'), str('kicker', 'Small label'), media('image', 'Image'), text('text', 'Text'), str('linkLabel', 'Link text'), str('href', 'Link')]),
  object('cardItem', 'Card', [str('title', 'Title'), str('tag', 'Small label'), text('text', 'Text'), str('linkLabel', 'Link text'), str('href', 'Link'), str('waMessage', 'Or: WhatsApp message')]),
  object('timelineItem', 'Step', [str('title', 'Title'), text('text', 'Text')]),
  object('tagColumn', 'Column', [str('heading', 'Heading'), str('eyebrow', 'Small label'), str('headingEm', 'Highlighted words'), strings('tags', 'Tags'), one('button', 'Button', 'button')]),
  object('pageQuote', 'Quote', [text('quote', 'Quote'), str('name', 'Name')]),
  object('accordionItem', 'Item', [str('title', 'Title / question'), text('text', 'Text / answer'), str('bookingName', 'Show “Book this” for')]),
  object('quizQuestion', 'Question', [str('question', 'Question'), list('answers', 'Answers', 'quizAnswer')]),
  object('quizAnswer', 'Answer', [str('label', 'Answer'), str('result', 'Counts towards result (key)')]),
  object('quizResult', 'Result', [str('title', 'Title'), str('key', 'Key'), text('text', 'Text'), str('linkLabel', 'Button text'), str('href', 'Button link')]),
  object('meditationItem', 'Meditation', [str('title', 'Title'), str('note', 'Short note'), mediaFile('audio', 'Audio (upload an MP3 or M4A)')]),
  object('priceItem', 'Price', [str('amount', 'Amount'), str('label', 'Who it is for')]),
];

const documents = [
  defineType({
    name: 'siteSettings', title: 'Menu, contact & booking', type: 'document',
    groups: [{ name: 'menu', title: 'Menu', default: true }, { name: 'contact', title: 'Contact' }, { name: 'booking', title: 'Booking' }, { name: 'design', title: 'Logo & video' }, { name: 'words', title: 'Wording' }, { name: 'seo', title: 'Search & analytics' }],
    fields: [
      { ...list('navigation', 'Main menu (drag to reorder)', 'navItem'), group: 'menu' },
      { ...one('headerButton', 'Menu button', 'navItem'), group: 'menu' },
      { ...list('legalLinks', 'Footer policy links', 'navItem'), group: 'menu' },
      { ...str('phone', 'WhatsApp number (digits only, with country code)'), group: 'contact' },
      { ...str('phoneDisplay', 'Phone as shown'), group: 'contact' },
      { ...str('email', 'Email'), group: 'contact' },
      { ...str('youtube', 'YouTube link'), group: 'contact' },
      { ...str('linkedin', 'LinkedIn link'), group: 'contact' },
      { ...str('community', 'WhatsApp community link'), group: 'contact' },
      { ...list('bookingOptions', 'Things people can book', 'bookingOption'), group: 'booking' },
      { ...str('web3formsKey', 'Web3Forms access key (sends forms to your email)'), group: 'booking' },
      { ...media('logo', 'Logo mark'), group: 'design' },
      { ...mediaFile('heroVideo', 'Front-page video (MP4, keep it under 10 MB)'), group: 'design' },
      { ...media('heroPoster', 'Still image shown while the video loads'), group: 'design' },
      { ...one('text', 'Wording', 'uiText'), group: 'words' },
      { ...str('gaId', 'Google Analytics ID (G-XXXXXXX)'), group: 'seo' },
      { ...str('googleVerification', 'Google Search Console verification code'), group: 'seo' },
      { ...str('siteName', 'Site name'), group: 'seo' },
      { ...str('tagline', 'Tagline'), group: 'seo' },
      { ...str('footerTagline', 'Footer tagline'), group: 'seo' },
      { ...str('brandNote', 'Footer small line'), group: 'seo' },
      { ...str('siteUrl', 'Website address'), group: 'seo' },
      { ...text('description', 'Default search description'), group: 'seo' },
      { ...media('shareImage', 'Image shown when shared on social media'), group: 'seo' },
    ],
    preview: { prepare: () => ({ title: 'Menu, contact & booking' }) },
  }),
  defineType({
    name: 'page', title: 'Page', type: 'document',
    fields: [
      str('title', 'Page title (shown in Google)', { validation: (r) => r.required() }),
      defineField({ name: 'slug', title: 'Address', type: 'slug', description: '“home” is the front page.', options: { source: 'title' }, validation: (r) => r.required() }),
      text('description', 'Search description', { validation: (r) => r.max(170).warning('Google cuts off long descriptions') }),
      bool('noindex', 'Hide from search engines'),
      media('shareImage', 'Image when this page is shared (optional)'),
      bool('hidden', 'Switch off this page (it will not be published)'),
      defineField({ name: 'sections', title: 'Page sections (drag to reorder)', type: 'array', of: sections.map((s) => ({ type: s.name })) }),
    ],
    preview: { select: { title: 'title', slug: 'slug.current' }, prepare: ({ title, slug }) => ({ title, subtitle: `/${slug === 'home' ? '' : slug || ''}` }) },
  }),
  defineType({
    name: 'testimonial', title: 'Testimonial', type: 'document',
    fields: [text('quote', 'Quote'), str('name', 'Name'), num('order', 'Order')],
    preview: { select: { title: 'name', subtitle: 'quote' } },
  }),
  defineType({
    name: 'book', title: 'Book', type: 'document',
    fields: [str('title', 'Title'), str('titleEm', 'Title: highlighted words'), media('cover', 'Cover'), str('award', 'Award line'), str('subtitle', 'Subtitle'), text('summary', 'Summary'), str('buyLink', 'Buy link (e.g. Amazon)'), str('price', 'Price'), payLink, num('order', 'Order')],
    preview: { select: { title: 'title', subtitle: 'titleEm' } },
  }),
  defineType({
    name: 'course', title: 'Course', type: 'document',
    fields: [str('title', 'Title'), str('price', 'Price (write “Free” for free courses)'), text('summary', 'Summary'), str('videoUrl', 'Video link for free courses (e.g. YouTube)'), payLink, num('order', 'Order')],
    preview: { select: { title: 'title', subtitle: 'price' } },
  }),
];

export const schemaTypes = [...documents, ...sections, ...objects];
