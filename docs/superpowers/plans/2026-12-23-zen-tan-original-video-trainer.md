# Original Concert Video Mirror Rehearsal Trainer (`site/original/`) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `claude-subagent` (invoking `claude.cmd` via `claude_code_runner` subagent) and `superpowers:subagent-driven-development` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and deploy a standalone out-of-the-box mirror rehearsal web trainer at `site/original/` (`https://rhub1722.github.io/new-y-2027/original/`) using the second half (`01:52–03:58`, `126s`) of Liu Yu's original Nanjing concert video (`KK8NeU12YLk`) plus the bonus first-chorus umbrella clip (`01:21–01:52`), leaving the existing AI-clip trainer (`site/`) completely untouched.

**Architecture:** Self-contained zero-dependency static HTML5 + CSS3 + vanilla ES Module web app under `site/original/` backed by two `ffmpeg`-encoded `1080p 30fps` H.264/AAC `.mp4` files with `0.5s` GOP keyframes (`-g 15`) and `+faststart` for seamless `A–B` segment looping, multi-segment consolidation blocks, and full `02:06` run-throughs with native beat-synced audio. Automatically deployed alongside `./site` by the existing `.github/workflows/deploy-pages.yml` workflow after passing Python `unittest` suites.

**Tech Stack:** `ffmpeg` / `ffprobe` (`libx264` + `aac`), HTML5 `<video>`, CSS Grid/Flexbox (combined mirror `scaleX(-1)` + center-focus zoom `1.38×`), Vanilla JS ES Modules, Web Audio API (countdown beeps), Screen Wake Lock API, `localStorage`, Python 3 `unittest`, GitHub Actions + `gh` CLI.

**Spec:** `docs/superpowers/specs/2026-12-23-zen-tan-original-video-trainer-design.md`

## Global Constraints

- **Zero modifications to existing AI trainer:** Do NOT edit `site/index.html`, `site/styles.css`, `site/js/*`, `site/data/*`, `site/clips/*`, or `tests/test_trainer_and_pages.py`. All 47 existing tests must continue passing untouched.
- **Strictly relative asset paths:** Never use root-relative paths (`/original/...`, `/media/...`, `/styles.css`) anywhere inside `site/original/`; always use `./...` (and `../` only for the header link back to Version 1) so GitHub Pages project subpath `/new-y-2027/original/` works cleanly.
- **Locked costume & prop safety geometry:** Every choreography card must uphold the single prop (`绸布伞` fabric umbrella with tassels), `15–20 см` contactless clearance from Lan Wangji wig/face/shoulders (especially on `03:51–03:58`), `45°` forward-upward working canopy angle, `2–3 см` hem clearance, and NO unnecessary rapid furling/unfurling at `02:47`.
- **Dense keyframes & GitHub file-size ceiling:** `zen-tan-part2-126s.mp4` must be `< 75 MB` (`112.0s` → `237.948s`, `-g 15 -keyint_min 15 -sc_threshold 0`, `-movflags +faststart`, `afade=t=in:st=0:d=1.5`); `zen-tan-bonus-chorus1-31s.mp4` must be `< 25 MB` (`81.0s` → `112.0s`, `-g 15`, `-movflags +faststart`).
- **Isolated browser storage:** Use `zenTanOriginalProgress_v1` and `zenTanOriginalSettings_v1` in `localStorage` so progress and settings never collide with `zenTanTrainerProgress_v1` / `zenTanTrainerSettings_v1`.

## Review Focus

