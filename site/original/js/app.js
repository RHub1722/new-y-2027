// 『怎叹』 — тренажёр по концертному оригиналу Лю Юя (01:52–03:58).
// Чистый ES-модуль без сборки: один <video> со встроенным звуком, A–B петля по video.currentTime.
import { ORIGINAL_TRAINER_DATA } from "../data/original-trainer-data.js";

const DATA = ORIGINAL_TRAINER_DATA;
const CUT = DATA.cut;
const SEGMENTS = DATA.segments;
const BLOCKS = DATA.consolidation_blocks;
const TECHNIQUES = DATA.techniques;
const STAGE_POINTS = DATA.stage_points;
const BONUS = DATA.bonus_clips[0];

const PROGRESS_KEY = "zenTanOriginalProgress_v1";
const SETTINGS_KEY = "zenTanOriginalSettings_v1";
const YOUTUBE_BASE = "https://www.youtube.com/watch?v=";
const COUNT_SEC = 1; // 8 счетов = 8 секунд (связки по 16 сек = 2 восьмёрки)
const END_EPS = 0.04;
const MAP_W = 400;
const MAP_H = 300;
const POINT_ORDER = ["UL", "UR", "C", "DL", "DR"];
const MODES = ["segments", "consolidate", "fullrun", "drills"];

const PROTOCOLS = {
  A: {
    title: "Протокол А — без ЗТМ (общий свет, выход по ступенькам)",
    start:
      "До музыки: подъём по ступенькам, закрытый зонт вертикально в правой руке, левой придерживаете край юбки (зазор 2–3 см). Дойти до C, спокойно встать в позу интро (зонт закрыт, T6). Кивок звукооператору — на 00:00 флейта.",
    finish:
      "Финал 01:59–02:06: зонт за плечом на бесконтактном выносе 15–20 см, взгляд в зал, пауза 1,5–2 сек после затухания аккорда, поклон 15° корпусом, уход по ступенькам.",
    startShort: "Протокол А · старт: C, закрытый зонт T6, на 00:00 флейта",
    finishShort: "Протокол А · финал: зонт за плечом, пауза 1,5–2 с, поклон 15°",
  },
  B: {
    title: "Протокол Б — с ЗТМ (затемнение до первой ноты и после финала)",
    start:
      "В темноте встать на C с закрытым зонтом в правой руке. На 00:00 вместе с fade-in флейты поднимается свет — вы уже в статичной позе интро.",
    finish:
      "Финал 01:59–02:06: замереть на C, зонт за плечом на выносе 15–20 см, взгляд в зал, пауза тишины 2 сек. Стоять до полной ЗТМ, затем спокойно уйти за кулисы через UL / UR.",
    startShort: "Протокол Б · старт: в темноте на C, свет на 00:00",
    finishShort: "Протокол Б · финал: замереть на C, ждать ЗТМ, уход через UL/UR",
  },
};

const FORBIDDEN = [
  ["Контактный перекат зонта по плечам и шее", "T3 — бесконтактная «корона / ореол» на выносе 15–20 см"],
  ["Вращение купола с кисточками вплотную к лицу", "T2 + T4 — вращение под 45° и дистанция минимум 15–20 см"],
  ["Закрывать зонт обратно на 02:47 (риск зацепа замка и парика)", "Перевести открытый купол в низкую боковую плоскость 45°"],
  ["Глубокий прогиб назад (下腰) и партер на коленях", "T7 + лёгкий скульптурный наклон грудной клетки 10–15° вперёд-вбок"],
  ["Широкие выпады и слепой шаг назад", "T1 — короткий скользящий шаг лицом или полубоком по дуге"],
  ["Стержень зонта на плече или парике в финальной позе", "Бесконтактный вынос 15–20 см за линией плеча"],
];

// ---------- Индексы ----------
const segById = new Map(SEGMENTS.map((s) => [s.id, s]));
const blockById = new Map(BLOCKS.map((b) => [b.id, b]));
const techById = new Map(TECHNIQUES.map((t) => [t.id, t]));
const $ = (id) => document.getElementById(id);

// ---------- Состояние ----------
const state = {
  mode: "segments",
  isMirrored: true,
  isZoomed: false,
  playbackRate: 1,
  loopEnabled: true,
  countdownSec: 3,
  wakeLockWanted: true,
  soundOn: true,
  segmentId: SEGMENTS[0].id,
  subloopId: null,
  blockId: BLOCKS[0].id,
  drillView: "bonus", // "bonus" | "tech"
  bonusLoopId: null,
  techId: TECHNIQUES[0].id,
  protocol: "A",
  done: {},
};

// Текущий прогон: диапазон по времени активного файла.
const run = {
  playing: false,
  counting: false,
  startSec: 0,
  endSec: 14,
  seeking: false,
  resumeAt: null,
};

let activeMediaFile = CUT.video_file;
let primingToken = 0;
let rafId = 0;
let wakeLock = null;
let wakeLockPending = false;
let internalPause = false;
let audioCtx = null;
let toastTimer = 0;
let shownSegId = null;
let shownKey = "";

