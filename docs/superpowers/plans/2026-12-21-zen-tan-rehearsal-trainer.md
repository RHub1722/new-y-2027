# Zen Tan Mirror Rehearsal Trainer & GitHub Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `claude-subagent` (invoking `claude.cmd` via wrapper subagent) and `superpowers:subagent-driven-development` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a mobile/tablet-friendly mirror-mode choreography rehearsal web trainer (`site/`) with ~15-second learning segments, larger consolidation blocks, full `00:00–02:05` run-through mode, local IndexedDB media binding, and automated GitHub Pages deployment via GitHub Actions.

**Architecture:** Zero-dependency static web application in `site/` (HTML5, CSS3, vanilla ES Modules) backed by a structured choreography dataset synchronized with `data/kk8ne_timeline.json` and `performance/02-choreography-and-blocking.md`. Deployed directly from `site/` via `.github/workflows/deploy-pages.yml` after passing Python `unittest` integrity checks.

**Tech Stack:** HTML5 `<video>` / `<audio>`, CSS Grid/Flexbox (`transform: scaleX(-1)` mirror mode), Vanilla JavaScript ES Modules, IndexedDB + `localStorage`, Web Audio API (countdown beeps), Screen Wake Lock API, Python 3 `unittest`, GitHub Actions (`actions/upload-pages-artifact@v3`, `actions/deploy-pages@v4`).

**Spec:** `docs/superpowers/specs/2026-12-21-zen-tan-rehearsal-trainer-design.md`

## Global Constraints

- **Relative paths only in `site/`:** Never use root-relative paths starting with `/` (such as `/styles.css`, `/js/app.js`, or `/clips/clip-01.mp4`), because GitHub Pages serves project sites under `/<repo-name>/`. Always use `./...`.
- **Single prop & safety geometry:** Every UI cue and prompt must preserve the locked performance rules: strictly ONE prop (fabric Chinese umbrella `绸布伞` with tassels), `15–20 см` wig/face clearance, `45°` forward-upward canopy angle, `2–3 см` hem floor clearance, and `4–8 счетов` two-handed furling (`T5`).
- **Timeline alignment:** Stage cut is `00:00–02:05` (`125` seconds total; `stage_sec == video_sec` for `KK8NeU12YLk`), partitioned seamlessly into 8 learning segments (`1.1` through `4.2`) covering `[0, 125]` with zero gaps or overlaps, and 4 pictures (`0–27`, `27–55`, `55–83`, `83–125`).
- **Tablet/phone ergonomics:** Mirror mode (`scaleX(-1)`) enabled by default; all interactive buttons/chips must have minimum `48px` touch target height; Russian UI copy matching `performance/02-choreography-and-blocking.md`.
- **Existing test suite preservation:** All existing 9 tests in `tests/` must continue passing (`python -m unittest discover -s tests -v`).

## Review Focus

1. **Missing `.mp4` files on fresh GitHub Pages deploy:** Before the user uploads `.mp4` clips into `site/clips/` or binds local files via IndexedDB, `<video>` `error` events must never leave a broken black box or uncaught promise rejection — the player must cleanly display the fallback choreography card (stage route, technique summary, Veo prompt copy button, and YouTube timestamp link) and still run the segment countdown/timer.
2. **Sub-path breakage on GitHub Pages (`https://<user>.github.io/<repo>/`):** Any root-relative asset URL (`/clips/...`, `/data/...`) breaks in production; tests must scan `site/index.html`, `site/styles.css`, and `site/js/*.js` to reject root-relative asset paths.
3. **Mirror left/right confusion:** Flipping video horizontally makes the dancer's right hand appear on the viewer's right side (true mirror). Side-cue badges must clearly state `"Зеркало ВКЛ: зонт со стороны вашей правой руки"` when mirrored and `"Оригинал (не отзеркалено): танцор лицом к вам"` when unmirrored.
4. **Object URL memory & IndexedDB persistence on mobile Safari/Chrome:** Re-binding a clip or switching segments must revoke stale `URL.createObjectURL` handles safely and store `Blob`/`File` objects in IndexedDB so page reloads keep user-selected clips and audio.
5. **Auto-chain transitions in Consolidation (`Закрепление`) and Full Run (`Полный прогон`):** Advancing across multiple segments (`27s`, `55s`, `70s`, `125s`) must advance based on elapsed stage-time (`stage_start_sec` → `stage_end_sec`) even if a 10-second reference clip loops or is missing.

---

### Task 1: Choreography Dataset, Veo Prompt Reference & Data Integrity Tests

**Files:**
- Create: `site/data/trainer-data.js`
- Create: `site/clips/README.md`
- Create: `site/.nojekyll`
- Create: `performance/05-veo-video-prompts.md`
- Modify: `README.md`
- Test: `tests/test_trainer_and_pages.py`

