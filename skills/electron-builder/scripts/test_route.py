"""Behavioral checks for the read-only router. Run from any directory."""
import io
import json
import sys
import tempfile
import unittest
from contextlib import redirect_stdout, redirect_stderr
from pathlib import Path
from unittest.mock import patch

import route


class Routing(unittest.TestCase):
    def run_cli(self, *flags, goal="plan", error=False):
        args = ["route.py", *flags]
        if goal:
            args.extend(["--goal", goal])
        with patch.object(sys, "argv", args), redirect_stdout(io.StringIO()) as out:
            if error:
                with redirect_stderr(io.StringIO()), self.assertRaises(SystemExit) as caught:
                    route.main()
                self.assertEqual(caught.exception.code, 2)
                self.assertEqual(out.getvalue(), "")
                return
            route.main()
            data = json.loads(out.getvalue())
        self.assertEqual(data["stop_after"], goal)
        self.assertEqual(data["case"], data["branch"][:2])
        self.assertTrue((route.ROOT / data["workflow"]).is_file())
        self.assertTrue(Path(data["workflow"]).name.startswith(data["case"] + "-"))
        return data

    def test_new_product(self):
        for flags, expected in [
            ("--spec idea", "01"), ("--spec brief", "02"), ("--spec full", "03"),
            ("--ui", "04"), ("--ui --spec brief", "04"), ("--ui --spec full", "03"),
        ]:
            with self.subTest(flags=flags):
                self.assertEqual(self.run_cli(*flags.split())["branch"], expected)

    def test_existing_app_precedence_and_supplements(self):
        for flag, branch in [("--takeover", "05A"), ("--reuse", "05B"),
                             ("--feature", "06"), ("--small", "07B")]:
            for goal in ("analysis", "plan", "implementation"):
                with self.subTest(flag=flag, goal=goal):
                    data = self.run_cli("--source", flag, "--spec", "full", "--ui", goal=goal)
                    self.assertEqual(data["branch"], branch)
                    self.assertEqual(set(data["supplements"]), {
                        "references/requirements-analysis.md", "references/ui-analysis.md"})

    def test_units(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "dữ liệu.json"
            flags = ["--source", "--ui", "--unit", "INV-024", "--manifest", str(path)]
            self.run_cli(*flags, error=True)
            for obj in [[{"id": "INV-024"}], {"units": [{"unit_id": "INV-024"}]}]:
                path.write_text(json.dumps(obj), encoding="utf-8-sig")
                before = path.read_bytes()
                result = self.run_cli(*flags)
                self.assertEqual((result["branch"], result["unit"]), ("07A", "INV-024"))
                self.assertEqual(path.read_bytes(), before)
            for raw in ["{", "null", "[]", "[1]", '[{"id":"OTHER"}]',
                        '[{"unit_id":"INV-024","id":"OTHER"}]',
                        '[{"id":"INV-024"},{"id":"INV-024"}]']:
                path.write_text(raw, encoding="utf-8")
                self.run_cli(*flags, error=True)

    def test_ambiguous_or_invalid(self):
        for flags in ["", "--source", "--source --spec full", "--feature", "--reuse",
                      "--takeover --ui", "--unit INV-024", "--manifest foo --small",
                      "--small --feature --source", "--spec invalid", "--unknown",
                      "--spec idea --spec full", "--ui --goal implementation"]:
            with self.subTest(flags=flags):
                self.run_cli(*flags.split(), error=True)
        self.run_cli("--ui", goal=None, error=True)


if __name__ == "__main__":
    unittest.main()
