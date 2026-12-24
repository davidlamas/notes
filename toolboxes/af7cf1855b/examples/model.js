export const fields = [
  { key: 'title', label: 'Title', limit: 110 },
  { key: 'question', label: 'Research question', limit: 500, lines: 2 },
  { key: 'locus', label: 'Locus', hint: 'Where did the inquiry happen, and who took part?', limit: 900, lines: 2 },
  { key: 'ethos', label: 'Ethos', hint: 'What guided choices about participation?', limit: 900, lines: 2 },
  { key: 'toolkit', label: 'Toolkit', hint: 'What did you use or adapt?', limit: 900, lines: 2 },
  { key: 'timeline', label: 'Timeline', hint: 'What happened before, during and after the Lab?', limit: 900, lines: 2 },
  { key: 'activities', label: 'Activities and artefacts', hint: 'Describe what people did or made.', limit: 3000, lines: 4 },
  { key: 'analysis', label: 'Data collection and analysis', hint: 'What was recorded, and how did you interpret it?', limit: 3000, lines: 4 },
  { key: 'insights', label: 'Insights and limits', hint: 'What did you learn, and what remains open?', limit: 3000, lines: 4 },
  { key: 'adaptation', label: 'Try a variation', hint: 'What could another team change for its own setting?', limit: 1500, lines: 3, optional: true },
  { key: 'credit', label: 'Public attribution', hint: 'Name the people or organisation to credit.', limit: 180 },
  { key: 'source', label: 'Public source URL', limit: 400, optional: true, type: 'url' }
];

export const imageFields = [
  { key: 'alt', label: 'Image description', limit: 250 },
  { key: 'caption', label: 'Image caption', limit: 500 },
  { key: 'credit', label: 'Image credit', limit: 180 }
];

export const maxImageBytes = 2 * 1024 * 1024;
export const imageTypes = ['image/jpeg', 'image/png', 'image/webp'];
export const caseIdPattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;

export const publicLink = value => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
};

export function normaliseExample(input, { complete = true, withImage = false } = {}) {
  if (!input || input.schemaVersion !== 1) throw new Error('Choose a version 1 example JSON file.');
  if (typeof input.case !== 'object' || !input.case) throw new Error('The example is missing its fields.');
  const result = { schemaVersion: 1, case: {} };
  for (const spec of fields) {
    const raw = input.case[spec.key] ?? '';
    if (typeof raw !== 'string') throw new Error(spec.label + ' must be text.');
    const value = raw.trim();
    if (complete && !spec.optional && !value) throw new Error('Fill in ' + spec.label.toLowerCase() + '.');
    if (value.length > spec.limit) throw new Error(spec.label + ' exceeds its character limit.');
    if (spec.type === 'url' && value && !publicLink(value)) throw new Error('Use an HTTPS source URL.');
    result.case[spec.key] = value;
  }
  if (withImage) {
    result.image = {};
    for (const spec of imageFields) {
      const raw = input.image?.[spec.key] ?? '';
      if (typeof raw !== 'string' || raw.trim().length > spec.limit || (complete && !raw.trim())) {
        throw new Error('Check the ' + spec.label.toLowerCase() + '.');
      }
      result.image[spec.key] = raw.trim();
    }
  }
  return result;
}

export function renderExample(host, example, imageUrl) {
  function insert(parent, tag, content, className) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (content) element.textContent = content;
    parent.append(element);
    return element;
  }
  const record = example.case;
  host.replaceChildren();
  insert(host, 'p', record.question, 'measure');
  const facts = insert(host, 'dl', '', 'stage-facts');
  for (const key of ['locus', 'ethos', 'toolkit', 'timeline']) {
    const row = insert(facts, 'div');
    insert(row, 'dt', fields.find(field => field.key === key).label);
    insert(row, 'dd', record[key]);
  }
  for (const key of ['activities', 'analysis', 'insights', 'adaptation']) {
    if (!record[key]) continue;
    const section = insert(host, 'section', '', 'case-section');
    insert(section, 'h3', fields.find(field => field.key === key).label);
    for (const paragraph of record[key].split(/\n\s*\n/)) {
      insert(section, 'p', paragraph, 'measure');
    }
  }
  if (example.image && imageUrl) {
    const figure = insert(host, 'figure', '', 'submitted-image');
    const image = insert(figure, 'img');
    image.alt = example.image.alt;
    image.loading = 'lazy';
    image.src = imageUrl;
    insert(figure, 'figcaption', example.image.caption + ' Credit: ' + example.image.credit);
  }
  const attribution = insert(host, 'p', record.credit, 'example-attribution small subtle');
  const href = publicLink(record.source);
  if (href) {
    attribution.append(' ');
    const link = insert(attribution, 'a', 'Source');
    link.href = href;
  }
}