**Interfaces:**
- Consumes: `data/kk8ne_timeline.json`, `performance/02-choreography-and-blocking.md`
- Produces:
  - `site/data/trainer-data.js` exporting `TRAINER_DATA` (with `export const TRAINER_DATA = /* JSON-parseable object literal */;`) containing:
    - `cut`: `{ start_sec: 0, end_sec: 125, duration_sec: 125, youtube_id: "KK8NeU12YLk" }`
    - `stage_points`: `{ C: {x, y, label}, UL: {x, y, label}, UR: {x, y, label}, DL: {x, y, label}, DR: {x, y, label} }`
    - `techniques`: array of 7 objects (`T1`..`T7`)
    - `clips`: array of 12 objects (`clip-01`..`clip-12` with `id`, `file: "./clips/clip-XX.mp4"`, `title`, `status`, `duration_sec: 10`, `techniques`, `veo_prompt`)
    - `segments`: array of 8 learning segments (`1.1`, `1.2`, `2.1`, `2.2`, `3.1`, `3.2`, `4.1`, `4.2`) partitioning `0..125` (`[0,15], [15,27], [27,40], [40,55], [55,70], [70,83], [83,105], [105,125]`), each with `id`, `picture_id`, `title`, `start_sec`, `end_sec`, `primary_clip_id`, `alt_clip_ids`, `from_point`, `to_point`, `techniques`, `umbrella_cue`, `sleeve_body_cue`, `counts_label`, `subloops` (for `4.1`: `4.1A` `83..94` -> `clip-04`, `4.1B` `94..105` -> `clip-10`)
    - `consolidation_blocks`: array of 6 blocks (`pic-1` `0..27`, `pic-2` `27..55`, `pic-3` `55..83`, `pic-4` `83..125`, `half-1` `0..55`, `half-2` `55..125`) referencing ordered `segment_ids`

- [ ] **Step 1: Write failing dataset & documentation tests in `tests/test_trainer_and_pages.py`**

Create `tests/test_trainer_and_pages.py` asserting:
1. `site/data/trainer-data.js` exists, contains no root-relative `/clips/` paths, and its exported `TRAINER_DATA` object parses cleanly and matches `data/kk8ne_timeline.json` (`duration_sec == 125`, 4 pictures matching `[0,27], [27,55], [55,83], [83,125]`, 7 techniques `T1..T7`, 12 clips `clip-01..clip-12` all pointing to `./clips/clip-XX.mp4`).
2. `segments` has 8 contiguous segments covering `0` to `125` seconds without gaps (`seg[0].start_sec == 0`, `seg[i].start_sec == seg[i-1].end_sec`, `seg[-1].end_sec == 125`), and `consolidation_blocks` has all 6 blocks (`pic-1..4`, `half-1..2`) whose `segment_ids` span the exact expected time ranges.
3. `performance/05-veo-video-prompts.md`, `site/clips/README.md`, and `site/.nojekyll` exist; `performance/05-veo-video-prompts.md` documents all 12 clips (`Clip 1`..`Clip 12`) and safety rules (`15–20 см`, `45°`, `2–3 см`); `README.md` links to `performance/05-veo-video-prompts.md` and `site/index.html` (or `docs/superpowers/specs/2026-12-21-zen-tan-rehearsal-trainer-design.md`).

- [ ] **Step 2: Run tests to verify failure**

Run: `python -m unittest tests/test_trainer_and_pages.py -v`
Expected: FAIL (`FileNotFoundError` for `site/data/trainer-data.js`).

- [ ] **Step 3: Implement `site/data/trainer-data.js`, `site/clips/README.md`, `site/.nojekyll`, `performance/05-veo-video-prompts.md`, and update `README.md` (note: keep `README.md` link to `site/index.html` ready for Task 2 or add placeholder `site/index.html` if `test_readme_links_all_files` runs)**

Ensure `TRAINER_DATA` uses clean JSON syntax after `export const TRAINER_DATA = ` (ending with `;`) so Python tests can extract and `json.loads` it deterministically without needing Node.js.

- [ ] **Step 4: Run dataset tests**

Run: `python -m unittest discover -s tests -v`
Expected: PASS.

- [ ] **Step 5: Commit Task 1**

```powershell
git add site/.nojekyll site/clips/README.md site/data/trainer-data.js performance/05-veo-video-prompts.md README.md tests/test_trainer_and_pages.py
git commit -m "feat(trainer): add choreography segment dataset and Veo prompt catalog"
```

---

### Task 2: Mirror Rehearsal Web App (`site/index.html`, `site/styles.css`, `site/js/media-store.js`, `site/js/app.js`) & GitHub Pages Workflow

**Files:**
- Create: `site/index.html`
- Create: `site/styles.css`
- Create: `site/js/media-store.js`
- Create: `site/js/app.js`
- Create: `.github/workflows/deploy-pages.yml`
- Modify: `tests/test_trainer_and_pages.py`