1. **Mirror + Zoom CSS transform collision:** Setting `.is-mirrored { transform: scaleX(-1); }` and `.is-zoomed { transform: scale(1.38); }` without a combined `.is-mirrored.is-zoomed` selector silently disables mirroring when zoom is turned on. CSS must explicitly define `.is-mirrored.is-zoomed { transform: scale(-1.38, 1.38); }` and tests must assert all three selectors.
2. **iOS Safari / mobile Chrome unmuted playback after 3s/5s countdown:** Calling unmuted `video.play()` asynchronously inside `setInterval` after a 3–5s countdown gets blocked on iOS unless `<video>` is primed synchronously inside the `▶ Старт` click gesture (`play()` then `pause()` while countdown ticks), with automatic fallback to `video.muted = true` + toast on `NotAllowedError`.
3. **GitHub Actions Ubuntu runner without `ffprobe`:** CI runs `python -m unittest discover -s tests -v` on `ubuntu-latest` where `ffprobe` may not be preinstalled. File existence and byte-size checks (`1_000_000 < size < 75_000_000`) must run unconditionally, while `ffprobe` codec/duration inspection uses `@unittest.skipUnless(shutil.which("ffprobe"), "ffprobe not installed")`.
4. **Switching between main cut (`zen-tan-part2-126s.mp4`) and bonus clip (`zen-tan-bonus-chorus1-31s.mp4`):** Leaving `mode === "drills"` (where bonus clip may be loaded in `<video>`) back to `segments` / `consolidate` / `fullrun` must restore `./media/zen-tan-part2-126s.mp4` and seek to the selected segment's `start_sec` before playing.
5. **Broken relative links in `README.md`:** Existing `TestScheduleAndPackage.test_readme_links_all_files` resolves every relative link in `README.md` on disk; only add `[site/original/index.html](site/original/index.html)` to `README.md` once `site/original/index.html` exists on disk.

---

### Task 1: Concert Media Encoding (`site/original/media/*.mp4`), Choreography Dataset & Dataset/Media Tests

**Files:**
- Create: `site/original/media/zen-tan-part2-126s.mp4`
- Create: `site/original/media/zen-tan-bonus-chorus1-31s.mp4`
- Create: `site/original/data/original-trainer-data.js`
- Create: `tests/test_original_trainer.py`

**Interfaces:**
- Consumes: Local concert source file in `C:\Users\ramam\Downloads` matching `*怎叹*.mkv` (`2560×1440`, `237.948s`); timeline spec in `docs/superpowers/specs/2026-12-23-zen-tan-original-video-trainer-design.md` (§4.1–§4.3).
- Produces:
  - `site/original/media/zen-tan-part2-126s.mp4` (`~125.95s`, `1920×1080`, `30fps`, `h264` + `aac`, `-g 15`, `+faststart`)
  - `site/original/media/zen-tan-bonus-chorus1-31s.mp4` (`~31.0s`, `1920×1080`, `30fps`, `h264` + `aac`, `-g 15`, `+faststart`)
  - `site/original/data/original-trainer-data.js` starting with `export const ORIGINAL_TRAINER_DATA = ` and ending with `;` (valid JSON body) containing:
    - `cut`: `{ start_sec: 0, end_sec: 126, duration_sec: 126, orig_offset_sec: 112, orig_start_label: "01:52", orig_end_label: "03:58", video_file: "./media/zen-tan-part2-126s.mp4", youtube_id: "KK8NeU12YLk" }`
    - `bonus_clips`: `[{ id: "bonus-chorus1", title: "Бонус: 1-й припев Лю Юя с зонтом (01:21–01:52)", file: "./media/zen-tan-bonus-chorus1-31s.mp4", orig_offset_sec: 81, duration_sec: 31, techniques: ["T7", "T2", "T1", "T3"], note: "...", subloops: [{ id: "bonus-1A", label: "Взрыв раскрытия (01:21–01:35)", start_sec: 0, end_sec: 14 }, { id: "bonus-1B", label: "Вращение и стоп-кадр (01:35–01:52)", start_sec: 14, end_sec: 31 }] }]`
    - `stage_points`: `{ C, UL, UR, DL, DR }` (`x`, `y`, `label`)
    - `techniques`: 7 objects (`T1`..`T7` with `id`, `title`, `summary`)
    - `pictures`: 4 objects (`id: 1..4`, `title`, `start_sec`, `end_sec`, `orig_range`, `umbrella_state`) spanning `(0,30), (30,62), (62,94), (94,126)`
    - `segments`: 8 contiguous objects (`1.1` `[0,14]`, `1.2` `[14,30]`, `2.1` `[30,43]`, `2.2` `[43,62]`, `3.1` `[62,78]`, `3.2` `[78,94]`, `4.1` `[94,110]`, `4.2` `[110,126]`), each with `id`, `picture_id`, `title`, `start_sec`, `end_sec`, `orig_start_sec`, `orig_end_sec`, `lyric_zh`, `phonetic_ru`, `liuyu_action`, `umbrella_cue`, `sleeve_body_cue`, `safety_note`, `counts_label`, `from_point`, `to_point`, `techniques`, `subloops` (on `2.2`: `2.2A` `[43,52]`, `2.2B` `[52,62]`; empty array `[]` on others)
    - `consolidation_blocks`: 6 objects (`pic-1` `0..30`, `pic-2` `30..62`, `pic-3` `62..94`, `pic-4` `94..126`, `half-1` `0..62`, `half-2` `62..126`) with `id`, `title`, `start_sec`, `end_sec`, `segment_ids`

