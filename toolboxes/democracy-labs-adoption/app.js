const exerciseResponses = {
  map: 'A sketch can reveal detours and places to rest. Ask which part of the route felt different on a hot day. Offer a spoken description if drawing or reading a map is difficult.',
  tell: 'A story can reveal why someone changed route, and what they noticed or felt. Ask about one specific moment, then let them choose which details to share.',
  photo: 'A photo or object can prompt details that are hard to recall on demand. Offer the option of describing it from memory so that taking or sharing a photo stays optional.'
};

const exercise = document.querySelector('#try');
const exerciseResult = document.querySelector('#exercise-result');
const analysisSelect = document.querySelector('#analysis-view');
const analysisReadings = document.querySelectorAll('[data-reading]');
const outlineLinks = [...document.querySelectorAll('#outline a')];
const sectionLinks = [...document.querySelectorAll('#toolbox-sections a')];
const panels = [...document.querySelectorAll('[data-panel]')];
const stages = [...document.querySelectorAll('.stage')];
const storyScenes = [...document.querySelectorAll('.story-scene')];
const storyLinks = [...document.querySelectorAll('.story-scenes a')];
const storyPrevious = document.querySelector('#story-previous');
const storyNext = document.querySelector('#story-next');
const storyPosition = document.querySelector('#story-position');
let activePanel = panels[0];
const header = document.querySelector('.notes-header');
const sources = document.querySelector('#sources-dialog');
const sourcesOpen = document.querySelector('#sources-open');
const fields = [...document.querySelectorAll('.stage textarea')];
const planContent = document.querySelector('#plan-content');
const planSummary = document.querySelector('#plan-summary');
const planStatus = document.querySelector('#plan-status');
const planStorage = document.querySelector('#plan-storage');
const storageKey = 'incore-med.adoption-toolbox.plan.v1';
let storageAvailable = false;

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

function showStoryScene(scene) {
  const index = storyScenes.indexOf(scene);
  for (const item of storyScenes) item.hidden = item !== scene;
  markCurrent(storyLinks, scene.id);
  storyPosition.textContent = 'Scene ' + (index + 1) + ' of ' + storyScenes.length;
  for (const [link, neighbour] of [[storyPrevious, storyScenes[index - 1]], [storyNext, storyScenes[index + 1]]]) {
    link.hidden = !neighbour;
    if (neighbour) link.href = '#' + neighbour.id;
    else link.removeAttribute('href');
  }
}

function showRoute(id) {
  const target = document.getElementById(id);
  if (id !== 'main') activePanel = target?.closest('[data-panel]') ?? panels[0];
  for (const panel of panels) panel.hidden = panel !== activePanel;
  document.title = activePanel.querySelector('h1').textContent.trim() + ' | Democracy Labs adoption toolbox';
  for (const link of sectionLinks) {
    if (link.dataset.view === activePanel.dataset.panel) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }

  const storyScene = target?.closest('.story-scene');
  if (storyScene) showStoryScene(storyScene);

  const disclosure = target?.closest('.stage, .case, .stage-links');
  if (disclosure) {
    disclosure.open = true;
    if (disclosure.matches('.stage')) markCurrent(outlineLinks, disclosure.id);
    if (disclosure === target) return disclosure.querySelector('summary');
  }

  if (target === activePanel) return activePanel.querySelector('h1');
  return target;
}

function planEntries() {
  return fields.map(field => {
    const stage = field.closest('.stage');
    return {
      stageId: stage.id,
      title: stage.querySelector('.stage-title').textContent.trim(),
      prompt: field.labels[0].textContent,
      note: field.value.trim()
    };
  });
}

function updatePlan() {
  const notes = planEntries().filter(entry => entry.note);
  planContent.replaceChildren(...notes.map(({ stageId, title, note }) => {
    const item = document.createElement('li');
    const label = document.createElement('a');
    label.href = '#' + stageId;
    label.textContent = title;
    item.append(label, document.createTextNode('\n' + note));
    return item;
  }));
  planContent.hidden = notes.length === 0;
  planSummary.textContent = notes.length === 0
    ? 'Start with any roadmap stage. You can also download a blank plan.'
    : notes.length + ' of ' + fields.length + ' stages have notes. Review them before sharing the plan.';
}

function setStorageMessage() {
  planStorage.textContent = storageAvailable
    ? 'Notes stay in this browser on this device. Download a copy to keep or share. Store participant records in your project’s own approved workspace.'
    : 'This browser cannot save notes between visits. Download a copy before closing this page. Store participant records in your project’s own approved workspace.';
}

function loadPlan() {
  try {
    const raw = localStorage.getItem(storageKey);
    storageAvailable = true;
    if (raw !== null) {
      const notes = JSON.parse(raw);
      for (const field of fields) {
        if (typeof notes?.[field.id] === 'string') field.value = notes[field.id];
      }
    }
  } catch {
    storageAvailable = false;
  }
  setStorageMessage();
}

function recordPlan() {
  updatePlan();
  try {
    const notes = Object.fromEntries(fields.map(field => [field.id, field.value]));
    localStorage.setItem(storageKey, JSON.stringify(notes));
    storageAvailable = true;
  } catch {
    storageAvailable = false;
  }
  setStorageMessage();
  planStatus.textContent = '';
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

document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const target = showRoute(link.hash.slice(1));
  if (target) requestAnimationFrame(() => target.focus({ preventScroll: true }));
});
let positionFrame = 0;
function markReadingPosition() {
  if (activePanel === panels[0]) {
    const marker = Math.max(0, header.getBoundingClientRect().bottom) + 32;
    const currentStage = stages.findLast(item => item.getBoundingClientRect().top <= marker);
    markCurrent(outlineLinks, currentStage?.id ?? stages[0].id);
  }
  positionFrame = 0;
}
function queuePositionUpdate() {
  if (!positionFrame) positionFrame = requestAnimationFrame(markReadingPosition);
}
for (const stage of stages) stage.addEventListener('toggle', queuePositionUpdate);
window.addEventListener('scroll', queuePositionUpdate, { passive: true });
window.addEventListener('resize', queuePositionUpdate);
sourcesOpen.addEventListener('click', () => sources.showModal());
sources.addEventListener('close', () => sourcesOpen.focus());
function syncLocation() {
  const id = location.hash.slice(1);
  showRoute(id);
  const target = document.getElementById(id);
  if (target?.matches('[data-panel]')) window.scrollTo(0, 0);
  else target?.scrollIntoView();
}
window.addEventListener('hashchange', syncLocation);
markCurrent(outlineLinks, 'frame');
showStoryScene(storyScenes[0]);
syncLocation();
loadPlan();
queuePositionUpdate();
fields.forEach(field => field.addEventListener('input', recordPlan));
updatePlan();
document.querySelector('#export-plan').addEventListener('click', () => {
  const plan = planEntries().map(({ title, prompt, note }) =>
    '## ' + title + '\n\n' + prompt + '\n\n' + (note || '[Add your decision]'));
  download('Democracy-Labs-My-Adoption-Plan.md', '# My Democracy Labs adoption plan\n\n' + plan.join('\n\n') + '\n');
  planStatus.textContent = 'Your plan download is ready.';
});
