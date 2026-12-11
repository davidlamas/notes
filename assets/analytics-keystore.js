const storageName = "notes.analytics.encrypted-keys.v1";
const context = new TextEncoder().encode("Notes analytics API keys v1");

function encode(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)));
}

function decode(value) {
  return Uint8Array.from(atob(value), character => character.charCodeAt(0));
}

function random(length) {
  return crypto.getRandomValues(new Uint8Array(length));
}

function validKeys(credentials) {
  return Object.fromEntries(["site", "repo"]
    .filter(name => typeof credentials[name] === "string" && credentials[name])
    .map(name => [name, credentials[name]]));
}

function parseEnvelope(raw) {
  const { id, salt, iv, data } = JSON.parse(raw);
  return { id: decode(id), salt: decode(salt), iv: decode(iv), data: decode(data) };
}

async function encryptionKey(prf) {
  const output = prf?.results?.first;
  if (!output || output.byteLength !== 32) {
    throw new Error("This passkey cannot encrypt your API keys. Try a passkey provider that supports WebAuthn PRF.");
  }
  return crypto.subtle.importKey("raw", output, "AES-GCM", false, ["encrypt", "decrypt"]);
}

async function authenticate(id, salt) {
  const credential = await navigator.credentials.get({
    publicKey: {
      challenge: random(32),
      rpId: location.hostname,
      allowCredentials: [{ id, type: "public-key" }],
      userVerification: "required",
      timeout: 60000,
      extensions: { prf: { eval: { first: salt } } }
    }
  });
  return encryptionKey(credential?.getClientExtensionResults().prf);
}

async function createPasskey() {
  const salt = random(32);
  const credential = await navigator.credentials.create({
    publicKey: {
      challenge: random(32),
      rp: { id: location.hostname, name: "Notes analytics" },
      user: { id: random(32), name: "notes-analytics", displayName: "Notes analytics" },
      pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }],
      authenticatorSelection: { residentKey: "required", userVerification: "required" },
      timeout: 60000,
      extensions: { prf: { eval: { first: salt } } }
    }
  });

  const prf = credential?.getClientExtensionResults().prf;
  if (!prf?.enabled) {
    throw new Error("This passkey cannot encrypt your API keys. Try a passkey provider that supports WebAuthn PRF.");
  }
  const id = credential.rawId;
  // Some authenticators only return PRF output during an authentication request.
  const key = prf.results?.first ? await encryptionKey(prf) : await authenticate(id, salt);
  return { id, salt, key };
}

async function openEnvelope(envelope, key) {
  const plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: envelope.iv, additionalData: context }, key, envelope.data
  );
  return validKeys(JSON.parse(new TextDecoder().decode(plain)));
}

export function createAnalyticsKeyStore() {
  let storage;
  try {
    if (window.isSecureContext && window.PublicKeyCredential && navigator.credentials && crypto.subtle) {
      storage = window.localStorage;
      storage.getItem(storageName);
    }
  } catch {
    storage = undefined;
  }
  if (!storage) return null;

  return {
    hasSaved() {
      return storage.getItem(storageName) !== null;
    },

    async unlock() {
      const raw = storage.getItem(storageName);
      if (!raw) throw new Error("There are no saved API keys on this browser.");
      const envelope = parseEnvelope(raw);
      const key = await authenticate(envelope.id, envelope.salt);
      const credentials = await openEnvelope(envelope, key);
      if (storage.getItem(storageName) !== raw) {
        throw new Error("Saved keys changed in another tab. Try unlocking again.");
      }
      return credentials;
    },

    async save(connected) {
      const changes = validKeys(connected);
      if (!Object.keys(changes).length) throw new Error("Connect at least one service before saving.");

      const before = storage.getItem(storageName);
      let id, salt, key, saved;
      if (before) {
        const envelope = parseEnvelope(before);
        ({ id, salt } = envelope);
        key = await authenticate(id, salt);
        saved = await openEnvelope(envelope, key);
      } else {
        ({ id, salt, key } = await createPasskey());
      }

      const data = new TextEncoder().encode(JSON.stringify({ ...saved, ...changes }));
      const iv = random(12);
      const ciphertext = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: context }, key, data);
      if (storage.getItem(storageName) !== before) {
        throw new Error("Saved keys changed in another tab. Try saving again.");
      }
      storage.setItem(storageName, JSON.stringify({
        id: encode(id), salt: encode(salt), iv: encode(iv), data: encode(ciphertext)
      }));
    },

    forget() {
      storage.removeItem(storageName);
    }
  };
}
