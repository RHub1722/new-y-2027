import json
import re
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_JS_PATH = ROOT / "site" / "data" / "trainer-data.js"
TIMELINE_PATH = ROOT / "data" / "kk8ne_timeline.json"
VEO_DOC_PATH = ROOT / "performance" / "05-veo-video-prompts.md"
CLIPS_README_PATH = ROOT / "site" / "clips" / "README.md"
NOJEKYLL_PATH = ROOT / "site" / ".nojekyll"
README_PATH = ROOT / "README.md"
SITE_DIR = ROOT / "site"
INDEX_PATH = SITE_DIR / "index.html"
STYLES_PATH = SITE_DIR / "styles.css"
MEDIA_STORE_PATH = SITE_DIR / "js" / "media-store.js"
APP_JS_PATH = SITE_DIR / "js" / "app.js"
WORKFLOW_PATH = ROOT / ".github" / "workflows" / "deploy-pages.yml"

EXPECTED_SEGMENT_RANGES = [
    ("1.1", 0, 15),
    ("1.2", 15, 27),
    ("2.1", 27, 40),
    ("2.2", 40, 55),
    ("3.1", 55, 70),
    ("3.2", 70, 83),
    ("4.1", 83, 105),
    ("4.2", 105, 125),
]
EXPECTED_BLOCKS = {
    "pic-1": (0, 27),
    "pic-2": (27, 55),
    "pic-3": (55, 83),
    "pic-4": (83, 125),
    "half-1": (0, 55),
    "half-2": (55, 125),
}
PROMPT_KEYWORDS = (
    "pure white",
    "hanfu",
    "wide flowing white outer sleeves",
    "2-3 cm",
    "black hair",
    "white forehead ribbon",
    "umbrella",
    "tassels",
    "locked-off",
    "16:9",
    "tripod",
    "full-body",
    "20 cm",
)
ANGLE_KEYWORDS = ("45-degree", "diagonal")
CLIP_TOTAL = 22
EXPECTED_ALT_CLIPS = {
    "1.1": ["clip-05", "clip-13"],
    "1.2": ["clip-18"],
    "2.1": ["clip-08", "clip-14"],
    "2.2": ["clip-19"],
    "3.1": ["clip-16"],
    "3.2": ["clip-20"],
    "4.1": ["clip-10", "clip-17"],
    "4.2": ["clip-04", "clip-15", "clip-21", "clip-22"],
}
DRILL_PROTOCOL_CLIPS = ("clip-05", "clip-12", "clip-13", "clip-21", "clip-22")


def load_trainer_data() -> dict:
    text = DATA_JS_PATH.read_text(encoding="utf-8").strip()
    prefix = "export const TRAINER_DATA ="
    assert text.startswith(prefix), "trainer-data.js must start with export const TRAINER_DATA ="
    assert text.endswith(";"), "trainer-data.js must end with ;"
    payload = text[len(prefix):].rstrip(";").strip()
    return json.loads(payload)