const video = $("video");
const dom = {
  stageFrame: $("stageFrame"),
  videoError: $("videoError"),
  youtubeLink: $("youtubeLink"),
  mirrorBadge: $("mirrorBadge"),
  clipBadge: $("clipBadge"),
  timeNow: $("timeNow"),
  timeRange: $("timeRange"),
  timeOrig: $("timeOrig"),
  cueNow: $("cueNow"),
  cueNext: $("cueNext"),
  countCells: Array.from($("countBar").children),
  hudProtocol: $("hudProtocol"),
  playBtn: $("playBtn"),
  restartBtn: $("restartBtn"),
  loopBtn: $("loopBtn"),
  mirrorBtn: $("mirrorBtn"),
  zoomBtn: $("zoomBtn"),
  wakeBtn: $("wakeBtn"),
  soundBtn: $("soundBtn"),
  selectorTitle: $("selectorTitle"),
  selector: $("selector"),
  subSelector: $("subSelector"),
  cueCard: $("cueCard"),
  mapRoute: $("mapRoute"),
  mapRoutePath: $("mapRoutePath"),
  mapHold: $("mapHold"),
  mapPoints: $("mapPoints"),
  mapDancer: $("mapDancer"),
  extraPanel: $("extraPanel"),
  progressText: $("progressText"),
  progressBar: $("progressBar"),
  progressFill: $("progressFill"),
  countdownOverlay: $("countdownOverlay"),
  countdownNum: $("countdownNum"),
  toast: $("toast"),
};

// ---------- Утилиты ----------
function esc(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

function fmt(sec) {
  const s = Math.max(0, Math.floor(sec + 1e-6));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

function setText(el, text) {
  if (el.textContent !== text) el.textContent = text;
}

function showToast(text) {
  dom.toast.textContent = text;
  dom.toast.classList.add("is-on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => dom.toast.classList.remove("is-on"), 3600);
}

function youtubeUrl(origSec) {
  return `${YOUTUBE_BASE}${CUT.youtube_id}&t=${Math.max(0, Math.floor(origSec))}s`;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ---------- Хранилище (try/catch для приватного режима) ----------
function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null");
    if (!saved || typeof saved !== "object") return;
    if (typeof saved.isMirrored === "boolean") state.isMirrored = saved.isMirrored;
    if (typeof saved.isZoomed === "boolean") state.isZoomed = saved.isZoomed;
    if ([0.5, 0.75, 1].includes(saved.playbackRate)) state.playbackRate = saved.playbackRate;
    if ([0, 3, 5].includes(saved.countdownSec)) state.countdownSec = saved.countdownSec;
    if (typeof saved.loopEnabled === "boolean") state.loopEnabled = saved.loopEnabled;
    if (typeof saved.wakeLockWanted === "boolean") state.wakeLockWanted = saved.wakeLockWanted;
    if (typeof saved.soundOn === "boolean") state.soundOn = saved.soundOn;
    if (MODES.includes(saved.mode)) state.mode = saved.mode;
    if (segById.has(saved.segmentId)) state.segmentId = saved.segmentId;
    if (blockById.has(saved.blockId)) state.blockId = saved.blockId;
    if (saved.protocol === "A" || saved.protocol === "B") state.protocol = saved.protocol;
  } catch (err) {
    /* настройки по умолчанию */
  }
}

function saveSettings() {
  try {
    const { isMirrored, isZoomed, playbackRate, countdownSec, loopEnabled, wakeLockWanted, soundOn, mode, segmentId, blockId, protocol } = state;
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ isMirrored, isZoomed, playbackRate, countdownSec, loopEnabled, wakeLockWanted, soundOn, mode, segmentId, blockId, protocol }),
    );
  } catch (err) {
    /* private mode */
  }
}

function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(PROGRESS_KEY) || "null");
    if (saved && typeof saved === "object") {
      for (const s of SEGMENTS) if (saved[s.id] === true) state.done[s.id] = true;
    }
  } catch (err) {
    /* пусто */
  }
}

function saveProgress() {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(state.done));
  } catch (err) {
    /* private mode */
  }
}

// ---------- Выбор источника видео ----------
function isBonusView() {
  return state.mode === "drills" && state.drillView === "bonus";
}

function desiredMediaFile() {
  return isBonusView() ? BONUS.file : CUT.video_file;
}

function origOffset() {
  return isBonusView() ? BONUS.orig_offset_sec : CUT.orig_offset_sec;
}

function mediaDuration() {
  return isBonusView() ? BONUS.duration_sec : CUT.duration_sec;
}

/** Синхронно переключает <video> на нужный файл (если ещё не он). Возвращает true, если источник сменился. */
function syncMediaSource() {
  const wanted = desiredMediaFile();
  if (activeMediaFile === wanted) return false;
  activeMediaFile = wanted;
  dom.videoError.hidden = true;
  video.src = wanted;
  video.load();
  applyRate();
  return true;
}

/** Ждёт метаданные текущего источника (или сразу, если они уже есть). */
function whenReady() {
  if (video.readyState >= 1) return Promise.resolve(true);
  return new Promise((resolve) => {
    const done = (ok) => {
      video.removeEventListener("loadedmetadata", onMeta);
      video.removeEventListener("error", onErr);
      resolve(ok);
    };
    const onMeta = () => done(true);
    const onErr = () => done(false);
    video.addEventListener("loadedmetadata", onMeta, { once: true });
    video.addEventListener("error", onErr, { once: true });
  });
}