- [ ] **Step 1: Write failing dataset & media tests in `tests/test_original_trainer.py`**

Create `tests/test_original_trainer.py` with `TestOriginalDatasetAndMedia` asserting:
1. `site/original/data/original-trainer-data.js` exists, parses via `json.loads` after stripping `export const ORIGINAL_TRAINER_DATA =` and trailing `;`, and has zero root-relative `/media/` or `/original/` strings.
2. `cut` has `start_sec == 0`, `end_sec == 126`, `duration_sec == 126`, `orig_offset_sec == 112`, `video_file == "./media/zen-tan-part2-126s.mp4"`, `youtube_id == "KK8NeU12YLk"`.
3. `segments` match `[("1.1", 0, 14), ("1.2", 14, 30), ("2.1", 30, 43), ("2.2", 43, 62), ("3.1", 62, 78), ("3.2", 78, 94), ("4.1", 94, 110), ("4.2", 110, 126)]`, `orig_start_sec == 112 + start_sec`, `orig_end_sec == 112 + end_sec`, `2.2` has subloops `2.2A` (`43..52`) and `2.2B` (`52..62`), `2.2` `safety_note` warns against closing the umbrella catch at `02:47`, and `4.2` `safety_note` requires `15–20 см` clearance from wig/shoulder on `03:51–03:58`.
4. `consolidation_blocks` match `{"pic-1": (0, 30), "pic-2": (30, 62), "pic-3": (62, 94), "pic-4": (94, 126), "half-1": (0, 62), "half-2": (62, 126)}` with contiguous `segment_ids`.
5. Both `site/original/media/zen-tan-part2-126s.mp4` (`5_000_000 < size < 75_000_000`) and `site/original/media/zen-tan-bonus-chorus1-31s.mp4` (`1_500_000 < size < 25_000_000`) exist, plus `@unittest.skipUnless(shutil.which("ffprobe"), "ffprobe not installed")` verifying `h264` + `aac` streams, `1920x1080` resolution, and durations (`124.5 <= d1 <= 127.0`, `30.0 <= d2 <= 32.0`).

- [ ] **Step 2: Run tests to verify failure**

Run: `python -m unittest tests/test_original_trainer.py -v`
Expected: FAIL (`FileNotFoundError` for `site/original/data/original-trainer-data.js`).

- [ ] **Step 3: Encode both `.mp4` files with `ffmpeg` and write `site/original/data/original-trainer-data.js`**

Encode `zen-tan-part2-126s.mp4` (`-ss 112 -i <mkv> -vf "scale=1920:1080,fps=30,fade=t=in:st=0:d=0.6" -af "afade=t=in:st=0:d=1.5" -c:v libx264 -preset slow -crf 23 -maxrate 3000k -bufsize 6000k -pix_fmt yuv420p -g 15 -keyint_min 15 -sc_threshold 0 -c:a aac -b:a 192k -ar 48000 -movflags +faststart`) and `zen-tan-bonus-chorus1-31s.mp4` (`-ss 81 -t 31` with `afade=t=in:st=0:d=0.8,afade=t=out:st=29.5:d=1.5`), then write `site/original/data/original-trainer-data.js` covering all 8 segments, 6 blocks, 7 techniques, and bonus clip metadata in Russian.

