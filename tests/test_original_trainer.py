import json
import re
import shutil
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA_JS = ROOT / "site" / "original" / "data" / "original-trainer-data.js"
MAIN_MP4 = ROOT / "site" / "original" / "media" / "zen-tan-part2-126s.mp4"
BONUS_MP4 = ROOT / "site" / "original" / "media" / "zen-tan-bonus-chorus1-31s.mp4"

PREFIX = "export const ORIGINAL_TRAINER_DATA = "
EXPECTED_SEGMENTS = [
    ("1.1", 0, 14), ("1.2", 14, 30), ("2.1", 30, 43), ("2.2", 43, 62),
    ("3.1", 62, 78), ("3.2", 78, 94), ("4.1", 94, 110), ("4.2", 110, 126),
]
EXPECTED_BLOCKS = {
    "pic-1": (0, 30), "pic-2": (30, 62), "pic-3": (62, 94), "pic-4": (94, 126),
    "half-1": (0, 62), "half-2": (62, 126),
}


def load_data():
    text = DATA_JS.read_text(encoding="utf-8")
    assert text.startswith(PREFIX), "dataset must start with the export prefix"
    body = text.rstrip()
    assert body.endswith(";"), "dataset must end with ';'"
    return text, json.loads(body[len(PREFIX):-1])


def probe(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-print_format", "json",
         "-show_streams", "-show_format", str(path)],
        capture_output=True, text=True, check=True,
    ).stdout
    return json.loads(out)


