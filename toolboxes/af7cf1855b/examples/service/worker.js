import { caseIdPattern, imageTypes, maxImageBytes, normaliseExample } from '../model.js';

const minute = 60_000;
const maxFieldsBytes = 64 * 1024;
const tokenPattern = /^[A-Za-z0-9_-]{43}$/;
const emailPattern = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/;

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function requireCondition(condition, status, message) {
  if (!condition) throw new HttpError(status, message);
}

const json = (body, status = 200) => Response.json(body, { status });
const encode = bytes => btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
const token = () => encode(crypto.getRandomValues(new Uint8Array(32)));
const digest = async value => encode(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))));
const query = (env, sql, ...values) => env.DB.prepare(sql).bind(...values);

async function bodyWithin(request, max, format) {
  const size = Number(request.headers.get('Content-Length'));
  requireCondition(size <= max, 413, 'The submission is too large.');
  requireCondition(request.body, 400, 'A request body is required.');
  const stream = request.body.getReader();
  const chunks = [];
  let length = 0;
  try {
    for (;;) {
      const { done, value } = await stream.read();
      if (done) break;
      length += value.length;
      if (length > max) {
        await stream.cancel();
        throw new HttpError(413, 'The submission is too large.');
      }
      chunks.push(value);
    }
    const response = new Response(new Blob(chunks), { headers: request.headers });
    return await response[format]();
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(400, 'The submission could not be read.');
  } finally {
    stream.releaseLock();
  }
}

async function objectBody(request) {
  const value = await bodyWithin(request, maxFieldsBytes, 'json');
  requireCondition(value && typeof value === 'object' && !Array.isArray(value), 400, 'The request must be a JSON object.');
  return value;
}

async function limit(env, key, max, minutes) {
  const slot = Math.floor(Date.now() / (minutes * minute));
  const result = await query(env,
    'INSERT INTO rate_limits(rate_key,time_slot,uses,expires_at) VALUES(?,?,1,?) ON CONFLICT(rate_key,time_slot) DO UPDATE SET uses=uses+1 RETURNING uses',
    await digest(env.RATE_SECRET + ':' + key), slot, (slot + 1) * minutes * minute).first();
  requireCondition(result.uses <= max, 429, 'Too many requests. Try again later.');
}

async function makeSignInCode(env, account, role) {
  const code = token();
  await query(env, 'INSERT INTO sign_in_tokens VALUES(?,?,?,?)',
    await digest(code), account, role, Date.now() + 15 * minute).run();
  return code;
}

function returnToPage(env, code, state) {
  const url = new URL(env.FRONTEND_URL);
  const fragment = new URLSearchParams({ 'sign-in': code });
  if (state) fragment.set('state', state);
  url.hash = fragment.toString();
  return url.href;
}

function emailEnabled(env) {
  return Boolean(env.EMAIL_FROM && env.RATE_SECRET && (env.ZONE_SMTP_PASSWORD || env.EMAIL));
}

async function sendSignIn(request, env) {
  requireCondition(emailEnabled(env), 503, 'Email sign-in is currently unavailable.');
  const body = await objectBody(request);
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  requireCondition(email.length <= 254 && email.indexOf('@') <= 64 && emailPattern.test(email), 400, 'Enter a valid email address.');
  await limit(env, 'email-ip:' + (request.headers.get('CF-Connecting-IP') || ''), 12, 15);
  await limit(env, 'email:' + email, 3, 15);
  await limit(env, 'email-total', 60, 24 * 60);
  const code = await makeSignInCode(env, email, 'contributor');
  try {
    const message = {
      from: { email: env.EMAIL_FROM, name: 'Democracy Labs' },
      to: email,
      subject: 'Sign in to Democracy Labs examples',
      text: 'Open this link to sign in to Manage examples. It expires in 15 minutes.\n\n' +
        returnToPage(env, code) + '\n\nIf you did not ask for this link, you can ignore this message.'
    };
    if (env.ZONE_SMTP_PASSWORD) {
      const { sendThroughZone } = await import('./zone-mail.js');
      await sendThroughZone(env, message);
    } else {
      if (env.EMAIL_REPLY_TO) message.replyTo = env.EMAIL_REPLY_TO;
      await env.EMAIL.send(message);
    }
  } catch {
    await query(env, 'DELETE FROM sign_in_tokens WHERE token_hash=?', await digest(code)).run();
    throw new HttpError(503, 'The sign-in email could not be sent. Try again later.');
  }
  return json({ ok: true });
}

