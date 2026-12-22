// 『怎叹』 — зеркальный тренажёр хореографии с тканевым зонтом.
// Режимы: "segments" (связки ~15с), "consolidate" (закрепление), "fullrun" (полный прогон 02:05),
// "drills" (техника T1–T7). Все пути — относительные (GitHub Pages: https://<owner>.github.io/<repo>/).

import { TRAINER_DATA } from "../data/trainer-data.js";
import {
  getClipObjectUrl,
  releaseClipObjectUrls,
  saveClipBlob,
  saveAudioTrackBlob,
  getAudioTrackObjectUrl,
  getAudioTrackInfo,
  clearSavedMedia,
  matchClipFiles,
  listSavedClipIds,
  probeRepoUrl,
  isAudioFile,
  isVideoFile,
} from "./media-store.js";

const {
  cut: CUT,
  stage_points: STAGE_POINTS,
  techniques: TECHNIQUES,
  clips: CLIPS,
  segments: SEGMENTS,
  consolidation_blocks: BLOCKS,
} = TRAINER_DATA;

// ---------- Константы ----------
const PROGRESS_KEY = "zenTanTrainerProgress_v1";
const SETTINGS_KEY = "zenTanTrainerSettings_v1";
// Счёт восьмёрки: связка 1.1 — «3 восьмёрки» за 15 с (counts_label) → 24 счёта / 15 с.
const COUNT_SEC = 15 / 24;
const SPEEDS = [0.5, 0.75, 1];
const COUNTDOWNS = [0, 3, 5];
const MODES = ["segments", "consolidate", "fullrun", "drills"];
const POINT_ORDER = ["UL", "UR", "C", "DL", "DR"];
const MAP_W = 400;
const MAP_H = 300;
const POINT_R = 20;
const YOUTUBE_BASE = "https://www.youtube.com/watch?v=";

const MIRROR_ON_TEXT = "🪞 Зеркало ВКЛ: зонт со стороны вашей правой руки";
const MIRROR_OFF_TEXT = "Оригинал (не отзеркалено): танцор лицом к вам (зонт слева на экране)";
const SAFETY_LINE = "☂ 45° вперёд-вверх · вынос 15–20 см от лица и парика · подол 2–3 см · T5 за 4–8 счетов";

const MODE_TITLES = {
  segments: "1. Связки ~15 сек — учим кусок в цикле",
  consolidate: "2. Закрепление — склеиваем связки в блоки",
  fullrun: "3. Полный прогон 00:00–02:05",
  drills: "4. Техника T1–T7 и дриллы",
};

const DRILL_CLIPS = [
  { id: "clip-05", label: "Выход · Протокол А (UL → C)" },
  { id: "clip-13", label: "Выход из ЗТМ · Протокол Б (профильная дуга)" },
  { id: "clip-12", label: "Дрилл стопа и рукавов (T1 + T6)" },
  { id: "clip-21", label: "Финал · Протокол А (поклон 15° и уход)" },
  { id: "clip-22", label: "Финал · Протокол Б (вуаль купола и уход в ЗТМ)" },
];

const PROTOCOLS = {
  A: {
    title: "Протокол А — без ЗТМ (общий свет, выход по ступенькам)",
    start:
      "До музыки: подъём по ступенькам, закрытый зонт вертикально в правой руке, левой придерживаете край юбки (зазор 2–3 см). Дойти до C, плавно раскрыть зонт и закрыть лицо куполом под 45° на выносе 15–20 см. Кивок звукооператору — на 00:00 трек и вращение кисточек.",
    finish:
      "02:02–02:05: опустить вращающийся купол перед лицом на C, выдержать 1,5–2 сек после тишины, открыть взгляд (зонт в сторону на 45°), поклон 15° корпусом, уход по ступенькам — зонт выше плеча или сложен двумя руками.",
    startShort: "Протокол А · старт: C, купол-щит 45°, на 00:00 — вращение кисточек",
    finishShort: "Протокол А · финал: купол перед лицом на C, пауза 1,5–2 с, поклон 15°",
  },
  B: {
    title: "Протокол Б — с ЗТМ (затемнение до первой ноты и после финала)",
    start:
      "В темноте встать на C с уже раскрытым зонтом (спицы не задевают парик). На 00:00 вместе с fade-in поднимается свет — вы уже в силуэтной паузе «щит купола» под 45° и сразу начинаете мягкое вращение кисточек.",
    finish:
      "02:02–02:05: замереть на C за вращающимся куполом, взгляд в зал поверх края, пауза тишины 2 сек. Полная ЗТМ — стоять до темноты, затем спокойно уйти за кулисы через UL / UR.",
    startShort: "Протокол Б · старт: в темноте на C с раскрытым зонтом, свет на 00:00",
    finishShort: "Протокол Б · финал: замереть на C за куполом, ждать ЗТМ, уход через UL/UR",
  },
};

const FORBIDDEN = [
  ["Контактный перекат зонта по плечам и шее", "T3 — бесконтактная «корона / ореол» на выносе 15–20 см"],
  ["Вращение купола с кисточками вплотную к лицу", "T2 + T4 — вращение под 45° и дистанция минимум 15–20 см"],
  ["Глубокий прогиб назад (下腰)", "T7 + лёгкий скульптурный наклон грудной клетки 10–15° вперёд-вбок"],
  ["Партер на коленях или на полу", "Мягкое плие без касания пола + наклон купола T4"],
  ["Широкие выпады и слепой шаг назад", "T1 — короткий скользящий шаг лицом или полубоком по дуге"],
  ["Лишний реквизит: веер, веер-вейл, меч, стул", "Один тканевый зонт с кисточками (绸布伞) + широкие рукава (T5 / T6 / T7)"],
];

// ---------- Индексы данных ----------
const clipsById = new Map(CLIPS.map((c) => [c.id, c]));
const segById = new Map(SEGMENTS.map((s) => [s.id, s]));
const techById = new Map(TECHNIQUES.map((t) => [t.id, t]));
const blockById = new Map(BLOCKS.map((b) => [b.id, b]));

// ---------- Состояние ----------
const state = {
  mode: "segments",
  isMirrored: true,
  playbackRate: 1,
  loopEnabled: true,
  countdownSec: 3,
  wakeLockWanted: true,
  useMusic: true,
  segmentId: SEGMENTS[0].id,
  subloopId: null,
  segmentClipId: null,
  blockId: BLOCKS[0].id,
  drillId: TECHNIQUES[0].id,
  drillClipId: null,
  protocol: "A",
  masteredIds: new Set(),
};

const run = { startSec: 0, endSec: 15, t: 0, playing: false, lastTs: 0, rafId: 0 };

let currentClipId = null;
let clipSource = "missing";
let loadToken = 0;
const sessionClipUrls = new Map(); // clipId -> objectURL when IndexedDB is unavailable
let audioReady = false;
let audioName = "";
let wakeLock = null;
let audioCtx = null;
let countdownInterval = null;
let countdownHide = null;
let attachTargetClipId = null;
let lastLiveSegId = null;
let lastRouteKey = null;
let lastFallbackStart = null;
let toastTimer = null;