**Interfaces:**
- Consumes: `TRAINER_DATA` from `./data/trainer-data.js`
- Produces:
  - `site/js/media-store.js`:
    - `openMediaDB() -> Promise<IDBDatabase>`
    - `saveClipBlob(clipId, file) -> Promise<void>`
    - `getClipObjectUrl(clipId, fallbackRelativeUrl) -> Promise<{ url: string, source: "indexeddb" | "repo" | "missing" }>`
    - `saveAudioTrackBlob(file) -> Promise<void>`
    - `getAudioTrackObjectUrl() -> Promise<string | null>`
    - `clearSavedMedia() -> Promise<void>`
  - `site/js/app.js`:
    - Modes: `"segments"` (`Связки ~15с`), `"consolidate"` (`Закрепление`), `"fullrun"` (`Полный прогон 02:05`), `"drills"` (`Техника T1–T7`)
    - Default state: `isMirrored = true`, `playbackRate = 1.0` (`0.5`, `0.75`, `1.0`), `loopEnabled = true`, `countdownSec = 3` (`0`, `3`, `5`), `masteredIds` persisted in `localStorage` under `"zenTanTrainerProgress_v1"`
    - Interactive `4×3 м` SVG stage mini-map highlighting `from_point -> to_point` (`UL, UR, C, DL, DR`)
    - Visual 8-count pulse bar + Web Audio API countdown beeps (`3..2..1..Старт`) + Screen Wake Lock toggle
    - Media manager drawer/modal allowing multi-file upload (matching `clip-01`..`clip-12` by filename or per-clip picker) + custom `.mp3/.wav/.m4a` audio upload + gracefully rendered fallback card when video is missing.
  - `.github/workflows/deploy-pages.yml`:
    - Triggers on `push` to `main` and `feat/zen-tan-performance-pack`, plus `workflow_dispatch`
    - Sets `permissions: { contents: read, pages: write, id-token: write }`
    - Runs `python -m unittest discover -s tests -v`, uploads `./site` via `actions/upload-pages-artifact@v3`, and deploys via `actions/deploy-pages@v4`.

- [ ] **Step 1: Extend `tests/test_trainer_and_pages.py` with failing UI, relative-path, and GitHub Actions workflow tests**

Add test methods asserting:
1. `site/index.html`, `site/styles.css`, `site/js/media-store.js`, `site/js/app.js`, and `.github/workflows/deploy-pages.yml` exist.
2. Static asset integrity: every `./...` module import, stylesheet, and link in `site/index.html` and `site/js/*.js` resolves to an existing file inside `site/`, and NO root-relative asset paths (`href="/..."`, `src="/..."`, `url(/...)`, `import ... from "/..."`) appear anywhere in `site/`.
3. Required functional hooks exist:
   - Mirror default & CSS (`scaleX(-1)`, mirror orientation guidance text for mirrored vs unmirrored).
   - Speed controls (`0.5`, `0.75`, `1`), countdown (`3`, `5`), IndexedDB store (`indexedDB`, `zenTanTrainerMedia`), `localStorage` progress (`zenTanTrainerProgress_v1`), Wake Lock (`navigator.wakeLock`), and video `error` fallback handling.
   - All 4 navigation modes (`segments`, `consolidate`, `fullrun`, `drills`) and the `4×3 м` SVG stage map (`UL`, `UR`, `C`, `DL`, `DR`).
4. `.github/workflows/deploy-pages.yml` runs `python -m unittest discover -s tests -v`, uses `actions/upload-pages-artifact@v3` with `path: ./site` (or `site`), and `actions/deploy-pages@v4` with `pages: write` and `id-token: write`.

- [ ] **Step 2: Run tests to verify failure**

Run: `python -m unittest tests/test_trainer_and_pages.py -v`
Expected: FAIL (missing `site/index.html`, `site/js/app.js`, and `.github/workflows/deploy-pages.yml`).

- [ ] **Step 3: Implement `site/index.html`, `site/styles.css`, `site/js/media-store.js`, `site/js/app.js`, and `.github/workflows/deploy-pages.yml`**

Ensure touch-friendly dark stage design (high contrast white/ice-blue accents inspired by Lan Wangji's hanfu & pale-blue umbrella), responsive layout for portrait phone and landscape tablet, multi-file clip import (`clip-01.mp4` auto-matching by digits `01..12` plus single-clip attach button), and smooth stage-clock progression across consolidation blocks and full `00:00–02:05` run-through.

- [ ] **Step 4: Run full test suite & headless HTTP smoke check**

Run: `python -m unittest discover -s tests -v`
Expected: All tests in `tests/` PASS (`0` errors).

- [ ] **Step 5: Commit Task 2**

```powershell
git add site/ .github/workflows/deploy-pages.yml README.md tests/test_trainer_and_pages.py
git commit -m "feat(trainer): build mirror rehearsal web app and GitHub Pages workflow"
```
