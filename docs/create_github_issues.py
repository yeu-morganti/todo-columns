#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Bulk-create GitHub issues from a Markdown file with '### Issue:' blocks.
- Uses `gh api` for labels, milestones, and issues (no temp files).
- Sanitizes labels & milestones (removes quotes/backticks, normalizes spaces).
- Resolves milestone *title* -> *number* (required by Issues API).
- Supports --dry-run and --debug with full command/error output.

Usage:
  gh auth status -t   # token must have repo/public_repo scope
  python gh_bulk_issues.py --repo owner/repo --file issues.md --assignee yourname --dry-run --debug
  # then drop --dry-run
"""

import argparse, re, sys, json, subprocess
from dataclasses import dataclass, field
from typing import List, Optional
from urllib.parse import quote as urlquote

ISSUE_HDR = re.compile(r"^###\s+Issue:\s*(?P<title>.+?)\s*$", re.MULTILINE)
FIELD = re.compile(
    r"""
    ^\s*(?:\*\*)?Milestone:?(?:\*\*)?\s*(?P<milestone>.+?)\s*$ |
    ^\s*(?:\*\*)?Labels:?(?:\*\*)?\s*(?P<labels>.+?)\s*$       |
    ^\s*(?:\*\*)?Estimate:?(?:\*\*)?\s*(?P<estimate>.+?)\s*$
    """, re.MULTILINE | re.VERBOSE
)
SECTION = re.compile(
    r"""
    ^\s*\*\*Description\*\*\s*\n(?P<desc>(?:.(?!^\s*\*\*[A-Z]).*\n?)*) |
    ^\s*\*\*Acceptance\ Criteria\*\*\s*\n(?P<ac>(?:.(?!^\s*\*\*[A-Z]).*\n?)*) |
    ^\s*\*\\*Tasks\\*\*\s*\n(?P<tasks>(?:.(?!^\s*\*\*[A-Z]).*\n?)*)
    """, re.MULTILINE | re.VERBOSE
)

@dataclass
class IssueSpec:
    title: str
    milestone: Optional[str] = None
    labels: List[str] = field(default_factory=list)
    estimate: Optional[str] = None
    description: str = ""
    acceptance: str = ""
    tasks: str = ""

def sh(cmd, *, input_str: Optional[str]=None, dry=False, debug=False, expect_ok=True):
    if dry or debug:
        print("$", " ".join(cmd))
        if input_str:
            print("# JSON:", input_str[:300] + ("..." if len(input_str) > 300 else ""))
    if dry:
        return 0, "", ""
    p = subprocess.run(cmd, input=input_str, text=True, capture_output=True)
    if expect_ok and p.returncode != 0:
        print(f"\nERROR ({p.returncode}): {' '.join(cmd)}", file=sys.stderr)
        if p.stdout: print("STDOUT:\n"+p.stdout, file=sys.stderr)
        if p.stderr: print("STDERR:\n"+p.stderr, file=sys.stderr)
        raise SystemExit(p.returncode)
    return p.returncode, p.stdout, p.stderr

def gh_api_json(path: str, method="GET", payload: Optional[dict]=None, *, dry=False, debug=False, expect_ok=True):
    cmd = ["gh", "api", path, "--method", method, "-H", "Content-Type: application/json", "--input", "-"]
    body = json.dumps(payload or {})
    return sh(cmd, input_str=body, dry=dry, debug=debug, expect_ok=expect_ok)

def gh_api(path: str, method="GET", params: Optional[dict]=None, *, dry=False, debug=False, expect_ok=True):
    cmd = ["gh", "api", path]
    if method != "GET":
        cmd += ["--method", method]
    if params:
        for k, v in params.items():
            if v is None: continue
            cmd += ["-f", f"{k}={v}"]
    return sh(cmd, dry=dry, debug=debug, expect_ok=expect_ok)

def sanitize(s: str) -> str:
    s = s.strip().strip("`'\"")
    s = re.sub(r"\s+", " ", s)
    return s

def parse_issues(md: str) -> List[IssueSpec]:
    out: List[IssueSpec] = []
    matches = list(ISSUE_HDR.finditer(md))
    for i, m in enumerate(matches):
        start = m.end()
        end = matches[i + 1].start() if i + 1 < len(matches) else len(md)
        chunk = md[start:end]

        milestone = None; labels: List[str] = []; estimate = None
        for fm in FIELD.finditer(chunk):
            if fm.group("milestone"): milestone = sanitize(fm.group("milestone"))
            if fm.group("labels"):    labels = [sanitize(x) for x in fm.group("labels").split(",") if x.strip()]
            if fm.group("estimate"):  estimate = sanitize(fm.group("estimate"))

        desc = ac = tasks = ""
        for sm in SECTION.finditer(chunk):
            if sm.group("desc"):  desc = sm.group("desc").strip()
            if sm.group("ac"):    ac   = sm.group("ac").strip()
            if sm.group("tasks"): tasks= sm.group("tasks").strip()

        out.append(IssueSpec(
            title=m.group("title").strip(),
            milestone=milestone, labels=labels, estimate=estimate,
            description=desc, acceptance=ac, tasks=tasks
        ))
    return out

def label_exists(repo: str, name: str, *, dry=False, debug=False) -> bool:
    owner, repo_name = repo.split("/", 1)
    code, out, err = gh_api(f"repos/{owner}/{repo_name}/labels/{urlquote(name, safe='')}",
                            dry=dry, debug=debug, expect_ok=False)
    return code == 0

def ensure_label(repo: str, name: str, *, dry=False, debug=False):
    name = sanitize(name)
    if not name: return
    if label_exists(repo, name, dry=dry, debug=debug):
        if debug: print(f"# label exists: {name}")
        return
    owner, repo_name = repo.split("/", 1)
    gh_api_json(f"repos/{owner}/{repo_name}/labels", method="POST",
                payload={"name": name, "color": "cfd3d7"}, dry=dry, debug=debug)

def fetch_milestones(repo: str, *, dry=False, debug=False) -> dict:
    owner, repo_name = repo.split("/", 1)
    code, out, err = gh_api(f"repos/{owner}/{repo_name}/milestones?state=all&per_page=100",
                            dry=dry, debug=debug)
    arr = json.loads(out or "[]")
    return {m["title"]: m["number"] for m in arr}

def ensure_milestone(repo: str, title: str, *, dry=False, debug=False):
    title = sanitize(title)
    if not title: return
    existing = fetch_milestones(repo, dry=dry, debug=debug)
    if title in existing:
        if debug: print(f"# milestone exists: {title}")
        return
    owner, repo_name = repo.split("/", 1)
    gh_api_json(f"repos/{owner}/{repo_name}/milestones", method="POST",
                payload={"title": title, "state": "open"}, dry=dry, debug=debug)

def compose_body(iss: IssueSpec) -> str:
    parts = []
    if iss.description: parts.append("**Description**\n\n"+iss.description.strip())
    if iss.acceptance:  parts.append("**Acceptance Criteria**\n\n"+iss.acceptance.strip())
    if iss.tasks:       parts.append("**Tasks**\n\n"+iss.tasks.strip())
    if iss.estimate and not any(l.lower().startswith("estimate:") for l in iss.labels):
        parts.append(f"**Estimate:** {iss.estimate}")
    return "\n\n---\n\n".join(parts).strip() or "_No additional details provided._"

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--repo", required=True, help="owner/repo")
    ap.add_argument("--file", required=True, help="Path to issues markdown")
    ap.add_argument("--assignee", default=None)
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--debug", action="store_true")
    args = ap.parse_args()

    with open(args.file, "r", encoding="utf-8") as f:
        md = f.read()

    issues = parse_issues(md)
    if args.debug:
        print(f"DEBUG: Found {len(issues)} issues.")
        for i, iss in enumerate(issues, 1):
            print(f"  {i:02d}. {iss.title} | milestone={iss.milestone} | labels={','.join(iss.labels)}")
    if not issues:
        print("No issues parsed. Need lines like: '### Issue: <Title>'", file=sys.stderr)
        sys.exit(1)

    # Ensure labels & milestones
    seen_labels = set(); seen_ms = set()
    for iss in issues:
        for l in iss.labels:
            if l not in seen_labels:
                ensure_label(args.repo, l, dry=args.dry_run, debug=args.debug)
                seen_labels.add(l)
        if iss.milestone and iss.milestone not in seen_ms:
            ensure_milestone(args.repo, iss.milestone, dry=args.dry_run, debug=args.debug)
            seen_ms.add(iss.milestone)

    # Build milestone title -> number map
    milestone_map = fetch_milestones(args.repo, dry=args.dry_run, debug=args.debug)

    # Create issues via API
    owner, repo_name = args.repo.split("/", 1)
    created = 0
    for iss in issues:
        payload = {
            "title": iss.title,
            "body": compose_body(iss),
            "labels": iss.labels
        }
        if iss.milestone:
            num = milestone_map.get(sanitize(iss.milestone))
            if num: payload["milestone"] = num
        if args.assignee:
            payload["assignees"] = [args.assignee]

        gh_api_json(f"repos/{owner}/{repo_name}/issues", method="POST",
                    payload=payload, dry=args.dry_run, debug=args.debug)
        created += 1

    print(f"Done. Created {created} issues{' (dry-run)' if args.dry_run else ''}.")

if __name__ == "__main__":
    main()
