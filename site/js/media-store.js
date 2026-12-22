// Локальное хранилище медиа тренажёра 『怎叹』.
// IndexedDB `zenTanTrainerMedia`: object store "clips" (ключ — id клипа, напр. "clip-03")
// и "audio" (ключ "track"). Храним сами Blob/File, чтобы привязанные с телефона/планшета
// видео и музыка переживали перезагрузку страницы без бэкенда.

const DB_NAME = "zenTanTrainerMedia";
const DB_VERSION = 1;
const STORE_CLIPS = "clips";
const STORE_AUDIO = "audio";
const AUDIO_KEY = "track";
const CLIP_COUNT = 22;

let dbPromise = null;

/** Активные blob:-ссылки клипов (clipId -> url), чтобы не плодить и вовремя освобождать их. */
const clipUrls = new Map();
let audioUrl = null;
/** Кэш проверки наличия ./clips/clip-XX.mp4 в репозитории (url -> true/false/null). */
const repoProbeCache = new Map();

export function clipIdFromNumber(num) {
  return `clip-${String(num).padStart(2, "0")}`;
}

export function openMediaDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined" || !indexedDB) {
      reject(new Error("IndexedDB недоступен в этом браузере"));
      return;
    }
    let request;
    try {
      request = indexedDB.open(DB_NAME, DB_VERSION);
    } catch (err) {
      reject(err);
      return;
    }
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_CLIPS)) db.createObjectStore(STORE_CLIPS);
      if (!db.objectStoreNames.contains(STORE_AUDIO)) db.createObjectStore(STORE_AUDIO);
    };
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      resolve(db);
    };
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("IndexedDB заблокирован другой вкладкой"));
  }).catch((err) => {
    dbPromise = null;
    throw err;
  });
  return dbPromise;
}

async function withStore(storeName, mode, action) {
  const db = await openMediaDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const store = tx.objectStore(storeName);
    let result;
    const req = action(store);
    if (req) req.onsuccess = () => { result = req.result; };
    tx.oncomplete = () => resolve(result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error("Транзакция IndexedDB прервана"));
  });
}

function makeRecord(file) {
  return {
    blob: file,
    name: file && file.name ? file.name : "",
    type: file && file.type ? file.type : "",
    size: file && file.size ? file.size : 0,
    savedAt: Date.now(),
  };
}

function revokeClipUrl(clipId) {
  const url = clipUrls.get(clipId);
  if (url) {
    URL.revokeObjectURL(url);
    clipUrls.delete(clipId);
  }
}

export async function saveClipBlob(clipId, file) {
  if (!file) throw new Error("Файл не выбран");
  await withStore(STORE_CLIPS, "readwrite", (store) => store.put(makeRecord(file), clipId));
  revokeClipUrl(clipId);
}

export async function deleteClipBlob(clipId) {
  await withStore(STORE_CLIPS, "readwrite", (store) => store.delete(clipId));
  revokeClipUrl(clipId);
}

async function readClipRecord(clipId) {
  try {
    return await withStore(STORE_CLIPS, "readonly", (store) => store.get(clipId));
  } catch (err) {
    console.warn("IndexedDB: не удалось прочитать клип", clipId, err);
    return null;
  }
}

/**
 * Проверяет, лежит ли файл в репозитории (./clips/clip-XX.mp4).
 * true — есть, false — точно нет (404 / HTML-заглушка), null — проверить нельзя (file://).
 */
export async function probeRepoUrl(relativeUrl) {
  if (repoProbeCache.has(relativeUrl)) return repoProbeCache.get(relativeUrl);
  let verdict = null;
  try {
    const response = await fetch(relativeUrl, { method: "HEAD", cache: "no-store" });
    const type = response.headers.get("content-type") || "";
    verdict = response.ok && !type.includes("text/html");
  } catch (err) {
    verdict = null;
  }
  repoProbeCache.set(relativeUrl, verdict);
  return verdict;
}

/**
 * Возвращает URL клипа: сначала IndexedDB, затем относительный файл репозитория.
 * @returns {Promise<{url: string, source: "indexeddb" | "repo" | "missing"}>}
 */
export async function getClipObjectUrl(clipId, fallbackRelativeUrl) {
  const cached = clipUrls.get(clipId);
  if (cached) return { url: cached, source: "indexeddb" };
  const record = await readClipRecord(clipId);
  if (record && record.blob) {
    const url = URL.createObjectURL(record.blob);
    clipUrls.set(clipId, url);
    return { url, source: "indexeddb" };
  }
  if (fallbackRelativeUrl) {
    // Без блокирующего HEAD-запроса: сразу отдаём <video> относительный путь репозитория.
    // Если файла нет, сработает событие error у <video> и покажется аварийная заглушка.
    return { url: fallbackRelativeUrl, source: "repo" };
  }
  return { url: "", source: "missing" };
}

