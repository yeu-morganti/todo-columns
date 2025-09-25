# Agents Guide

This guide describes how human and automated agents collaborate on the Foam Columns project. It summarizes expected workflows, quality bars, and release mechanics so that every contribution lands consistently.

## Agent Charter

- Keep the extension functional: every change must build with `npm run build` and leave the dev-host command (`Foam Columns: Open Columns View`) working.
- Preserve developer ergonomics: document noteworthy decisions in `/docs`, keep commands discoverable in `README.md`, and maintain lint/format parity with the repo tooling.
- Minimize churn: prefer focused pull requests linked to a backlog issue in `docs/issues.md`, and avoid unrelated refactors unless the issue calls for them.

## Roles & Hand-off

- **Planning Agent** — clarifies requirements, links to the relevant issue entry, and confirms acceptance criteria before implementation begins.
- **Implementation Agent** — updates source, adds or adjusts tests/fixtures, and validates changes locally (build + lint).
- **Review Agent** — performs targeted code review, checks test coverage risk, and confirms documentation updates.
- **Release Agent** — prepares changelog and version bumps, verifies packaging, and coordinates publishing steps.

An individual can hold multiple roles, but each checklist below must still be satisfied before the next role takes over.

## Standard Workflow

1. **Intake**
   - Start from an issue block in `docs/issues.md` or a maintainer request.
   - Restate the acceptance criteria and call out assumptions.
2. **Implementation**
   - Create a feature branch named after the issue slug (`feature/parser-scan-skip`, etc.).
   - Make focused commits that align with Conventional Commits (see below).
   - Update `CHANGELOG.md` under `Unreleased` the moment a user-facing or release-note-worthy change lands, in the same commit/PR as the implementation.
   - Keep `npm run compile:watch` (extension) and/or `npm run webview:dev` (React) running while coding.
3. **Validation**
   - Run `npm run check` for lint+format verification.
   - Run `npm test` to execute the TypeScript unit suite.
   - Run `npm run build` to ensure both extension and webview artifacts compile.
   - For UI-affecting changes, open the Extension Development Host via F5 and manually smoke-test the Columns view.
4. **Documentation**
   - Update relevant docs (`README.md`, `docs/requirements.md`, etc.) when behavior changes.
   - Update `docs/issues.md` checkboxes as soon as acceptance criteria are met.
   - Queue changelog entries under the `Unreleased` heading (see Keep a Changelog section).

## Conventional Commits

Use the Conventional Commits 1.0.0 specification for every commit message:

- Format: `<type>[optional scope]: <description>`
- Recommended types: `feat`, `fix`, `docs`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
- Examples:
  - `feat(webview): render task metadata in column cards`
  - `fix(parser): trim carriage returns before scanning`
  - `docs: document agent workflow`
- If a change introduces a breaking API or UX contract, append `!` after the type (e.g. `feat!: ...`) and explain the breaking change in the commit body.

## Semantic Versioning

We follow Semantic Versioning 2.0.0 for the extension version in `package.json`:

- **MAJOR**: incompatible API or UX changes (e.g., new required configuration, dropped Markdown constructs).
- **MINOR**: backwards-compatible functionality (new commands, new columns behavior).
- **PATCH**: backwards-compatible bug fixes, dependency bumps, or documentation-only updates.

Before merging a change that warrants a version bump, coordinate with the Release Agent to adjust `package.json` and the changelog in the same pull request.

## Keep a Changelog Practices

Maintain a `CHANGELOG.md` that follows https://keepachangelog.com/en/1.1.0/:

- Sections: `Unreleased`, then each released version (`[MAJOR.MINOR.PATCH] - YYYY-MM-DD`).
- Within each section, group entries under `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security` as appropriate.
- Every merged pull request should either add a bullet under `Unreleased` or confirm no entry is needed (pure docs, chores, or internal tooling may be skipped).
- During release prep, move the `Unreleased` bullets into a dated release section and reset `Unreleased` with an empty template.

## Quality Checklist

Before requesting review:

- [ ] Issue acceptance criteria satisfied and referenced in PR description.
- [ ] `npm run check`, `npm test`, and `npm run build` pass locally; attach outputs or summaries.
- [ ] Manual dev-host smoke test completed when UI changes occur.
- [ ] `CHANGELOG.md` updated under `Unreleased`; docs refreshed if behavior changed.
- [ ] Screenshots or recordings provided for significant UI updates.

Before release:

- [ ] Changelog section finalized and dated.
- [ ] `package.json` version bumped per SemVer, and `package-lock.json` regenerated (`npm install`).
- [ ] `npm run package:ci` (or CI equivalent) succeeds and artifact uploaded/attached.
- [ ] Release notes drafted (reuse changelog entries) and distribution steps confirmed.

## Communication Norms

- Keep async updates in the issue thread; summarize status, blockers, and next steps.
- Highlight risks or testing gaps explicitly—especially when deviating from acceptance criteria.
- Prefer amendable checklists in PR descriptions to capture outstanding validation work.

## References

- Conventional Commits — https://www.conventionalcommits.org/en/v1.0.0/
- Keep a Changelog — https://keepachangelog.com/en/1.1.0/
- Semantic Versioning — https://semver.org/
