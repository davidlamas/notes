import { serviceUrl } from './config.js';
import { caseIdPattern, normaliseExample, renderExample } from './model.js';

const menu = document.querySelector('#contributed-examples-menu');
const state = document.querySelector('#contributed-examples-state');
const list = document.querySelector('#field-workshops');

async function loadExamples() {
  if (!serviceUrl) return;
  state.textContent = 'Loading contributed examples…';
  try {
    const response = await fetch(new URL('/published', serviceUrl), { cache: 'no-store' });
    if (!response.ok) throw new Error('Could not load examples.');
    const { examples } = await response.json();
    const links = document.createDocumentFragment();
    const cases = document.createDocumentFragment();
    for (const record of examples) {
      if (!caseIdPattern.test(record.id)) throw new Error('Invalid example ID.');
      const hasImage = record.image && caseIdPattern.test(record.image.id);
      const example = normaliseExample(record, { withImage: Boolean(hasImage) });
      const id = 'contributed-' + record.id;
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = '#' + id;
      link.textContent = example.case.title;
      item.append(link);
      links.append(item);

      const details = document.createElement('details');
      details.className = 'case';
      details.id = id;
      details.name = 'adaptations';
      const summary = document.createElement('summary');
      const title = document.createElement('h2');
      title.textContent = example.case.title;
      summary.append(title);
      const body = document.createElement('div');
      body.className = 'case-body';
      const imageUrl = hasImage
        ? new URL('/media/' + record.id + '/' + record.image.id, serviceUrl)
        : null;
      renderExample(body, example, imageUrl);
      details.append(summary, body);
      cases.append(details);
    }
    menu.replaceChildren(links);
    list.append(cases);
    if (examples.length) {
      document.querySelector('#cases .notes-subtitle').textContent =
        'Compare how teams adapted the method to different questions, participants and settings.';
    }
    menu.hidden = examples.length === 0;
    state.hidden = examples.length > 0;
    state.textContent = 'No contributed examples yet.';
    document.dispatchEvent(new Event('toolbox:contributed-examples'));
  } catch {
    state.textContent = 'Contributed examples are temporarily unavailable.';
  }
}

const examplesPanel = document.querySelector('#cases');
let requested = false;
function onExamplesVisible() {
  if (examplesPanel.hidden || requested) return;
  requested = true;
  loadExamples();
}
const visibility = new MutationObserver(onExamplesVisible);
visibility.observe(examplesPanel, { attributes: true, attributeFilter: ['hidden'] });
onExamplesVisible();