// ---------- DOM ----------
const $ = (id) => document.getElementById(id);
const video = $("video");
const audio = $("audio");
const dom = {
  player: document.querySelector(".player"),
  fallback: $("fallback"),
  fallbackKicker: $("fallbackKicker"),
  fallbackTitle: $("fallbackTitle"),
  fallbackYoutube: $("fallbackYoutubeLink"),
  fallbackAttach: $("fallbackAttachBtn"),
  fallbackCopy: $("fallbackCopyBtn"),
  mirrorBadge: $("mirrorBadge"),
  clipBadge: $("clipBadge"),
  timeNow: $("timeNow"),
  timeRange: $("timeRange"),
  cueNow: $("cueNow"),
  cueNext: $("cueNext"),
  countCells: Array.from($("countBar").children),
  hudProtocol: $("hudProtocol"),
  playBtn: $("playBtn"),
  loopBtn: $("loopBtn"),
  mirrorBtn: $("mirrorBtn"),
  wakeBtn: $("wakeBtn"),
  musicBtn: $("musicBtn"),
  selectorTitle: $("selectorTitle"),
  selector: $("selector"),
  subSelector: $("subSelector"),
  cueCard: $("cueCard"),
  extraPanel: $("extraPanel"),
  mapPoints: $("mapPoints"),
  mapRoute: $("mapRoute"),
  mapRoutePath: $("mapRoutePath"),
  mapHold: $("mapHold"),
  mapDancer: $("mapDancer"),
  progressText: $("progressText"),
  progressBar: $("progressBar"),
  progressFill: $("progressFill"),
  overlay: $("countdownOverlay"),
  overlayNum: $("countdownNum"),
  mediaDialog: $("mediaDialog"),
  mediaList: $("mediaList"),
  audioStatus: $("audioStatus"),
  singleClipInput: $("singleClipInput"),
  batchClipInput: $("batchClipInput"),
  audioInput: $("audioInput"),
  toast: $("toast"),
};

// ---------- Утилиты ----------
const esc = (value) =>
  String(value).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

function fmt(sec) {
  const s = Math.max(0, Math.floor(sec + 1e-6));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function setText(el, text) {
  if (el && el.textContent !== text) el.textContent = text;
}

function setHtml(el, html) {
  if (el && el.dataset.html !== html) {
    el.innerHTML = html;
    el.dataset.html = html;
  }
}

function safePlay(el) {
  try {
    const p = el.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
  } catch (err) {
    /* автоплей запрещён — пользователь нажмёт ещё раз */
  }
}

function showToast(text) {
  dom.toast.textContent = text;
  dom.toast.classList.add("is-on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => dom.toast.classList.remove("is-on"), 3200);
}

function youtubeUrl(startSec) {
  return `${YOUTUBE_BASE}${CUT.youtube_id}&t=${Math.max(0, Math.floor(startSec))}s`;
}

// ---------- Хранение настроек и прогресса ----------
function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
    if (typeof saved.isMirrored === "boolean") state.isMirrored = saved.isMirrored;
    if (SPEEDS.includes(saved.playbackRate)) state.playbackRate = saved.playbackRate;
    if (COUNTDOWNS.includes(saved.countdownSec)) state.countdownSec = saved.countdownSec;
    if (typeof saved.loopEnabled === "boolean") state.loopEnabled = saved.loopEnabled;
    if (typeof saved.wakeLockWanted === "boolean") state.wakeLockWanted = saved.wakeLockWanted;
    if (typeof saved.useMusic === "boolean") state.useMusic = saved.useMusic;
    if (MODES.includes(saved.mode)) state.mode = saved.mode;
    if (segById.has(saved.segmentId)) state.segmentId = saved.segmentId;
    if (blockById.has(saved.blockId)) state.blockId = saved.blockId;
    if (saved.protocol === "A" || saved.protocol === "B") state.protocol = saved.protocol;
  } catch (err) {
    /* localStorage недоступен — работаем на значениях по умолчанию */
  }
}

function saveSettings() {
  const { isMirrored, playbackRate, countdownSec, loopEnabled, wakeLockWanted, useMusic, mode, segmentId, blockId, protocol } = state;
  try {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ isMirrored, playbackRate, countdownSec, loopEnabled, wakeLockWanted, useMusic, mode, segmentId, blockId, protocol }),
    );
  } catch (err) {
    /* приватный режим */
  }
}

function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(PROGRESS_KEY) || "{}");
    state.masteredIds = new Set(Array.isArray(saved.mastered) ? saved.mastered : []);
  } catch (err) {
    state.masteredIds = new Set();
  }
}

function saveProgress() {
  try {
    localStorage.setItem(
      PROGRESS_KEY,
      JSON.stringify({ mastered: Array.from(state.masteredIds), updatedAt: new Date().toISOString() }),
    );
  } catch (err) {
    showToast("Не удалось сохранить прогресс (localStorage недоступен)");
  }
}

function toggleMastered(key) {
  if (state.masteredIds.has(key)) state.masteredIds.delete(key);
  else state.masteredIds.add(key);
  saveProgress();
  updateProgressUi();
  renderSelector();
  document.querySelectorAll(`[data-done="${CSS.escape(key)}"]`).forEach((btn) => paintDoneBtn(btn, key));
}

function updateProgressUi() {
  const segDone = SEGMENTS.filter((s) => state.masteredIds.has(`seg:${s.id}`)).length;
  const blockDone = BLOCKS.filter((b) => state.masteredIds.has(`block:${b.id}`)).length;
  const fullDone = state.masteredIds.has("full:cut") ? " · прогон ✅" : "";
  setText(
    dom.progressText,
    `${segDone} / ${SEGMENTS.length} связок освоено · блоков ${blockDone} / ${BLOCKS.length}${fullDone}`,
  );
  dom.progressBar.setAttribute("aria-valuemax", String(SEGMENTS.length));
  dom.progressBar.setAttribute("aria-valuenow", String(segDone));
  dom.progressFill.style.width = `${(segDone / SEGMENTS.length) * 100}%`;
}

function doneBtnHtml(key) {
  const on = state.masteredIds.has(key);
  return `<button type="button" class="btn btn-done" data-done="${esc(key)}" aria-pressed="${on}">${on ? "✅ Освоено" : "☐ Отметить «Освоено»"}</button>`;
}

function paintDoneBtn(btn, key) {
  const on = state.masteredIds.has(key);
  btn.setAttribute("aria-pressed", String(on));
  btn.textContent = on ? "✅ Освоено" : "☐ Отметить «Освоено»";
}

// ---------- Логика таймлайна ----------
function segmentAt(t) {
  return (
    SEGMENTS.find((s) => t >= s.start_sec && t < s.end_sec) ||
    (t < SEGMENTS[0].start_sec ? SEGMENTS[0] : SEGMENTS[SEGMENTS.length - 1])
  );
}

function subloopAt(seg, t) {
  return (seg.subloops || []).find((sl) => t >= sl.start_sec && t < sl.end_sec) || null;
}

function currentSegment() {
  return segById.get(state.segmentId) || SEGMENTS[0];
}

function currentSubloop() {
  const seg = currentSegment();
  return (seg.subloops || []).find((sl) => sl.id === state.subloopId) || null;
}

function currentBlock() {
  return blockById.get(state.blockId) || BLOCKS[0];
}

function drillIsClip() {
  return clipsById.has(state.drillId);
}

function relatedClipsForTechnique(techId) {
  return CLIPS.filter((c) => c.techniques.includes(techId));
}

function defaultDrillClip() {
  if (drillIsClip()) return state.drillId;
  const related = relatedClipsForTechnique(state.drillId);
  const lead = related.find((c) => c.techniques[0] === state.drillId) || related[0];
  return lead ? lead.id : CLIPS[0].id;
}

