const exerciseResponses = {
  map: 'A sketch can reveal detours and places to rest. Ask which part of the route felt different on a hot day. Offer a spoken description if drawing or reading a map is difficult.',
  tell: 'A story can reveal why someone changed route, and what they noticed or felt. Ask about one specific moment, then let them choose which details to share.',
  photo: 'A photo or object can prompt details that are hard to recall on demand. Offer the option of describing it from memory so that taking or sharing a photo stays optional.'
};

const exercise = document.querySelector('#try');
const exerciseResult = document.querySelector('#exercise-result');
const analysisSelect = document.querySelector('#analysis-view');
const analysisReadings = document.querySelectorAll('[data-reading]');
const sectionLinks = [...document.querySelectorAll('#toolbox-sections a')];
const panels = [...document.querySelectorAll('[data-panel]')];
const readingOutlines = new Map([...document.querySelectorAll('.outline')].map(outline => {
  const links = [...outline.querySelectorAll('a')];
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  return [outline.closest('[data-panel]'), { links, sections }];
}));
const planning = document.querySelector('#planning');
const planningStages = [...planning.querySelectorAll('.stage')];
const stagePrevious = document.querySelector('#stage-previous');
const stageNext = document.querySelector('#stage-next');
let currentStage = planningStages[0];
const storyboard = document.querySelector('#storyboard');
const storyScenes = [...storyboard.querySelectorAll('.story-scene')];
let storyIndex = 0;
const storyLinks = [...document.querySelectorAll('.story-scenes a')];
const storyPrevious = document.querySelector('#story-previous');
const storyNext = document.querySelector('#story-next');
const storyPosition = document.querySelector('#story-position');
let activePanel = panels[0];
const header = document.querySelector('.notes-header');
const sources = document.querySelector('#sources-dialog');
const sourcesOpen = document.querySelector('#sources-open');
const stageFields = [...document.querySelectorAll('.stage textarea')];
const actionFields = [...document.querySelectorAll('.plan-next input')];
const planContent = document.querySelector('#plan-content');
const planSummary = document.querySelector('#plan-summary');
const openList = document.querySelector('#plan-open-list');
const planStatus = document.querySelector('#plan-status');
const planStorage = document.querySelector('#plan-storage');
const storageKey = 'incore-med.adoption-toolbox.plan.v1';
const planPrompts = {
  frame: {
    title: 'Inquiry question and intended use',
    prompt: 'What do you want to understand? Who will use the findings and in what discussion or decision?'
  },
  recruit: {
    title: 'Participation and recruitment',
    prompt: 'Whose experience matters, how will you reach those people, and what will you do if they cannot take part?'
  },
  localise: {
    title: 'Activities and local changes',
    prompt: 'What will participants do or make, why did you choose those activities, and what will you adapt for this setting?'
  },
  'data-plan': {
    title: 'Data collection and stewardship',
    prompt: 'What will you collect in each phase, and how will it help answer the question? Who checks it? Agree IDs, permissions, storage, access and a fallback.'
  },
  rehearse: {
    title: 'Rehearsal and revisions',
    prompt: 'Who will try the full sequence? Test whether one sample contribution can be captured with permission and traced to its prompt and context. When will you revise the plan?'
  },
  run: {
    title: 'Facilitation and capture',
    prompt: 'Who will facilitate and document the Lab? Who will check the register and log missed perspectives, refused recordings and changes to the activities?'
  },
  interpret: {
    title: 'Data preparation and analysis',
    prompt: 'Who will reconcile and clean the dataset, and when? Decide what you will code, how the team will develop and review themes, and how you will trace each insight to supporting and competing evidence.'
  },
  share: {
    title: 'Sharing and follow-up',
    prompt: 'What will you return to participants, whose feedback will you seek, and who will act on it?'
  }
};

function updateExercise() {
  const choice = exercise.querySelector('input:checked');
  if (choice) exerciseResult.textContent = exerciseResponses[choice.value];
}

function updateReading() {
  for (const reading of analysisReadings) {
    reading.hidden = reading.dataset.reading !== analysisSelect.value;
  }
}

function markCurrent(links, activeId) {
  for (const link of links) {
    if (link.hash === '#' + activeId) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  }
}

function showPlanningStage(stage) {
  currentStage = stage;
  for (const item of planningStages) item.hidden = item !== stage;
  markCurrent(readingOutlines.get(planning).links, stage.id);

  const index = planningStages.indexOf(stage);
  for (const [link, neighbour, direction] of [
    [stagePrevious, planningStages[index - 1], '← '],
    [stageNext, planningStages[index + 1], ' →']
  ]) {
    link.hidden = !neighbour;
    if (neighbour) {
      link.href = '#' + neighbour.id;
      const title = neighbour.querySelector('.stage-title').textContent;
      link.textContent = link === stagePrevious ? direction + title : title + direction;
      link.setAttribute('aria-label', (link === stagePrevious ? 'Previous stage, ' : 'Next stage, ') + title);
    }
  }
}