function seekTo(sec) {
  try {
    video.currentTime = Math.max(0, sec);
  } catch (err) {
    /* ещё нет метаданных — повторим после loadedmetadata */
  }
}

async function seekWhenReady(sec) {
  const token = primingToken;
  const ok = await whenReady();
  if (ok && token === primingToken && !run.playing) seekTo(sec);
}

function applyRate() {
  video.defaultPlaybackRate = state.playbackRate;
  video.playbackRate = state.playbackRate;
}

// ---------- Диапазон прогона и «живая» связка ----------
function bonusLoop() {
  return BONUS.subloops.find((l) => l.id === state.bonusLoopId) || null;
}

function currentSegment() {
  return segById.get(state.segmentId);
}

function currentSubloop() {
  const seg = currentSegment();
  return seg.subloops.find((l) => l.id === state.subloopId) || null;
}

function computeRange() {
  switch (state.mode) {
    case "segments": {
      const sub = currentSubloop();
      const src = sub || currentSegment();
      return [src.start_sec, src.end_sec];
    }
    case "consolidate": {
      const b = blockById.get(state.blockId);
      return [b.start_sec, b.end_sec];
    }
    case "fullrun":
      return [CUT.start_sec, CUT.end_sec];
    default: {
      if (state.drillView === "bonus") {
        const l = bonusLoop();
        return l ? [l.start_sec, l.end_sec] : [0, BONUS.duration_sec];
      }
      return [CUT.start_sec, CUT.end_sec];
    }
  }
}

function segmentAt(t) {
  for (const s of SEGMENTS) if (t >= s.start_sec && t < s.end_sec) return s;
  return t < SEGMENTS[0].start_sec ? SEGMENTS[0] : SEGMENTS[SEGMENTS.length - 1];
}

/** Связка, которую сейчас нужно показывать в карточке. */
function liveSegment(t) {
  if (state.mode === "segments") return currentSegment();
  if (state.mode === "consolidate" || state.mode === "fullrun") return segmentAt(t);
  if (state.mode === "drills" && state.drillView === "tech") return null;
  return null;
}

function effectiveEnd() {
  const dur = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : Infinity;
  return Math.min(run.endSec, dur);
}

function refreshRun() {
  const [a, b] = computeRange();
  run.startSec = a;
  run.endSec = b;
}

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

function beep(isFinal) {
  const ctx = ensureAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(isFinal ? 1046.5 : 784, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(isFinal ? 0.3 : 0.22, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + (isFinal ? 0.9 : 0.35));
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + (isFinal ? 0.95 : 0.4));
}

// ---------- Wake Lock ----------
async function acquireWakeLock() {
  if (!("wakeLock" in navigator) || !state.wakeLockWanted || wakeLock || wakeLockPending) return;
  wakeLockPending = true;
  try {
    const lock = await navigator.wakeLock.request("screen");
    if (!run.playing || !state.wakeLockWanted || wakeLock) {
      lock.release().catch(() => {});
      return;
    }
    wakeLock = lock;
    lock.addEventListener("release", () => {
      if (wakeLock === lock) wakeLock = null;
    });
  } catch (err) {
    /* не поддерживается или отклонён */
  } finally {
    wakeLockPending = false;
  }
}

function releaseWakeLock() {
  const lock = wakeLock;
  wakeLock = null;
  if (lock) lock.release().catch(() => {});
}

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    if (run.playing) {
      acquireWakeLock();
      startLoop();
    }
  } else {
    stopLoop();
  }
});

// ---------- Воспроизведение ----------
function forceMute() {
  video.muted = true;
  state.soundOn = false;
  updateToggles();
  saveSettings();
  showToast("Браузер заблокировал звук — нажмите «🎵 Звук», чтобы включить");
}

async function playVideo(token) {
  try {
    await video.play();
    return true;
  } catch (err) {
    if (err && err.name === "NotAllowedError") {
      if (token !== primingToken) return false;
      if (!video.muted) forceMute();
      try {
        await video.play();
        return true;
      } catch (err2) {
        return false;
      }
    }
    return false; // AbortError и пр.: сменили источник/нажали паузу
  }
}

function setPlaying(on) {
  run.playing = on;
  dom.playBtn.textContent = on || run.counting ? "⏸ Пауза" : "▶ Старт";
  dom.playBtn.classList.toggle("is-running", on || run.counting);
  if (on) {
    acquireWakeLock();
    startLoop();
  } else {
    stopLoop();
    releaseWakeLock();
  }
}

function pauseVideo() {
  if (video.paused) return;
  internalPause = true;
  try {
    video.pause();
  } finally {
    internalPause = false;
  }
}

function stopRun(opts = {}) {
  const { preserveResume = false, fromMediaEvent = false, rewind = false } = opts;
  const t = video.currentTime;
  run.resumeAt = preserveResume && t > run.startSec + 0.05 && t < run.endSec - 0.1 ? t : null;
  primingToken += 1;
  cancelCountdownUi();
  run.counting = false;
  run.seeking = false;
  if (!fromMediaEvent) pauseVideo();
  setPlaying(false);
  if (rewind) seekWhenReady(run.startSec);
  renderHud();
}