function currentRange() {
  if (state.mode === "segments") {
    const sub = currentSubloop();
    const seg = currentSegment();
    return sub ? [sub.start_sec, sub.end_sec] : [seg.start_sec, seg.end_sec];
  }
  if (state.mode === "consolidate") {
    const block = currentBlock();
    return [block.start_sec, block.end_sec];
  }
  if (state.mode === "fullrun") return [CUT.start_sec, CUT.end_sec];
  const clip = clipsById.get(state.drillClipId || defaultDrillClip());
  return [0, clip ? clip.duration_sec : 10];
}

/** Ключевые точки (связки и подциклы) внутри текущего диапазона. */
function cuesInRange(start, end) {
  const cues = [];
  for (const seg of SEGMENTS) {
    if (seg.end_sec <= start || seg.start_sec >= end) continue;
    if (seg.subloops && seg.subloops.length) {
      for (const sl of seg.subloops) {
        if (sl.end_sec <= start || sl.start_sec >= end) continue;
        cues.push({ id: sl.id, title: sl.title, start: Math.max(sl.start_sec, start), end: Math.min(sl.end_sec, end), segId: seg.id });
      }
    } else {
      cues.push({ id: seg.id, title: seg.title, start: Math.max(seg.start_sec, start), end: Math.min(seg.end_sec, end), segId: seg.id });
    }
  }
  return cues;
}

function desiredClipAt(t) {
  if (state.mode === "drills") return state.drillClipId || defaultDrillClip();
  if (state.mode === "segments") {
    const sub = currentSubloop();
    if (sub) return sub.clip_id;
    return state.segmentClipId || currentSegment().primary_clip_id;
  }
  const seg = segmentAt(t);
  const sub = subloopAt(seg, t);
  return sub ? sub.clip_id : seg.primary_clip_id;
}

function youtubeStartForClip(clipId) {
  const asPrimary = SEGMENTS.find((s) => s.primary_clip_id === clipId);
  if (asPrimary) return asPrimary.start_sec;
  for (const seg of SEGMENTS) {
    const sub = (seg.subloops || []).find((sl) => sl.clip_id === clipId);
    if (sub) return sub.start_sec;
  }
  const asAlt = SEGMENTS.find((s) => s.alt_clip_ids.includes(clipId));
  if (asAlt) return asAlt.start_sec;
  const clip = clipsById.get(clipId);
  const tech = clip ? clip.techniques[clip.techniques.length - 1] : null;
  const withTech = SEGMENTS.find((s) => s.techniques.includes(tech));
  return withTech ? withTech.start_sec : 0;
}

function drillSegment() {
  if (drillIsClip()) {
    const clipId = state.drillId;
    return (
      SEGMENTS.find((s) => s.primary_clip_id === clipId || s.alt_clip_ids.includes(clipId)) ||
      SEGMENTS.find((s) => (s.subloops || []).some((sl) => sl.clip_id === clipId)) ||
      null
    );
  }
  return (
    SEGMENTS.find((s) => s.techniques[0] === state.drillId) ||
    SEGMENTS.find((s) => s.techniques.includes(state.drillId)) ||
    null
  );
}

// ---------- Плеер и клипы ----------
function clearVideo() {
  video.pause();
  video.removeAttribute("src");
  video.load();
}

function sourceLabel(source) {
  if (source === "indexeddb") return "с устройства";
  if (source === "repo") return "из репозитория";
  if (source === "session") return "до перезагрузки";
  return "нет видео";
}

function updateClipBadge() {
  const clip = clipsById.get(currentClipId);
  setText(dom.clipBadge, clip ? `🎬 ${clip.id} · ${sourceLabel(clipSource)}` : "");
}

function fallbackStartSec(t) {
  if (state.mode === "drills") {
    const seg = drillSegment();
    return drillIsClip() || !seg ? youtubeStartForClip(currentClipId) : seg.start_sec;
  }
  if (state.mode === "segments") return run.startSec;
  const seg = segmentAt(t);
  const sub = subloopAt(seg, t);
  return sub ? sub.start_sec : seg.start_sec;
}

function showFallback(reason) {
  const clip = clipsById.get(currentClipId);
  if (!clip) return;
  dom.fallbackKicker.textContent =
    reason === "error"
      ? "Файл клипа не воспроизводится"
      : "Видео не найдено";
  dom.fallbackTitle.textContent = `${clip.id} · ${clip.title}`;
  dom.fallbackAttach.textContent = `📂 Подключить видеофайл клипа ${clip.id}`;
  dom.fallbackCopy.textContent = `📋 Скопировать промпт для Gemini (${clip.id})`;
  lastFallbackStart = null;
  updateFallbackLink(run.t);
  dom.fallback.hidden = false;
  dom.player.classList.add("has-fallback");
}

function hideFallback() {
  dom.fallback.hidden = true;
  dom.player.classList.remove("has-fallback");
}

function updateFallbackLink(t) {
  if (dom.fallback.hidden && lastFallbackStart !== null) return;
  const start = fallbackStartSec(t);
  if (start !== lastFallbackStart) {
    lastFallbackStart = start;
    dom.fallbackYoutube.href = youtubeUrl(start);
    dom.fallbackYoutube.textContent = `▶ Открыть этот момент у Лю Юя (YouTube, ${fmt(start)})`;
  }
}

function revokeSessionClipUrl(clipId) {
  const url = sessionClipUrls.get(clipId);
  if (url) {
    URL.revokeObjectURL(url);
    sessionClipUrls.delete(clipId);
  }
}

function revokeAllSessionClipUrls() {
  for (const url of sessionClipUrls.values()) URL.revokeObjectURL(url);
  sessionClipUrls.clear();
}

function setSessionClipUrl(clipId, file) {
  revokeSessionClipUrl(clipId);
  const url = URL.createObjectURL(file);
  sessionClipUrls.set(clipId, url);
  return url;
}

async function loadClip(clipId) {
  const token = ++loadToken;
  currentClipId = clipId;
  const clip = clipsById.get(clipId);
  if (!clip) return;
  let result;
  const sessionUrl = sessionClipUrls.get(clipId);
  if (sessionUrl) {
    result = { url: sessionUrl, source: "session" };
  } else {
    try {
      result = await getClipObjectUrl(clipId, clip.file);
    } catch (err) {
      result = { url: clip.file, source: "repo" };
    }
    if (token !== loadToken) return;
    releaseClipObjectUrls(clipId);
  }
  clipSource = result.source;
  if (result.source === "missing") {
    clearVideo();
    showFallback("missing");
  } else {
    hideFallback();
    video.src = result.url;
    applyRateToMedia();
    if (run.playing) safePlay(video);
  }
  updateClipBadge();
}

function reloadCurrentClip() {
  currentClipId = null;
  updateFrame(run.t);
}

function applyRateToMedia() {
  video.defaultPlaybackRate = state.playbackRate;
  video.playbackRate = state.playbackRate;
  audio.defaultPlaybackRate = state.playbackRate;
  audio.playbackRate = state.playbackRate;
}

video.addEventListener("error", () => {
  if (!video.getAttribute("src")) return;
  clipSource = "missing";
  updateClipBadge();
  showFallback("error");
});
video.addEventListener("loadedmetadata", applyRateToMedia);
audio.addEventListener("loadedmetadata", () => {
  applyRateToMedia();
  if (audioActive()) seekAudio(run.t);
});

// ---------- Аудио ----------
function audioActive() {
  return audioReady && state.useMusic && state.mode !== "drills";
}

function seekAudio(t) {
  if (!audioReady) return;
  try {
    audio.currentTime = t;
  } catch (err) {
    /* метаданные ещё не загружены */
  }
}

