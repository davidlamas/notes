import { serviceUrl } from './config.js';
import { fields, imageFields, imageTypes, maxImageBytes, normaliseExample, renderExample } from './model.js';

const byId = id => document.getElementById(id);
const form = byId('example-form');
const editor = byId('editor');
const review = byId('review');
const about = byId('about-dialog');
const aboutOpen = byId('about-open');
const imageInput = byId('example-image');
const scratchKey = 'democracy-labs.example-draft.v1';
const sessionKey = 'democracy-labs.examples-session.v1';
const oauthKey = 'democracy-labs.examples-oauth-state.v1';
const imageInputs = new Map();
const textInputs = new Map();
let editing;
let submissionId;
let session;
let token = '';
let images = [];
let reviewOpener;
let currentQueueRequest = 0;
let capabilities = { contributor: false, moderator: false, images: false };

const icons = {
  preview: 'M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12Zm10-2a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z',
  edit: 'm4 16 11-11 4 4L8 20H4v-4Zm9-9 4 4M3 22h18',
  review: 'M5 4h14v16H5zM8 9h8m-8 4h8m-8 4h3',
  withdraw: 'M4 12h16M8 7l-5 5 5 5',
  remove: 'M4 7h16M9 7V4h6v3m2 0-1 13H8L7 7'
};

function report(id, message, error = false) {
  const target = byId(id);
  target.textContent = message;
  target.classList.toggle('error', error);
}

function button(label, action, icon) {
  const control = document.createElement('button');
  control.type = 'button';
  control.className = 'notes-button';
  if (!icon) control.textContent = label;
  else {
    control.classList.add('icon-button');
    control.title = label;
    control.setAttribute('aria-label', label);
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(svg.namespaceURI, 'path');
    path.setAttribute('d', icons[icon]);
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-width', '1.6');
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round');
    svg.append(path);
    control.append(svg);
  }
  control.addEventListener('click', action);
  return control;
}

function buildFields() {
  for (const [prefix, specs, container, registry] of [
    ['example', fields, byId('example-fields'), textInputs],
    ['image', imageFields, byId('image-fields'), imageInputs]
  ]) {
    for (const spec of specs) {
      const row = document.createElement('div');
      if (spec.lines >= 3) row.className = 'wide';
      const label = document.createElement('label');
      label.className = 'field-label';
      label.textContent = spec.label;
      const input = document.createElement(spec.lines ? 'textarea' : 'input');
      input.id = prefix + '-' + spec.key;
      input.maxLength = spec.limit;
      if (spec.lines) input.rows = spec.lines;
      else input.type = spec.type || 'text';
      input.required = prefix === 'example' && !spec.optional;
      label.htmlFor = input.id;
      row.append(label);
      if (spec.hint) {
        const hint = document.createElement('small');
        hint.className = 'field-hint';
        hint.id = input.id + '-hint';
        hint.textContent = spec.hint;
        input.setAttribute('aria-describedby', hint.id);
        row.append(hint);
      }
      row.append(input);
      container.append(row);
      registry.set(spec.key, input);
    }
  }
}

function selectedImage() {
  return imageInput.files[0] || (byId('keep-image').checked && editing?.example?.image ? 'keep' : null);
}

function collectExample(complete) {
  const image = selectedImage();
  if (image && image !== 'keep' && (!imageTypes.includes(image.type) || image.size > maxImageBytes)) {
    throw new Error('Choose a JPEG, PNG or WebP image under 2 MB.');
  }
  return normaliseExample({
    schemaVersion: 1,
    case: Object.fromEntries([...textInputs].map(([key, input]) => [key, input.value])),
    image: Object.fromEntries([...imageInputs].map(([key, input]) => [key, input.value]))
  }, { complete, withImage: Boolean(image) });
}

async function api(path, { method = 'GET', body, media = false } = {}) {
  const headers = {};
  if (token) headers.Authorization = 'Bearer ' + token;
  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(body);
  }
  const response = await fetch(new URL(path, serviceUrl), { method, headers, body, cache: 'no-store' });
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(data?.error || 'The submissions service could not complete that request.');
  }
  return media ? response.blob() : response.json();
}

function releaseImages() {
  for (const url of images) URL.revokeObjectURL(url);
  images = [];
}

async function previewImage(example, caseId, chosen) {
  let blob;
  if (chosen instanceof File) blob = chosen;
  else if (example.image?.id && caseId) {
    blob = await api('/media/' + caseId + '/' + example.image.id, { media: true });
  }
  if (!blob) return null;
  const url = URL.createObjectURL(blob);
  images.push(url);
  return url;
}