/** Клик по «▶ Старт»: синхронный прайминг <video> внутри жеста, затем отсчёт и воспроизведение. */
function resolveStartPos() {
  return run.resumeAt != null && run.resumeAt >= run.startSec && run.resumeAt < run.endSec - 0.1 ? run.resumeAt : run.startSec;
}

function startWithCountdown() {
  if (run.playing || run.counting) {
    stopRun({ preserveResume: true });
    return;
  }
  refreshRun();
  const token = ++primingToken;
  ensureAudioCtx();

  // --- Синхронная часть жеста (iOS/Android разблокируют звук только здесь) ---
  const wasMuted = video.muted; // состояние до жеста; ниже синхронизируем с настройкой звука
  video.muted = !state.soundOn;
  syncMediaSource();
  const startPos = resolveStartPos();
  seekTo(startPos);
  applyRate();
  const primePromise = video.play();
  if (state.countdownSec > 0) pauseVideo();
  if (primePromise && typeof primePromise.catch === "function") {
    primePromise.catch((err) => {
      if (token !== primingToken) return;
      if (err && err.name === "NotAllowedError" && !video.muted) forceMute();
    });
  }

  run.counting = true;
  setPlaying(false);
  dom.playBtn.textContent = "⏸ Пауза";
  dom.playBtn.classList.add("is-running");
  runCountdown(token);
}

async function runCountdown(token) {
  const n = state.countdownSec;
  if (n > 0) {
    dom.countdownOverlay.hidden = false;
    for (let i = n; i >= 1; i--) {
      if (token !== primingToken) return;
      dom.countdownNum.classList.remove("is-start");
      dom.countdownNum.textContent = String(i);
      dom.countdownNum.style.animation = "none";
      void dom.countdownNum.offsetWidth;
      dom.countdownNum.style.animation = "";
      beep(false);
      await sleep(1000);
    }
    if (token !== primingToken) return;
    dom.countdownNum.classList.add("is-start");
    dom.countdownNum.textContent = "Старт";
    beep(true);
    await sleep(250);
    if (token !== primingToken) return;
    dom.countdownOverlay.hidden = true;
  }
  await beginPlayback(token);
}

async function beginPlayback(token) {
  const ok = await whenReady();
  if (token !== primingToken) return;
  if (!ok) {
    stopRun();
    return;
  }
  const startPos = resolveStartPos();
  if (state.countdownSec > 0) seekTo(startPos); // без отсчёта позиция уже выставлена в жесте — без повторного seek
  applyRate();
  video.muted = !state.soundOn;
  const started = await playVideo(token);
  if (token !== primingToken) return;
  run.counting = false;
  if (!started) {
    stopRun();
    return;
  }
  run.resumeAt = null;
  setPlaying(true);
}

function cancelCountdownUi() {
  dom.countdownOverlay.hidden = true;
}

// ---------- Цикл A–B (requestAnimationFrame, а не редкий timeupdate) ----------
function startLoop() {
  if (rafId) return;
  const frame = () => {
    rafId = 0;
    if (!run.playing) return;
    tick();
    if (run.playing) rafId = requestAnimationFrame(frame);
  };
  rafId = requestAnimationFrame(frame);
}

function stopLoop() {
  if (rafId) cancelAnimationFrame(rafId);
  rafId = 0;
}

function tick() {
  const t = video.currentTime;
  if (!run.seeking && t >= effectiveEnd() - END_EPS) {
    handleRangeEnd();
    return;
  }
  renderHud(t);
}

function handleRangeEnd() {
  run.resumeAt = null;
  if (state.loopEnabled) {
    run.seeking = true;
    seekTo(run.startSec); // GOP 0.5 с — возврат почти мгновенный
    if (video.paused) video.play().catch(() => {});
    renderHud(run.startSec);
  } else {
    pauseVideo();
    seekTo(Math.min(run.endSec, effectiveEnd()));
    setPlaying(false);
    renderHud(Math.min(run.endSec, effectiveEnd()));
    showToast("Прогон завершён");
  }
}

video.addEventListener("seeked", () => {
  run.seeking = false;
});

// Внешняя пауза (наушники, экран блокировки, iOS в фоне): синхронизируем UI.
video.addEventListener("pause", () => {
  if (internalPause || run.seeking || !run.playing) return;
  if (video.ended) return handleRangeEnd(); // естественный конец файла: обрабатываем как границу A–B
  stopRun({ preserveResume: true, fromMediaEvent: true });
});

// Фоновая вкладка: rAF не работает, границу A–B проверяем по timeupdate.
video.addEventListener("timeupdate", () => {
  if (document.hidden && run.playing) tick();
});

video.addEventListener("ended", () => {
  if (!run.playing) return;
  handleRangeEnd();
});

video.addEventListener("loadedmetadata", () => {
  dom.videoError.hidden = true;
  applyRate();
  video.muted = !state.soundOn;
  if (!run.playing && !run.counting) seekTo(run.startSec);
});

video.addEventListener("error", () => {
  stopRun();
  setText(dom.timeNow, "00:00");
  dom.youtubeLink.href = youtubeUrl(origOffset() + run.startSec);
  dom.videoError.hidden = false;
});