- [ ] **Step 4: Run test suite to verify pass**

Run: `python -m unittest discover -s tests -v`
Expected: PASS (all 47 existing tests + all new `TestOriginalDatasetAndMedia` tests).

- [ ] **Step 5: Commit Task 1**

```powershell
git add site/original/media/zen-tan-part2-126s.mp4 site/original/media/zen-tan-bonus-chorus1-31s.mp4 site/original/data/original-trainer-data.js tests/test_original_trainer.py
git commit -m "feat(original-trainer): add 1080p concert media cuts and part-2 choreography dataset"
```

---

### Task 2: Standalone Original-Video Mirror Trainer UI (`site/original/`) & App Integrity Tests

**Files:**
- Create: `site/original/index.html`
- Create: `site/original/styles.css`
- Create: `site/original/js/app.js`
- Modify: `README.md`
- Modify: `tests/test_original_trainer.py`

**Interfaces:**
- Consumes: `ORIGINAL_TRAINER_DATA` from `../data/original-trainer-data.js` (relative to `site/original/js/app.js`), `./media/zen-tan-part2-126s.mp4`, `./media/zen-tan-bonus-chorus1-31s.mp4`.
- Produces:
  - `site/original/index.html` (Russian mobile/tablet layout with `<video id="video" class="is-mirrored" playsinline webkit-playsinline preload="auto" disablepictureinpicture>`, 4 mode tabs `segments` / `consolidate` / `fullrun` / `drills`, controls for `▶ Старт`, `⟲ С начала`, `🔁 Повтор`, speeds `0.5 / 0.75 / 1`, countdown `0 / 3 / 5`, `🪞 Зеркало ВКЛ`, `🔍 Крупно`, `🔆 Экран не гаснет`, `🎵 Звук ВКЛ`, dual timecode HUD `Сцена` + `Ориг.`, 8-count pulse bar, live SVG `4×3 м` stage map, and `← Версия 1 (ИИ-клипы)` link to `../`).
  - `site/original/styles.css` (touch targets `min-height: 52px`, sticky mobile player, `.is-mirrored { transform: scaleX(-1); }`, `.is-zoomed { transform: scale(1.38); transform-origin: 50% 44%; }`, `.is-mirrored.is-zoomed { transform: scale(-1.38, 1.38); transform-origin: 50% 44%; }`, portrait & landscape responsive rules).
  - `site/original/js/app.js` (A–B loop controller driven by `video.currentTime`, seamless multi-segment block & fullrun playback, bonus clip switcher in `drills` mode that cleanly restores `CUT.video_file` when switching back to modes 1–3, synchronous `<video>` gesture-priming before `3с`/`5с` countdown + `NotAllowedError` muted fallback toast, post-`await` Wake Lock guard `if (!run.playing || !state.wakeLockWanted)`, isolated `localStorage` keys `zenTanOriginalProgress_v1` and `zenTanOriginalSettings_v1`).

- [ ] **Step 1: Add failing UI, CSS, relative-path & isolation tests in `tests/test_original_trainer.py`**