async function moderatorStart(request, env) {
  requireCondition(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET && env.MODERATOR_GITHUB_ID,
    503, 'Moderator sign-in is currently unavailable.');
  await limit(env, 'moderator:' + (request.headers.get('CF-Connecting-IP') || ''), 12, 15);
  const state = token();
  const verifier = token();
  await query(env, 'INSERT INTO oauth_states VALUES(?,?,?)', await digest(state), verifier, Date.now() + 10 * minute).run();
  const url = new URL('https://github.com/login/oauth/authorize');
  url.search = new URLSearchParams({
    client_id: env.GITHUB_CLIENT_ID,
    redirect_uri: env.GITHUB_CALLBACK_URL,
    code_challenge: await digest(verifier),
    code_challenge_method: 'S256',
    state
  }).toString();
  return json({ url: url.href, state });
}

async function moderatorCallback(url, env) {
  const state = url.searchParams.get('state') || '';
  const code = url.searchParams.get('code');
  requireCondition(tokenPattern.test(state) && code, 400, 'Restart moderator sign-in from Manage examples.');
  const saved = await query(env, 'DELETE FROM oauth_states WHERE token_hash=? AND expires_at>? RETURNING verifier',
    await digest(state), Date.now()).first();
  requireCondition(saved, 400, 'This moderator sign-in has expired.');
  const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json' },
    body: new URLSearchParams({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: env.GITHUB_CALLBACK_URL,
      code_verifier: saved.verifier
    })
  });
  const granted = await tokenResponse.json();
  requireCondition(tokenResponse.ok && granted.access_token, 403, 'GitHub sign-in failed.');
  const profileResponse = await fetch('https://api.github.com/user', {
    headers: {
      Authorization: 'Bearer ' + granted.access_token,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'Democracy-Labs-Examples'
    }
  });
  const profile = await profileResponse.json();
  requireCondition(profileResponse.ok && String(profile.id) === env.MODERATOR_GITHUB_ID,
    403, 'This GitHub account is not a moderator.');
  const signIn = await makeSignInCode(env, 'github:' + profile.id, 'moderator');
  return Response.redirect(returnToPage(env, signIn, state), 303);
}

function accountView(account) {
  return account.role === 'moderator' ? { role: account.role } : { role: account.role, email: account.account };
}

async function consumeSignIn(request, env) {
  const { code } = await objectBody(request);
  requireCondition(typeof code === 'string' && tokenPattern.test(code), 400, 'This sign-in link is invalid.');
  const account = await query(env, 'DELETE FROM sign_in_tokens WHERE token_hash=? AND expires_at>? RETURNING account,role',
    await digest(code), Date.now()).first();
  requireCondition(account, 403, 'This sign-in link has expired or already been used.');
  const bearer = token();
  await query(env, 'INSERT INTO sessions VALUES(?,?,?,?)',
    await digest(bearer), account.account, account.role, Date.now() + (account.role === 'moderator' ? 45 : 180) * minute).run();
  return json({ token: bearer, account: accountView(account) });
}

async function getAccount(request, env, optional = false) {
  const value = request.headers.get('Authorization') || '';
  if (optional && !value) return null;
  const bearer = value.startsWith('Bearer ') ? value.slice(7) : '';
  requireCondition(tokenPattern.test(bearer), 401, 'Sign in to continue.');
  const hash = await digest(bearer);
  const account = await query(env, 'SELECT account,role FROM sessions WHERE token_hash=? AND expires_at>?', hash, Date.now()).first();
  requireCondition(account, 401, 'Your session has ended. Sign in again.');
  if (account.role === 'moderator') {
    requireCondition(account.account === 'github:' + env.MODERATOR_GITHUB_ID, 403, 'Moderator access has ended.');
  }
  return { ...account, hash };
}