function showEditor(record, draft) {
  editing = record ? { ...record, example: record.draft || record.published } : null;
  submissionId = editing ? null : crypto.randomUUID();
  const example = draft || editing?.example;
  for (const [key, input] of textInputs) input.value = example?.case?.[key] || '';
  for (const [key, input] of imageInputs) input.value = example?.image?.[key] || '';
  byId('keep-image-label').hidden = !editing?.example?.image;
  byId('keep-image').checked = Boolean(editing?.example?.image);
  byId('share-permission').checked = false;
  imageInput.value = '';
  byId('editor-title').textContent = editing ? 'Edit example' : 'Add an example';
  byId('submit-example').hidden = !session;
  byId('image-fields').hidden = Boolean(session && !capabilities.images);
  byId('submit-example').textContent = session?.role === 'moderator' && editing ? 'Save for review' : 'Submit for review';
  report('editor-status', editing?.note || (session ? '' : capabilities.contributor
    ? 'Sign in on the management page to submit a draft.'
    : 'Submissions are currently closed. You can preview and download a draft.'));
  editor.showModal();
}

const readScratch = () => {
  try {
    const draft = localStorage.getItem(scratchKey);
    if (!draft) return null;
    const example = JSON.parse(draft);
    return normaliseExample(example, { complete: false, withImage: Boolean(example.image) });
  } catch {
    return null;
  }
};

function describe(record) {
  if (record.removalRequested) return ['Withdrawal requested', 'removal'];
  if (record.status === 'deleting') return ['Deletion pending', 'withdrawn'];
  if (record.published) {
    if (record.status === 'submitted') return ['Published, update in review', 'published'];
    if (record.status === 'changes_requested') return ['Published, changes requested', 'changes'];
    if (record.status === 'declined') return ['Published, update declined', 'declined'];
    return ['Published', 'published'];
  }
  return {
    submitted: ['In review', 'submitted'],
    changes_requested: ['Changes requested', 'changes'],
    declined: ['Declined', 'declined'],
    withdrawn: ['Withdrawn', 'withdrawn']
  }[record.status] || ['Draft', 'draft'];
}

async function loadQueue() {
  if (!session) return;
  const request = ++currentQueueRequest;
  const list = byId('case-list');
  const state = byId('queue-state');
  try {
    const { cases } = await api('/cases');
    if (!session || request !== currentQueueRequest) return;
    const moderate = session.role === 'moderator';
    list.replaceChildren();
    byId('queue-title').textContent = moderate ? 'Submitted examples' : 'My submissions';
    for (const record of cases) {
      const row = document.createElement('li');
      row.className = 'case-row';
      const title = document.createElement('strong');
      title.textContent = (record.draft || record.published)?.case?.title || record.title;
      const [status, kind] = describe(record);
      const badge = document.createElement('span');
      badge.className = 'case-status';
      badge.dataset.status = kind;
      badge.textContent = status;
      const updated = document.createElement('time');
      const date = new Date(record.updated);
      updated.dateTime = date.toISOString();
      updated.textContent = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' }).format(date);
      const actions = document.createElement('div');
      actions.className = 'row-actions';
      const canPreview = Boolean(record.draft || record.published);
      if (canPreview || moderate) {
        actions.append(button((moderate ? 'Review ' : 'Preview ') + title.textContent,
          event => showReview(record, event.currentTarget), moderate ? 'review' : 'preview'));
      }
      if (record.status !== 'deleting' && !record.removalRequested && canPreview) {
        actions.append(button('Edit ' + title.textContent, () => showEditor(record), 'edit'));
      }
      if (record.published && !record.removalRequested && !moderate) {
        actions.append(button('Request withdrawal of ' + title.textContent, event =>
          confirmAction(event.currentTarget, record, 'request-withdrawal',
            'Ask the moderator to remove this published example?'), 'withdraw'));
      }
      if (record.published && moderate) {
        actions.append(button('Unpublish ' + title.textContent, event =>
          confirmAction(event.currentTarget, record, 'unpublish',
            'Remove this example from the public toolbox?'), 'remove'));
      }
      row.append(title, badge, updated, actions);
      list.append(row);
    }
    list.hidden = cases.length === 0;
    state.hidden = cases.length > 0;
    state.textContent = moderate ? 'There are no submitted examples.' : 'You have no submitted examples.';
  } catch (error) {
    if (!session || request !== currentQueueRequest) return;
    state.hidden = false;
    state.textContent = error.message;
  }
}

async function confirmAction(control, record, operation, prompt) {
  if (!window.confirm(prompt)) return;
  control.disabled = true;
  try {
    await api('/cases/' + record.id + '/action', { method: 'POST', body: { operation, version: record.version } });
    report('manager-status', 'Example updated.');
    await loadQueue();
    byId('queue-title').focus();
  } catch (error) {
    report('manager-status', error.message, true);
    control.disabled = false;
  }
}

