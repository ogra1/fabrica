#!/usr/bin/env python3
"""fabrica dependency security check (the local stand-in for GitHub Dependabot).

Scans both dependency ecosystems of the repo:

  * webapp/  -- npm audit (the same advisory database Dependabot uses)
  * Go root  -- govulncheck against the Go vulnerability database

Exit code policy (agreed 2026-12-07):
  * FAIL (exit 1) when a vulnerability has a known fix available --
    that is actionable, same as a Dependabot alert with an upgrade.
  * WARN (report, but exit 0) when the vulnerability database has no
    fixed version recorded yet ("Fixed in: N/A").  This happens for
    pseudo-version modules like github.com/canonical/lxd, where the
    advisory exists but the DB never learned which commit fixed it.
    Warned items are printed in full so nothing is silently ignored.

Usage:
    tests/security-check.py [--json]

Requirements:
    npm (for the webapp audit) and govulncheck (https://go.dev/blog/govulncheck)
    on PATH or at $GOBIN/govulncheck.  The first run of govulncheck
    downloads the vulnerability database and may take a minute.
"""

import argparse
import json
import os
import shutil
import subprocess
import sys

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WEBAPP_DIR = os.path.join(REPO_ROOT, "webapp")


def run(cmd, cwd):
    """Run a command, return (returncode, stdout, stderr)."""
    proc = subprocess.run(
        cmd, cwd=cwd, capture_output=True, text=True, timeout=900
    )
    return proc.returncode, proc.stdout, proc.stderr


def go_env(name):
    """Resolve a go environment variable.

    Prefers the process environment, but falls back to asking the go
    tool itself (`go env NAME`).  This matters for snap-installed go
    (e.g. `sudo snap install go --classic`): the snap does NOT export
    GOBIN/GOPATH into the shell, so os.environ is empty even though
    `go env GOBIN` resolves to ~/go/bin.
    """
    value = os.environ.get(name)
    if value:
        return value
    if shutil.which("go") is None:
        return ""
    try:
        proc = subprocess.run(["go", "env", name], capture_output=True,
                              text=True, timeout=30)
        if proc.returncode == 0:
            return proc.stdout.strip()
    except (OSError, subprocess.TimeoutExpired):
        pass
    return ""


def find_govulncheck():
    """Locate govulncheck: PATH first, then the go binary directory.

    Search order for the go binary dir: $GOBIN, $GOPATH/bin, then the
    values reported by `go env GOBIN` / `go env GOPATH` (this is how
    snap-installed go toolchains are found -- see go_env()).
    """
    path = shutil.which("govulncheck")
    if path:
        return path
    candidates = []
    gobin = go_env("GOBIN")
    if gobin:
        candidates.append(gobin)
    gopath = go_env("GOPATH")
    if gopath:
        candidates.append(os.path.join(gopath, "bin"))
    for base in candidates:
        candidate = os.path.join(base, "govulncheck")
        if os.path.isfile(candidate) and os.access(candidate, os.X_OK):
            return candidate
    return None


def parse_ndjson(text):
    """govulncheck -format json emits a sequence of concatenated JSON
    objects (not newline separated).  Parse them with a raw decoder."""
    decoder = json.JSONDecoder()
    docs = []
    idx = 0
    while idx < len(text):
        while idx < len(text) and text[idx] in " \t\r\n":
            idx += 1
        if idx >= len(text):
            break
        obj, idx = decoder.raw_decode(text, idx)
        docs.append(obj)
    return docs


def check_npm():
    """npm audit for the webapp.

    Returns (failures, warnings, summary, skipped) where skipped is
    None when the audit actually ran, or a reason string otherwise.
    """
    if not os.path.isdir(WEBAPP_DIR):
        return [], [], "webapp/ not found", "webapp/ not found, npm audit skipped"
    if shutil.which("npm") is None:
        return [], [], "npm not found", "npm not found, webapp audit skipped"

    code, out, err = run(["npm", "audit", "--json"], WEBAPP_DIR)
    # npm audit exits non-zero when vulnerabilities exist; that is fine,
    # we parse the JSON regardless.
    try:
        audit = json.loads(out)
    except json.JSONDecodeError:
        return [], [], "npm audit failed", (
            "npm audit produced no JSON output: %s" % err.strip())

    failures = []
    for name, vuln in sorted(audit.get("vulnerabilities", {}).items()):
        severity = vuln.get("severity", "?")
        via = vuln.get("via", [])
        # 'via' entries are either advisory objects or (for transitive
        # breakage) plain strings naming the vulnerable dependency.
        advisories = [v for v in via if isinstance(v, dict)]
        if not advisories:
            # vulnerable only transitively; still report it
            failures.append({
                "ecosystem": "npm",
                "package": name,
                "severity": severity,
                "advisory": "transitive (via vulnerable dependency)",
                "fixAvailable": vuln.get("fixAvailable"),
                "range": vuln.get("range", ""),
            })
            continue
        for adv in advisories:
            failures.append({
                "ecosystem": "npm",
                "package": name,
                "severity": severity,
                "advisory": adv.get("url") or adv.get("title", "?"),
                "title": adv.get("title", ""),
                "fixAvailable": vuln.get("fixAvailable"),
                "range": vuln.get("range", ""),
            })

    meta = audit.get("metadata", {}).get("vulnerabilities", {})
    total = meta.get("total", len(failures))
    if total:
        summary = "npm audit: %d vulnerabilit%s (%s)" % (
            total,
            "y" if total == 1 else "ies",
            ", ".join("%s %d" % (k, meta[k]) for k in
                      ("critical", "high", "moderate", "low", "info")
                      if meta.get(k)),
        )
    else:
        summary = "npm audit: clean"
    return failures, [], summary, None


