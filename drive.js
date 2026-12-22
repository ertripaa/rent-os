/* ==========================================================================
   RentOS Drive — cuenta propia + sincronización con Google Drive (appDataFolder)
   Script clásico. Expone únicamente window.RentOSDrive.
   ========================================================================== */
(function () {
  "use strict";

  /* ------------------------------------------------------------------ */
  /* Configuración                                                       */
  /* ------------------------------------------------------------------ */
  const CLIENT_ID = "59339615549-ci0angsnm0k14d157bggvat8msrsl7ug.apps.googleusercontent.com";
  const DRIVE_SCOPE = "https://www.googleapis.com/auth/drive.appdata";
  const FILE_NAME = "rent_os_data.json";
  const META_KEY = "rentos_drive_meta";
  const GUARD_KEY = "rentos_account_guard";
  const SESSION_DB = "rentos_account_session";
  const SESSION_STORE = "session";
  const SESSION_ID = "active";
  const ITER_DEFAULT = 600000;
  const ITER_LEGACY = 200000;
  const ITER_MIN = 100000;
  const ITER_MAX = 2000000;
  const SALT_BYTES = 16;
  const IV_BYTES = 12;
  const FILE_SCHEMA = 1;
  const DRIVE_API = "https://www.googleapis.com/drive/v3";
  const DRIVE_UPLOAD = "https://www.googleapis.com/upload/drive/v3";

  /* ------------------------------------------------------------------ */
  /* Utilidades binarias                                                 */
  /* ------------------------------------------------------------------ */
  function cryptoObj() {
    return window.crypto || (typeof crypto !== "undefined" ? crypto : null);
  }
  function cryptoAvailable() {
    const c = cryptoObj();
    return Boolean(c && c.subtle && typeof c.getRandomValues === "function");
  }
  function randomBytes(length) {
    const bytes = new Uint8Array(length);
    cryptoObj().getRandomValues(bytes);
    return bytes;
  }
  function bytesToB64(bytes) {
    let bin = "";
    const arr = new Uint8Array(bytes);
    for (let i = 0; i < arr.length; i++) bin += String.fromCharCode(arr[i]);
    return window.btoa(bin);
  }
  function b64ToBytes(value) {
    const bin = window.atob(String(value || ""));
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function textBytes(text) {
    return new TextEncoder().encode(String(text));
  }
  function bytesText(bytes) {
    return new TextDecoder().decode(bytes);
  }
  function normalizeUser(user) {
    return String(user || "").trim().toLowerCase();
  }

  /* ------------------------------------------------------------------ */
  /* AAD y derivación de clave                                           */
  /* ------------------------------------------------------------------ */
  function buildAad(user, iter, purpose) {
    const payload = { v: 1, alg: "AES-GCM", iter: iter, user: normalizeUser(user) };
    if (purpose) payload.purpose = purpose;
    return textBytes(JSON.stringify(payload));
  }

  function deriveVaultKey(password, saltB64, iter, user, extractable) {
    if (!cryptoAvailable()) return Promise.reject(new Error("Web Crypto no disponible."));
    const iterations = parseInt(iter, 10) || ITER_DEFAULT;
    if (iterations < ITER_MIN || iterations > ITER_MAX) return Promise.reject(new Error("Iteraciones no válidas."));
    const salt = b64ToBytes(saltB64);
    if (salt.length !== SALT_BYTES) return Promise.reject(new Error("Sal no válida."));
    const passwordBytes = textBytes(password);
    return cryptoObj().subtle.importKey("raw", passwordBytes, "PBKDF2", false, ["deriveKey"])
      .then(function (base) {
        passwordBytes.fill(0);
        return cryptoObj().subtle.deriveKey(
          { name: "PBKDF2", salt: salt, iterations: iterations, hash: "SHA-256" },
          base,
          { name: "AES-GCM", length: 256 },
          Boolean(extractable),
          ["encrypt", "decrypt"]
        );
      });
  }

  function encryptPayload(payload, key, user, iter, saltB64, purpose) {
    if (!cryptoAvailable()) return Promise.reject(new Error("Web Crypto no disponible."));
    const iv = randomBytes(IV_BYTES);
    const plain = textBytes(JSON.stringify(payload));
    return cryptoObj().subtle.encrypt(
      { name: "AES-GCM", iv: iv, additionalData: buildAad(user, iter, purpose), tagLength: 128 },
      key,
      plain
    ).then(function (cipher) {
      plain.fill(0);
      return {
        v: 1,
        alg: "AES-GCM",
        iter: iter,
        salt: saltB64,
        iv: bytesToB64(iv),
        meta: { kdf: "PBKDF2-SHA256" },
        ct: bytesToB64(new Uint8Array(cipher))
      };
    });
  }

  function decryptPayload(vault, key, user, purpose) {
    if (!vault || typeof vault !== "object") return Promise.reject(new Error("Bóveda no válida."));
    if (vault.v !== 1 || vault.alg !== "AES-GCM") return Promise.reject(new Error("Bóveda no válida."));
    const iter = parseInt(vault.iter, 10);
    if (!(iter >= ITER_MIN && iter <= ITER_MAX)) return Promise.reject(new Error("Iteraciones no válidas."));
    const iv = b64ToBytes(vault.iv);
    const ct = b64ToBytes(vault.ct);
    if (iv.length !== IV_BYTES || !ct.length) return Promise.reject(new Error("Bóveda dañada."));
    return cryptoObj().subtle.decrypt(
      { name: "AES-GCM", iv: iv, additionalData: buildAad(user, iter, purpose), tagLength: 128 },
      key,
      ct
    ).then(function (plain) {
      const bytes = new Uint8Array(plain);
      const text = bytesText(bytes);
      bytes.fill(0);
      try { return JSON.parse(text); } catch (e) { throw new Error("Contenido dañado."); }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Archivo de bóveda en Drive                                          */
  /* ------------------------------------------------------------------ */
  function buildVaultFile(vault, updatedAt) {
    return {
      app: "RentOS",
      schema: FILE_SCHEMA,
      updatedAt: Math.max(0, parseInt(updatedAt, 10) || 0),
      vault: {
        v: vault.v,
        alg: vault.alg,
        iter: vault.iter,
        salt: vault.salt,
        iv: vault.iv,
        meta: vault.meta || { kdf: "PBKDF2-SHA256" },
        ct: vault.ct
      }
    };
  }

  function parseVaultFile(text) {
    let parsed;
    try { parsed = JSON.parse(String(text || "")); } catch (e) { throw new Error("Archivo de Drive no válido."); }
    if (!parsed || parsed.app !== "RentOS" || parsed.schema !== FILE_SCHEMA) throw new Error("Archivo de Drive no reconocido.");
    if (!parsed.vault || parsed.vault.v !== 1 || parsed.vault.alg !== "AES-GCM") throw new Error("Bóveda de Drive no válida.");
    if (!Number.isInteger(parsed.updatedAt) || parsed.updatedAt < 0) parsed.updatedAt = 0;
    return parsed;
  }

  /* ------------------------------------------------------------------ */
  /* Metadatos locales (nunca tokens)                                    */
  /* ------------------------------------------------------------------ */
  function readMeta() {
    let meta = null;
    try { meta = JSON.parse(window.localStorage.getItem(META_KEY) || "null"); } catch (e) { meta = null; }
    meta = meta && typeof meta === "object" ? meta : {};
    return {
      driveLinked: Boolean(meta.driveLinked),
      lastSyncAt: Math.max(0, parseInt(meta.lastSyncAt, 10) || 0),
      pendingSync: Boolean(meta.pendingSync),
      remember: Boolean(meta.remember),
      driveEmail: typeof meta.driveEmail === "string" ? meta.driveEmail.slice(0, 120) : "",
      skipDriveEntry: Boolean(meta.skipDriveEntry),
      localUpdatedAt: Math.max(0, parseInt(meta.localUpdatedAt, 10) || 0)
    };
  }
  function writeMeta(patch) {
    const next = Object.assign(readMeta(), patch || {});
    try { window.localStorage.setItem(META_KEY, JSON.stringify(next)); } catch (e) {}
    return next;
  }

  /* ------------------------------------------------------------------ */
  /* Bloqueo progresivo de la cuenta                                    */
  /* ------------------------------------------------------------------ */
  function readGuard() {
    let guard = null;
    try { guard = JSON.parse(window.localStorage.getItem(GUARD_KEY) || "null"); } catch (e) { guard = null; }
    guard = guard && typeof guard === "object" ? guard : {};
    return {
      fails: Math.max(0, Math.min(50, parseInt(guard.fails, 10) || 0)),
      until: Math.max(0, parseInt(guard.until, 10) || 0)
    };
  }
  function guardRemainingMs() {
    return Math.max(0, readGuard().until - Date.now());
  }
  function registerFailure() {
    const guard = readGuard();
    const fails = guard.fails + 1;
    let wait = 0;
    if (fails >= 3) wait = [5000, 15000, 30000, 60000][Math.min(fails - 3, 3)];
    const until = wait ? Date.now() + wait : 0;
    try { window.localStorage.setItem(GUARD_KEY, JSON.stringify({ fails: fails, until: until })); } catch (e) {}
    return wait;
  }
  function clearGuard() {
    try { window.localStorage.removeItem(GUARD_KEY); } catch (e) {}
  }

  /* ------------------------------------------------------------------ */
  /* Sesión persistente (CryptoKey no extraíble en IndexedDB)           */
  /* ------------------------------------------------------------------ */
  function idbOpen() {
    return new Promise(function (resolve, reject) {
      if (!window.indexedDB) { reject(new Error("Este navegador no permite guardar la sesión.")); return; }
      const req = window.indexedDB.open(SESSION_DB, 1);
      req.onupgradeneeded = function () {
        if (!req.result.objectStoreNames.contains(SESSION_STORE)) req.result.createObjectStore(SESSION_STORE);
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error || new Error("No se pudo abrir la sesión.")); };
    });
  }
  function idbRequest(mode, fn) {
    return idbOpen().then(function (db) {
      return new Promise(function (resolve, reject) {
        const tx = db.transaction(SESSION_STORE, mode);
        const store = tx.objectStore(SESSION_STORE);
        let req;
        try { req = fn(store); } catch (e) { reject(e); return; }
        tx.oncomplete = function () { resolve(req ? req.result : undefined); };
        tx.onerror = function () { reject(tx.error || new Error("Error de sesión.")); };
        tx.onabort = function () { reject(tx.error || new Error("Sesión cancelada.")); };
      });
    });
  }
  function sessionSave(key, info) {
    return idbRequest("readwrite", function (store) {
      return store.put({
        id: SESSION_ID,
        key: key,
        user: normalizeUser(info && info.user),
        salt: info && info.salt ? String(info.salt) : "",
        iter: parseInt(info && info.iter, 10) || ITER_DEFAULT,
        remember: Boolean(info && info.remember),
        savedAt: Date.now()
      }, SESSION_ID);
    });
  }
  function sessionLoad() {
    return idbRequest("readonly", function (store) { return store.get(SESSION_ID); })
      .then(function (value) { return value && value.key ? value : null; })
      .catch(function () { return null; });
  }
  function sessionClear() {
    return idbRequest("readwrite", function (store) { return store.delete(SESSION_ID); }).catch(function () {});
  }

  /* ------------------------------------------------------------------ */
  /* Token OAuth en memoria (nunca en localStorage ni en URLs)          */
  /* ------------------------------------------------------------------ */
  let tokenClient = null;
  let accessToken = null;
  let tokenExpiresAt = 0;
  let tokenPending = null;
  let gisLoader = null;

  function isConfigured() {
    return CLIENT_ID && CLIENT_ID !== "TU_CLIENT_ID_AQUI";
  }
  function canUseDrive() {
    return isConfigured() && window.location.protocol !== "file:" && cryptoAvailable();
  }

  function gisReady() {
    return Boolean(window.google && window.google.accounts && window.google.accounts.oauth2);
  }

  function loadGis() {
    if (gisReady()) return Promise.resolve();
    if (!isConfigured()) return Promise.reject(new Error("CLIENT_ID sin configurar."));
    if (gisLoader) return gisLoader;
    /* El script de Google se carga estáticamente desde index.html (async defer).
       Aquí solo esperamos a que exponga su API: no se asigna ninguna URL a
       script.src, por lo que no se toca el sink TrustedScriptURL. */
    gisLoader = new Promise(function (resolve, reject) {
      var started = Date.now();
      function check() {
        if (gisReady()) { resolve(); return; }
        if (Date.now() - started > 12000) { reject(new Error("No se pudo cargar Google.")); return; }
        window.setTimeout(check, 120);
      }
      check();
    });
    return gisLoader;
  }

  function ensureTokenClient() {
    return loadGis().then(function () {
      if (!tokenClient) {
        tokenClient = window.google.accounts.oauth2.initTokenClient({
          client_id: CLIENT_ID,
          scope: DRIVE_SCOPE,
          callback: function (response) {
            if (response && response.access_token) {
              accessToken = response.access_token;
              tokenExpiresAt = Date.now() + Math.max(60, (parseInt(response.expires_in, 10) || 3600) - 60) * 1000;
            }
            const pending = tokenPending;
            tokenPending = null;
            if (!pending) return;
            if (accessToken) pending.resolve(accessToken);
            else pending.reject(new Error("Google no ha autorizado el acceso."));
          },
          error_callback: function () {
            const pending = tokenPending;
            tokenPending = null;
            if (pending) pending.reject(new Error("Google no ha autorizado el acceso."));
          }
        });
      }
    });
  }

  function tokenIsFresh() {
    return Boolean(accessToken) && Date.now() < tokenExpiresAt - 30000;
  }

  function requestToken(interactive) {
    return ensureTokenClient().then(function () {
      return new Promise(function (resolve, reject) {
        tokenPending = { resolve: resolve, reject: reject };
        try {
          tokenClient.requestAccessToken({ prompt: "", hint: readMeta().driveEmail || "" });
        } catch (e) {
          tokenPending = null;
          reject(e);
        }
      });
    });
  }

  function ensureToken(interactive) {
    if (!canUseDrive()) return Promise.reject(new Error("Drive no disponible en este contexto."));
    if (tokenIsFresh()) return Promise.resolve(accessToken);
    return requestToken(Boolean(interactive)).catch(function (err) {
      if (interactive) throw err;
      const e = new Error("Reconectar Drive");
      e.code = "auth_required";
      throw e;
    });
  }

  function dropToken() {
    accessToken = null;
    tokenExpiresAt = 0;
  }

  function clearToken() {
    if (accessToken && window.google && window.google.accounts && window.google.accounts.oauth2) {
      try { window.google.accounts.oauth2.revoke(accessToken, function () {}); } catch (e) {}
    }
    dropToken();
  }

  let silentPromise = null;
  function trySilentRenew() {
    if (tokenIsFresh()) return Promise.resolve(accessToken);
    if (silentPromise) return silentPromise;
    if (!isLinked() || !readMeta().remember) return Promise.resolve(null);
    /* Un único intento automático por carga: nunca entra en bucle. */
    silentPromise = requestToken(false)
      .then(function (token) { return token; })
      .catch(function () { return null; });
    return silentPromise;
  }

  /* ------------------------------------------------------------------ */
  /* Drive REST v3                                                      */
  /* ------------------------------------------------------------------ */
  function driveFetch(url, options) {
    return ensureToken(options && options.interactive).then(function (token) {
      return fetch(url, {
        method: (options && options.method) || "GET",
        headers: Object.assign({ Authorization: "Bearer " + token }, (options && options.headers) || {}),
        body: options ? options.body : undefined,
        cache: "no-store",
        credentials: "omit"
      });
    }).then(function (res) {
      if (res.status === 401) {
        dropToken();
        writeMeta({ pendingSync: true });
        const err = new Error("Reconectar Drive");
        err.code = "auth_required";
        throw err;
      }
      if (!res.ok) throw new Error("Drive ha respondido " + res.status + ".");
      return res;
    });
  }

  function findFile() {
    const q = encodeURIComponent("name='" + FILE_NAME + "' and '" + "appDataFolder" + "' in parents and trashed=false");
    const url = DRIVE_API + "/files?spaces=appDataFolder&q=" + q + "&fields=" + encodeURIComponent("files(id,name,modifiedTime,appProperties)") + "&pageSize=10";
    return driveFetch(url).then(function (res) { return res.json(); }).then(function (json) {
      const files = json && Array.isArray(json.files) ? json.files : [];
      return files.length ? files[0] : null;
    });
  }

  function downloadFile(fileId) {
    return driveFetch(DRIVE_API + "/files/" + encodeURIComponent(fileId) + "?alt=media").then(function (res) {
      return res.text();
    });
  }

  function uploadFile(fileId, content, updatedAt) {
    const boundary = "rentos" + randomBytes(8).reduce(function (acc, b) { return acc + b.toString(16).padStart(2, "0"); }, "");
    const metadata = JSON.stringify({
      name: FILE_NAME,
      appProperties: { updatedAt: String(Math.max(0, parseInt(updatedAt, 10) || 0)), app: "RentOS" }
    });
    if (fileId) {
      return driveFetch(DRIVE_UPLOAD + "/files/" + encodeURIComponent(fileId) + "?uploadType=media", {
        method: "PATCH",
        headers: { "Content-Type": "application/json; charset=UTF-8" },
        body: content
      }).then(function (res) { return res.json(); });
    }
    const body =
      "--" + boundary + "\r\n" +
      "Content-Type: application/json; charset=UTF-8\r\n\r\n" +
      metadata + "\r\n" +
      "--" + boundary + "\r\n" +
      "Content-Type: application/json; charset=UTF-8\r\n\r\n" +
      content + "\r\n" +
      "--" + boundary + "--";
    return driveFetch(DRIVE_UPLOAD + "/files?uploadType=multipart&fields=id,name", {
      method: "POST",
      headers: { "Content-Type": "multipart/related; boundary=" + boundary },
      body: body
    }).then(function (res) { return res.json(); });
  }

  /* ------------------------------------------------------------------ */
  /* Orquestación de sincronización                                     */
  /* ------------------------------------------------------------------ */
  let handlers = null;
  let syncTimer = 0;
  let syncing = false;
  let onlineBound = false;

  function isLinked() {
    return Boolean(readMeta().driveLinked);
  }

  function status(value, detail) {
    if (handlers && typeof handlers.onStatus === "function") handlers.onStatus(value, detail || "");
  }

  function scheduleSync(delay) {
    if (!isLinked()) { status("local"); return; }
    if (syncTimer) window.clearTimeout(syncTimer);
    syncTimer = window.setTimeout(function () {
      syncTimer = 0;
      syncNow(false);
    }, Math.max(400, parseInt(delay, 10) || 1500));
  }

  function syncNow(interactive) {
    if (!handlers || syncing) return Promise.resolve({ status: "busy" });
    if (!isLinked()) { status("local"); return Promise.resolve({ status: "local" }); }
    syncing = true;
    status("saving");
    const remoteStep = findFile().then(function (file) {
      const remotePromise = file ? downloadFile(file.id).then(function (text) {
        try { return { file: file, wrapper: parseVaultFile(text) }; }
        catch (e) { return { file: file, invalid: true }; }
      }) : Promise.resolve(null);
      return remotePromise;
    });

    return remoteStep.then(function (remote) {
      const localUpdatedAt = typeof handlers.getUpdatedAt === "function" ? handlers.getUpdatedAt() : 0;
      if (remote && remote.invalid) {
        status("pending", "El archivo de Drive no se puede leer. Se conservan ambas copias.");
        writeMeta({ pendingSync: true });
        return { status: "invalid" };
      }
      if (remote && remote.wrapper.updatedAt > localUpdatedAt) {
        const key = handlers.getKey ? handlers.getKey() : null;
        const user = handlers.getUser ? handlers.getUser() : "";
        if (!key) {
          status("reconnect");
          return { status: "auth" };
        }
        return decryptPayload(remote.wrapper.vault, key, user).then(function (payload) {
          return Promise.resolve(handlers.applyRemote(payload, remote.wrapper.updatedAt)).then(function () {
            writeMeta({ lastSyncAt: Date.now(), pendingSync: false });
            status("ok");
            return { status: "pulled" };
          });
        });
      }
      if (localUpdatedAt > (remote ? remote.wrapper.updatedAt : 0)) {
        const key = handlers.getKey ? handlers.getKey() : null;
        const user = handlers.getUser ? handlers.getUser() : "";
        const snapshot = handlers.getSnapshot ? handlers.getSnapshot() : null;
        if (!key || !snapshot) {
          status("reconnect");
          writeMeta({ pendingSync: true });
          return { status: "auth" };
        }
        return encryptPayload(snapshot, key, user, handlers.getIter ? handlers.getIter() : ITER_DEFAULT, handlers.getSalt ? handlers.getSalt() : "")
          .then(function (vault) {
            const content = JSON.stringify(buildVaultFile(vault, localUpdatedAt));
            return uploadFile(remote ? remote.file.id : null, content, localUpdatedAt);
          })
          .then(function () {
            writeMeta({ lastSyncAt: Date.now(), pendingSync: false });
            status("ok");
            return { status: "pushed" };
          });
      }
      writeMeta({ lastSyncAt: Date.now(), pendingSync: false });
      status("ok");
      return { status: "unchanged" };
    }).catch(function (err) {
      writeMeta({ pendingSync: true });
      if (err && err.code === "auth_required") {
        status("reconnect");
        if (interactive) return connect().then(function () { return syncNow(true); });
      } else {
        status("pending");
      }
      return { status: "error", error: err ? String(err.message || err) : "error" };
    }).then(function (result) {
      syncing = false;
      return result;
    });
  }

  function connect() {
    if (!canUseDrive()) return Promise.reject(new Error("Drive no disponible."));
    return ensureToken(true).then(function () {
      writeMeta({ driveLinked: true });
      if (!onlineBound) {
        onlineBound = true;
        window.addEventListener("online", function () {
          if (isLinked()) syncNow(false);
        }, { passive: true });
      }
      status("ok");
      return true;
    });
  }

  function disconnect() {
    clearToken();
    try { window.localStorage.removeItem(META_KEY); } catch (e) {}
    status("local");
  }

  function saveRemember(flag) {
    writeMeta({ remember: Boolean(flag) });
  }

  function init(nextHandlers) {
    handlers = nextHandlers || null;
    if (!isLinked()) { status("local"); return; }
    if (!readMeta().remember) { status("ok"); return; }
    trySilentRenew().then(function (token) {
      if (!token) { status("reconnect"); return; }
      status("ok");
      if (handlers && typeof handlers.getKey === "function" && handlers.getKey()) syncNow(false);
    });
  }

  window.RentOSDrive = {
    CLIENT_ID: CLIENT_ID,
    FILE_NAME: FILE_NAME,
    ITER_DEFAULT: ITER_DEFAULT,
    ITER_LEGACY: ITER_LEGACY,
    isConfigured: isConfigured,
    canUseDrive: canUseDrive,
    cryptoAvailable: cryptoAvailable,
    normalizeUser: normalizeUser,
    buildAad: buildAad,
    deriveVaultKey: deriveVaultKey,
    encryptPayload: encryptPayload,
    decryptPayload: decryptPayload,
    buildVaultFile: buildVaultFile,
    parseVaultFile: parseVaultFile,
    readMeta: readMeta,
    writeMeta: writeMeta,
    readGuard: readGuard,
    guardRemainingMs: guardRemainingMs,
    registerFailure: registerFailure,
    clearGuard: clearGuard,
    sessionSave: sessionSave,
    sessionLoad: sessionLoad,
    sessionClear: sessionClear,
    connect: connect,
    disconnect: disconnect,
    ensureToken: ensureToken,
    clearToken: clearToken,
    trySilentRenew: trySilentRenew,
    saveRemember: saveRemember,
    hasToken: function () { return tokenIsFresh(); },
    findFile: findFile,
    downloadFile: downloadFile,
    uploadFile: uploadFile,
    init: init,
    scheduleSync: scheduleSync,
    syncNow: syncNow,
    isLinked: isLinked
  };
})();
