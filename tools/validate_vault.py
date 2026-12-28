#!/usr/bin/env python3
"""Deterministic checks for the Obsidian research vault.

Run from the repository root (or anywhere):
    python tools/validate_vault.py

GitHub Actions runs the same script on every push and pull request.
"""

from __future__ import annotations

import re
import sys
from pathlib import Path
from urllib.parse import unquote

import yaml

ROOT = Path(__file__).resolve().parents[1]

ALLOWED_STATES = {
    "paper": {"queued", "reading", "read", "archived"},
    "idea": {"proposed", "testing", "supported", "rejected", "archived"},
    "experiment": {"planned", "running", "done", "failed", "blocked"},
    "formula": {"draft", "checked", "superseded"},
    "figure": {"draft", "reviewed", "final"},
    "meeting": {"final"},
    "project": {"planned", "active", "paused", "done", "archived"},
    "note": {"draft", "active", "archived"},
}

# TaskNotes owns these fields inside tasks/. Carrot Home 2.2.4 mistakes any
# ordinary note that has a `status` field for a task, so keep them out of
# hand-written notes.
RESERVED_TASK_FIELDS = {
    "status",
    "priority",
    "due",
    "scheduled",
    "timeEstimate",
    "recurrence",
}

TASK_STATES = {"open", "in-progress", "done", "none"}
ASSIGNEES = {"tofu", "qiuli", "Q"}
SKIP_TOP_LEVEL = {".git", ".obsidian", ".agents", "_meta"}

errors: list[str] = []
warnings: list[str] = []
checked: list[str] = []


def fail(path: Path, message: str) -> None:
    errors.append(f"{path.relative_to(ROOT).as_posix()}: {message}")


def warn(path: Path, message: str) -> None:
    warnings.append(f"{path.relative_to(ROOT).as_posix()}: {message}")


def split_frontmatter(text: str) -> tuple[str | None, str]:
    if not text.startswith("---\n"):
        return None, text
    match = re.match(r"^---\n(.*?)\n---\n?(.*)$", text, re.S)
    if not match:
        return None, text
    return match.group(1), match.group(2)


def visible_text(body: str) -> str:
    """Drop fenced code blocks and inline code before checking links."""
    lines = body.splitlines()
    kept: list[str] = []
    fenced = False
    for line in lines:
        stripped = line.lstrip()
        if stripped.startswith("```") or stripped.startswith("~~~"):
            fenced = not fenced
            continue
        if fenced:
            continue
        kept.append(re.sub(r"`[^`\n]*`", "", line))
    return "\n".join(kept)


def check_links(path: Path, text: str, body: str) -> None:
    body = visible_text(body)
    for match in re.finditer(r"\[\[[^\]\n]+\]\]", body):
        fail(path, f"contains unresolved wikilink: {match.group(0)[:100]}")
    for match in re.finditer(r"!?\[[^\]\n]*\]\(([^)\n]+)\)", body):
        target = match.group(1).strip()
        if target.startswith("<") and target.endswith(">"):
            target = target[1:-1]
        elif ' "' in target:
            target = target.split(' "', 1)[0]
        if not target or target.startswith(("#", "http://", "https://", "mailto:", "tel:", "data:", "obsidian:", "app:")):
            continue
        file_part = unquote(target.split("#", 1)[0])
        if not file_part:
            continue
        resolved = (path.parent / file_part).resolve()
        if not resolved.exists():
            fail(path, f"broken relative link: {target}")