// ---------- Отрисовка ----------
function updateToggles() {
  video.classList.toggle("is-mirrored", state.isMirrored);
  video.classList.toggle("is-zoomed", state.isZoomed);
  video.muted = !state.soundOn;
  dom.mirrorBtn.setAttribute("aria-pressed", String(state.isMirrored));
  dom.mirrorBtn.textContent = state.isMirrored ? "🪞 Зеркало ВКЛ" : "🪞 Зеркало ВЫКЛ";
  dom.zoomBtn.setAttribute("aria-pressed", String(state.isZoomed));
  dom.wakeBtn.setAttribute("aria-pressed", String(state.wakeLockWanted));
  dom.soundBtn.setAttribute("aria-pressed", String(state.soundOn));
  dom.soundBtn.textContent = state.soundOn ? "🎵 Звук ВКЛ" : "🎵 Звук ВЫКЛ";
  dom.loopBtn.setAttribute("aria-pressed", String(state.loopEnabled));
  document.querySelectorAll("[data-speed]").forEach((el) => el.setAttribute("aria-pressed", String(Number(el.dataset.speed) === state.playbackRate)));
  document.querySelectorAll("[data-countdown]").forEach((el) => el.setAttribute("aria-pressed", String(Number(el.dataset.countdown) === state.countdownSec)));
  setText(
    dom.mirrorBadge,
    state.isMirrored
      ? "🪞 Зеркало ВКЛ: ваша правая рука = зонт на экране справа"
      : "Оригинал (не отзеркалено): танцор лицом к вам",
  );
  dom.mirrorBadge.classList.toggle("is-off", !state.isMirrored);
}

function updateClipBadge() {
  let text;
  if (isBonusView()) text = `Бонус · Ориг. ${fmt(BONUS.orig_offset_sec)}–${fmt(BONUS.orig_offset_sec + BONUS.duration_sec)}`;
  else text = `Концерт · Ориг. ${CUT.orig_start_label}–${CUT.orig_end_label}`;
  if (state.isZoomed) text += " · 🔍 крупно";
  setText(dom.clipBadge, text);
}

function renderHud(tArg) {
  const t = tArg === undefined ? (video.readyState >= 1 ? video.currentTime : run.startSec) : tArg;
  const off = origOffset();
  const clamped = Math.min(Math.max(t, 0), mediaDuration());
  setText(dom.timeNow, fmt(clamped));
  setText(dom.timeRange, `/ ${fmt(run.endSec)}`);
  setText(dom.timeOrig, `Ориг. ${fmt(off + clamped)} (${fmt(off + run.startSec)}–${fmt(off + run.endSec)})`);

  const seg = liveSegment(clamped);
  if (seg) {
    if (seg.id !== shownSegId) renderLiveSegment(seg);
    setText(dom.cueNow, `${seg.id} · ${seg.title}`);
    const idx = SEGMENTS.indexOf(seg);
    const nextSeg = SEGMENTS[idx + 1];
    const left = Math.max(0, Math.ceil(seg.end_sec - clamped));
    if (state.mode === "segments") {
      const rangeEnd = currentSubloop() ? currentSubloop().end_sec : seg.end_sec;
      dom.cueNext.innerHTML = state.loopEnabled
        ? `Повтор через <strong>${Math.max(0, Math.ceil(rangeEnd - clamped))}</strong> сек`
        : `До конца <strong>${Math.max(0, Math.ceil(rangeEnd - clamped))}</strong> сек`;
    } else if (nextSeg) {
      dom.cueNext.innerHTML = `Далее через <strong>${left}</strong> сек: ${esc(nextSeg.id)} · ${esc(nextSeg.title)}`;
    } else {
      dom.cueNext.innerHTML = `Финал через <strong>${left}</strong> сек`;
    }
    updateCountBar(clamped, seg.start_sec);
    updateMapForSegment(seg, clamped);
  } else if (isBonusView()) {
    const l = bonusLoop();
    setText(dom.cueNow, l ? l.label : BONUS.title);
    dom.cueNext.innerHTML = `Осталось <strong>${Math.max(0, Math.ceil(run.endSec - clamped))}</strong> сек`;
    updateCountBar(clamped, run.startSec);
    updateMapFor("C", "C", false);
  } else {
    const tech = techById.get(state.techId);
    setText(dom.cueNow, `${tech.id} · ${tech.title}`);
    setText(dom.cueNext, "Разберите приём перед зеркалом, затем вернитесь к связкам");
    updateCountBar(0, 0, true);
    updateMapFor("C", "C", false);
  }
  updateProtocolHint(clamped);
  updateClipBadge();
}

function updateProtocolHint(t) {
  const showable = state.mode === "fullrun" || (state.mode === "drills" && state.drillView === "tech");
  let hint = "";
  if (showable) {
    const proto = PROTOCOLS[state.protocol];
    if (t < 4) hint = proto.startShort;
    else if (t >= CUT.end_sec - 8) hint = proto.finishShort;
  }
  dom.hudProtocol.hidden = !hint;
  setText(dom.hudProtocol, hint ? `📋 ${hint}` : "");
}

function updateCountBar(t, anchor, off) {
  const idx = off ? -1 : Math.floor(Math.max(0, t - anchor) / COUNT_SEC) % 8;
  dom.countCells.forEach((cell, i) => {
    const on = i === idx;
    if (cell.classList.contains("is-on") !== on) cell.classList.toggle("is-on", on);
    if (i === 0) cell.classList.add("is-one");
  });
}