function unpack(row) {
  return {
    id: row.id,
    title: row.title,
    status: row.status,
    draft: row.draft ? JSON.parse(row.draft) : null,
    published: row.published ? JSON.parse(row.published) : null,
    note: row.note,
    removalRequested: Boolean(row.removal_requested),
    version: row.version,
    updated: row.updated_at
  };
}

async function caseRow(env, id, account) {
  const row = await query(env, 'SELECT * FROM examples WHERE id=?', id).first();
  requireCondition(row && (account?.role === 'moderator' || row.owner === account?.account), 404, 'Example not found.');
  return row;
}

async function listCases(env, account) {
  const publicView = account === null;
  const sql = {
    public: 'SELECT id,published FROM examples WHERE published IS NOT NULL AND status<>\'deleting\' ORDER BY updated_at DESC,id',
    moderator: 'SELECT * FROM examples ORDER BY updated_at DESC,id',
    contributor: 'SELECT * FROM examples WHERE owner=? AND status<>\'deleting\' ORDER BY updated_at DESC,id'
  };
  const parameters = account?.role === 'contributor' ? [account.account] : [];
  const result = await query(env, sql[publicView ? 'public' : account.role], ...parameters).all();
  return publicView
    ? json({ examples: result.results.map(row => ({ ...JSON.parse(row.published), id: row.id })) })
    : json({
      cases: result.results.map(row => account.role === 'moderator'
        ? { ...unpack(row), ownerEmail: row.owner }
        : unpack(row))
    });
}

function mediaType(bytes) {
  const startsWith = prefix => prefix.every((byte, index) => byte === bytes[index]);
  if (startsWith([137, 80, 78, 71, 13, 10, 26, 10])) return 'image/png';
  if (startsWith([255, 216, 255])) return 'image/jpeg';
  if (startsWith([82, 73, 70, 70]) && [87, 69, 66, 80].every((byte, index) => bytes[8 + index] === byte)) return 'image/webp';
  return null;
}

function versionMatches(row, version) {
  requireCondition(Number.isSafeInteger(version) && row.version === version, 409, 'This example changed. Reopen it from the list and try again.');
}

async function changeCase(env, row, change, account) {
  const changes = { ...row, ...change };
  const result = await query(env, `UPDATE examples
    SET title=?,status=?,draft=?,published=?,removal_requested=?,note=?,updated_at=?,updated_by=?,version=version+1
    WHERE id=? AND version=?`, changes.title, changes.status, changes.draft, changes.published,
  changes.removal_requested, changes.note, Date.now(), account.account, row.id, row.version).run();
  requireCondition(result.meta.changes === 1, 409, 'This example changed. Reopen it from the list and try again.');
}