async function showReview(record, opener) {
  if (review.open) return;
  reviewOpener = opener;
  releaseImages();
  const example = record?.draft || record?.published || (!record ? collectExample(false) : null);
  const existingImage = selectedImage() === 'keep' ? editing?.example?.image : null;
  if (!record && example?.image && existingImage) example.image.id = existingImage.id;
  byId('review-title').textContent = example?.case.title || record?.title || 'Preview';
  byId('review-status').textContent = record
    ? [describe(record)[0], record.ownerEmail && 'Submitted by ' + record.ownerEmail, record.note].filter(Boolean).join('. ')
    : 'Draft preview';
  byId('review-note').value = '';
  byId('review-note-label').hidden = true;
  byId('review-previous').hidden = true;
  byId('review-previous').open = false;
  report('review-feedback', '');
  const actions = byId('review-actions');
  actions.replaceChildren();
  byId('review-body').replaceChildren();
  byId('review-previous-body').replaceChildren();
  review.showModal();
  try {
    if (example) {
      const media = await previewImage(example, record?.id || editing?.id, record ? null : selectedImage());
      if (!review.open) return releaseImages();
      renderExample(byId('review-body'), example, media);
      if (record?.draft && record.published) {
        byId('review-previous').hidden = false;
        const oldMedia = await previewImage(record.published, record.id);
        if (!review.open) return releaseImages();
        renderExample(byId('review-previous-body'), record.published, oldMedia);
      }
    }
  } catch {
    if (!review.open) return releaseImages();
    if (example) renderExample(byId('review-body'), example, null);
    report('review-feedback', 'The image preview could not be loaded.', true);
  }
  if (!record || !review.open) return;
  const moderate = session?.role === 'moderator';
  const action = (label, operation, confirmText) => actions.append(button(label, async () => {
    if (confirmText && !window.confirm(confirmText)) return;
    for (const item of actions.children) item.disabled = true;
    try {
      await api('/cases/' + record.id + '/action', {
        method: 'POST', body: { operation, version: record.version, note: byId('review-note').value }
      });
      review.close();
      report('manager-status', 'Example updated.');
      await loadQueue();
    } catch (error) {
      report('review-feedback', error.message, true);
      for (const item of actions.children) item.disabled = false;
    }
  }));
  if (moderate) {
    if (record.draft && !record.removalRequested && ['submitted', 'changes_requested'].includes(record.status)) {
      byId('review-note-label').hidden = false;
      action(record.published ? 'Publish update' : 'Publish example', 'approve', 'Publish this version in the toolbox?');
      action('Request changes', 'request-changes');
      action('Decline', 'decline');
    }
    if (record.published) {
      if (record.removalRequested) action('Keep published', 'keep-published');
      action('Unpublish', 'unpublish', 'Remove this example from the public toolbox?');
    } else {
      action('Permanently delete', 'purge', 'Permanently delete this example, its drafts and its files?');
    }
  } else if (record.status !== 'deleting') {
    if (record.published && !record.removalRequested) {
      action('Request withdrawal', 'request-withdrawal', 'Ask the moderator to remove the published example?');
    }
    if (record.draft && ['submitted', 'changes_requested'].includes(record.status)) {
      action('Withdraw draft', 'withdraw-draft', 'Withdraw this draft from review?');
    }
  }
}

function showSession() {
  byId('sign-out').hidden = !session;
  byId('signin-form').hidden = !capabilities.contributor || Boolean(session);
  byId('moderator-sign-in').hidden = !capabilities.moderator || Boolean(session);
  byId('new-example').hidden = session?.role === 'moderator';
  if (session) {
    report('manager-status', session.role === 'moderator' ? 'Signed in as moderator.' : 'Signed in as ' + session.email + '.');
    loadQueue();
  } else {
    currentQueueRequest++;
    byId('case-list').replaceChildren();
    byId('case-list').hidden = true;
    byId('queue-title').textContent = 'My submissions';
    byId('queue-state').hidden = false;
    byId('queue-state').textContent = capabilities.contributor || capabilities.moderator
      ? 'Sign in to see your submissions.' : 'Submissions are currently closed.';
  }
}