// ---------- Карта сцены 4×3 м ----------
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
    g.dataset.point = id;
    const c = document.createElementNS(ns, "circle");
    c.setAttribute("cx", x);
    c.setAttribute("cy", y);
    c.setAttribute("r", 24);
    const tx = document.createElementNS(ns, "text");
    tx.setAttribute("x", x);
    tx.setAttribute("y", y);
    tx.textContent = id;
    g.append(c, tx);
    dom.mapPoints.append(g);
  }
}

let mapKey = "";
function updateMapFor(from, to, moving) {
  const key = `${from}>${to}`;
  const [fx, fy] = pointXY(from);
  const [tx, ty] = pointXY(to);
  if (key !== mapKey) {
    mapKey = key;
    setText(dom.mapRoute, `${from} → ${to}`);
    dom.mapRoutePath.setAttribute("d", from === to ? `M${fx} ${fy} L${fx} ${fy}` : `M${fx} ${fy} L${tx} ${ty}`);
    dom.mapPoints.querySelectorAll(".map-point").forEach((g) => {
      g.classList.toggle("is-from", g.dataset.point === from);
      g.classList.toggle("is-to", g.dataset.point === to);
    });
    dom.mapHold.setAttribute("cx", tx);
    dom.mapHold.setAttribute("cy", ty);
  }
  dom.mapHold.classList.toggle("is-on", from === to);
  if (!moving) {
    dom.mapDancer.setAttribute("cx", fx);
    dom.mapDancer.setAttribute("cy", fy);
  }
}

function updateMapForSegment(seg, t) {
  updateMapFor(seg.from_point, seg.to_point, true);
  const [fx, fy] = pointXY(seg.from_point);
  const [tx, ty] = pointXY(seg.to_point);
  const len = Math.max(1, seg.end_sec - seg.start_sec);
  const p = Math.min(1, Math.max(0, (t - seg.start_sec) / len));
  // Первая половина связки — переход к to_point, вторая — удержание.
  const k = Math.min(1, p * 2);
  dom.mapDancer.setAttribute("cx", fx + (tx - fx) * k);
  dom.mapDancer.setAttribute("cy", fy + (ty - fy) * k);
}

// ---------- Карточка связки ----------
function techChips(ids) {
  return ids
    .map((id) => {
      const t = techById.get(id);
      return `<span class="tech-chip" title="${esc(t.title)}">${esc(id)}</span>`;
    })
    .join("");
}

function renderLiveSegment(seg) {
  shownSegId = seg.id;
  const done = !!state.done[seg.id];
  dom.cueCard.innerHTML = `
    <h3>${esc(seg.id)} · ${esc(seg.title)}</h3>
    <p class="cue-meta">${esc(seg.counts_label)} · Ориг. ${fmt(seg.orig_start_sec)}–${fmt(seg.orig_end_sec)}</p>
    <div class="tech-chips">${techChips(seg.techniques)}</div>
    <p class="cue-line"><b>中文:</b> ${esc(seg.lyric_zh)}</p>
    <p class="cue-line"><b>Фонетика:</b> ${esc(seg.phonetic_ru)}</p>
    <p class="cue-line"><b>Лю Юй:</b> ${esc(seg.liuyu_action)}</p>
    <p class="cue-line"><b>☂ Зонт:</b> ${esc(seg.umbrella_cue)}</p>
    <p class="cue-line"><b>Рукава и корпус:</b> ${esc(seg.sleeve_body_cue)}</p>
    <p class="cue-line"><b>⚠ Безопасность:</b> ${esc(seg.safety_note)}</p>
    <div class="cue-actions">
      <button type="button" class="btn btn-toggle btn-done" data-done="${esc(seg.id)}" aria-pressed="${done}">✅ Освоено</button>
    </div>`;
}

function renderBonusCard() {
  shownSegId = null;
  const l = bonusLoop();
  dom.cueCard.innerHTML = `
    <h3>${esc(l ? l.label : BONUS.title)}</h3>
    <p class="cue-meta">Ориг. ${fmt(BONUS.orig_offset_sec)}–${fmt(BONUS.orig_offset_sec + BONUS.duration_sec)} · ${BONUS.duration_sec} сек</p>
    <div class="tech-chips">${techChips(BONUS.techniques)}</div>
    <p class="cue-line">${esc(BONUS.note)}</p>`;
}

function renderTechCard() {
  shownSegId = null;
  const t = techById.get(state.techId);
  const used = SEGMENTS.filter((s) => s.techniques.includes(t.id));
  dom.cueCard.innerHTML = `
    <h3>${esc(t.id)} · ${esc(t.title)}</h3>
    <p class="cue-line">${esc(t.summary)}</p>
    <p class="cue-line"><b>Где в номере:</b></p>
    <div class="sub-selector">${used.map((s) => `<button type="button" class="chip" data-goto-seg="${esc(s.id)}">${esc(s.id)}</button>`).join("") || "—"}</div>`;
}