function showStoryScene(scene) {
  storyIndex = storyScenes.indexOf(scene);
  for (const item of storyScenes) item.hidden = item !== scene;
  for (const nearby of storyScenes.slice(Math.max(0, storyIndex - 1), storyIndex + 2)) {
    nearby.querySelector('.story-image').loading = 'eager';
  }
  markCurrent(storyLinks, scene.id);
  storyPosition.textContent = 'Scene ' + (storyIndex + 1) + ' of ' + storyScenes.length;
  storyPrevious.setAttribute('aria-disabled', String(storyIndex === 0));
  storyNext.setAttribute('aria-disabled', String(storyIndex === storyScenes.length - 1));
}

function goToStoryScene(scene) {
  if (!scene || scene === storyScenes[storyIndex]) return;
  history.pushState(null, '', '#' + scene.id);
  showStoryScene(scene);
}

function showRoute(id) {
  const target = document.getElementById(id);
  if (id !== 'main') {
    const fallback = id.startsWith('contributed-') ? document.querySelector('#cases') : panels[0];
    activePanel = target?.closest('[data-panel]') ?? fallback;
  }
  for (const panel of panels) panel.hidden = panel !== activePanel;
  document.title = activePanel.querySelector('h1').textContent.trim() + ' | Democracy Labs adoption toolbox';
  for (const link of sectionLinks) {
    if (link.dataset.view === activePanel.dataset.panel) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }

  if (activePanel === storyboard) {
    showStoryScene(target?.closest('.story-scene') ?? storyScenes[storyIndex]);
  } else if (activePanel === planning) {
    const stage = target?.closest('.stage');
    if (stage) stage.open = true;
    showPlanningStage(stage ?? currentStage);
  }

  const disclosure = target?.closest('details:is(.stage, .case, .analysis-section, .material-group, .stage-links)');
  if (disclosure) {
    disclosure.open = true;
    if (disclosure === target) return disclosure.querySelector('summary');
  }

  if (target === activePanel) return activePanel.querySelector('h1');
  return target;
}

function buildPlanDecisions() {
  const template = document.querySelector('#plan-decision-template');
  return stageFields.map(stageField => {
    const stageId = stageField.closest('.stage').id;
    const { title, prompt } = planPrompts[stageId];
    const card = template.content.firstElementChild.cloneNode(true);
    const label = card.querySelector('label');
    const guidance = card.querySelector('a');
    const description = card.querySelector('.plan-decision-prompt');
    const planField = card.querySelector('textarea');

    card.id = 'plan-' + stageId;
    card.tabIndex = -1;
    label.textContent = title;
    guidance.href = '#' + stageId;
    guidance.setAttribute('aria-label', 'Planning guidance for ' + title.toLowerCase());
    description.id = card.id + '-prompt';
    description.textContent = prompt;
    planField.id = card.id + '-answer';
    planField.setAttribute('aria-describedby', description.id);
    label.htmlFor = planField.id;
    planContent.append(card);

    const openItem = document.createElement('li');
    const link = document.createElement('a');
    link.href = '#' + card.id;
    link.textContent = title;
    openItem.append(link);
    openList.append(openItem);

    stageField.addEventListener('input', () => {
      planField.value = stageField.value;
      recordPlan(stageField);
    });
    planField.addEventListener('input', () => {
      stageField.value = planField.value;
      recordPlan(stageField);
    });
    return { title, prompt, stageField, planField, openItem };
  });
}

function updatePlanReview() {
  let recorded = 0;
  for (const { planField, openItem } of planDecisions) {
    const hasDecision = planField.value.trim() !== '';
    openItem.hidden = hasDecision;
    if (hasDecision) recorded += 1;
  }
  openList.hidden = recorded === planDecisions.length;
  planSummary.textContent = openList.hidden
    ? 'Every section has a note. Review your decisions together before using the plan.'
    : recorded + ' of ' + planDecisions.length + ' decisions recorded.';
}

function setStorageMessage(available) {
  planStorage.textContent = available
    ? 'Saved in this browser on this device. Keep participant records in your project’s approved workspace.'
    : 'Browser storage is unavailable. Download your plan to keep a copy. Keep participant records in your project’s approved workspace.';
}

function readSavedPlan() {
  const notes = JSON.parse(localStorage.getItem(storageKey) ?? '{}');
  return notes && typeof notes === 'object' && !Array.isArray(notes) ? notes : {};
}

function loadPlan() {
  try {
    const notes = readSavedPlan();
    for (const field of [...stageFields, ...actionFields]) {
      field.value = typeof notes[field.id] === 'string' ? notes[field.id] : '';
    }
    for (const { planField, stageField } of planDecisions) planField.value = stageField.value;
    setStorageMessage(true);
  } catch {
    setStorageMessage(false);
  }
  updatePlanReview();
}

