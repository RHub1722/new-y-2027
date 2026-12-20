import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TIMELINE_PATH = ROOT / "data" / "kk8ne_timeline.json"
SCORE_PATH = ROOT / "performance" / "02-choreography-and-blocking.md"


def format_mm_ss(seconds: int) -> str:
    minutes, secs = divmod(seconds, 60)
    return f"{minutes:02d}:{secs:02d}"


def format_mm_ss_variants(seconds: int) -> tuple[str, str]:
    minutes, secs = divmod(seconds, 60)
    return (f"{minutes:02d}:{secs:02d}", f"{minutes}:{secs:02d}")


def extract_section(text: str, heading: str, level: int) -> str:
    """Return markdown content under an exact heading until the next heading of same or higher level."""
    hashes = "#" * level
    pattern = re.compile(rf"^{re.escape(hashes)}\s+{re.escape(heading)}.*$", re.MULTILINE)
    match = pattern.search(text)
    if not match:
        raise AssertionError(f"Missing heading: {hashes} {heading}")
    start = match.end()
    next_heading = re.compile(rf"^#{{1,{level}}}\s+", re.MULTILINE)
    end_match = next_heading.search(text, pos=start)
    end = end_match.start() if end_match else len(text)
    return text[start:end]


def extract_table_data_lines(section_text: str) -> list[str]:
    """Return non-header, non-separator markdown table lines."""
    lines = []
    in_table = False
    header_seen = False
    for raw_line in section_text.splitlines():
        line = raw_line.strip()
        if line.startswith("|") and line.endswith("|"):
            if not in_table:
                in_table = True
                header_seen = False
                continue
            if not header_seen and re.fullmatch(r"[\|\s:\-]+", line):
                header_seen = True
                continue
            lines.append(line)
        else:
            in_table = False
            header_seen = False
    return lines


class TestChoreographyScore(unittest.TestCase):
    def _load_timeline(self) -> dict:
        with TIMELINE_PATH.open("r", encoding="utf-8") as fh:
            return json.load(fh)

    def _load_score(self) -> str:
        return SCORE_PATH.read_text(encoding="utf-8")

    def test_choreography_timestamps_match_json(self) -> None:
        data = self._load_timeline()
        text = self._load_score()

        # All 7 technique codes T1..T7 must be defined in section 2.
        vocab_section = extract_section(text, "2. Базовый словарь из 7 безопасных приемов", level=2)
        for idx in range(1, 8):
            code = f"T{idx}"
            self.assertRegex(
                vocab_section,
                rf"(?m)(?:^|\||\*|\s|`){code}(?:`|\*|\s|—|-|:|\|)",
                f"Technique code {code} is not defined in section 2",
            )

        # All 4 pictures must exist as ### Картина 1..4 with exact JSON MM:SS bounds.
        score_section = extract_section(text, "3. Пошаговая партитура по четырем картинам", level=2)
        for pic in data["pictures"]:
            pic_heading = f"Картина {pic['id']}"
            pic_text = extract_section(score_section, pic_heading, level=3)

            for field in ("stage_start_sec", "stage_end_sec", "video_start_sec", "video_end_sec"):
                expected_mm_ss = format_mm_ss(pic[field])
                self.assertIn(
                    expected_mm_ss,
                    pic_text,
                    f"Missing {field} ({expected_mm_ss}) in ### {pic_heading}",
                )

            # Verify key table columns exist inside each picture section.
            for col in (
                "Счет / Время сцены",
                "YouTube-референс",
                "Вокальный/звуковой маркер",
                "Точка → Точка",
                "Действие зонтом",
                "Свободный рукав, корпус и взгляд",
            ):
                self.assertIn(col, pic_text, f"Missing column '{col}' in ### {pic_heading}")

        # Verify key cue timestamps appear in their corresponding picture sections.
        required_cue_secs = (6, 15, 27, 30, 40, 55, 61, 70, 76, 81, 83, 87, 90, 105, 112, 117, 125)
        for cue in data["cues"]:
            if cue["video_sec"] in required_cue_secs:
                pic_text = extract_section(score_section, f"Картина {cue['picture_id']}", level=3)
                variants = format_mm_ss_variants(cue["video_sec"])
                self.assertTrue(
                    any(variant in pic_text for variant in variants),
                    f"Missing cue timestamp {variants} ({cue['cue_id']}) in ### Картина {cue['picture_id']}",
                )

    def test_no_banned_contact_or_acrobatic_moves(self) -> None:
        text = self._load_score()

        # Core safety geometry constants must be stated in the document.
        for constant in ("15–20 см", "45°", "2–3 см"):
            self.assertIn(constant, text, f"Missing required safety value '{constant}'")

        # Ensure the banned/replacement subsection exists in section 2.
        vocab_section = extract_section(text, "2. Базовый словарь из 7 безопасных приемов", level=2)
        banned_section = extract_section(vocab_section, "Запрещено / Чем заменяем", level=3)
        self.assertIn("下腰", banned_section)
        self.assertIn("перекат", banned_section.lower())

        # Inspect ONLY choreography table data rows in section 3 (outside ### Запрещено / Чем заменяем).
        score_section = extract_section(text, "3. Пошаговая партитура по четырем картинам", level=2)
        table_rows = extract_table_data_lines(score_section)
        self.assertGreaterEqual(len(table_rows), 16, "Expected choreography rows across all 4 pictures")

        banned_phrases = (
            "перекат по плечам",
            "перекат по шее",
            "на коленях",
            "прогиб назад",
            "下腰",
            "партер",
            "веер-вейл",
            "складной веер",
            "пластиковый меч",
            "на стул",
        )
        for row in table_rows:
            row_lower = row.lower()
            for phrase in banned_phrases:
                self.assertNotIn(
                    phrase,
                    row_lower,
                    f"Banned phrase '{phrase}' found inside choreography table row: {row}",
                )

    def test_picture3_two_hand_close_window_and_dual_entry(self) -> None:
        text = self._load_score()

        # Picture 3 must specify a 4–8 count two-hand umbrella close window (T5) before T6 / облачные рукава.
        score_section = extract_section(text, "3. Пошаговая партитура по четырем картинам", level=2)
        pic3_text = extract_section(score_section, "Картина 3", level=3)
        pic3_lower = pic3_text.lower()

        self.assertRegex(pic3_lower, r"(4–8|[4-8])\s*счет")
        self.assertIn("двумя руками", pic3_lower)
        self.assertIn("T5", pic3_text)
        self.assertIn("T6", pic3_text)
        self.assertIn("облачные рукава", pic3_lower)
        self.assertLess(
            pic3_text.index("T5"),
            pic3_text.index("T6"),
            "Two-hand close (T5) must occur before closed-umbrella diagonal (T6) in Picture 3",
        )

        # Section 1 must define 4x3 m grid, all 5 marks, ASCII map + Mermaid flowchart, and both entry/exit protocols.
        stage_section = extract_section(text, "1. Схема сцены и универсальный выход/уход", level=2)
        self.assertIn("4×3 м", stage_section)
        for mark in ("C", "UL", "UR", "DL", "DR"):
            self.assertRegex(
                stage_section,
                rf"(?<![A-Za-z]){mark}(?![A-Za-z])",
                f"Missing stage mark '{mark}' in section 1",
            )
        self.assertIn("```mermaid", stage_section)
        self.assertIn("Протокол А", stage_section)
        self.assertIn("ступеньк", stage_section.lower())
        self.assertIn("Протокол Б", stage_section)
        self.assertIn("ЗТМ", stage_section)


if __name__ == "__main__":
    unittest.main()
