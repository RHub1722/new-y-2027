import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CHECKLIST_PATH = ROOT / "performance" / "03-costume-wig-prop-checklist.md"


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


if __name__ == "__main__":
    unittest.main()