def check_frontmatter(path: Path, text: str, raw: str, body: str) -> None:
    try:
        fm = yaml.safe_load(raw)
    except yaml.YAMLError as exc:
        fail(path, f"invalid YAML frontmatter: {exc}")
        return
    if not isinstance(fm, dict):
        fail(path, "frontmatter must be a YAML mapping")
        return

    rel = path.relative_to(ROOT)
    parts = rel.parts
    reserved = sorted(RESERVED_TASK_FIELDS.intersection(fm))
    if reserved:
        fail(path, f"hand-written note uses TaskNotes-only field(s): {', '.join(reserved)} (use state for lifecycle)")

    note_type = fm.get("type")
    if note_type not in ALLOWED_STATES:
        fail(path, f"unknown or missing type: {note_type!r}")
    else:
        state = fm.get("state")
        if state not in ALLOWED_STATES[note_type]:
            fail(path, f"invalid state for {note_type}: {state!r}")

    if "sources" in fm and not isinstance(fm["sources"], list):
        fail(path, "sources must be a list")

    if len(parts) >= 3 and parts[0] == "literature":
        citekey = parts[1]
        if fm.get("type") != "paper":
            fail(path, "literature card must have type: paper")
        if fm.get("citekey") != citekey:
            fail(path, f"citekey must equal folder name {citekey!r}")
        if path.name != f"{fm.get('title', '')}.md":
            fail(path, "paper card filename must match its title (中文题名.md) while the folder keeps the citekey")
        pdf = path.parent / "paper.pdf"
        if fm.get("pdf_access") == "external":
            doi = str(fm.get("doi") or "")
            arxiv = str(fm.get("arxiv") or "")
            source = str(fm.get("source_url") or "")
            linked = (
                (re.fullmatch(r"10[.]\d{4,9}/\S+", doi) and f"](https://doi.org/{doi})" in body)
                or (re.fullmatch(r"\d{4}[.]\d{4,5}(v\d+)?", arxiv) and f"](https://arxiv.org/abs/{arxiv})" in body)
            )
            if fm.get("publication_type") == "mastersthesis" and not (doi or arxiv):
                linked = bool(re.fullmatch(r"https://[^/\s]+/\S*", source) and f"]({source})" in body)
            if not linked:
                fail(path, "external paper needs a linked DOI, arXiv ID or thesis source URL")
        elif not pdf.exists():
            fail(path, "paper card has no paper.pdf in its folder")

    if len(parts) >= 3 and parts[0] == "people":
        member = parts[1]
        if fm.get("owner") != member:
            fail(path, f"owner must equal personal folder {member!r}")

    check_links(path, text, body)


def check_task(path: Path, text: str) -> None:
    raw, body = split_frontmatter(text)
    if raw is None:
        fail(path, "task file has no YAML frontmatter")
        return
    try:
        fm = yaml.safe_load(raw)
    except yaml.YAMLError as exc:
        fail(path, f"invalid YAML frontmatter: {exc}")
        return
    if not isinstance(fm, dict):
        fail(path, "task frontmatter must be a YAML mapping")
        return
    if fm.get("status") not in TASK_STATES:
        fail(path, f"invalid TaskNotes status: {fm.get('status')!r}")
    tags = fm.get("tags") or []
    if isinstance(tags, str):
        tags = tags.split()
    if "task" not in tags:
        fail(path, "task tags must include 'task'")
    if "content_accounts" in fm:
        assignees = fm["content_accounts"]
        if not isinstance(assignees, list):
            fail(path, "content_accounts must be a list")
        else:
            invalid = [str(value) for value in assignees if value not in ASSIGNEES]
            if invalid:
                fail(path, f"unknown assignee ID(s): {', '.join(invalid)} (allowed: tofu, qiuli, Q)")


def check_bibliography(paper_keys: list[str]) -> None:
    bib = ROOT / "references.bib"
    if not bib.exists():
        fail(bib, "references.bib is missing")
        return
    text = bib.read_text(encoding="utf-8")
    keys = re.findall(r"@\w+\{([^,]+),", text)
    if len(keys) != len(set(keys)):
        fail(bib, "duplicate citation keys in references.bib")
    if text.count("{") != text.count("}"):
        fail(bib, "unbalanced braces in references.bib")
    for key in sorted(set(paper_keys) - set(keys)):
        fail(bib, f"paper citekey missing from references.bib: {key}")


def main() -> int:
    paper_keys: list[str] = []
    plain_files = 0
    for path in sorted(ROOT.rglob("*.md")):
        rel = path.relative_to(ROOT)
        if any(part.startswith(".") for part in rel.parts):
            continue
        if rel.parts[0] in SKIP_TOP_LEVEL:
            continue
        text = path.read_text(encoding="utf-8-sig")
        if rel.parts[0] == "tasks" and path.name != "README.md":
            check_task(path, text)
            checked.append(rel.as_posix())
            continue
        raw, body = split_frontmatter(text)
        if raw is None:
            check_links(path, text, body)
            plain_files += 1
            continue
        checked.append(rel.as_posix())
        check_frontmatter(path, text, raw, body)
        try:
            fm = yaml.safe_load(raw)
            if isinstance(fm, dict) and fm.get("type") == "paper" and fm.get("citekey"):
                paper_keys.append(str(fm["citekey"]))
        except yaml.YAMLError:
            pass
    check_bibliography(paper_keys)

    for message in warnings:
        print(f"WARN  {message}")
    for message in errors:
        print(f"ERROR {message}")
    print(f"Checked {len(checked)} frontmatter notes and {plain_files} other Markdown files; {len(errors)} error(s), {len(warnings)} warning(s).")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