async function saveCase(request, env, account, id) {
  const existing = id ? await caseRow(env, id, account) : null;
  requireCondition(existing || account.role === 'contributor', 403, 'Use contributor sign-in to submit an example.');
  if (existing) {
    requireCondition(existing.status !== 'deleting' && !existing.removal_requested, 409, 'Resolve the withdrawal before editing.');
  }
  await limit(env, 'submission:' + account.account, 20, 60);
  const form = await bodyWithin(request, maxFieldsBytes + maxImageBytes, 'formData');
  const submissionId = form.get('submissionId');
  requireCondition(existing || (typeof submissionId === 'string' && caseIdPattern.test(submissionId)),
    400, 'Reopen the example editor and try again.');
  if (existing) versionMatches(existing, Number(form.get('version')));
  else {
    const accepted = await query(env, 'SELECT owner FROM examples WHERE id=?', submissionId).first();
    if (accepted?.owner === account.account) return json({ id: submissionId });
    requireCondition(!accepted, 409, 'Reopen the example editor and try again.');
  }
  requireCondition(form.get('permission') === 'true', 400, 'Confirm permission to share the material.');
  const newImage = form.get('image');
  const keepId = form.get('keepImage');
  const withImage = Boolean(newImage || keepId);
  let example;
  try {
    example = normaliseExample(JSON.parse(form.get('example')), { withImage });
  } catch (error) {
    throw new HttpError(400, error instanceof SyntaxError ? 'The example is invalid.' : error.message);
  }
  const caseId = id || submissionId;
  let storedKey;
  if (newImage) {
    requireCondition(env.MEDIA, 503, 'Image uploads are currently unavailable. You can add a public source link.');
    requireCondition(newImage instanceof File && newImage.size > 0 && newImage.size <= maxImageBytes
      && imageTypes.includes(newImage.type), 400, 'Choose a JPEG, PNG or WebP under 2 MB.');
    const bytes = await newImage.arrayBuffer();
    const type = mediaType(new Uint8Array(bytes));
    requireCondition(type === newImage.type, 400, 'The image does not match its file type.');
    example.image.id = crypto.randomUUID();
    storedKey = caseId + '/' + example.image.id;
    await env.MEDIA.put(storedKey, bytes, { httpMetadata: { contentType: type } });
  } else if (keepId) {
    const current = [existing?.draft, existing?.published].filter(Boolean).map(data => JSON.parse(data));
    requireCondition(current.some(version => version.image?.id === keepId), 400, 'The current image could not be found.');
    example.image.id = keepId;
  }
  try {
    if (existing) {
      await changeCase(env, existing,
        { title: example.case.title, status: 'submitted', draft: JSON.stringify(example), note: '' }, account);
    } else {
      await query(env, `INSERT INTO examples(id, owner, title, status, draft, updated_at, updated_by)
        VALUES(?,?,?,'submitted',?,?,?)`, caseId, account.account, example.case.title,
      JSON.stringify(example), Date.now(), account.account).run();
    }
  } catch (error) {
    if (storedKey) {
      // Keep the object if the database committed before the response failed.
      const saved = await query(env, 'SELECT draft FROM examples WHERE id=?', caseId).first();
      if (!saved?.draft || JSON.parse(saved.draft).image?.id !== example.image.id) await env.MEDIA.delete(storedKey);
    }
    if (!existing) {
      const accepted = await query(env, 'SELECT owner FROM examples WHERE id=?', caseId).first();
      if (accepted?.owner === account.account) return json({ id: caseId });
    }
    throw error;
  }
  return json({ id: caseId }, existing ? 200 : 201);
}

async function getMedia(request, env, caseId, imageId) {
  requireCondition(env.MEDIA, 404, 'Image not found.');
  const row = await query(env, 'SELECT * FROM examples WHERE id=?', caseId).first();
  requireCondition(row && row.status !== 'deleting', 404, 'Image not found.');
  const record = unpack(row);
  if (record.published?.image?.id !== imageId) {
    const account = await getAccount(request, env, true);
    requireCondition(account && (account.role === 'moderator' || row.owner === account.account)
      && record.draft?.image?.id === imageId, 404, 'Image not found.');
  }
  const item = await env.MEDIA.get(caseId + '/' + imageId);
  requireCondition(item && imageTypes.includes(item.httpMetadata?.contentType), 404, 'Image not found.');
  return new Response(item.body, { headers: { 'Content-Type': item.httpMetadata.contentType } });
}

async function purgeCase(env, row, account) {
  requireCondition(!row.published, 409, 'Unpublish the example before deleting it.');
  if (row.status !== 'deleting') {
    await changeCase(env, row, { status: 'deleting', draft: null, note: '', removal_requested: 0 }, account);
  }
  // Start at the prefix each time so deleting a page cannot invalidate the next page's cursor.
  while (env.MEDIA) {
    const { objects } = await env.MEDIA.list({ prefix: row.id + '/', limit: 500 });
    if (!objects.length) break;
    await env.MEDIA.delete(objects.map(object => object.key));
  }
  await query(env, "DELETE FROM examples WHERE id=? AND status='deleting'", row.id).run();
}