/** Освобождает blob:-ссылки всех клипов, кроме текущего (экономия памяти на мобильных). */
export function releaseClipObjectUrls(keepClipId) {
  for (const clipId of Array.from(clipUrls.keys())) {
    if (clipId !== keepClipId) revokeClipUrl(clipId);
  }
}

export async function listSavedClipIds() {
  try {
    const keys = await withStore(STORE_CLIPS, "readonly", (store) => store.getAllKeys());
    return (keys || []).map(String).sort();
  } catch (err) {
    return [];
  }
}

export async function saveAudioTrackBlob(file) {
  if (!file) throw new Error("Файл не выбран");
  await withStore(STORE_AUDIO, "readwrite", (store) => store.put(makeRecord(file), AUDIO_KEY));
  if (audioUrl) {
    URL.revokeObjectURL(audioUrl);
    audioUrl = null;
  }
}

async function readAudioRecord() {
  try {
    return await withStore(STORE_AUDIO, "readonly", (store) => store.get(AUDIO_KEY));
  } catch (err) {
    return null;
  }
}

export async function getAudioTrackObjectUrl() {
  if (audioUrl) return audioUrl;
  const record = await readAudioRecord();
  if (!record || !record.blob) return null;
  audioUrl = URL.createObjectURL(record.blob);
  return audioUrl;
}

export async function getAudioTrackInfo() {
  const record = await readAudioRecord();
  return record ? { name: record.name || "аудиодорожка", size: record.size || 0 } : null;
}

export async function clearSavedMedia() {
  for (const clipId of Array.from(clipUrls.keys())) revokeClipUrl(clipId);
  if (audioUrl) {
    URL.revokeObjectURL(audioUrl);
    audioUrl = null;
  }
  try {
    await withStore(STORE_CLIPS, "readwrite", (store) => store.clear());
    await withStore(STORE_AUDIO, "readwrite", (store) => store.clear());
  } catch (err) {
    console.warn("IndexedDB: очистка не удалась", err);
  }
}

export function isVideoFile(file) {
  return Boolean(file) && (/^video\//.test(file.type) || /\.(mp4|m4v|mov|webm)$/i.test(file.name || ""));
}

export function isAudioFile(file) {
  return Boolean(file) && (/^audio\//.test(file.type) || /\.(mp3|wav|m4a|aac|ogg)$/i.test(file.name || ""));
}

/**
 * Определяет номер клипа 1..22 по имени файла:
 * "clip-01.mp4", "clip_3.mp4", "Clip 22.mp4", "07.mp4", "zen-tan-clip-04 (1).mp4".
 * Приоритет — число сразу после слова clip/клип; иначе последняя группа цифр, если это 1..22.
 */
export function extractClipNumber(fileName) {
  const base = String(fileName || "").replace(/\.[a-z0-9]+$/i, "");
  const tagged = base.match(/(?:clip|клип)[\s._-]*0*(\d{1,2})(?!\d)/i);
  if (tagged) {
    const n = Number(tagged[1]);
    return n >= 1 && n <= CLIP_COUNT ? n : null;
  }
  // Без слова clip берём только последнюю группу цифр (дата "2026-12-21" не должна дать ложный clip-21).
  const groups = base.match(/\d+/g) || [];
  const last = groups[groups.length - 1];
  // Группа из 4+ цифр (год/дата/таймстамп) — не номер клипа: иначе "2026-12-21" дало бы clip-21.
  if (!last || groups.some((g) => g.length >= 4) || last.length > 2) return null;
  const n = Number(last);
  return n >= 1 && n <= CLIP_COUNT ? n : null;
}

/**
 * Сопоставляет пачку выбранных видеофайлов с clip-01..clip-22.
 * @returns {{matched: Array<{clipId: string, file: File}>, unmatched: File[]}}
 */
export function matchClipFiles(files) {
  const matched = [];
  const unmatched = [];
  const taken = new Set();
  for (const file of Array.from(files || [])) {
    if (!isVideoFile(file)) {
      unmatched.push(file);
      continue;
    }
    const num = extractClipNumber(file.name);
    const clipId = num ? clipIdFromNumber(num) : null;
    if (!clipId || taken.has(clipId)) {
      unmatched.push(file);
      continue;
    }
    taken.add(clipId);
    matched.push({ clipId, file });
  }
  matched.sort((a, b) => a.clipId.localeCompare(b.clipId));
  return { matched, unmatched };
}
