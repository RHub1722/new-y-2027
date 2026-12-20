import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TIMELINE_PATH = ROOT / "data" / "kk8ne_timeline.json"
AUDIO_MAP_PATH = ROOT / "performance" / "01-audio-and-video-map.md"


def format_mm_ss_variants(seconds: int) -> tuple[str, str]:
    minutes, secs = divmod(seconds, 60)
    return (f"{minutes:02d}:{secs:02d}", f"{minutes}:{secs:02d}")


class TestTimelineAndAudio(unittest.TestCase):
    def _load_timeline(self) -> dict:
        with TIMELINE_PATH.open("r", encoding="utf-8") as fh:
            return json.load(fh)

    def test_timeline_bounds_and_cut_duration(self) -> None:
        data = self._load_timeline()
        self.assertEqual(data["video_id"], "KK8NeU12YLk")
        self.assertEqual(data["video_url"], "https://www.youtube.com/watch?v=KK8NeU12YLk")
        self.assertIn(data["video_duration_sec"], (237, 238))

        cut = data["cut"]
        self.assertIsInstance(cut["start_sec"], int)
        self.assertIsInstance(cut["end_sec"], int)
        self.assertIsInstance(cut["duration_sec"], int)
        self.assertGreaterEqual(cut["start_sec"], 0)
        self.assertLess(cut["start_sec"], cut["end_sec"])
        self.assertLessEqual(cut["end_sec"], data["video_duration_sec"])
        self.assertGreaterEqual(cut["duration_sec"], 120)
        self.assertLessEqual(cut["duration_sec"], 145)
        self.assertEqual(cut["duration_sec"], cut["end_sec"] - cut["start_sec"])
        self.assertGreater(cut["fade_in_sec"], 0)
        self.assertGreater(cut["fade_out_sec"], 0)

    def test_stage_offset_math(self) -> None:
        data = self._load_timeline()
        cut = data["cut"]
        pictures = data["pictures"]
        self.assertEqual(len(pictures), 4)
        self.assertEqual([pic["id"] for pic in pictures], [1, 2, 3, 4])
        self.assertEqual(pictures[0]["video_start_sec"], cut["start_sec"])
        self.assertEqual(pictures[-1]["video_end_sec"], cut["end_sec"])

        for idx, pic in enumerate(pictures):
            self.assertLess(pic["video_start_sec"], pic["video_end_sec"])
            self.assertEqual(pic["stage_start_sec"], pic["video_start_sec"] - cut["start_sec"])
            self.assertEqual(pic["stage_end_sec"], pic["video_end_sec"] - cut["start_sec"])
            self.assertTrue(pic["slug"])
            self.assertTrue(pic["title"])
            self.assertTrue(pic["umbrella_state"])
            if idx < len(pictures) - 1:
                self.assertEqual(pic["video_end_sec"], pictures[idx + 1]["video_start_sec"])

        cues = data["cues"]
        self.assertGreaterEqual(len(cues), 10)
        prev_video_sec = -1
        seen_ids = set()
        for cue in cues:
            self.assertNotIn(cue["cue_id"], seen_ids)
            seen_ids.add(cue["cue_id"])
            self.assertIn(cue["picture_id"], (1, 2, 3, 4))
            video_sec = cue["video_sec"]
            self.assertGreaterEqual(video_sec, prev_video_sec)
            prev_video_sec = video_sec
            self.assertGreaterEqual(video_sec, cut["start_sec"])
            self.assertLessEqual(video_sec, cut["end_sec"])
            self.assertEqual(cue["stage_sec"], video_sec - cut["start_sec"])
            self.assertTrue(cue["phonetic_ru"].strip(), f"Empty phonetic_ru in {cue['cue_id']}")
            self.assertTrue(cue["music_event"].strip())
            self.assertTrue(cue["liuyu_reference_action"].strip())

        combined_lyrics = "\n".join(cue["lyric_zh"] for cue in cues)
        for required_marker in ("唱一首水调歌头", "散不去只剩温柔", "怎叹呐"):
            self.assertIn(required_marker, combined_lyrics)

    def test_audio_map_doc_sync(self) -> None:
        data = self._load_timeline()
        cut = data["cut"]
        text = AUDIO_MAP_PATH.read_text(encoding="utf-8")

        start_variants = format_mm_ss_variants(cut["start_sec"])
        end_variants = format_mm_ss_variants(cut["end_sec"])
        self.assertTrue(
            any(variant in text for variant in start_variants),
            f"Missing cut start timestamp ({start_variants}) in audio map",
        )
        self.assertTrue(
            any(variant in text for variant in end_variants),
            f"Missing cut end timestamp ({end_variants}) in audio map",
        )

        # Every cue must have a matching clickable YouTube ?t=<sec>s link.
        base_link = "https://www.youtube.com/watch?v=KK8NeU12YLk&t="
        self.assertIn(base_link, text)
        for cue in data["cues"]:
            expected_url = f"{base_link}{cue['video_sec']}s"
            self.assertIn(
                expected_url,
                text,
                f"Missing clickable YouTube cue link {expected_url} for {cue['cue_id']}",
            )

        # Ready-to-copy ffmpeg command with afade for fade-in and fade-out.
        self.assertIn("ffmpeg", text)
        self.assertRegex(text, r"afade=t=in")
        self.assertRegex(text, r"afade=t=out")

        # Scaling / full-track note for 3:57 / 3:58.
        self.assertRegex(text, r"3:5[78]")
        self.assertRegex(text.lower(), r"(масштабир|расшир|полн)")


if __name__ == "__main__":
    unittest.main()