async function act(request, env, account, id) {
  const row = await caseRow(env, id, account);
  const { operation, version, note = '' } = await objectBody(request);
  versionMatches(row, version);
  requireCondition(typeof note === 'string' && note.length <= 1500, 400, 'Use a shorter review note.');
  requireCondition(row.status !== 'deleting' || operation === 'purge', 409, 'Deletion is pending.');
  const pending = row.draft && ['submitted', 'changes_requested'].includes(row.status);
  const contributorActions = {
    'request-withdrawal': row.published && !row.removal_requested && { removal_requested: 1 },
    'withdraw-draft': pending && { status: row.published ? 'idle' : 'withdrawn', note: '' }
  };
  const moderatorActions = {
    'approve': pending && !row.removal_requested && { status: 'idle', draft: null, published: row.draft, note: '' },
    'request-changes': pending && note.trim() && { status: 'changes_requested', note: note.trim() },
    'decline': pending && { status: 'declined', note: note.trim() },
    'keep-published': row.published && row.removal_requested && { removal_requested: 0, note: note.trim() },
    'unpublish': row.published && {
      status: 'withdrawn', draft: row.draft || row.published, published: null, removal_requested: 0, note: note.trim()
    }
  };
  if (operation === 'purge' && account.role === 'moderator') {
    await purgeCase(env, row, account);
  } else {
    const allowed = account.role === 'moderator' ? moderatorActions : contributorActions;
    requireCondition(Object.hasOwn(allowed, operation) && allowed[operation], 409,
      operation === 'request-changes' && !note.trim() ? 'Add a note explaining what needs to change.' : 'This action is unavailable for the current example.');
    await changeCase(env, row, allowed[operation], account);
  }
  return json({ ok: true });
}

async function route(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;
  if (method === 'GET' && path === '/published') return listCases(env, null);
  if (method === 'GET' && path === '/capabilities') return json({
    contributor: emailEnabled(env),
    moderator: Boolean(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET && env.GITHUB_CALLBACK_URL
      && env.MODERATOR_GITHUB_ID && env.RATE_SECRET),
    images: Boolean(env.MEDIA)
  });
  if (method === 'POST' && path === '/auth/email') return sendSignIn(request, env);
  if (method === 'POST' && path === '/auth/moderator') return moderatorStart(request, env);
  if (method === 'GET' && path === '/auth/moderator/callback') return moderatorCallback(url, env);
  if (method === 'POST' && path === '/auth/consume') return consumeSignIn(request, env);

  const parts = path.split('/');
  if (method === 'GET' && parts.length === 4 && parts[1] === 'media'
    && caseIdPattern.test(parts[2]) && caseIdPattern.test(parts[3])) {
    return getMedia(request, env, parts[2], parts[3]);
  }

  const account = await getAccount(request, env);
  if (method === 'GET' && path === '/auth/session') return json(accountView(account));
  if (method === 'POST' && path === '/auth/sign-out') {
    await query(env, 'DELETE FROM sessions WHERE token_hash=?', account.hash).run();
    return json({ ok: true });
  }
  if (method === 'GET' && path === '/cases') return listCases(env, account);
  if (method === 'POST' && path === '/cases') return saveCase(request, env, account);
  if (method === 'POST' && parts[1] === 'cases' && caseIdPattern.test(parts[2])) {
    if (parts.length === 3) return saveCase(request, env, account, parts[2]);
    if (parts.length === 4 && parts[3] === 'action') return act(request, env, account, parts[2]);
  }
  return json({ error: 'Page not found.' }, 404);
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const allowed = origin === new URL(env.FRONTEND_URL).origin;
    let response;
    try {
      if (request.method === 'OPTIONS') {
        requireCondition(allowed, 403, 'This origin is not allowed.');
        response = new Response(null, {
          status: 204,
          headers: { 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Authorization, Content-Type' }
        });
      } else {
        requireCondition(request.method !== 'POST' || allowed, 403, 'This origin is not allowed.');
        response = await route(request, env);
      }
    } catch (error) {
      response = error instanceof HttpError
        ? json({ error: error.message }, error.status)
        : json({ error: 'The submissions service could not complete that request.' }, 500);
    }
    const headers = new Headers(response.headers);
    if (allowed) headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Vary', 'Origin');
    headers.set('Cache-Control', 'no-store');
    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('Referrer-Policy', 'no-referrer');
    return new Response(response.body, { status: response.status, headers });
  },

  async scheduled(_event, env) {
    const now = Date.now();
    await env.DB.batch([
      query(env, 'DELETE FROM sign_in_tokens WHERE expires_at<=?', now),
      query(env, 'DELETE FROM sessions WHERE expires_at<=?', now),
      query(env, 'DELETE FROM oauth_states WHERE expires_at<=?', now),
      query(env, 'DELETE FROM rate_limits WHERE expires_at<=?', now)
    ]);
  }
};