buildFields();
aboutOpen.addEventListener('click', () => about.showModal());
about.addEventListener('close', () => aboutOpen.focus());
byId('continue-draft').hidden = !readScratch();
byId('new-example').addEventListener('click', () => showEditor());
byId('continue-draft').addEventListener('click', () => showEditor(null, readScratch()));
byId('import-example').addEventListener('click', () => byId('import-file').click());
byId('import-file').addEventListener('change', async event => {
  try {
    const file = event.target.files[0];
    if (!file) return;
    if (file.size > 64 * 1024) throw new Error('The draft JSON file is too large.');
    const draft = JSON.parse(await file.text());
    showEditor(null, normaliseExample(draft, { complete: false, withImage: Boolean(draft.image) }));
  } catch (error) {
    report('manager-status', error instanceof SyntaxError ? 'Choose a valid example JSON file.' : error.message, true);
  } finally {
    event.target.value = '';
  }
});
byId('preview-example').addEventListener('click', event => {
  showReview(null, event.currentTarget).catch(error => report('editor-status', error.message, true));
});
review.addEventListener('close', () => {
  releaseImages();
  reviewOpener?.focus();
});
byId('save-draft').addEventListener('click', () => {
  try {
    localStorage.setItem(scratchKey, JSON.stringify(collectExample(false)));
    byId('continue-draft').hidden = false;
    report('editor-status', 'Draft text saved on this device.');
  } catch (error) {
    report('editor-status', error.message, true);
  }
});
byId('download-draft').addEventListener('click', () => {
  try {
    const draft = collectExample(false);
    const url = URL.createObjectURL(new Blob([JSON.stringify(draft, null, 2) + '\n'], { type: 'application/json' }));
    const anchor = document.createElement('a');
    anchor.download = 'democracy-lab-example.json';
    anchor.href = url;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) {
    report('editor-status', error.message, true);
  }
});
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!session) return;
  const submit = byId('submit-example');
  submit.disabled = true;
  try {
    const image = selectedImage();
    const payload = new FormData();
    payload.set('example', JSON.stringify(collectExample(true)));
    payload.set('permission', String(byId('share-permission').checked));
    if (editing) payload.set('version', String(editing.version));
    else payload.set('submissionId', submissionId);
    if (image === 'keep') payload.set('keepImage', editing.example.image.id);
    else if (image) payload.set('image', image);
    await api(editing ? '/cases/' + editing.id : '/cases', { method: 'POST', body: payload });
    editor.close();
    report('manager-status', 'Example sent for review.');
    await loadQueue();
  } catch (error) {
    report('editor-status', error.message, true);
  } finally {
    submit.disabled = false;
  }
});

byId('signin-form').addEventListener('submit', async event => {
  event.preventDefault();
  const submit = event.submitter;
  submit.disabled = true;
  try {
    await api('/auth/email', { method: 'POST', body: { email: byId('signin-email').value } });
    report('manager-status', 'Check your email for a one-time sign-in link.');
  } catch (error) {
    report('manager-status', error.message, true);
  } finally {
    submit.disabled = false;
  }
});
byId('moderator-sign-in').addEventListener('click', async () => {
  try {
    const { url, state } = await api('/auth/moderator', { method: 'POST', body: {} });
    sessionStorage.setItem(oauthKey, state);
    location.assign(url);
  } catch (error) {
    report('manager-status', error.message, true);
  }
});
byId('sign-out').addEventListener('click', async () => {
  try {
    await api('/auth/sign-out', { method: 'POST', body: {} });
    token = '';
    session = undefined;
    sessionStorage.removeItem(sessionKey);
    showSession();
    report('manager-status', 'Signed out.');
  } catch (error) {
    report('manager-status', error.message, true);
  }
});

async function start() {
  showSession();
  if (!serviceUrl) return;
  capabilities = await api('/capabilities');
  showSession();
  const hash = new URLSearchParams(location.hash.slice(1));
  const code = hash.get('sign-in');
  const state = hash.get('state');
  if (code) {
    history.replaceState(null, '', location.pathname + location.search);
    if (state && state !== sessionStorage.getItem(oauthKey)) {
      report('manager-status', 'Restart moderator sign-in from this page.', true);
      return;
    }
    if (state) sessionStorage.removeItem(oauthKey);
    const workspace = byId('manager-workspace');
    const confirmation = byId('sign-in-confirmation');
    const continueButton = byId('complete-sign-in');
    workspace.hidden = true;
    confirmation.hidden = false;
    continueButton.focus();
    continueButton.addEventListener('click', async () => {
      continueButton.disabled = true;
      try {
        const data = await api('/auth/consume', { method: 'POST', body: { code } });
        token = data.token;
        session = data.account;
        sessionStorage.setItem(sessionKey, token);
        confirmation.hidden = true;
        workspace.hidden = false;
        showSession();
        byId('queue-title').focus();
      } catch (error) {
        confirmation.hidden = true;
        workspace.hidden = false;
        showSession();
        report('manager-status', error.message, true);
        byId('manager-status').focus();
      }
    }, { once: true });
    return;
  }
  try {
    token = sessionStorage.getItem(sessionKey) || '';
    if (!token) return;
    session = await api('/auth/session');
    showSession();
  } catch {
    token = '';
    sessionStorage.removeItem(sessionKey);
  }
}

start().catch(error => report('manager-status', error.message, true));