def osv_has_fix(osv_entry):
    """True if any 'affected' range of the OSV entry records a fixed
    version.  Pseudo-version modules (e.g. github.com/canonical/lxd)
    typically have ranges with only an 'introduced' event."""
    for affected in osv_entry.get("affected", []):
        for rng in affected.get("ranges", []):
            for event in rng.get("events", []):
                if "fixed" in event:
                    return True
    return False


def check_go():
    """govulncheck module scan.

    Returns (failures, warnings, summary, skipped) where skipped is
    None when the scan actually ran, or a reason string otherwise.
    """
    govulncheck = find_govulncheck()
    if govulncheck is None:
        return [], [], "govulncheck not found", (
            "govulncheck not found, Go scan skipped")

    code, out, err = run([govulncheck, "-format", "json", "-scan", "module"],
                         REPO_ROOT)
    docs = parse_ndjson(out)
    osv_by_id = {d["osv"]["id"]: d["osv"] for d in docs if "osv" in d}
    findings = [d["finding"] for d in docs if "finding" in d]

    failures, warnings = [], []
    for finding in findings:
        osv_id = finding.get("osv", "?")
        entry = osv_by_id.get(osv_id, {})
        modules = sorted({t.get("module", "?")
                          for t in finding.get("trace", [])})
        item = {
            "ecosystem": "go",
            "package": ", ".join(modules),
            "advisory": "https://pkg.go.dev/vuln/%s" % osv_id,
            "osv_id": osv_id,
            "summary": entry.get("summary", ""),
            "aliases": entry.get("aliases", []),
        }
        if osv_has_fix(entry):
            failures.append(item)
        else:
            item["note"] = "no fixed version recorded in the Go vuln DB"
            warnings.append(item)

    if findings:
        summary = "govulncheck: %d finding%s (%d with a fix, %d without)" % (
            len(findings), "s" if len(findings) != 1 else "",
            len(failures), len(warnings),
        )
    else:
        summary = "govulncheck: clean"
    return failures, warnings, summary, None


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--json", action="store_true",
                        help="emit the report as JSON instead of text")
    args = parser.parse_args()

    npm_fail, npm_warn, npm_summary, npm_skip = check_npm()
    go_fail, go_warn, go_summary, go_skip = check_go()

    failures = npm_fail + go_fail
    warnings = npm_warn + go_warn
    skipped = [r for r in (npm_skip, go_skip) if r]

    if args.json:
        if failures:
            result = "fail"
        elif warnings:
            result = "pass_with_warnings"
        else:
            result = "pass"
        if skipped:
            result = "incomplete"
        print(json.dumps({
            "result": result,
            "failures": failures,
            "warnings": warnings,
            "skipped": skipped,
            "summaries": [npm_summary, go_summary],
        }, indent=2))
        return 1 if failures else 0

    else:
        print("== fabrica dependency security check ==")
        print()
        print(npm_summary)
        for f in npm_fail:
            print("  FAIL  npm/%s [%s] %s" %
                  (f["package"], f["severity"], f["advisory"]))
        print()
        print(go_summary)
        for f in go_fail:
            print("  FAIL  go/%s %s" % (f["package"], f["osv_id"]))
            if f.get("summary"):
                print("        %s" % f["summary"])
        for w in go_warn:
            print("  WARN  go/%s %s (%s)" %
                  (w["package"], w["osv_id"], w["note"]))
            if w.get("summary"):
                print("        %s" % w["summary"])
            if w.get("aliases"):
                print("        aliases: %s" % ", ".join(w["aliases"]))
        print()
        if warnings:
            print("NOTE: warnings are advisories the vulnerability database")
            print("has no fixed version for yet. Verify manually that the")
            print("pinned versions contain the upstream fixes (check the")
            print("advisory's FIX references against the pinned commits).")
            print()
        if skipped:
            print("NOTE: the following ecosystems could NOT be scanned:")
            for reason in skipped:
                print("  - %s" % reason)
            print("Install the missing toolchain(s) and re-run for a")
            print("complete result.")
            print()

    if failures:
        print("RESULT: FAIL -- %d vulnerabilit%s with a known fix." %
              (len(failures), "y" if len(failures) == 1 else "ies"))
        return 1
    if skipped:
        print("RESULT: INCOMPLETE -- no vulnerabilities found in the")
        print("scanned ecosystems, but these were skipped: %s" %
              "; ".join(skipped))
        return 0
    if warnings:
        print("RESULT: PASS with %d warn%s (no fix available upstream)." %
              (len(warnings), "ing" if len(warnings) == 1 else "s"))
    else:
        print("RESULT: PASS -- no known vulnerabilities.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