async function loadAudio() {
  let url = null;
  try {
    url = await getAudioTrackObjectUrl();
  } catch (err) {
    url = null;
  }
  if (url) {
    audio.src = url;
    audioReady = true;
    const info = await getAudioTrackInfo().catch(() => null);
    audioName = info ? info.name : "аудиодорожка";
  } else if (CUT.audio_file) {
    // Встроенный срез 00:00–02:05 из репозитория: без HEAD-проверки, ошибку ловит audio "error".
    audio.src = CUT.audio_file;
    audioReady = true;
    audioName = "встроенный срез 02:05";
  } else {
    audio.removeAttribute("src");
    audio.load();
    audioReady = false;
    audioName = "";
  }
  applyRateToMedia();
  if (run.playing && audioActive()) {
    seekAudio(run.t);
    safePlay(audio);
  }
  updateMusicUi();
}

function updateMusicUi() {
  dom.musicBtn.setAttribute("aria-pressed", String(audioReady && state.useMusic));
  dom.musicBtn.textContent = !audioReady
    ? "🎵 Музыка: нет файла"
    : state.useMusic
      ? "🎵 Музыка ВКЛ"
      : "🎵 Музыка ВЫКЛ";
  dom.audioStatus.textContent = audioReady
    ? `🎵 Подключено: ${audioName}. Дорожка должна начинаться с 00:00 сценического среза — время берётся из неё.`
    : "Музыка не подключена — прогон идёт по сценическому таймеру.";
}

audio.addEventListener("error", () => {
  if (!audio.getAttribute("src")) return;
  audioReady = false;
  updateMusicUi();
  showToast("Аудиофайл не воспроизводится — прогон по таймеру");
});

// ---------- Звуковой отсчёт (Web Audio API) ----------
function ensureAudioCtx() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch (err) {
      return null;
    }
  }
  if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
  return audioCtx;
}

/** Мягкий «бамбуковый колокольчик»: синус + тихий обертон с быстрым затуханием. */
function bell(isFinal) {
  const ctx = ensureAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const partials = isFinal ? [[1046.5, 0.32], [1568, 0.14], [2093, 0.06]] : [[784, 0.24], [1176, 0.07]];
  const decay = isFinal ? 1.3 : 0.55;
  for (const [freq, level] of partials) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(level, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + decay + 0.05);
  }
}

/** iOS: «разблокировать» <audio> внутри жеста, чтобы старт после отсчёта не был заблокирован. */
function primeAudio() {
  if (!audioActive() || !audio.paused) return;
  audio.muted = true;
  try {
    const p = audio.play();
    const done = () => {
      if (!run.playing) audio.pause();
      audio.muted = false;
    };
    if (p && typeof p.then === "function") p.then(done, () => { audio.muted = false; });
    else done();
  } catch (err) {
    audio.muted = false;
  }
}

function cancelCountdown() {
  clearInterval(countdownInterval);
  clearTimeout(countdownHide);
  countdownInterval = null;
  countdownHide = null;
  dom.overlay.hidden = true;
}

function showCountdownValue(value, isStart) {
  dom.overlayNum.textContent = String(value);
  dom.overlayNum.classList.toggle("is-start", Boolean(isStart));
  dom.overlayNum.style.animation = "none";
  void dom.overlayNum.offsetWidth;
  dom.overlayNum.style.animation = "";
}

function beginWithCountdown() {
  ensureAudioCtx();
  primeAudio();
  const total = state.countdownSec;
  if (!total) {
    startRun();
    return;
  }
  let left = total;
  dom.overlay.hidden = false;
  showCountdownValue(left);
  bell(false);
  countdownInterval = setInterval(() => {
    left -= 1;
    if (left > 0) {
      showCountdownValue(left);
      bell(false);
      return;
    }
    clearInterval(countdownInterval);
    countdownInterval = null;
    showCountdownValue("Старт!", true);
    bell(true);
    startRun();
    countdownHide = setTimeout(() => {
      dom.overlay.hidden = true;
      countdownHide = null;
    }, 700);
  }, 1000);
}

// ---------- Wake Lock ----------
const wakeSupported = typeof navigator !== "undefined" && "wakeLock" in navigator;

async function requestWakeLock() {
  if (!wakeSupported || !state.wakeLockWanted || !run.playing || wakeLock) {
    updateWakeUi();
    return;
  }
  try {
    const lock = await navigator.wakeLock.request("screen");
    if (!run.playing || !state.wakeLockWanted) {
      wakeLock = null;
      await lock.release().catch(() => {});
      updateWakeUi();
      return;
    }
    wakeLock = lock;
    lock.addEventListener("release", () => {
      if (wakeLock === lock) wakeLock = null;
      updateWakeUi();
    });
  } catch (err) {
    wakeLock = null;
  }
  updateWakeUi();
}

async function releaseWakeLock() {
  const lock = wakeLock;
  wakeLock = null;
  if (lock) {
    try {
      await lock.release();
    } catch (err) {
      /* уже отпущен */
    }
  }
  updateWakeUi();
}

function updateWakeUi() {
  if (!wakeSupported) {
    dom.wakeBtn.setAttribute("aria-pressed", "false");
    dom.wakeBtn.textContent = "🔆 Экран: Wake Lock недоступен";
    return;
  }
  dom.wakeBtn.setAttribute("aria-pressed", String(state.wakeLockWanted));
  dom.wakeBtn.textContent = !state.wakeLockWanted
    ? "🔆 Экран не гаснет: ВЫКЛ"
    : wakeLock
      ? "🔆 Экран не гаснет · активно"
      : "🔆 Экран не гаснет: ВКЛ";
}

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && run.playing) requestWakeLock();
});

// ---------- Сценические часы ----------
function startRun() {
  if (run.t >= run.endSec - 0.05) run.t = run.startSec;
  run.playing = true;
  run.lastTs = performance.now();
  applyRateToMedia();
  if (audioActive()) {
    seekAudio(run.t);
    audio.muted = false;
    safePlay(audio);
  }
  if (video.getAttribute("src") && dom.fallback.hidden) safePlay(video);
  updatePlayUi();
  requestWakeLock();
  cancelAnimationFrame(run.rafId);
  run.rafId = requestAnimationFrame(tick);
}

function pauseRun() {
  run.playing = false;
  cancelAnimationFrame(run.rafId);
  video.pause();
  audio.pause();
  releaseWakeLock();
  updatePlayUi();
}

function tick(ts) {
  if (!run.playing) return;
  const dt = clamp((ts - run.lastTs) / 1000, 0, 0.25);
  run.lastTs = ts;
  const audioDrives =
    audioActive() && !audio.paused && !audio.seeking && !audio.ended && Number.isFinite(audio.currentTime);
  let t = audioDrives ? audio.currentTime : run.t + dt * state.playbackRate;
  if (t < run.startSec - 0.5) t = run.startSec;
  if (t >= run.endSec) {
    if (state.loopEnabled) {
      t = run.startSec;
      if (audioActive()) {
        seekAudio(t);
        if (audio.paused) safePlay(audio);
      }
    } else {
      run.t = run.endSec;
      updateFrame(run.endSec);
      pauseRun();
      showToast(state.mode === "fullrun" ? "Финиш 02:05 — поклон по протоколу ✨" : "Конец блока ✨");
      return;
    }
  }
  run.t = t;
  updateFrame(t);
  run.rafId = requestAnimationFrame(tick);
}

function seekTo(t) {
  run.t = clamp(t, run.startSec, run.endSec - 0.01);
  run.lastTs = performance.now();
  if (audioActive()) seekAudio(run.t);
  updateFrame(run.t);
}

function restart() {
  seekTo(run.startSec);
  try {
    video.currentTime = 0;
  } catch (err) {
    /* нет метаданных */
  }
}