Extend `tests/test_original_trainer.py` with `TestOriginalTrainerApp` asserting:
1. `site/original/index.html`, `site/original/styles.css`, and `site/original/js/app.js` exist; zero root-relative URLs appear in any of them; all `./...` and `../...` static refs and ES imports resolve on disk.
2. No upload/Gemini clutter (`IndexedDB`, `zenTanTrainerMedia`, `veo_prompt`, `Gemini`) exists in `site/original/`, and `localStorage` uses `zenTanOriginalProgress_v1` / `zenTanOriginalSettings_v1` (never `zenTanTrainerProgress_v1`).
3. CSS defines `.is-mirrored`, `.is-zoomed`, and combined `.is-mirrored.is-zoomed` with negative X scale and positive Y scale (`scale(-1.38, 1.38)` or `scaleX(-1.38)`), plus `min-height: 52px` touch targets and `@media` landscape/mobile queries.
4. `app.js` implements all 4 modes (`segments`, `consolidate`, `fullrun`, `drills`), speeds (`0.5`, `0.75`, `1`), countdowns (`0`, `3`, `5`), mirror default `isMirrored: true`, zoom toggle `isZoomed`, sound toggle (`video.muted`), synchronous countdown gesture priming + `NotAllowedError` fallback, Wake Lock post-`await` release guard, dual timecode formatting (`Ориг.`), `Протокол А` / `Протокол Б`, and bonus clip restoration back to `CUT.video_file`.
5. `README.md` links to `docs/superpowers/specs/2026-12-23-zen-tan-original-video-trainer-design.md`, `site/original/index.html`, and `https://rhub1722.github.io/new-y-2027/original/`.
6. `git diff --name-only` (or file hash check) confirms zero tracked files under `site/` outside `site/original/` were modified.

- [ ] **Step 2: Run tests to verify failure**

Run: `python -m unittest tests/test_original_trainer.py -v`
Expected: FAIL (`missing site/original/index.html`).

- [ ] **Step 3: Implement `site/original/index.html`, `site/original/styles.css`, `site/original/js/app.js`, and update `README.md`**

Build the standalone trainer UI and controller per the spec and interfaces above, and add the new trainer section/links in `README.md`.

- [ ] **Step 4: Run full unit test suite & JS syntax check**

Run: `python -m unittest discover -s tests -v; node --check site/original/js/app.js; node --check site/original/data/original-trainer-data.js`
Expected: All unit tests PASS (`0` failures) and `node --check` exits `0`.

- [ ] **Step 5: Commit Task 2**

```powershell
git add site/original/index.html site/original/styles.css site/original/js/app.js README.md tests/test_original_trainer.py
git commit -m "feat(original-trainer): build standalone mirror trainer for concert video cut"
```

---

### Task 3: Code Review, Push & Live GitHub Pages Verification (`/new-y-2027/original/`)

**Files:**
- Modify: None (unless fixing findings from `Claude Opus` review)

**Interfaces:**
- Consumes: Committed `main` branch with `site/` and `site/original/`, `.github/workflows/deploy-pages.yml`
- Produces: Live deployed trainer at `https://rhub1722.github.io/new-y-2027/original/` while `https://rhub1722.github.io/new-y-2027/` remains intact.

- [ ] **Step 1: Run independent `Claude Opus` code review (`claude_code_runner`) across `site/original/` and `tests/test_original_trainer.py`**

Verify mobile A–B loop smoothness, mirror+zoom composition, audio priming during countdown, and zero impact on `site/`. Fix any blocking issues and re-run `python -m unittest discover -s tests -v`.

- [ ] **Step 2: Push `main` (and sync `feat/zen-tan-performance-pack`) to `origin` and watch GitHub Actions Pages deployment**

Run:
```powershell
git push origin main
git branch -f feat/zen-tan-performance-pack main
git push origin feat/zen-tan-performance-pack
gh run list --workflow=deploy-pages.yml --limit 1
```
Wait for the latest `deploy-pages.yml` run via `gh run watch <run-id> --exit-status`.

- [ ] **Step 3: Verify live HTTP `200` on both trainers and bundled `.mp4` assets**

Verify via `Invoke-WebRequest -Method Head`:
- `https://rhub1722.github.io/new-y-2027/original/` -> `200`
- `https://rhub1722.github.io/new-y-2027/original/media/zen-tan-part2-126s.mp4` -> `200`
- `https://rhub1722.github.io/new-y-2027/original/media/zen-tan-bonus-chorus1-31s.mp4` -> `200`
- `https://rhub1722.github.io/new-y-2027/` -> `200` (existing trainer intact)
