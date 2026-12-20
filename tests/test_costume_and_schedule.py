import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CHECKLIST_PATH = ROOT / "performance" / "03-costume-wig-prop-checklist.md"
SCHEDULE_PATH = ROOT / "performance" / "04-rehearsal-schedule-dec21-jan15.md"
README_PATH = ROOT / "README.md"


class TestCostumeChecklist(unittest.TestCase):
    def _load_checklist(self) -> str:
        return CHECKLIST_PATH.read_text(encoding="utf-8")

    def test_wig_and_tassel_clearance_checks(self) -> None:
        text = self._load_checklist()
        text_lower = text.lower()

        expected_ids = (
            [f"C{i}" for i in range(1, 6)]
            + [f"W{i}" for i in range(1, 5)]
            + [f"U{i}" for i in range(1, 5)]
        )
        for item_id in expected_ids:
            self.assertRegex(
                text,
                rf"(?m)^-\s*\[\s\]\s+\*\*{re.escape(item_id)}\*\*",
                f"Missing Markdown checkbox line for {item_id}",
            )

        required_values = (
            "2–3 см",
            "15–20 см",
            "45°",
            "4–8 счетов",
            "T1",
            "T3",
            "T5",
            "T6",
            "T7",
            "DokiDoki-SR",
            "антистатик",
            "кисточ",
        )
        for value in required_values:
            if value == value.lower():
                self.assertIn(value, text_lower, f"Missing required value '{value}'")
            else:
                self.assertIn(value, text, f"Missing required value '{value}'")

        self.assertRegex(
            text_lower,
            r"(?m)^##+\s+.*аварийная косметичка за кулисы",
            "Missing backstage emergency kit section heading",
        )


class TestScheduleAndPackage(unittest.TestCase):
    def test_schedule_holiday_buffer_and_dress_runs(self) -> None:
        text = SCHEDULE_PATH.read_text(encoding="utf-8")
        text_lower = text.lower()

        required_dates = (
            "21 декабря",
            "15 января",
            "31 декабря",
            "2 января",
        )
        for token in required_dates:
            self.assertIn(token, text_lower, f"Missing date '{token}' in schedule")

        self.assertTrue(
            "6–7 января" in text_lower or "7 января" in text_lower,
            "Missing first full-dress rehearsal deadline (6–7 января / 7 января)",
        )
        self.assertIn("8 дней", text_lower, "Missing 8-day buffer before Jan 15")

        technique_codes = [f"T{i}" for i in range(1, 8)]
        for code in technique_codes:
            self.assertRegex(
                text,
                rf"(?<![A-Za-z0-9]){re.escape(code)}(?![A-Za-z0-9])",
                f"Missing technique code {code}",
            )

        for picture_num in range(1, 5):
            self.assertRegex(
                text,
                rf"Картина\s+{picture_num}(?!\d)",
                f"Missing picture 'Картина {picture_num}'",
            )

        checklist_codes = (
            [f"C{i}" for i in range(1, 6)]
            + [f"W{i}" for i in range(1, 5)]
            + [f"U{i}" for i in range(1, 5)]
        )
        for code in checklist_codes:
            self.assertRegex(
                text,
                rf"(?<![A-Za-z0-9]){re.escape(code)}(?![A-Za-z0-9])",
                f"Missing checklist code {code}",
            )

        self.assertIn("~2,5 м", text_lower, "Missing home ceiling constraint (~2,5 м)")
        self.assertIn("45°", text, "Missing 45° umbrella working angle")

        self.assertRegex(
            text_lower,
            r"с\s+10-минутным\s+саундчеком",
            "Missing Jan 15 scenario with 10-minute soundcheck",
        )
        self.assertRegex(
            text_lower,
            r"без\s+саундчека",
            "Missing Jan 15 scenario without soundcheck",
        )

    def test_readme_links_all_files(self) -> None:
        text = README_PATH.read_text(encoding="utf-8")

        raw_links = re.findall(r"\[[^\]]+\]\(([^)]+)\)", text)
        relative_links = []
        for target in raw_links:
            cleaned = target.strip()
            if cleaned.startswith(("http://", "https://", "#")):
                continue
            path_part = cleaned.split("#", 1)[0]
            if not path_part:
                continue
            normalized = path_part.replace("\\", "/")
            if normalized.startswith("./"):
                normalized = normalized[2:]
            relative_links.append(normalized)
            full_path = ROOT / path_part
            self.assertTrue(
                full_path.exists(),
                f"Broken relative link in README.md: {target} -> {full_path}",
            )

        required_files = (
            "docs/superpowers/specs/2026-12-20-zen-tan-umbrella-performance-design.md",
            "data/kk8ne_timeline.json",
            "performance/01-audio-and-video-map.md",
            "performance/02-choreography-and-blocking.md",
            "performance/03-costume-wig-prop-checklist.md",
            "performance/04-rehearsal-schedule-dec21-jan15.md",
        )
        for req in required_files:
            self.assertIn(
                req,
                relative_links,
                f"README.md missing relative link to required file: {req}",
            )


if __name__ == "__main__":
    unittest.main()