function recordPlan(field) {
  updatePlanReview();
  try {
    const notes = { ...readSavedPlan(), [field.id]: field.value };
    localStorage.setItem(storageKey, JSON.stringify(notes));
    setStorageMessage(true);
  } catch {
    setStorageMessage(false);
  }
  planStatus.textContent = '';
}

function downloadPlan() {
  const [action, owner, date] = actionFields.map(field => field.value.trim() || '[To decide]');
  const next = '## Next action\n\n' + action + '\n\n- **Owner** ' + owner + '\n- **Target date** ' + date;
  const decisions = planDecisions.map(({ title, prompt, planField }) =>
    '## ' + title + '\n\n' + (planField.value.trim() || '[To decide] ' + prompt)
  );
  const plan = ['# Democracy Lab plan', next, ...decisions];
  download('Democracy-Labs-My-Adoption-Plan.md', plan.join('\n\n') + '\n');
  planStatus.textContent = 'Your plan download is ready.';
}

function download(filename, content) {
  const url = URL.createObjectURL(new Blob([content], { type: 'text/markdown;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

document.querySelectorAll('[data-enhanced]').forEach(element => { element.hidden = false; });
exercise.addEventListener('change', updateExercise);
updateExercise();
analysisSelect.addEventListener('change', updateReading);
updateReading();

storyPrevious.addEventListener('click', () => goToStoryScene(storyScenes[storyIndex - 1]));
storyNext.addEventListener('click', () => goToStoryScene(storyScenes[storyIndex + 1]));

document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const id = link.hash.slice(1);
  if (storyLinks.includes(link)) {
    event.preventDefault();
    goToStoryScene(document.getElementById(id));
    return;
  }
  const adjacentStage = link === stagePrevious || link === stageNext;
  if (adjacentStage) {
    event.preventDefault();
    history.pushState(null, '', link.hash);
  }

  const target = showRoute(id);
  if (adjacentStage) planning.scrollIntoView();
  if (target) requestAnimationFrame(() => target.focus({ preventScroll: true }));
});
let positionFrame = 0;
function markReadingPosition() {
  const outline = readingOutlines.get(activePanel);
  if (outline && activePanel !== planning) {
    const { links, sections } = outline;
    const marker = Math.max(0, header.getBoundingClientRect().bottom) + 32;
    const anchor = document.getElementById(location.hash.slice(1));
    const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const byAnchor = atBottom && sections.find(section => section.contains(anchor) && section.getBoundingClientRect().top < window.innerHeight);
    const openSection = sections.find(section => section.matches('details[open]'));
    const byPosition = sections.findLast(section => section.getBoundingClientRect().top <= marker);
    markCurrent(links, (openSection || byAnchor || byPosition || sections[0]).id);
  }
  positionFrame = 0;
}
function queuePositionUpdate() {
  if (!positionFrame) positionFrame = requestAnimationFrame(markReadingPosition);
}
document.addEventListener('toggle', queuePositionUpdate, true);
window.addEventListener('scroll', queuePositionUpdate, { passive: true });
window.addEventListener('resize', queuePositionUpdate);
sourcesOpen.addEventListener('click', () => sources.showModal());
sources.addEventListener('close', () => sourcesOpen.focus());
const routeAliases = new Map([
  ['', 'storyboard'],
  ['start', 'planning'],
  ['roadmap', 'planning'],
  ['title', 'planning'],
  ['adaptation-domains', 'cases']
]);
function syncLocation() {
  const hash = location.hash.slice(1);
  const id = routeAliases.get(hash) ?? hash;
  showRoute(id);
  const target = document.getElementById(id);
  if (target?.matches('[data-panel]')) window.scrollTo(0, 0);
  else if (target?.matches('.stage')) planning.scrollIntoView();
  else if (target?.matches('.story-scene')) storyboard.scrollIntoView();
  else target?.scrollIntoView();
  queuePositionUpdate();
}
window.addEventListener('hashchange', syncLocation);
document.addEventListener('toolbox:contributed-examples', () => {
  const cases = document.querySelector('#cases');
  const outline = readingOutlines.get(cases);
  outline.links = [...cases.querySelectorAll('.outline a')];
  outline.sections = outline.links.map(link => document.getElementById(link.hash.slice(1)));
  if (location.hash.startsWith('#contributed-')) syncLocation();
  else queuePositionUpdate();
});
const planDecisions = buildPlanDecisions();
syncLocation();
loadPlan();
queuePositionUpdate();
for (const field of actionFields) field.addEventListener('input', () => recordPlan(field));
window.addEventListener('storage', event => {
  if (event.storageArea === localStorage && (event.key === storageKey || event.key === null)) loadPlan();
});
document.querySelector('#export-plan').addEventListener('click', downloadPlan);
