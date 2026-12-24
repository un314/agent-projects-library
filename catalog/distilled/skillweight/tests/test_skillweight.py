"""Unit and end-to-end tests for skillweight (stdlib unittest only)."""

import io
import json
import os
import sys
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

import skillweight as sw  # noqa: E402

GOOD_DESC = (
    "Turn a folder of notes into a weekly report. Use when the user asks for a weekly "
    "report or a progress summary."
)


def make_skill(base: Path, dirname: str, frontmatter: str = None, body: str = "# Steps\n\n1. Do the thing.\n", extras=None):
    skill_dir = base / dirname
    skill_dir.mkdir(parents=True, exist_ok=True)
    if frontmatter is None:
        frontmatter = "name: %s\ndescription: %s\n" % (dirname, GOOD_DESC)
    text = "---\n" + frontmatter + "---\n\n" + body
    (skill_dir / "SKILL.md").write_text(text, encoding="utf-8")
    for rel, content in (extras or {}).items():
        target = skill_dir / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(content, encoding="utf-8")
    return skill_dir


def codes(skill):
    return [f.code for f in skill.findings]


def run_cli(argv):
    out, err = io.StringIO(), io.StringIO()
    with redirect_stdout(out), redirect_stderr(err):
        code = sw.main(argv)
    return code, out.getvalue(), err.getvalue()


class TokenEstimateTests(unittest.TestCase):
    def test_empty(self):
        self.assertEqual(sw.estimate_tokens(""), 0)

    def test_english_about_four_chars_per_token(self):
        self.assertEqual(sw.estimate_tokens("abcd"), 1)
        self.assertEqual(sw.estimate_tokens("a" * 40), 10)

    def test_korean_one_char_per_token(self):
        self.assertEqual(sw.estimate_tokens("한글"), 2)
        self.assertEqual(sw.estimate_tokens("가" * 30), 30)

    def test_whitespace_ignored(self):
        self.assertEqual(sw.estimate_tokens("a b c d"), 1)

    def test_mixed(self):
        self.assertEqual(sw.estimate_tokens("한글 abcdefgh"), 4)


class FrontmatterTests(unittest.TestCase):
    def test_missing(self):
        fm, body, err = sw.split_frontmatter("# Title\n")
        self.assertIsNone(fm)
        self.assertEqual(err, "missing")
        self.assertEqual(body, ["# Title"])

    def test_unclosed(self):
        fm, body, err = sw.split_frontmatter("---\nname: x\n")
        self.assertIsNone(fm)
        self.assertEqual(err, "unclosed")

    def test_ok(self):
        fm, body, err = sw.split_frontmatter("---\nname: x\n---\n\nhello\n")
        self.assertIsNone(err)
        self.assertEqual(fm, ["name: x"])
        self.assertEqual(body, ["", "hello"])

    def test_bom_and_leading_blank(self):
        fm, body, err = sw.split_frontmatter("\ufeff\n---\nname: x\n---\nbody")
        self.assertIsNone(err)
        self.assertEqual(fm, ["name: x"])

    def test_scalar_comment_and_quotes(self):
        data, errors = sw.parse_frontmatter(
            ["name: \"my-skill\" # trailing", "license: 'MIT'", "compatibility: Needs git"]
        )
        self.assertEqual(errors, [])
        self.assertEqual(data["name"], "my-skill")
        self.assertEqual(data["license"], "MIT")
        self.assertEqual(data["compatibility"], "Needs git")

    def test_plain_value_comment_trimmed(self):
        # YAML: " #" starts a comment in a plain scalar; quote a value to keep the hash.
        data, errors = sw.parse_frontmatter(["name: my-skill", "description: uses issue #42 formatting"])
        self.assertEqual(errors, [])
        self.assertEqual(data["description"], "uses issue")
        data, _ = sw.parse_frontmatter(['description: "uses issue #42 formatting"'])
        self.assertEqual(data["description"], "uses issue #42 formatting")

    def test_block_literal(self):
        data, errors = sw.parse_frontmatter(
            ["description: |", "  line one", "  line two", "", "name: my-skill"]
        )
        self.assertEqual(errors, [])
        self.assertEqual(data["description"], "line one\nline two")
        self.assertEqual(data["name"], "my-skill")

    def test_block_folded_chomp(self):
        data, errors = sw.parse_frontmatter(
            ["description: >-", "  one", "  two", "", "  three", "name: my-skill"]
        )
        self.assertEqual(errors, [])
        self.assertEqual(data["description"], "one two\nthree")

    def test_metadata_map(self):
        data, errors = sw.parse_frontmatter(
            ["name: my-skill", "metadata:", "  author: example", "  version: \"1.0\""]
        )
        self.assertEqual(errors, [])
        self.assertEqual(data["metadata"], {"author": "example", "version": "1.0"})

    def test_unknown_nested_list(self):
        data, errors = sw.parse_frontmatter(["name: my-skill", "tags:", "  - a", "  - b"])
        self.assertEqual(errors, [])
        self.assertEqual(data["tags"], ["a", "b"])

    def test_syntax_error_no_colon(self):
        data, errors = sw.parse_frontmatter(["name: my-skill", "just some text"])
        self.assertEqual(len(errors), 1)
        self.assertIn("expected 'key: value'", errors[0])

    def test_syntax_error_indentation(self):
        data, errors = sw.parse_frontmatter(["  name: my-skill"])
        self.assertEqual(len(errors), 1)
        self.assertIn("unexpected indentation", errors[0])

    def test_empty_key(self):
        data, errors = sw.parse_frontmatter([": value"])
        self.assertEqual(len(errors), 1)

    def test_empty_value_is_none(self):
        data, errors = sw.parse_frontmatter(["name: my-skill", "license:"])
        self.assertEqual(errors, [])
        self.assertIsNone(data["license"])


class SkillValidationTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.base = Path(self.tmp.name)

    def tearDown(self):
        self.tmp.cleanup()

    def analyse(self, dirname="my-skill", frontmatter=None, body="# Steps\n\n1. Do it.\n", extras=None):
        skill_dir = make_skill(self.base, dirname, frontmatter, body, extras)
        return sw.analyse_skill(skill_dir / "SKILL.md")

    def test_valid_skill_passes(self):
        skill = self.analyse()
        self.assertEqual(skill.status, "PASS", codes(skill))
        self.assertEqual(skill.name, "my-skill")
        self.assertGreater(skill.meta_tokens, 0)
        self.assertGreater(skill.body_tokens, 0)

    def test_missing_frontmatter(self):
        skill_dir = self.base / "my-skill"
        skill_dir.mkdir()
        (skill_dir / "SKILL.md").write_text("# no frontmatter\n", encoding="utf-8")
        skill = sw.analyse_skill(skill_dir / "SKILL.md")
        self.assertEqual(skill.status, "ERROR")
        self.assertIn("E001", codes(skill))

    def test_unclosed_frontmatter(self):
        skill_dir = self.base / "my-skill"
        skill_dir.mkdir()
        (skill_dir / "SKILL.md").write_text("---\nname: my-skill\n", encoding="utf-8")
        skill = sw.analyse_skill(skill_dir / "SKILL.md")
        self.assertIn("E002", codes(skill))

    def test_missing_name(self):
        skill = self.analyse(frontmatter="description: %s\n" % GOOD_DESC)
        self.assertIn("E010", codes(skill))

    def test_missing_description(self):
        skill = self.analyse(frontmatter="name: my-skill\n")
        self.assertIn("E020", codes(skill))

    def test_name_uppercase(self):
        skill = self.analyse("My-Skill", frontmatter="name: My-Skill\ndescription: %s\n" % GOOD_DESC)
        self.assertIn("E012", codes(skill))

    def test_name_leading_hyphen(self):
        skill = self.analyse("-my-skill", frontmatter="name: -my-skill\ndescription: %s\n" % GOOD_DESC)
        self.assertIn("E013", codes(skill))

    def test_name_double_hyphen(self):
        skill = self.analyse("my--skill", frontmatter="name: my--skill\ndescription: %s\n" % GOOD_DESC)
        self.assertIn("E014", codes(skill))

    def test_name_too_long(self):
        name = "a" * 65
        skill = self.analyse(name, frontmatter="name: %s\ndescription: %s\n" % (name, GOOD_DESC))
        self.assertIn("E011", codes(skill))

    def test_name_directory_mismatch(self):
        skill = self.analyse("other-dir", frontmatter="name: my-skill\ndescription: %s\n" % GOOD_DESC)
        self.assertIn("E015", codes(skill))

    def test_description_too_long(self):
        desc = "Use when " + "x" * 1020
        skill = self.analyse(frontmatter="name: my-skill\ndescription: %s\n" % desc)
        self.assertIn("E021", codes(skill))

    def test_description_short_warns(self):
        skill = self.analyse(frontmatter="name: my-skill\ndescription: Helps with notes. Use when asked.\n")
        self.assertIn("W030", codes(skill))

    def test_description_without_trigger_cue(self):
        desc = "Turns folders of notes into a structured report for the weekly meeting."
        skill = self.analyse(frontmatter="name: my-skill\ndescription: %s\n" % desc)
        self.assertIn("W031", codes(skill))

    def test_multilingual_trigger_cue_accepted(self):
        desc = "메모 폴더를 주간 보고서로 정리합니다. 사용할 때: 주간 보고가 필요할 경우."
        skill = self.analyse(frontmatter="name: my-skill\ndescription: %s\n" % desc)
        self.assertNotIn("W031", codes(skill))

    def test_compatibility_too_long(self):
        skill = self.analyse(
            frontmatter="name: my-skill\ndescription: %s\ncompatibility: %s\n" % (GOOD_DESC, "x" * 501)
        )
        self.assertIn("E022", codes(skill))

    def test_metadata_must_be_string_map(self):
        skill = self.analyse(
            frontmatter="name: my-skill\ndescription: %s\nmetadata:\n  - a\n  - b\n" % GOOD_DESC
        )
        self.assertIn("E023", codes(skill))

    def test_metadata_nested_value_rejected(self):
        skill = self.analyse(
            frontmatter="name: my-skill\ndescription: %s\nmetadata:\n  nested:\n    key: value\n" % GOOD_DESC
        )
        # nested map is flattened as a string key; value is None -> not a string
        self.assertIn("E023", codes(skill))

    def test_allowed_tools_must_be_string(self):
        skill = self.analyse(
            frontmatter="name: my-skill\ndescription: %s\nallowed-tools:\n  - Bash\n" % GOOD_DESC
        )
        self.assertIn("E024", codes(skill))

    def test_allowed_tools_string_ok(self):
        skill = self.analyse(
            frontmatter="name: my-skill\ndescription: %s\nallowed-tools: Bash(git:*) Read\n" % GOOD_DESC
        )
        self.assertEqual(skill.status, "PASS", codes(skill))

    def test_unknown_field_warns(self):
        skill = self.analyse(frontmatter="name: my-skill\ndescription: %s\nfoo: bar\n" % GOOD_DESC)
        self.assertIn("W054", codes(skill))

    def test_body_over_500_lines(self):
        body = "\n".join("line %d" % i for i in range(501))
        skill = self.analyse(body=body)
        self.assertIn("W040", codes(skill))

    def test_body_over_5000_tokens(self):
        body = " ".join(["word"] * 6000)  # ~6000 tokens
        skill = self.analyse(body=body)
        self.assertIn("W041", codes(skill))

    def test_empty_body_warns(self):
        skill = self.analyse(body="")
        self.assertIn("W042", codes(skill))

    def test_missing_reference(self):
        skill = self.analyse(body="# Steps\n\nRun `scripts/missing.py` first.\n")
        self.assertIn("W050", codes(skill))

    def test_existing_reference_ok(self):
        skill = self.analyse(
            body="# Steps\n\nRun `scripts/run.py` first.\n",
            extras={"scripts/run.py": "print('ok')\n"},
        )
        self.assertNotIn("W050", codes(skill))
        self.assertEqual(skill.referenced_files, ["scripts/run.py"])

    def test_markdown_link_reference(self):
        skill = self.analyse(
            body="# Steps\n\nSee [the guide](references/guide.md) for details.\n",
            extras={"references/guide.md": "# guide\n"},
        )
        self.assertNotIn("W050", codes(skill))
        self.assertIn("references/guide.md", skill.referenced_files)

    def test_reference_too_deep(self):
        skill = self.analyse(
            body="# Steps\n\nSee `references/sub/deep.md`.\n",
            extras={"references/sub/deep.md": "deep\n"},
        )
        self.assertIn("W051", codes(skill))

    def test_urls_and_anchors_ignored(self):
        skill = self.analyse(
            body="# Steps\n\nSee [docs](https://example.com/a.md) and [here](#steps).\n"
        )
        self.assertNotIn("W050", codes(skill))

    def test_unreadable_file(self):
        skill_dir = self.base / "bin-skill"
        skill_dir.mkdir()
        (skill_dir / "SKILL.md").write_bytes(b"\xff\xfe\x00bad")
        skill = sw.analyse_skill(skill_dir / "SKILL.md")
        self.assertIn("E000", codes(skill))


class CrossCheckTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.base = Path(self.tmp.name)

    def tearDown(self):
        self.tmp.cleanup()

    def report(self, **kwargs):
        report, problems = sw.build_report([str(self.base)], **kwargs)
        self.assertEqual(problems, [])
        return report

    def test_overlap_detected(self):
        desc_a = "Write release notes from git history. Use when the user asks for release notes."
        desc_b = "Write release notes from git commit history and tag notes. Use when the user asks for release notes or a changelog."
        make_skill(self.base, "alpha", "name: alpha\ndescription: %s\n" % desc_a)
        make_skill(self.base, "beta", "name: beta\ndescription: %s\n" % desc_b)
        report = self.report()
        found = {s.name: codes(s) for s in report.skills}
        self.assertIn("W052", found["alpha"])
        self.assertIn("W052", found["beta"])

    def test_unrelated_descriptions_no_overlap(self):
        make_skill(
            self.base,
            "alpha",
            "name: alpha\ndescription: Export invoices to PDF. Use when the user asks for an invoice PDF.\n",
        )
        make_skill(
            self.base,
            "beta",
            "name: beta\ndescription: Plan a vegetable garden by season. Use when the user asks for planting dates.\n",
        )
        report = self.report()
        self.assertNotIn("W052", codes(report.skills[0]))

    def test_overlap_can_be_disabled(self):
        desc = "Write release notes from git history. Use when the user asks for release notes."
        make_skill(self.base, "alpha", "name: alpha\ndescription: %s\n" % desc)
        make_skill(self.base, "beta", "name: beta\ndescription: %s\n" % desc)
        report = self.report(overlap_threshold=0.0)
        self.assertNotIn("W052", codes(report.skills[0]))

    def test_duplicate_name(self):
        make_skill(self.base, "alpha", "name: alpha\ndescription: %s\n" % GOOD_DESC)
        make_skill(self.base, "alpha-copy", "name: alpha\ndescription: %s\n" % GOOD_DESC)
        report = self.report(overlap_threshold=0.0)
        self.assertIn("W053", codes(report.skills[0]))
        self.assertIn("W053", codes(report.skills[1]))

    def test_budget_warning(self):
        make_skill(self.base, "alpha", "name: alpha\ndescription: %s\n" % GOOD_DESC)
        report = self.report(budget=10)
        self.assertIn("W060", [f.code for f in report.global_findings])

    def test_budget_zero_disables(self):
        make_skill(self.base, "alpha", "name: alpha\ndescription: %s\n" % GOOD_DESC)
        report = self.report(budget=0)
        self.assertNotIn("W060", [f.code for f in report.global_findings])

    def test_discovery_skips_node_modules(self):
        make_skill(self.base, "alpha", "name: alpha\ndescription: %s\n" % GOOD_DESC)
        make_skill(self.base / "node_modules", "hidden", "name: hidden\ndescription: %s\n" % GOOD_DESC)
        report = self.report()
        self.assertEqual(len(report.skills), 1)

    def test_discovery_single_file(self):
        skill_dir = make_skill(self.base, "alpha", "name: alpha\ndescription: %s\n" % GOOD_DESC)
        report, problems = sw.build_report([str(skill_dir / "SKILL.md")])
        self.assertEqual(problems, [])
        self.assertEqual(len(report.skills), 1)

    def test_missing_path_is_problem(self):
        report, problems = sw.build_report([str(self.base / "nope")])
        self.assertIsNone(report)
        self.assertEqual(len(problems), 1)

    def test_not_skill_file_is_problem(self):
        other = self.base / "README.md"
        other.write_text("hi", encoding="utf-8")
        report, problems = sw.build_report([str(other)])
        self.assertIsNone(report)
        self.assertIn("not a SKILL.md", problems[0])

    def test_empty_directory_no_skills(self):
        report, problems = sw.build_report([str(self.base)])
        self.assertEqual(problems, [])
        self.assertEqual(report.skills, [])


class CliTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.base = Path(self.tmp.name)

    def tearDown(self):
        self.tmp.cleanup()

    def test_clean_skill_exit_zero(self):
        make_skill(self.base, "alpha", "name: alpha\ndescription: %s\n" % GOOD_DESC)
        code, out, err = run_cli([str(self.base), "--no-color"] if False else [str(self.base)])
        self.assertEqual(code, 0, out + err)
        self.assertIn("1 skill", out)
        self.assertIn("PASS", out)

    def test_error_exit_one(self):
        make_skill(self.base, "alpha", "description: %s\n" % GOOD_DESC)
        code, out, _ = run_cli([str(self.base)])
        self.assertEqual(code, 1)
        self.assertIn("E010", out)

    def test_strict_turns_warnings_into_exit_one(self):
        make_skill(self.base, "alpha", frontmatter="name: alpha\ndescription: Helps with notes. Use when asked.\n")
        code, out, _ = run_cli([str(self.base)])
        self.assertEqual(code, 0)
        self.assertIn("W030", out)
        code, _, _ = run_cli([str(self.base), "--strict"])
        self.assertEqual(code, 1)

    def test_json_output(self):
        make_skill(self.base, "alpha", "name: alpha\ndescription: %s\n" % GOOD_DESC)
        code, out, _ = run_cli([str(self.base), "--json"])
        self.assertEqual(code, 0)
        payload = json.loads(out)
        self.assertEqual(payload["version"], sw.__version__)
        self.assertEqual(payload["summary"]["skill_count"], 1)
        self.assertEqual(payload["skills"][0]["name"], "alpha")
        self.assertIn("findings", payload["skills"][0])

    def test_missing_path_exit_two(self):
        code, _, err = run_cli([str(self.base / "missing")])
        self.assertEqual(code, 2)
        self.assertIn("does not exist", err)

    def test_no_skills_exit_one(self):
        code, _, err = run_cli([str(self.base)])
        self.assertEqual(code, 1)
        self.assertIn("no SKILL.md", err)

    def test_bad_overlap_rejected(self):
        with self.assertRaises(SystemExit) as ctx:
            run_cli([str(self.base), "--overlap", "1.5"])
        self.assertEqual(ctx.exception.code, 2)

    def test_bad_budget_rejected(self):
        with self.assertRaises(SystemExit) as ctx:
            run_cli([str(self.base), "--budget", "-1"])
        self.assertEqual(ctx.exception.code, 2)

    def test_color_always_contains_ansi(self):
        make_skill(self.base, "alpha", "name: alpha\ndescription: %s\n" % GOOD_DESC)
        code, out, _ = run_cli([str(self.base), "--color", "always"])
        self.assertEqual(code, 0)
        self.assertIn("\x1b[", out)

    def test_color_never_has_no_ansi(self):
        make_skill(self.base, "alpha", "name: alpha\ndescription: %s\n" % GOOD_DESC)
        code, out, _ = run_cli([str(self.base), "--color", "never"])
        self.assertNotIn("\x1b[", out)