function updatePlayUi() {
  dom.playBtn.classList.toggle("is-running", run.playing);
  dom.playBtn.textContent = run.playing ? "⏸ Пауза" : "▶ Старт";
  dom.playBtn.setAttribute("aria-label", run.playing ? "Пауза" : "Старт");
}

// ---------- Покадровое обновление ----------
function updateFrame(t) {
  const clipId = desiredClipAt(t);
  if (clipId !== currentClipId) loadClip(clipId);
  updateHud(t);
  updateCountBar(t);
  updateMap(t);
  updateLive(t);
  if (!dom.fallback.hidden) updateFallbackLink(t);
}

function updateHud(t) {
  const [start, end] = [run.startSec, run.endSec];
  setText(dom.timeNow, fmt(t));
  setText(dom.timeRange, state.mode === "drills" ? `/ ${fmt(end)} клип` : `${fmt(start)}–${fmt(end)}`);
  const rate = state.playbackRate;
  let now;
  let nextHtml;
  if (state.mode === "drills") {
    const tech = techById.get(state.drillId);
    const clip = clipsById.get(currentClipId);
    now = tech ? `${tech.id} · ${tech.title}` : clip ? `${clip.id} · ${clip.title}` : "";
    nextHtml = `Повтор клипа через <strong>${Math.ceil((end - t) / rate)}</strong> сек`;
  } else {
    const cues = cuesInRange(start, end);
    const active = cues.find((c) => t >= c.start && t < c.end) || cues[cues.length - 1];
    now = active ? `${active.id} · ${active.title}` : "";
    const next = cues.find((c) => c.start > t + 0.01);
    if (next) {
      nextHtml = `Далее через <strong>${Math.ceil((next.start - t) / rate)}</strong> сек: ${esc(next.id)} · ${esc(next.title)}`;
    } else {
      const left = Math.ceil((end - t) / rate);
      nextHtml = state.loopEnabled
        ? `Повтор с ${fmt(start)} через <strong>${left}</strong> сек`
        : `Финиш через <strong>${left}</strong> сек`;
    }
  }
  setText(dom.cueNow, now);
  setHtml(dom.cueNext, nextHtml);

  if (state.mode === "fullrun") {
    const proto = PROTOCOLS[state.protocol];
    const hint = t < 4 ? proto.startShort : t >= CUT.end_sec - 4 ? proto.finishShort : "";
    dom.hudProtocol.hidden = !hint;
    setText(dom.hudProtocol, hint ? `📋 ${hint}` : "");
  } else {
    dom.hudProtocol.hidden = true;
  }
}

function updateCountBar(t) {
  let anchor = run.startSec;
  if (state.mode === "consolidate" || state.mode === "fullrun") anchor = segmentAt(t).start_sec;
  const idx = Math.floor(Math.max(0, t - anchor) / COUNT_SEC) % 8;
  dom.countCells.forEach((cell, i) => {
    const on = i === idx;
    if (cell.classList.contains("is-on") !== on) cell.classList.toggle("is-on", on);
    if (i === 0) cell.classList.add("is-one");
  });
}

// ---------- Схема сцены 4×3 м ----------
function pointXY(id) {
  const p = STAGE_POINTS[id] || STAGE_POINTS.C;
  return [p.x * MAP_W, p.y * MAP_H];
}

function renderMapPoints() {
  const ns = "http://www.w3.org/2000/svg";
  dom.mapPoints.textContent = "";
  for (const id of POINT_ORDER) {
    if (!STAGE_POINTS[id]) continue;
    const [x, y] = pointXY(id);
    const g = document.createElementNS(ns, "g");
    g.setAttribute("class", "map-point");
    g.setAttribute("id", `pt-${id}`);
    const circle = document.createElementNS(ns, "circle");
    circle.setAttribute("cx", String(x));
    circle.setAttribute("cy", String(y));
    circle.setAttribute("r", String(POINT_R));
    const title = document.createElementNS(ns, "title");
    title.textContent = STAGE_POINTS[id].label;
    const text = document.createElementNS(ns, "text");
    text.setAttribute("x", String(x));
    text.setAttribute("y", String(y));
    text.textContent = id;
    g.append(circle, text, title);
    dom.mapPoints.append(g);
  }
}

function routeContext(t) {
  if (state.mode === "drills") {
    const seg = drillSegment();
    const from = seg ? seg.from_point : "C";
    const to = seg ? seg.to_point : "C";
    return { from, to, progress: clamp(t / (run.endSec || 10), 0, 1) };
  }
  const seg = state.mode === "segments" ? currentSegment() : segmentAt(t);
  const progress = clamp((t - seg.start_sec) / (seg.end_sec - seg.start_sec), 0, 1);
  return { from: seg.from_point, to: seg.to_point, progress };
}

function updateMap(t) {
  const { from, to, progress } = routeContext(t);
  const [x1, y1] = pointXY(from);
  const [x2, y2] = pointXY(to);
  const key = `${from}>${to}`;
  if (key !== lastRouteKey) {
    lastRouteKey = key;
    setText(dom.mapRoute, `${from} → ${to}`);
    for (const id of POINT_ORDER) {
      const g = document.getElementById(`pt-${id}`);
      if (!g) continue;
      g.classList.toggle("is-from", id === from && from !== to);
      g.classList.toggle("is-to", id === to);
    }
    if (from === to) {
      dom.mapRoutePath.setAttribute("d", "");
      dom.mapHold.setAttribute("cx", String(x2));
      dom.mapHold.setAttribute("cy", String(y2));
      dom.mapHold.classList.add("is-on");
    } else {
      const len = Math.hypot(x2 - x1, y2 - y1) || 1;
      const ux = (x2 - x1) / len;
      const uy = (y2 - y1) / len;
      const pad = POINT_R + 6;
      dom.mapRoutePath.setAttribute(
        "d",
        `M${(x1 + ux * pad).toFixed(1)} ${(y1 + uy * pad).toFixed(1)} L${(x2 - ux * pad).toFixed(1)} ${(y2 - uy * pad).toFixed(1)}`,
      );
      dom.mapHold.classList.remove("is-on");
    }
  }
  dom.mapDancer.setAttribute("cx", (x1 + (x2 - x1) * progress).toFixed(1));
  dom.mapDancer.setAttribute("cy", (y1 + (y2 - y1) * progress).toFixed(1));
}

// ---------- Карточки ----------
function techChipsHtml(ids) {
  return `<div class="tech-chips">${ids
    .map((id) => {
      const tech = techById.get(id);
      return `<span class="tech-chip" title="${esc(tech ? tech.summary : id)}">${esc(id)}${tech ? ` · ${esc(tech.title)}` : ""}</span>`;
    })
    .join("")}</div>`;
}

function clipLineHtml(clipId) {
  const clip = clipsById.get(clipId);
  if (!clip) return "";
  return `<p class="cue-line"><b>🎬 Клип:</b> ${esc(clip.id)} · ${esc(clip.title)} <span class="cue-meta">(${esc(clip.status)})</span></p>`;
}

function segmentDetailsHtml(seg, clipId) {
  return `
    <h3>${esc(seg.id)} · ${esc(seg.title)}</h3>
    <p class="cue-meta">${esc(seg.counts_label)} · маршрут ${esc(seg.from_point)} → ${esc(seg.to_point)}</p>
    ${techChipsHtml(seg.techniques)}
    <p class="cue-line"><b>☂ Зонт:</b> ${esc(seg.umbrella_cue)}</p>
    <p class="cue-line"><b>🧍 Рукава и корпус:</b> ${esc(seg.sleeve_body_cue)}</p>
    ${clipLineHtml(clipId || seg.primary_clip_id)}`;
}

