import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_JS_PATH = ROOT / "site" / "data" / "trainer-data.js"
TIMELINE_PATH = ROOT / "data" / "kk8ne_timeline.json"
VEO_DOC_PATH = ROOT / "performance" / "05-veo-video-prompts.md"
CLIPS_README_PATH = ROOT / "site" / "clips" / "README.md"
NOJEKYLL_PATH = ROOT / "site" / ".nojekyll"
README_PATH = ROOT / "README.md"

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
    "45-degree",
)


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

    def test_twelve_clips_with_prompts(self) -> None:
        clips = self.data["clips"]
        self.assertEqual(len(clips), 12)
        technique_ids = {t["id"] for t in self.data["techniques"]}
        for index, clip in enumerate(clips, start=1):
            num = f"{index:02d}"
            self.assertEqual(clip["id"], f"clip-{num}")
            self.assertEqual(clip["file"], f"./clips/clip-{num}.mp4")
            self.assertEqual(clip["duration_sec"], 10)
            for key in ("title", "status", "veo_prompt"):
                self.assertTrue(clip[key].strip(), f"{clip['id']} empty {key}")
            self.assertTrue(clip["techniques"])
            self.assertTrue(set(clip["techniques"]) <= technique_ids)
            prompt = clip["veo_prompt"]
            prompt_lower = prompt.lower()
            for keyword in PROMPT_KEYWORDS:
                self.assertIn(keyword, prompt_lower, f"{clip['id']} prompt missing '{keyword}'")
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
            for i in range(1, 13):
                self.assertIn(f"clip-{i:02d}", text, f"{path.name} missing clip-{i:02d}")
        veo = VEO_DOC_PATH.read_text(encoding="utf-8")
        for i in range(1, 13):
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


if __name__ == "__main__":
    unittest.main()