function renderSelector() {
  dom.subSelector.textContent = "";
  if (state.mode === "segments") {
    setText(dom.selectorTitle, "Связки ~15 сек");
    dom.selector.innerHTML = SEGMENTS.map(
      (s) =>
        `<button type="button" class="seg-chip${state.done[s.id] ? " is-done" : ""}" data-pick-seg="${esc(s.id)}" aria-pressed="${s.id === state.segmentId}"><span class="seg-id">${esc(s.id)}</span><span class="seg-sub">${fmt(s.start_sec)}–${fmt(s.end_sec)} · ${esc(s.title)}</span></button>`,
    ).join("");
    const seg = currentSegment();
    if (seg.subloops.length) {
      dom.subSelector.innerHTML =
        `<span class="sub-label">Подпетли ${esc(seg.id)}:</span>` +
        `<button type="button" class="chip" data-pick-subloop="" aria-pressed="${!state.subloopId}">Вся связка</button>` +
        seg.subloops.map((l) => `<button type="button" class="chip" data-pick-subloop="${esc(l.id)}" aria-pressed="${l.id === state.subloopId}">${esc(l.id)}</button>`).join("");
    }
  } else if (state.mode === "consolidate") {
    setText(dom.selectorTitle, "Закрепление: блоки без склеек");
    dom.selector.innerHTML = BLOCKS.map(
      (b) =>
        `<button type="button" class="seg-chip" data-pick-block="${esc(b.id)}" aria-pressed="${b.id === state.blockId}"><span class="seg-id">${esc(b.title)}</span><span class="seg-sub">${fmt(b.start_sec)}–${fmt(b.end_sec)} · ${esc(b.segment_ids.join(" + "))}</span></button>`,
    ).join("");
  } else if (state.mode === "fullrun") {
    setText(dom.selectorTitle, "Полный прогон 00:00–02:06");
    dom.selector.innerHTML = ["A", "B"]
      .map(
        (p) =>
          `<button type="button" class="seg-chip" data-protocol="${p}" aria-pressed="${state.protocol === p}"><span class="seg-id">${p === "A" ? "Протокол А" : "Протокол Б"}</span><span class="seg-sub">${p === "A" ? "без ЗТМ, выход по ступенькам" : "с ЗТМ, старт в темноте на C"}</span></button>`,
      )
      .join("");
  } else {
    setText(dom.selectorTitle, "Бонус и техника");
    const bonusActive = state.drillView === "bonus";
    dom.selector.innerHTML =
      `<button type="button" class="seg-chip" data-pick-clip="bonus" aria-pressed="${bonusActive}"><span class="seg-id">Бонус 01:21–01:52</span><span class="seg-sub">1-й припев с зонтом · ${BONUS.duration_sec} сек</span></button>` +
      TECHNIQUES.map(
        (t) =>
          `<button type="button" class="seg-chip" data-pick-tech="${esc(t.id)}" aria-pressed="${!bonusActive && state.techId === t.id}"><span class="seg-id">${esc(t.id)}</span><span class="seg-sub">${esc(t.title)}</span></button>`,
      ).join("");
    if (bonusActive) {
      dom.subSelector.innerHTML =
        `<span class="sub-label">Подпетли бонуса:</span>` +
        `<button type="button" class="chip" data-pick-bonusloop="" aria-pressed="${!state.bonusLoopId}">Весь клип</button>` +
        BONUS.subloops.map((l) => `<button type="button" class="chip" data-pick-bonusloop="${esc(l.id)}" aria-pressed="${l.id === state.bonusLoopId}">${esc(l.id)}</button>`).join("");
    }
  }
}

function renderExtra() {
  const showProto = state.mode === "fullrun" || state.mode === "drills";
  dom.extraPanel.hidden = !showProto;
  if (!showProto) return;
  const proto = PROTOCOLS[state.protocol];
  const protoBlock = `
    <h2 class="panel-title">📋 ${esc(proto.title)}</h2>
    <div class="proto-grid">
      <div class="proto-step"><b>Старт.</b> ${esc(proto.start)}</div>
      <div class="proto-step"><b>Финал.</b> ${esc(proto.finish)}</div>
    </div>`;
  const forbid =
    state.mode === "drills"
      ? `
    <h2 class="panel-title" style="margin-top:14px">🚫 Запрещено / ✅ Чем заменяем</h2>
    <table class="forbid-table">
      <thead><tr><th>Запрещено</th><th>Чем заменяем</th></tr></thead>
      <tbody>${FORBIDDEN.map(([bad, good]) => `<tr><td>${esc(bad)}</td><td>${esc(good)}</td></tr>`).join("")}</tbody>
    </table>`
      : "";
  const switcher =
    state.mode === "drills"
      ? `<div class="sub-selector" style="margin-bottom:10px">${["A", "B"].map((p) => `<button type="button" class="chip" data-protocol="${p}" aria-pressed="${state.protocol === p}">${p === "A" ? "Протокол А" : "Протокол Б"}</button>`).join("")}</div>`
      : "";
  dom.extraPanel.innerHTML = switcher + protoBlock + forbid;
}

function renderProgress() {
  const n = SEGMENTS.filter((s) => state.done[s.id]).length;
  setText(dom.progressText, `${n} / ${SEGMENTS.length} связок освоено`);
  dom.progressBar.setAttribute("aria-valuenow", String(n));
  dom.progressFill.style.width = `${(n / SEGMENTS.length) * 100}%`;
}