function cueListHtml(start, end) {
  return `<ol class="cue-list">${cuesInRange(start, end)
    .map(
      (c) =>
        `<li><button type="button" class="cue-item" data-seek="${c.start}" data-cue-id="${esc(c.id)}"><span class="ci-time">${fmt(c.start)}</span><span>${esc(c.title)}</span><span class="ci-id">${esc(c.id)}</span></button></li>`,
    )
    .join("")}</ol>`;
}

function renderCueCard() {
  let html = "";
  if (state.mode === "segments") {
    const seg = currentSegment();
    const sub = currentSubloop();
    html = segmentDetailsHtml(seg, desiredClipAt(run.startSec));
    if (sub) {
      html += `<p class="cue-line"><b>🔂 Подцикл:</b> ${esc(sub.id)} · ${esc(sub.title)} (${fmt(sub.start_sec)}–${fmt(sub.end_sec)}, ${sub.end_sec - sub.start_sec}с)</p>`;
    }
    html += `<p class="cue-meta">${SAFETY_LINE}</p><div class="cue-actions">${doneBtnHtml(`seg:${seg.id}`)}</div>`;
  } else if (state.mode === "consolidate" || state.mode === "fullrun") {
    const isBlock = state.mode === "consolidate";
    const block = currentBlock();
    const [start, end] = isBlock ? [block.start_sec, block.end_sec] : [CUT.start_sec, CUT.end_sec];
    const title = isBlock ? `${block.title} — ${end - start}с` : `Полный прогон ${fmt(start)}–${fmt(end)} (${end - start}с)`;
    const sub = isBlock ? `Связки: ${block.segment_ids.join(" → ")}` : "Все 8 связок · клип меняется по таймкоду сцены";
    html = `
      <h3>${esc(title)}</h3>
      <p class="cue-meta">${esc(sub)} · коснитесь строки, чтобы перейти</p>
      ${cueListHtml(start, end)}
      <div class="live-seg" id="liveSeg"></div>
      <p class="cue-meta">${SAFETY_LINE}</p>
      <div class="cue-actions">${doneBtnHtml(isBlock ? `block:${block.id}` : "full:cut")}</div>`;
  } else if (drillIsClip()) {
    const clip = clipsById.get(state.drillId);
    const drill = DRILL_CLIPS.find((d) => d.id === clip.id);
    html = `
      <h3>${esc(clip.id)} · ${esc(drill ? drill.label : clip.title)}</h3>
      <p class="cue-meta">${esc(clip.title)} · ${esc(clip.status)} · ${clip.duration_sec} сек в цикле</p>
      ${techChipsHtml(clip.techniques)}
      ${clip.techniques
        .map((id) => techById.get(id))
        .filter(Boolean)
        .map((tech) => `<p class="cue-line"><b>${esc(tech.id)}:</b> ${esc(tech.summary)}</p>`)
        .join("")}
      <p class="cue-meta">${SAFETY_LINE}</p>
      <div class="cue-actions">${doneBtnHtml(`drill:${clip.id}`)}</div>`;
  } else {
    const tech = techById.get(state.drillId);
    const usedIn = SEGMENTS.filter((s) => s.techniques.includes(tech.id)).map((s) => s.id);
    html = `
      <h3>${esc(tech.id)} · ${esc(tech.title)}</h3>
      <p class="cue-line">${esc(tech.summary)}</p>
      <p class="cue-meta">Встречается в связках: ${usedIn.length ? esc(usedIn.join(", ")) : "—"}</p>
      ${clipLineHtml(state.drillClipId || defaultDrillClip())}
      <p class="cue-meta">${SAFETY_LINE}</p>
      <div class="cue-actions">${doneBtnHtml(`drill:${tech.id}`)}</div>`;
  }
  dom.cueCard.innerHTML = html;
  lastLiveSegId = null;
}

function updateLive(t) {
  if (state.mode !== "consolidate" && state.mode !== "fullrun") return;
  const seg = segmentAt(t);
  const sub = subloopAt(seg, t);
  const activeId = sub ? sub.id : seg.id;
  const liveKey = `${seg.id}|${activeId}`;
  if (liveKey !== lastLiveSegId) {
    lastLiveSegId = liveKey;
    const live = document.getElementById("liveSeg");
    if (live) live.innerHTML = `<p class="cue-meta">Сейчас:</p>${segmentDetailsHtml(seg, desiredClipAt(t))}`;
    dom.cueCard.querySelectorAll(".cue-item").forEach((item) => {
      const start = Number(item.dataset.seek);
      item.classList.toggle("is-active", item.dataset.cueId === activeId);
      item.classList.toggle("is-past", start < t && item.dataset.cueId !== activeId);
    });
  }
}

function renderSelector() {
  setText(dom.selectorTitle, MODE_TITLES[state.mode]);
  let html = "";
  if (state.mode === "segments") {
    html = SEGMENTS.map((s) => {
      const done = state.masteredIds.has(`seg:${s.id}`) ? " is-done" : "";
      return `<button type="button" class="seg-chip${done}" data-pick-seg="${esc(s.id)}" aria-pressed="${s.id === state.segmentId}"><span class="seg-id">${esc(s.id)}</span><span class="seg-sub">${esc(s.title)} · ${s.end_sec - s.start_sec}с</span></button>`;
    }).join("");
  } else if (state.mode === "consolidate") {
    html = BLOCKS.map((b) => {
      const done = state.masteredIds.has(`block:${b.id}`) ? " is-done" : "";
      return `<button type="button" class="seg-chip${done}" data-pick-block="${esc(b.id)}" aria-pressed="${b.id === state.blockId}"><span class="seg-id">${esc(b.title)} — ${b.end_sec - b.start_sec}с</span><span class="seg-sub">${fmt(b.start_sec)}–${fmt(b.end_sec)} · ${esc(b.segment_ids.join(" + "))}</span></button>`;
    }).join("");
  } else if (state.mode === "fullrun") {
    html = ["A", "B"]
      .map(
        (p) =>
          `<button type="button" class="seg-chip" data-protocol="${p}" aria-pressed="${state.protocol === p}"><span class="seg-id">${p === "A" ? "Протокол А" : "Протокол Б"}</span><span class="seg-sub">${p === "A" ? "без ЗТМ, выход по ступенькам" : "с ЗТМ, старт в темноте на C"}</span></button>`,
      )
      .join("");
  } else {
    html = TECHNIQUES.map((tech) => {
      const done = state.masteredIds.has(`drill:${tech.id}`) ? " is-done" : "";
      return `<button type="button" class="seg-chip${done}" data-pick-drill="${esc(tech.id)}" aria-pressed="${tech.id === state.drillId}"><span class="seg-id">${esc(tech.id)}</span><span class="seg-sub">${esc(tech.title)}</span></button>`;
    })
      .concat(
        DRILL_CLIPS.map((d) => {
          const done = state.masteredIds.has(`drill:${d.id}`) ? " is-done" : "";
          return `<button type="button" class="seg-chip${done}" data-pick-drill="${esc(d.id)}" aria-pressed="${d.id === state.drillId}"><span class="seg-id">🎬 ${esc(d.id)}</span><span class="seg-sub">${esc(d.label)}</span></button>`;
        }),
      )
      .join("");
  }
  dom.selector.innerHTML = html;
}