class TestOriginalDatasetAndMedia(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.text, cls.data = load_data()
        cls.segments = {s["id"]: s for s in cls.data["segments"]}

    def test_prefix_suffix_and_no_root_relative_paths(self):
        self.assertTrue(self.text.startswith(PREFIX))
        self.assertTrue(self.text.rstrip().endswith(";"))
        self.assertIsNone(re.search(r"""["'(]/(media|original)/""", self.text))
        self.assertNotIn('"/media/', self.text)
        self.assertNotIn('"/original/', self.text)

    def test_cut(self):
        cut = self.data["cut"]
        self.assertEqual(cut["start_sec"], 0)
        self.assertEqual(cut["end_sec"], 126)
        self.assertEqual(cut["duration_sec"], 126)
        self.assertEqual(cut["orig_offset_sec"], 112)
        self.assertEqual(cut["orig_start_label"], "01:52")
        self.assertEqual(cut["orig_end_label"], "03:58")
        self.assertEqual(cut["video_file"], "./media/zen-tan-part2-126s.mp4")
        self.assertEqual(cut["youtube_id"], "KK8NeU12YLk")

    def test_bonus_clips(self):
        clips = self.data["bonus_clips"]
        self.assertEqual(len(clips), 1)
        c = clips[0]
        self.assertEqual(c["id"], "bonus-chorus1")
        self.assertEqual(c["file"], "./media/zen-tan-bonus-chorus1-31s.mp4")
        self.assertEqual(c["orig_offset_sec"], 81)
        self.assertEqual(c["duration_sec"], 31)
        loops = [(l["id"], l["start_sec"], l["end_sec"]) for l in c["subloops"]]
        self.assertEqual(loops, [("bonus-1A", 0, 14), ("bonus-1B", 14, 31)])

    def test_stage_points_and_techniques(self):
        pts = self.data["stage_points"]
        self.assertEqual(set(pts), {"C", "UL", "UR", "DL", "DR"})
        for p in pts.values():
            self.assertTrue({"x", "y", "label"} <= set(p))
        techs = self.data["techniques"]
        self.assertEqual([t["id"] for t in techs], [f"T{i}" for i in range(1, 8)])
        for t in techs:
            self.assertTrue(t["title"] and t["summary"])

    def test_pictures(self):
        pics = self.data["pictures"]
        self.assertEqual([p["id"] for p in pics], [1, 2, 3, 4])
        self.assertEqual([(p["start_sec"], p["end_sec"]) for p in pics],
                         [(0, 30), (30, 62), (62, 94), (94, 126)])

    def test_segments(self):
        segs = self.data["segments"]
        self.assertEqual([(s["id"], s["start_sec"], s["end_sec"]) for s in segs],
                         EXPECTED_SEGMENTS)
        for prev, nxt in zip(segs, segs[1:]):
            self.assertEqual(prev["end_sec"], nxt["start_sec"])
        for s in segs:
            self.assertEqual(s["orig_start_sec"], 112 + s["start_sec"])
            self.assertEqual(s["orig_end_sec"], 112 + s["end_sec"])
            for k in ("title", "liuyu_action", "umbrella_cue", "sleeve_body_cue",
                      "safety_note", "counts_label"):
                self.assertTrue(str(s.get(k, "")).strip(), f"{s['id']}.{k} empty")
            self.assertIn(s["from_point"], self.data["stage_points"])
            self.assertIn(s["to_point"], self.data["stage_points"])
            self.assertTrue(s["techniques"])
            for t in s["techniques"]:
                self.assertIn(t, {x["id"] for x in self.data["techniques"]})

    def test_subloops(self):
        s22 = self.segments["2.2"]
        self.assertEqual([(l["id"], l["start_sec"], l["end_sec"]) for l in s22["subloops"]],
                         [("2.2A", 43, 52), ("2.2B", 52, 62)])
        for sid, s in self.segments.items():
            if sid != "2.2":
                self.assertEqual(s["subloops"], [])

    def test_safety_notes(self):
        n22 = self.segments["2.2"]["safety_note"]
        self.assertIn("02:47", n22)
        self.assertRegex(n22, r"НЕ закрыва|не закрыва")
        n42 = self.segments["4.2"]["safety_note"]
        self.assertIn("15–20 см", n42)
        self.assertIn("03:51–03:58", n42)
        n32 = self.segments["3.2"]["safety_note"]
        self.assertNotIn("не выше линии лба", n32)
        self.assertIn("15–20 см", n32)

    def test_consolidation_blocks(self):
        blocks = {b["id"]: b for b in self.data["consolidation_blocks"]}
        self.assertEqual({k: (b["start_sec"], b["end_sec"]) for k, b in blocks.items()},
                         EXPECTED_BLOCKS)
        for b in blocks.values():
            segs = [self.segments[i] for i in b["segment_ids"]]
            self.assertEqual(segs[0]["start_sec"], b["start_sec"])
            self.assertEqual(segs[-1]["end_sec"], b["end_sec"])
            for prev, nxt in zip(segs, segs[1:]):
                self.assertEqual(prev["end_sec"], nxt["start_sec"])

    def test_media_exist_and_size(self):
        self.assertTrue(MAIN_MP4.is_file())
        self.assertTrue(BONUS_MP4.is_file())
        self.assertTrue(5_000_000 < MAIN_MP4.stat().st_size < 75_000_000)
        self.assertTrue(1_500_000 < BONUS_MP4.stat().st_size < 25_000_000)

    @unittest.skipUnless(shutil.which("ffprobe"), "ffprobe not installed")
    def test_media_streams(self):
        for path, lo, hi in ((MAIN_MP4, 124.5, 127.0), (BONUS_MP4, 30.0, 32.0)):
            info = probe(path)
            video = next(s for s in info["streams"] if s["codec_type"] == "video")
            audio = next(s for s in info["streams"] if s["codec_type"] == "audio")
            self.assertEqual(video["codec_name"], "h264")
            self.assertEqual(audio["codec_name"], "aac")
            self.assertEqual((video["width"], video["height"]), (1920, 1080))
            self.assertTrue(lo <= float(info["format"]["duration"]) <= hi)


ORIG_DIR = ROOT / "site" / "original"
INDEX_HTML = ORIG_DIR / "index.html"
STYLES_CSS = ORIG_DIR / "styles.css"
APP_JS = ORIG_DIR / "js" / "app.js"
README = ROOT / "README.md"
SPEC_REL = "docs/superpowers/specs/2026-12-23-zen-tan-original-video-trainer-design.md"
BASE_COMMIT = "2bf33bb"

ROOT_RELATIVE_PATTERNS = [
    r'href="/', r'src="/', r'action="/', r'poster="/', r"url\(\s*['\"]?/",
    r'from\s+"/', r"from\s+'/", r"""import\(\s*["']/""", r"""import\s+["']/""",
    r"""["']/(?:original|media|data|js|styles\.css|index\.html)\b""",
]


def git(*args):
    return subprocess.run(["git", "-C", str(ROOT), *args],
                          capture_output=True, text=True)


def read_or_empty(path):
    return path.read_text(encoding="utf-8") if path.is_file() else ""


class TestOriginalTrainerApp(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = read_or_empty(INDEX_HTML)
        cls.css = read_or_empty(STYLES_CSS)
        cls.js = read_or_empty(APP_JS)
        cls.data_js = read_or_empty(DATA_JS)

    def test_files_exist(self):
        for p in (INDEX_HTML, STYLES_CSS, APP_JS):
            self.assertTrue(p.is_file(), f"{p} missing")

    def test_no_root_relative_urls(self):
        for p in (INDEX_HTML, STYLES_CSS, APP_JS, DATA_JS):
            self.assertTrue(p.is_file(), f"{p} missing")
            text = p.read_text(encoding="utf-8")
            for pat in ROOT_RELATIVE_PATTERNS:
                self.assertIsNone(re.search(pat, text), f"{p.name}: root-relative match {pat}")

    def test_relative_refs_resolve(self):
        refs = re.findall(r'(?:href|src)="(\.{1,2}/[^"#?]*)', self.html)
        self.assertTrue(refs)
        for ref in refs:
            target = (ORIG_DIR / ref).resolve()
            if ref.endswith("/"):
                target = target / "index.html"
            self.assertTrue(target.is_file(), f"index.html ref {ref} -> {target}")
        self.assertIn('href="../"', self.html)
        imports = re.findall(r"""from\s+["'](\.{1,2}/[^"']+)["']""", self.js)
        self.assertTrue(imports)
        for ref in imports:
            self.assertTrue((APP_JS.parent / ref).resolve().is_file(), f"app.js import {ref}")

    def test_no_upload_or_gemini_clutter(self):
        for p in (INDEX_HTML, STYLES_CSS, APP_JS, DATA_JS):
            text = read_or_empty(p)
            self.assertTrue(text, f"{p.name} missing")
            for word in ("indexedDB", "zenTanTrainerMedia", "veo_prompt", "Gemini", 'type="file"'):
                self.assertNotIn(word, text, f"{p.name} contains {word}")

    def test_isolated_local_storage_keys(self):
        self.assertIn("zenTanOriginalProgress_v1", self.js)
        self.assertIn("zenTanOriginalSettings_v1", self.js)
        self.assertNotIn("zenTanTrainerProgress_v1", self.js)
        self.assertNotIn("zenTanTrainerSettings_v1", self.js)

    def test_css_mirror_zoom_touch_and_media_queries(self):
        css = re.sub(r"\s+", " ", self.css)
        self.assertRegex(css, r"\.is-mirrored\s*\{[^}]*scaleX\(-1\)")
        self.assertRegex(css, r"\.is-zoomed\s*\{[^}]*scale\(1\.38\)")
        self.assertRegex(css, r"\.is-mirrored\.is-zoomed\s*\{[^}]*scale\(-1\.38, 1\.38\)")
        self.assertRegex(self.css, r"--tap:\s*52px")
        self.assertIn("min-height: var(--tap)", self.css)
        self.assertRegex(self.css, r"@media[^{]*orientation:\s*landscape")
        self.assertRegex(self.css, r"@media[^{]*max-width")

    def test_video_element(self):
        m = re.search(r"<video\b[^>]*>", self.html)
        self.assertIsNotNone(m)
        tag = m.group(0)
        for needle in ("playsinline", "webkit-playsinline", 'class="is-mirrored"',
                       'src="./media/zen-tan-part2-126s.mp4"'):
            self.assertIn(needle, tag)

    def test_html_controls(self):
        for mode in ("segments", "consolidate", "fullrun", "drills"):
            self.assertIn(f'data-mode="{mode}"', self.html)
        for sp in ("0.5", "0.75", "1"):
            self.assertIn(f'data-speed="{sp}"', self.html)
        for cd in ("0", "3", "5"):
            self.assertIn(f'data-countdown="{cd}"', self.html)
        for needle in ("🔍 Крупно", "Концертный оригинал Лю Юя · 01:52–03:58",
                       "0 / 8 связок освоено", "← Версия 1 (ИИ-клипы)", "4×3 м"):
            self.assertIn(needle, self.html)

    def test_app_js_features(self):
        js = self.js
        for needle in (
            "ORIGINAL_TRAINER_DATA", "../data/original-trainer-data.js",
            "isMirrored: true", "isZoomed", "AudioContext", "navigator.wakeLock",
            "!run.playing || !state.wakeLockWanted", "NotAllowedError",
            "video.muted", "state.soundOn", "primingToken", "requestAnimationFrame",
            "loadedmetadata", "bonus_clips", "CUT.video_file", "activeMediaFile",
            "Ориг.", "Протокол А", "Протокол Б", "Запрещено", "Чем заменяем",
            "visibilitychange", 'addEventListener("error"', "wasMuted",
            "Браузер заблокировал звук — нажмите «🎵 Звук», чтобы включить",
        ):
            self.assertIn(needle, js)
        for needle in ("resumeAt", "wakeLockPending", "run.seeking = false",
                       'video.addEventListener("pause"', "document.hidden && run.playing",
                       "if (token !== primingToken) return false;",
                       "01:59–02:06"):
            self.assertIn(needle, js)
        self.assertRegex(re.sub(r"\s+", " ", self.css),
                         r"\.stage-frame video\s*\{[^}]*transform-origin:\s*50% 44%")
        for mode in ("segments", "consolidate", "fullrun", "drills"):
            self.assertIn(f'"{mode}"', js)
        for p in ("C", "UL", "UR", "DL", "DR"):
            self.assertIn(f'"{p}"', self.data_js)

    def test_readme_links_original_trainer(self):
        text = README.read_text(encoding="utf-8")
        for needle in (SPEC_REL, "site/original/index.html",
                       "https://rhub1722.github.io/new-y-2027/original/"):
            self.assertIn(needle, text)

    def test_existing_trainer_files_untouched(self):
        if shutil.which("git") is None:
            self.skipTest("git not installed")
        if git("cat-file", "-e", f"{BASE_COMMIT}^{{commit}}").returncode != 0:
            self.skipTest(f"commit {BASE_COMMIT} unavailable (shallow clone?)")
        changed = git("diff", "--name-only", BASE_COMMIT).stdout.split()
        for name in changed:
            if name.startswith("site/") and not name.startswith("site/original/"):
                self.fail(f"existing trainer file modified: {name}")
            self.assertNotEqual(name, "tests/test_trainer_and_pages.py")


if __name__ == "__main__":
    unittest.main()