class ExampleTests(unittest.TestCase):
    def test_examples_report(self):
        report, problems = sw.build_report([str(ROOT / "examples" / "skills")])
        self.assertEqual(problems, [])
        self.assertEqual(len(report.skills), 3)
        by_name = {s.name: s for s in report.skills}
        self.assertEqual(by_name["weekly-report"].status, "PASS")
        self.assertIn("W052", codes(by_name["changelog-writer"]))
        self.assertIn("W052", codes(by_name["release-notes"]))
        # referenced example files exist
        self.assertIn("scripts/collect_commits.py", by_name["changelog-writer"].referenced_files)
        self.assertIn("references/style-guide.md", by_name["release-notes"].referenced_files)
        self.assertIn("references/metrics.md", by_name["weekly-report"].referenced_files)

    def test_examples_cli_json(self):
        code, out, _ = run_cli([str(ROOT / "examples" / "skills"), "--json"])
        self.assertEqual(code, 0)
        payload = json.loads(out)
        self.assertEqual(payload["summary"]["skill_count"], 3)
        self.assertEqual(payload["summary"]["errors"], 0)
        self.assertEqual(payload["summary"]["warnings"], 2)

    def test_examples_strict_fails_on_overlap(self):
        code, out, _ = run_cli([str(ROOT / "examples" / "skills"), "--strict"])
        self.assertEqual(code, 1)

    def test_json_serializable(self):
        report, _ = sw.build_report([str(ROOT / "examples" / "skills")])
        json.dumps(report.to_dict(), ensure_ascii=False)


if __name__ == "__main__":
    unittest.main(verbosity=2)