function renderSubSelector() {
  let html = "";
  if (state.mode === "segments") {
    const seg = currentSegment();
    if (seg.subloops && seg.subloops.length) {
      html += `<span class="sub-label">🔂 Подцикл</span>`;
      html += `<button type="button" class="chip" data-pick-subloop="" aria-pressed="${!state.subloopId}">Весь ${esc(seg.id)} (${seg.end_sec - seg.start_sec}с)</button>`;
      html += seg.subloops
        .map(
          (sl) =>
            `<button type="button" class="chip" data-pick-subloop="${esc(sl.id)}" aria-pressed="${state.subloopId === sl.id}">${esc(sl.id)} ${esc(sl.title)} (${sl.end_sec - sl.start_sec}с)</button>`,
        )
        .join("");
    }
    if (!state.subloopId && seg.alt_clip_ids.length) {
      const active = state.segmentClipId || seg.primary_clip_id;
      html += `<span class="sub-label">🎬 Клип для связки</span>`;
      html += [seg.primary_clip_id, ...seg.alt_clip_ids]
        .map(
          (id, i) =>
            `<button type="button" class="chip" data-pick-clip="${esc(id)}" aria-pressed="${active === id}">🎬 ${esc(id)} · ${i === 0 ? "основной" : "альт."}</button>`,
        )
        .join("");
    }
  } else if (state.mode === "drills" && !drillIsClip()) {
    const related = relatedClipsForTechnique(state.drillId);
    const active = state.drillClipId || defaultDrillClip();
    if (related.length) {
      html += `<span class="sub-label">🎬 Клипы с приёмом ${esc(state.drillId)}</span>`;
      html += related
        .map((c) => `<button type="button" class="chip" data-pick-clip="${esc(c.id)}" aria-pressed="${active === c.id}">🎬 ${esc(c.id)}</button>`)
        .join("");
    }
  }
  dom.subSelector.innerHTML = html;
}

function renderExtra() {
  let html = "";
  if (state.mode === "fullrun") {
    const proto = PROTOCOLS[state.protocol];
    html = `
      <h2 class="panel-title">📋 ${esc(proto.title)}</h2>
      <div class="proto-grid">
        <div class="proto-step"><b>Старт (до 00:00–00:04):</b> ${esc(proto.start)}</div>
        <div class="proto-step"><b>Финал (02:02–02:05 и уход):</b> ${esc(proto.finish)}</div>
      </div>`;
  } else if (state.mode === "drills") {
    html = `
      <h2 class="panel-title">🚫 Запрещено / ✅ Чем заменяем</h2>
      <table class="forbid-table">
        <thead><tr><th>Запрещено</th><th>Чем заменяем</th></tr></thead>
        <tbody>${FORBIDDEN.map(([bad, good]) => `<tr><td>${esc(bad)}</td><td>${esc(good)}</td></tr>`).join("")}</tbody>
      </table>`;
  }
  dom.extraPanel.innerHTML = html;
  dom.extraPanel.hidden = !html;
}

function renderModeTabs() {
  document.querySelectorAll("[data-mode]").forEach((tab) => {
    tab.setAttribute("aria-selected", String(tab.dataset.mode === state.mode));
  });
}

function renderToggles() {
  video.classList.toggle("is-mirrored", state.isMirrored);
  dom.mirrorBtn.setAttribute("aria-pressed", String(state.isMirrored));
  dom.mirrorBtn.textContent = state.isMirrored ? "🪞 Зеркало ВКЛ" : "🪞 Зеркало ВЫКЛ";
  setText(dom.mirrorBadge, state.isMirrored ? MIRROR_ON_TEXT : MIRROR_OFF_TEXT);
  dom.mirrorBadge.classList.toggle("is-off", !state.isMirrored);
  dom.loopBtn.setAttribute("aria-pressed", String(state.loopEnabled));
  dom.loopBtn.textContent = state.loopEnabled ? "🔁 Повтор ВКЛ" : "🔁 Повтор ВЫКЛ";
  document.querySelectorAll("[data-speed]").forEach((chip) => {
    chip.setAttribute("aria-pressed", String(Number(chip.dataset.speed) === state.playbackRate));
  });
  document.querySelectorAll("[data-countdown]").forEach((chip) => {
    chip.setAttribute("aria-pressed", String(Number(chip.dataset.countdown) === state.countdownSec));
  });
  updateWakeUi();
  updateMusicUi();
}

/** Применяет выбор режима/связки: останавливает прогон и ставит часы на начало диапазона. */
function applySelection() {
  cancelCountdown();
  if (run.playing) pauseRun();
  if (state.mode === "drills" && !state.drillClipId) state.drillClipId = defaultDrillClip();
  const [start, end] = currentRange();
  run.startSec = start;
  run.endSec = end;
  run.t = start;
  if (audioActive()) seekAudio(start);
  updateMusicUi();
  renderModeTabs();
  renderSelector();
  renderSubSelector();
  renderCueCard();
  renderExtra();
  lastRouteKey = null;
  updateFrame(start);
  saveSettings();
}

// ---------- Медиа-менеджер ----------
async function refreshMediaList() {
  const saved = new Set(await listSavedClipIds());
  const rows = await Promise.all(
    CLIPS.map(async (clip) => {
      let status;
      let ok = false;
      if (saved.has(clip.id)) {
        status = "💾 на этом устройстве";
        ok = true;
      } else {
        const inRepo = await probeRepoUrl(clip.file);
        ok = inRepo === true;
        status = ok ? "📦 в репозитории (site/clips/)" : `нет файла · Gemini: ${clip.status}`;
      }
      return `<li class="media-item"><div><div class="mi-title">${esc(clip.id)} · ${esc(clip.title)}</div><div class="mi-status${ok ? " is-ok" : ""}">${esc(status)}</div></div><button type="button" class="btn" data-attach-clip="${esc(clip.id)}" aria-label="Подключить ${esc(clip.id)}">📂</button></li>`;
    }),
  );
  dom.mediaList.innerHTML = rows.join("");
  updateMusicUi();
}

function openMediaDialog() {
  if (typeof dom.mediaDialog.showModal === "function") dom.mediaDialog.showModal();
  else dom.mediaDialog.setAttribute("open", "");
  refreshMediaList();
}

function pickSingleClip(clipId) {
  attachTargetClipId = clipId || currentClipId;
  dom.singleClipInput.value = "";
  dom.singleClipInput.click();
}

async function onSingleClipChosen() {
  const file = dom.singleClipInput.files && dom.singleClipInput.files[0];
  const clipId = attachTargetClipId || currentClipId;
  attachTargetClipId = null;
  if (!file || !clipId) return;
  if (!isVideoFile(file)) {
    showToast("Нужен видеофайл (.mp4)");
    return;
  }
  try {
    await saveClipBlob(clipId, file);
    revokeSessionClipUrl(clipId);
    showToast(`✅ ${clipId} привязан: ${file.name}`);
    if (clipId === currentClipId) reloadCurrentClip();
  } catch (err) {
    setSessionClipUrl(clipId, file);
    if (clipId === currentClipId) reloadCurrentClip();
    showToast("IndexedDB недоступен — клип работает до перезагрузки страницы");
  }
  if (dom.mediaDialog.open) refreshMediaList();
}

