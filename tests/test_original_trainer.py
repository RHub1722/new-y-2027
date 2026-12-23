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


if __name__ == "__main__":
    unittest.main()