class TestTrainerData(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.data = load_trainer_data()
        cls.timeline = json.loads(TIMELINE_PATH.read_text(encoding="utf-8"))

    def test_no_root_relative_clip_paths(self) -> None:
        text = DATA_JS_PATH.read_text(encoding="utf-8")
        self.assertNotRegex(text, r"""["'(]/clips/""")
        self.assertNotIn('"/clips/', text)
        self.assertIn("./clips/clip-01.mp4", text)

    def test_cut_matches_timeline(self) -> None:
        cut = self.data["cut"]
        self.assertEqual(cut["duration_sec"], 125)
        self.assertEqual(cut["duration_sec"], self.timeline["cut"]["duration_sec"])
        self.assertEqual(cut["start_sec"], 0)
        self.assertEqual(cut["end_sec"], 125)
        self.assertEqual(cut["youtube_id"], "KK8NeU12YLk")
        self.assertEqual(cut["youtube_id"], self.timeline["video_id"])

    def test_bundled_audio_cut_referenced(self) -> None:
        self.assertEqual(self.data["cut"]["audio_file"], "./clips/zen-tan-cut-125s.mp3")
        audio = SITE_DIR / "clips" / "zen-tan-cut-125s.mp3"
        self.assertTrue(audio.is_file(), "missing bundled audio cut")
        self.assertGreater(audio.stat().st_size, 1_000_000)

    def test_all_22_video_clips_bundled(self) -> None:
        for i in range(1, CLIP_TOTAL + 1):
            clip = SITE_DIR / "clips" / f"clip-{i:02d}.mp4"
            self.assertTrue(clip.is_file(), f"missing {clip.name}")
            self.assertGreater(clip.stat().st_size, 1_000_000, clip.name)

    def test_pictures_match_timeline(self) -> None:
        expected = [
            (p["stage_start_sec"], p["stage_end_sec"]) for p in self.timeline["pictures"]
        ]
        self.assertEqual(expected, [(0, 27), (27, 55), (55, 83), (83, 125)])
        for block_id, picture in zip(
            ("pic-1", "pic-2", "pic-3", "pic-4"), self.timeline["pictures"]
        ):
            block = next(b for b in self.data["consolidation_blocks"] if b["id"] == block_id)
            self.assertEqual(
                (block["start_sec"], block["end_sec"]),
                (picture["stage_start_sec"], picture["stage_end_sec"]),
            )

    def test_stage_points_and_techniques(self) -> None:
        self.assertEqual(
            set(self.data["stage_points"]), {"C", "UL", "UR", "DL", "DR"}
        )
        for point in self.data["stage_points"].values():
            self.assertIn("x", point)
            self.assertIn("y", point)
            self.assertTrue(point["label"])
        self.assertEqual(
            [t["id"] for t in self.data["techniques"]],
            [f"T{i}" for i in range(1, 8)],
        )

    def test_twenty_two_clips_with_prompts(self) -> None:
        clips = self.data["clips"]
        self.assertEqual(len(clips), CLIP_TOTAL)
        technique_ids = {t["id"] for t in self.data["techniques"]}
        for index, clip in enumerate(clips, start=1):
            num = f"{index:02d}"
            self.assertEqual(clip["id"], f"clip-{num}")
            self.assertEqual(clip["file"], f"./clips/clip-{num}.mp4")
            self.assertEqual(clip["duration_sec"], 10)
            self.assertEqual(clip["status"], "Сгенерирован", f"{clip['id']} status")
            for key in ("title", "status", "veo_prompt"):
                self.assertTrue(clip[key].strip(), f"{clip['id']} empty {key}")
            self.assertTrue(clip["techniques"])
            self.assertTrue(set(clip["techniques"]) <= technique_ids)
            prompt = clip["veo_prompt"]
            prompt_lower = prompt.lower()
            for keyword in PROMPT_KEYWORDS:
                self.assertIn(keyword, prompt_lower, f"{clip['id']} prompt missing '{keyword}'")
            self.assertTrue(
                any(a in prompt_lower for a in ANGLE_KEYWORDS),
                f"{clip['id']} prompt missing angle keyword {ANGLE_KEYWORDS}",
            )
            self.assertRegex(prompt, r"^[\x00-\x7F]+$", f"{clip['id']} prompt must be English/ASCII")

    def test_segments_contiguous_and_exact(self) -> None:
        segments = self.data["segments"]
        self.assertEqual(
            [(s["id"], s["start_sec"], s["end_sec"]) for s in segments],
            EXPECTED_SEGMENT_RANGES,
        )
        self.assertEqual(segments[0]["start_sec"], 0)
        self.assertEqual(segments[-1]["end_sec"], 125)
        for prev, cur in zip(segments, segments[1:]):
            self.assertEqual(cur["start_sec"], prev["end_sec"])
        clip_ids = {c["id"] for c in self.data["clips"]}
        point_ids = set(self.data["stage_points"])
        technique_ids = {t["id"] for t in self.data["techniques"]}
        pic_ranges = [(0, 27), (27, 55), (55, 83), (83, 125)]
        for seg in segments:
            for key in (
                "title",
                "umbrella_cue",
                "sleeve_body_cue",
                "counts_label",
            ):
                self.assertTrue(seg[key].strip(), f"{seg['id']} empty {key}")
            self.assertIn(seg["primary_clip_id"], clip_ids)
            self.assertTrue(set(seg["alt_clip_ids"]) <= clip_ids)
            self.assertIn(seg["from_point"], point_ids)
            self.assertIn(seg["to_point"], point_ids)
            self.assertTrue(seg["techniques"])
            self.assertTrue(set(seg["techniques"]) <= technique_ids)
            lo, hi = pic_ranges[seg["picture_id"] - 1]
            self.assertTrue(lo <= seg["start_sec"] and seg["end_sec"] <= hi)

    def test_segments_wire_new_micro_phrase_clips(self) -> None:
        actual = {s["id"]: s["alt_clip_ids"] for s in self.data["segments"]}
        self.assertEqual(actual, EXPECTED_ALT_CLIPS)

    def test_segment_4_1_subloops(self) -> None:
        seg = next(s for s in self.data["segments"] if s["id"] == "4.1")
        subloops = {s["id"]: s for s in seg["subloops"]}
        self.assertEqual(set(subloops), {"4.1A", "4.1B"})
        self.assertEqual(
            (subloops["4.1A"]["start_sec"], subloops["4.1A"]["end_sec"]), (83, 94)
        )
        self.assertEqual(subloops["4.1A"]["clip_id"], "clip-04")
        self.assertEqual(
            (subloops["4.1B"]["start_sec"], subloops["4.1B"]["end_sec"]), (94, 105)
        )
        self.assertEqual(subloops["4.1B"]["clip_id"], "clip-10")

    def test_consolidation_blocks(self) -> None:
        blocks = {b["id"]: b for b in self.data["consolidation_blocks"]}
        self.assertEqual(set(blocks), set(EXPECTED_BLOCKS))
        self.assertEqual(len(self.data["consolidation_blocks"]), 6)
        segments = {s["id"]: s for s in self.data["segments"]}
        for block_id, (start, end) in EXPECTED_BLOCKS.items():
            block = blocks[block_id]
            self.assertEqual((block["start_sec"], block["end_sec"]), (start, end))
            seg_list = [segments[sid] for sid in block["segment_ids"]]
            self.assertEqual(seg_list[0]["start_sec"], start)
            self.assertEqual(seg_list[-1]["end_sec"], end)
            for prev, cur in zip(seg_list, seg_list[1:]):
                self.assertEqual(prev["end_sec"], cur["start_sec"])


class TestPagesAndDocs(unittest.TestCase):
    def test_pages_files_exist(self) -> None:
        self.assertTrue(NOJEKYLL_PATH.is_file())
        self.assertTrue(CLIPS_README_PATH.is_file())
        self.assertTrue(VEO_DOC_PATH.is_file())

    def test_docs_cover_clips_and_safety(self) -> None:
        for path in (VEO_DOC_PATH, CLIPS_README_PATH):
            text = path.read_text(encoding="utf-8")
            for i in range(1, CLIP_TOTAL + 1):
                self.assertIn(f"clip-{i:02d}", text, f"{path.name} missing clip-{i:02d}")
        veo = VEO_DOC_PATH.read_text(encoding="utf-8")
        for i in range(1, CLIP_TOTAL + 1):
            self.assertIn(f"Clip {i}", veo)
        for token in ("15–20 см", "45°", "2–3 см", "4–8 счетов"):
            self.assertIn(token, veo)
        clips_readme = CLIPS_README_PATH.read_text(encoding="utf-8")
        self.assertIn("site/clips/", veo)
        self.assertIn("Gemini", veo)
        self.assertIn("Gemini", clips_readme)
        self.assertRegex(veo, r"(?i)(IndexedDB|привяз)")

    def test_readme_links_trainer_docs(self) -> None:
        text = README_PATH.read_text(encoding="utf-8")
        self.assertIn(
            "(docs/superpowers/specs/2026-12-21-zen-tan-rehearsal-trainer-design.md)",
            text,
        )
        self.assertIn("(performance/05-veo-video-prompts.md)", text)


ROOT_RELATIVE_PATTERNS = (
    r"""\b(?:href|src|action|poster)\s*=\s*["']/""",
    r"""url\(\s*["']?/""",
    r"""\bfrom\s+["']/""",
    r"""\bimport\s*\(\s*["']/""",
    r"""\bimport\s+["']/""",
    r"""["']/(?:clips|data|js|styles\.css|index\.html)\b""",
)


def site_scan_files() -> list:
    files = [INDEX_PATH, STYLES_PATH]
    files += sorted((SITE_DIR / "js").glob("*.js"))
    files += sorted((SITE_DIR / "data").glob("*.js"))
    return files


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8")


class TestTrainerApp(unittest.TestCase):
    def test_app_files_exist(self) -> None:
        for path in (INDEX_PATH, STYLES_PATH, MEDIA_STORE_PATH, APP_JS_PATH, WORKFLOW_PATH):
            self.assertTrue(path.is_file(), f"missing {path.relative_to(ROOT)}")

    def test_no_root_relative_asset_urls(self) -> None:
        for path in site_scan_files():
            text = read(path)
            for pattern in ROOT_RELATIVE_PATTERNS:
                match = re.search(pattern, text)
                self.assertIsNone(
                    match,
                    f"{path.relative_to(ROOT)} has root-relative URL: "
                    f"{match.group(0) if match else ''}",
                )

    def test_relative_static_references_resolve(self) -> None:
        html = read(INDEX_PATH)
        refs = re.findall(r"""\b(?:href|src)\s*=\s*["'](\./[^"'#?]+)["']""", html)
        self.assertIn("./styles.css", refs, "index.html must link ./styles.css")
        self.assertRegex(
            html, r"""<script[^>]+type=["']module["'][^>]+src=["']\./js/app\.js["']"""
        )
        for ref in refs:
            self.assertTrue((SITE_DIR / ref).resolve().is_file(), f"index.html -> {ref} missing")
        for js_path in sorted((SITE_DIR / "js").glob("*.js")):
            js = read(js_path)
            imports = re.findall(r"""\bfrom\s+["'](\.{1,2}/[^"']+)["']""", js)
            imports += re.findall(r"""\bimport\s*\(\s*["'](\.{1,2}/[^"']+)["']""", js)
            for ref in imports:
                target = (js_path.parent / ref).resolve()
                self.assertTrue(target.is_file(), f"{js_path.name} imports missing {ref}")
        app = read(APP_JS_PATH)
        self.assertRegex(app, r"""from\s+["']\.\./data/trainer-data\.js["']""")
        self.assertRegex(app, r"""from\s+["']\./media-store\.js["']""")
        self.assertIn("TRAINER_DATA", app)

    def test_html_meta_and_stage_map(self) -> None:
        html = read(INDEX_PATH)
        self.assertRegex(html, r'<html[^>]+lang="ru"')
        self.assertIn('charset="utf-8"', html.lower())
        self.assertIn('name="viewport"', html)
        self.assertIn("<video", html)
        self.assertIn("<audio", html)
        self.assertIn("<svg", html)
        self.assertIn("4×3 м", html)
        combined = html + read(APP_JS_PATH)
        for point in ("UL", "UR", "C", "DL", "DR"):
            self.assertRegex(combined, rf"""["']{point}["']""", f"stage point {point} missing")

    def test_mirror_default_and_orientation_text(self) -> None:
        css = read(STYLES_PATH)
        app = read(APP_JS_PATH)
        self.assertIn("scaleX(-1)", css)
        self.assertIn(".is-mirrored", css)
        self.assertRegex(app, r"isMirrored\s*:\s*true")
        self.assertIn("Зеркало ВКЛ: зонт со стороны вашей правой руки", app)
        self.assertIn("Оригинал (не отзеркалено): танцор лицом к вам", app)

    def test_speed_and_countdown_controls(self) -> None:
        combined = read(INDEX_PATH) + read(APP_JS_PATH)
        for speed in ("0.5", "0.75", "1"):
            self.assertRegex(combined, rf"""data-speed=["']{re.escape(speed)}["']""")
        for sec in ("0", "3", "5"):
            self.assertRegex(combined, rf"""data-countdown=["']{sec}["']""")
        app = read(APP_JS_PATH)
        self.assertRegex(app, r"playbackRate\s*:\s*1")
        self.assertRegex(app, r"countdownSec\s*:\s*3")
        self.assertIn("AudioContext", app)
        self.assertIn("Старт", app)

    def test_media_store_clip_count_is_22(self) -> None:
        store = read(MEDIA_STORE_PATH)
        self.assertRegex(store, r"const CLIP_COUNT\s*=\s*22;")
        self.assertIn("clip-22", store)
        self.assertNotIn("1..12", store)
        self.assertNotIn("clip-12", store)

    @unittest.skipUnless(shutil.which("node"), "node not available")
    def test_extract_clip_number_covers_22_and_ignores_dates(self) -> None:
        names = ["clip-22.mp4", "Clip 13.mp4", "22.mp4", "clip-23.mp4", "recording 2026-12-21.mp4", "clip-01.mp4"]
        with tempfile.TemporaryDirectory() as tmp:
            module = Path(tmp) / "media-store.mjs"
            module.write_text(read(MEDIA_STORE_PATH), encoding="utf-8")
            script = (
                f"import {{extractClipNumber as f}} from {module.as_uri()!r};"
                f"console.log(JSON.stringify({json.dumps(names)}.map((n) => f(n))));"
            )
            out = subprocess.run(
                ["node", "--input-type=module", "-e", script],
                capture_output=True, text=True, check=True,
            ).stdout
        self.assertEqual(json.loads(out), [22, 13, 22, None, None, 1])

    def test_no_hardcoded_twelve_clip_text_in_site(self) -> None:
        for path in (INDEX_PATH, APP_JS_PATH):
            text = read(path)
            self.assertNotRegex(text, r"12\s+клип", path.name)
            self.assertNotIn("clip-01..clip-12", text)

    def test_drills_offer_protocol_and_drill_clips(self) -> None:
        app = read(APP_JS_PATH)
        block = app[app.index("const DRILL_CLIPS"):app.index("const PROTOCOLS")]
        for clip_id in DRILL_PROTOCOL_CLIPS:
            self.assertIn(f'"{clip_id}"', block, f"DRILL_CLIPS missing {clip_id}")

    def test_media_store_indexeddb(self) -> None:
        store = read(MEDIA_STORE_PATH)
        self.assertIn("indexedDB", store)
        self.assertIn("zenTanTrainerMedia", store)
        for name in (
            "openMediaDB",
            "saveClipBlob",
            "getClipObjectUrl",
            "saveAudioTrackBlob",
            "getAudioTrackObjectUrl",
            "clearSavedMedia",
            "matchClipFiles",
        ):
            self.assertRegex(store, rf"export\s+(?:async\s+)?function\s+{name}\b")
        self.assertIn('"clips"', store)
        self.assertIn('"audio"', store)
        self.assertIn("revokeObjectURL", store)
        self.assertIn("createObjectURL", store)
        for source in ('"indexeddb"', '"repo"', '"missing"'):
            self.assertIn(source, store)

    def test_progress_wakelock_and_fallback(self) -> None:
        app = read(APP_JS_PATH)
        self.assertIn("localStorage", app)
        self.assertIn("zenTanTrainerProgress_v1", app)
        self.assertIn("navigator.wakeLock", app)
        self.assertRegex(app, r"""addEventListener\(\s*["']error["']""")
        self.assertIn("https://www.youtube.com/watch?v=", app)
        self.assertIn("Подключить видеофайл", app)
        self.assertIn("Gemini", app)
        self.assertIn("Освоено", app)

    def test_four_modes(self) -> None:
        combined = read(INDEX_PATH) + read(APP_JS_PATH)
        for mode in ("segments", "consolidate", "fullrun", "drills"):
            self.assertRegex(combined, rf"""data-mode=["']{mode}["']""", f"mode {mode} missing")
        for label in ("Связки", "Закрепление", "Полный прогон", "Техника"):
            self.assertIn(label, combined)
        app = read(APP_JS_PATH)
        for field in (
            "consolidation_blocks",
            "segment_ids",
            "primary_clip_id",
            "alt_clip_ids",
            "subloops",
            "umbrella_cue",
            "sleeve_body_cue",
            "counts_label",
            "from_point",
            "to_point",
            "veo_prompt",
        ):
            self.assertIn(field, app, f"app.js does not use data field {field}")
        for token in ("Протокол А", "Протокол Б", "Запрещено"):
            self.assertIn(token, app)

    def test_touch_targets_and_responsive(self) -> None:
        css = read(STYLES_PATH)
        self.assertRegex(css, r"min-height:\s*(?:4[89]|[5-9]\d)px")
        self.assertIn("@media", css)
        self.assertIn("orientation: landscape", css)

    def test_mobile_fallback_hides_empty_video(self) -> None:
        css = read(STYLES_PATH)
        start = css.index("@media (max-width: 560px)")
        block = css[start:]
        self.assertRegex(block, r"\.player\.has-fallback video\s*\{\s*display:\s*none;")
        self.assertRegex(block, r"\.player\.has-fallback \.fallback\s*\{\s*padding-top:\s*56px;")

    def test_video_playsinline_attributes(self) -> None:
        html = read(INDEX_PATH)
        tag = re.search(r"<video\b[^>]*>", html).group(0)
        self.assertRegex(tag, r"\bplaysinline\b")
        self.assertIn("webkit-playsinline", tag)

    def test_session_clip_fallback_and_wakelock_guard(self) -> None:
        app = read(APP_JS_PATH)
        self.assertIn("sessionClipUrls = new Map()", app)
        self.assertNotIn("sessionOnlyUrl", app)
        load = app[app.index("async function loadClip"):app.index("function reloadCurrentClip")]
        self.assertIn("sessionClipUrls.get(clipId)", load)
        self.assertNotIn("revokeSessionClipUrl", load)
        batch = app[app.index("async function onBatchClipsChosen"):app.index("async function onAudioChosen")]
        self.assertIn("setSessionClipUrl(clipId, file)", batch)
        self.assertIn("audio.src = URL.createObjectURL(audioCandidate)", batch)
        wake = app[app.index("async function requestWakeLock"):app.index("async function releaseWakeLock")]
        after = wake[wake.index("await navigator.wakeLock.request"):]
        self.assertRegex(after, r"if \(!run\.playing \|\| !state\.wakeLockWanted\)")
        self.assertIn("lock.release()", after)


class TestDeclutteredUi(unittest.TestCase):
    def test_media_and_prompt_controls_hidden(self) -> None:
        html = read(INDEX_PATH)
        for ident in ("openMediaBtn", "attachClipBtn", "fallbackAttachBtn", "fallbackCopyBtn"):
            match = re.search(r'<button[^>]*id="' + ident + r'"[^>]*>', html)
            self.assertIsNotNone(match, f"{ident} missing from index.html")
            tag = match.group(0)
            self.assertIn("hidden", tag, f"{ident} must be hidden")
        self.assertRegex(html, r"<dialog[^>]* hidden")
        self.assertIn("[hidden] { display: none !important; }", read(STYLES_PATH))

    def test_music_toggle_and_no_head_probe(self) -> None:
        app = read(APP_JS_PATH)
        self.assertIn("🎵 Музыка ВКЛ", app)
        self.assertIn("🎵 Музыка ВЫКЛ", app)
        self.assertIn("CUT.audio_file", app)
        self.assertIn("audio.playbackRate = state.playbackRate", app)
        store = read(MEDIA_STORE_PATH)
        body = store[store.index("export async function getClipObjectUrl"):store.index("export function releaseClipObjectUrls")]
        self.assertNotIn("probeRepoUrl(", body)


class TestPagesWorkflow(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.text = WORKFLOW_PATH.read_text(encoding="utf-8") if WORKFLOW_PATH.is_file() else ""

    def test_runs_unit_tests(self) -> None:
        self.assertIn("python -m unittest discover -s tests -v", self.text)
        self.assertIn("actions/setup-python@", self.text)

    def test_upload_and_deploy(self) -> None:
        self.assertRegex(self.text, r"actions/upload-pages-artifact@v[34]\b")
        self.assertRegex(self.text, r"path:\s*\./site\b")
        self.assertIn("actions/deploy-pages@v4", self.text)
        self.assertIn("actions/configure-pages@", self.text)

    def test_permissions(self) -> None:
        self.assertRegex(self.text, r"(?m)^permissions:")
        self.assertRegex(self.text, r"contents:\s*read")
        self.assertRegex(self.text, r"pages:\s*write")
        self.assertRegex(self.text, r"id-token:\s*write")

    def test_triggers(self) -> None:
        self.assertRegex(self.text, r"(?m)^on:")
        self.assertRegex(self.text, r"(?m)^\s+push:")
        self.assertIn("workflow_dispatch", self.text)
        self.assertRegex(self.text, r"(?m)-\s*main\s*$")
        self.assertRegex(self.text, r"(?m)-\s*feat/zen-tan-performance-pack\s*$")


class TestReadmeTrainer(unittest.TestCase):
    def test_readme_trainer_launch(self) -> None:
        text = README_PATH.read_text(encoding="utf-8")
        self.assertIn("(site/index.html)", text)
        self.assertTrue(INDEX_PATH.is_file())
        self.assertIn("python -m http.server", text)
        self.assertIn("GitHub Pages", text)
        self.assertIn(".github/workflows/deploy-pages.yml", text)


if __name__ == "__main__":
    unittest.main()