async function onBatchClipsChosen() {
  const files = Array.from(dom.batchClipInput.files || []);
  dom.batchClipInput.value = "";
  if (!files.length) return;
  const { matched, unmatched } = matchClipFiles(files);
  const saved = [];
  let sessionOnly = false;
  for (const { clipId, file } of matched) {
    try {
      await saveClipBlob(clipId, file);
      revokeSessionClipUrl(clipId);
    } catch (err) {
      setSessionClipUrl(clipId, file);
      sessionOnly = true;
    }
    saved.push(clipId);
  }
  const audioCandidate = unmatched.find(isAudioFile);
  if (audioCandidate) {
    try {
      await saveAudioTrackBlob(audioCandidate);
      await loadAudio();
    } catch (err) {
      audio.src = URL.createObjectURL(audioCandidate);
      audioReady = true;
      audioName = `${audioCandidate.name} (до перезагрузки)`;
      sessionOnly = true;
      updateMusicUi();
    }
  }
  const rest = unmatched.filter((f) => f !== audioCandidate).map((f) => f.name);
  showToast(
    `Привязано клипов: ${saved.length}${saved.length ? ` (${saved.join(", ")})` : ""}` +
      (rest.length ? ` · не распознано: ${rest.join(", ")}` : "") +
      (sessionOnly ? " · IndexedDB недоступен — работает до перезагрузки страницы" : ""),
  );
  if (saved.includes(currentClipId)) reloadCurrentClip();
  refreshMediaList();
}

async function onAudioChosen() {
  const file = dom.audioInput.files && dom.audioInput.files[0];
  dom.audioInput.value = "";
  if (!file) return;
  if (!isAudioFile(file)) {
    showToast("Нужен аудиофайл .mp3 / .wav / .m4a");
    return;
  }
  const wasPlaying = run.playing;
  if (wasPlaying) pauseRun();
  try {
    await saveAudioTrackBlob(file);
    await loadAudio();
  } catch (err) {
    audio.src = URL.createObjectURL(file);
    audioReady = true;
    audioName = `${file.name} (до перезагрузки)`;
    updateMusicUi();
  }
  seekAudio(run.t);
  showToast(`🎵 Музыка подключена: ${file.name}`);
}

async function onClearMedia() {
  if (!window.confirm("Удалить все привязанные клипы и музыку с этого устройства?")) return;
  if (run.playing) pauseRun();
  await clearSavedMedia();
  revokeAllSessionClipUrls();
  await loadAudio();
  reloadCurrentClip();
  refreshMediaList();
  showToast("Локальные медиа очищены");
}

async function copyPrompt() {
  const clip = clipsById.get(currentClipId);
  if (!clip) return;
  const text = clip.veo_prompt;
  try {
    await navigator.clipboard.writeText(text);
  } catch (err) {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    try {
      document.execCommand("copy");
    } catch (copyErr) {
      /* последний шанс — пользователь скопирует вручную */
    }
    area.remove();
  }
  showToast(`📋 Промпт ${clip.id} скопирован — вставьте в Gemini (Veo)`);
}

// ---------- События ----------
function togglePlay() {
  if (countdownInterval || countdownHide) {
    cancelCountdown();
    if (!run.playing) return;
  }
  if (run.playing) pauseRun();
  else beginWithCountdown();
}

document.addEventListener("click", (event) => {
  const el = event.target.closest(
    "[data-mode],[data-speed],[data-countdown],[data-pick-seg],[data-pick-block],[data-pick-drill],[data-pick-subloop],[data-pick-clip],[data-protocol],[data-seek],[data-done],[data-attach-clip]",
  );
  if (!el) return;
  const d = el.dataset;
  if (d.mode !== undefined) {
    if (MODES.includes(d.mode) && d.mode !== state.mode) {
      state.mode = d.mode;
      // Закрепление и полный прогон по умолчанию идут с музыкой; в «Связках» выбор пользователя сохраняется.
      if (d.mode === "consolidate" || d.mode === "fullrun") state.useMusic = true;
      applySelection();
    }
  } else if (d.speed !== undefined) {
    state.playbackRate = Number(d.speed);
    applyRateToMedia();
    renderToggles();
    saveSettings();
  } else if (d.countdown !== undefined) {
    state.countdownSec = Number(d.countdown);
    renderToggles();
    saveSettings();
  } else if (d.pickSeg !== undefined) {
    state.segmentId = d.pickSeg;
    state.subloopId = null;
    state.segmentClipId = null;
    applySelection();
  } else if (d.pickBlock !== undefined) {
    state.blockId = d.pickBlock;
    applySelection();
  } else if (d.pickDrill !== undefined) {
    state.drillId = d.pickDrill;
    state.drillClipId = null;
    applySelection();
  } else if (d.pickSubloop !== undefined) {
    state.subloopId = d.pickSubloop || null;
    state.segmentClipId = null;
    applySelection();
  } else if (d.pickClip !== undefined) {
    if (state.mode === "drills") state.drillClipId = d.pickClip;
    else state.segmentClipId = d.pickClip;
    applySelection();
  } else if (d.protocol !== undefined) {
    state.protocol = d.protocol;
    renderSelector();
    renderExtra();
    updateHud(run.t);
    saveSettings();
  } else if (d.seek !== undefined) {
    seekTo(Number(d.seek));
  } else if (d.done !== undefined) {
    toggleMastered(d.done);
  } else if (d.attachClip !== undefined) {
    pickSingleClip(d.attachClip);
  }
});

dom.playBtn.addEventListener("click", togglePlay);
$("restartBtn").addEventListener("click", restart);
dom.loopBtn.addEventListener("click", () => {
  state.loopEnabled = !state.loopEnabled;
  renderToggles();
  saveSettings();
});
dom.mirrorBtn.addEventListener("click", () => {
  state.isMirrored = !state.isMirrored;
  renderToggles();
  saveSettings();
});
dom.wakeBtn.addEventListener("click", () => {
  if (!wakeSupported) {
    showToast("Этот браузер не умеет удерживать экран — включите «не гасить экран» в настройках");
    return;
  }
  state.wakeLockWanted = !state.wakeLockWanted;
  if (state.wakeLockWanted) requestWakeLock();
  else releaseWakeLock();
  saveSettings();
});
dom.musicBtn.addEventListener("click", () => {
  if (!audioReady) {
    showToast("Музыка недоступна — прогон идёт по сценическому таймеру");
    return;
  }
  state.useMusic = !state.useMusic;
  if (!state.useMusic) audio.pause();
  else if (run.playing && state.mode !== "drills") {
    seekAudio(run.t);
    safePlay(audio);
  }
  updateMusicUi();
  saveSettings();
});
$("attachClipBtn").addEventListener("click", () => pickSingleClip(currentClipId));
dom.fallbackAttach.addEventListener("click", () => pickSingleClip(currentClipId));
dom.fallbackCopy.addEventListener("click", copyPrompt);
$("openMediaBtn").addEventListener("click", openMediaDialog);
$("clearMediaBtn").addEventListener("click", onClearMedia);
dom.singleClipInput.addEventListener("change", onSingleClipChosen);
dom.batchClipInput.addEventListener("change", onBatchClipsChosen);
dom.audioInput.addEventListener("change", onAudioChosen);
dom.overlay.addEventListener("click", () => {
  if (countdownInterval) cancelCountdown();
});

document.addEventListener("keydown", (event) => {
  if (event.target.closest && event.target.closest("input, textarea, select, dialog, button, a")) return;
  if (event.code === "Space") {
    event.preventDefault();
    togglePlay();
  } else if (event.key === "m" || event.key === "M" || event.key === "ь" || event.key === "Ь") {
    dom.mirrorBtn.click();
  } else if (event.key === "r" || event.key === "R" || event.key === "к" || event.key === "К") {
    restart();
  }
});

// ---------- Старт ----------
function init() {
  loadSettings();
  loadProgress();
  renderMapPoints();
  renderToggles();
  updateProgressUi();
  updatePlayUi();
  applySelection();
  loadAudio();
}

init();