function renderAll() {
  document.querySelectorAll("[data-mode]").forEach((el) => el.setAttribute("aria-selected", String(el.dataset.mode === state.mode)));
  renderSelector();
  renderExtra();
  renderProgress();
  updateToggles();
  shownSegId = null;
  if (state.mode === "drills") {
    if (state.drillView === "bonus") renderBonusCard();
    else renderTechCard();
  }
  mapKey = "";
  renderHud();
}

// ---------- Переходы между целями ----------
/** Сменить цель (режим/связка/блок/клип): остановить, переключить источник и встать на начало. */
function retarget() {
  stopRun();
  run.resumeAt = null;
  syncMediaSource();
  refreshRun();
  renderAll();
  seekWhenReady(run.startSec);
  saveSettings();
}

function setMode(mode) {
  if (state.mode === mode) return;
  state.mode = mode;
  retarget();
}

// ---------- Обработчики ----------
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-mode],[data-speed],[data-countdown],[data-pick-seg],[data-pick-block],[data-pick-subloop],[data-pick-clip],[data-pick-tech],[data-pick-bonusloop],[data-protocol],[data-done],[data-goto-seg]");
  if (!el) return;
  const d = el.dataset;
  if (d.mode !== undefined) {
    setMode(d.mode);
    return;
  }
  if (d.speed !== undefined) {
    state.playbackRate = Number(d.speed);
    applyRate();
    updateToggles();
    saveSettings();
    return;
  }
  if (d.countdown !== undefined) {
    state.countdownSec = Number(d.countdown);
    updateToggles();
    saveSettings();
    return;
  }
  if (d.pickSeg !== undefined) {
    state.segmentId = d.pickSeg;
    state.subloopId = null;
    retarget();
  } else if (d.pickSubloop !== undefined) {
    state.subloopId = d.pickSubloop || null;
    retarget();
  } else if (d.pickBlock !== undefined) {
    state.blockId = d.pickBlock;
    retarget();
  } else if (d.pickClip !== undefined) {
    state.drillView = "bonus";
    state.bonusLoopId = null;
    retarget();
  } else if (d.pickBonusloop !== undefined) {
    state.bonusLoopId = d.pickBonusloop || null;
    retarget();
  } else if (d.pickTech !== undefined) {
    state.techId = d.pickTech;
    state.drillView = "tech";
    retarget();
  } else if (d.protocol !== undefined) {
    state.protocol = d.protocol;
    renderSelector();
    renderExtra();
    renderHud();
    saveSettings();
  } else if (d.gotoSeg !== undefined) {
    state.mode = "segments";
    state.segmentId = d.gotoSeg;
    state.subloopId = null;
    retarget();
  } else if (d.done !== undefined) {
    state.done[d.done] = !state.done[d.done];
    if (!state.done[d.done]) delete state.done[d.done];
    saveProgress();
    el.setAttribute("aria-pressed", String(!!state.done[d.done]));
    renderProgress();
    renderSelector();
  }
});

dom.playBtn.addEventListener("click", startWithCountdown);

function restart() {
  const wasActive = run.playing || run.counting;
  stopRun();
  run.resumeAt = null;
  refreshRun();
  seekWhenReady(run.startSec);
  renderHud(run.startSec);
  if (wasActive) startWithCountdown();
}
dom.restartBtn.addEventListener("click", restart);

dom.loopBtn.addEventListener("click", () => {
  state.loopEnabled = !state.loopEnabled;
  updateToggles();
  saveSettings();
});

function toggleMirror() {
  state.isMirrored = !state.isMirrored;
  updateToggles();
  saveSettings();
}
function toggleZoom() {
  state.isZoomed = !state.isZoomed;
  updateToggles();
  updateClipBadge();
  saveSettings();
}
dom.mirrorBtn.addEventListener("click", toggleMirror);
dom.zoomBtn.addEventListener("click", toggleZoom);

dom.wakeBtn.addEventListener("click", () => {
  state.wakeLockWanted = !state.wakeLockWanted;
  if (state.wakeLockWanted) {
    if (run.playing) acquireWakeLock();
  } else {
    releaseWakeLock();
  }
  updateToggles();
  saveSettings();
});

dom.soundBtn.addEventListener("click", () => {
  state.soundOn = !state.soundOn;
  video.muted = !state.soundOn;
  updateToggles();
  saveSettings();
});

dom.countdownOverlay.addEventListener("click", () => {
  stopRun();
  showToast("Отсчёт отменён");
});

document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const tag = e.target && e.target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || tag === "BUTTON" || tag === "A" || (e.target && e.target.isContentEditable)) return;
  const key = e.key.toLowerCase();
  if (e.code === "Space" || key === " ") {
    e.preventDefault();
    startWithCountdown();
  } else if (key === "r" || key === "к") {
    restart();
  } else if (key === "m" || key === "ь") {
    toggleMirror();
  } else if (key === "z" || key === "я") {
    toggleZoom();
  }
});

// ---------- Старт ----------
loadSettings();
loadProgress();
if (state.mode === "drills") state.mode = "segments"; // бонус не должен менять источник при загрузке
renderMapPoints();
refreshRun();
applyRate();
renderAll();
dom.youtubeLink.href = youtubeUrl(CUT.orig_offset_sec);
if (video.readyState >= 1) seekTo(run.startSec);
