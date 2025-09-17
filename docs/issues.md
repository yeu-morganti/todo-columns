# Project: Foam Columns Extension (VS Code)

This document contains **ready‑to‑paste GitHub issues** covering milestones and tasks, with labels, acceptance criteria (AC), and estimates. Copy each block into a new issue.

---

## Label & Estimation Conventions

* **Labels (suggested):**

  * `type:feature`, `type:infra`, `type:ux`, `type:test`, `type:perf`, `type:docs`, `type:diagnostics`
  * `area:parser`, `area:resolver`, `area:webview`, `area:editor`, `area:compactor`, `area:diagnostics`, `area:perf`, `area:release`
  * `priority:high`, `priority:medium`, `priority:low`
* **Estimates:** Fibonacci points (1, 2, 3, 5, 8). 1 ≈ tiny, 8 ≈ complex feature.

---

## Epic: Requirements & Product Charter

**Title:** Epic — Product Charter, Requirements, and Acceptance Criteria

**Milestone:** M0 — Scaffold & CI
**Labels:** `type:infra`, `priority:high`
**Estimate:** 2 pts

**Description**
Track the agreed product charter, functional requirements (FR), non-functional requirements (NFR), and UX acceptance criteria (UX). Keep this issue updated as the single source of truth until docs are published.

**Acceptance Criteria**

* [ ] Charter, FR, NFR, UX sections exist in the repo under `/docs/requirements.md`.
* [ ] Requirements reflect precedence rules (inline > heading > YAML > indent) and section scope.
* [ ] Pointers compactor policy is documented.
* [ ] Editing model (single WorkspaceEdit per action) is documented.

**Tasks**

* [ ] Create `/docs/requirements.md` from the current plan.
* [ ] Add link from README.

---

## M0 — Scaffold & CI

### Issue: Scaffold VS Code Extension

**Milestone:** M0 — Scaffold & CI
**Labels:** `type:infra`, `area:editor`, `priority:high`
**Estimate:** 3 pts

**Description**
Initialize a VS Code extension with activation on Markdown workspaces, a base command to open the Columns panel, and strict TypeScript settings.

**Acceptance Criteria**

* [ ] Extension activates on Markdown files.
* [ ] Command "Open Columns View" opens a placeholder webview.
* [ ] TS strict mode, linting, formatting enforced.

**Tasks**

* [ ] Bootstrap extension with yo code or manual scaffold.
* [ ] Configure ESLint, Prettier, TS strict.

---

### Issue: Scaffold Webview App (React + Vite)

**Milestone:** M0 — Scaffold & CI
**Labels:** `type:infra`, `area:webview`, `priority:high`
**Estimate:** 3 pts

**Description**
Set up a React + Vite webview app with message bridge to extension host.

**Acceptance Criteria**

* [ ] Webview receives initial state from extension and renders it.
* [ ] Webview can send a ping message and receive a pong.

**Tasks**

* [ ] Create Vite React app, integrate with VS Code webview APIs.
* [ ] Establish typed message contract.

---

### Issue: CI/CD Pipeline & Packaging

**Milestone:** M0 — Scaffold & CI
**Labels:** `type:infra`, `area:release`, `priority:medium`
**Estimate:** 2 pts

**Description**
Set up GitHub Actions to build, run tests, and package the extension.

**Acceptance Criteria**

* [ ] CI builds extension and webview on push/PR.
* [ ] Unit tests run.
* [ ] vsce packaging job produces an artifact.

**Tasks**

* [ ] GH Actions workflow files.
* [ ] Cache node\_modules, artifact upload.

---

## M1 — Parser & Indexer

### Issue: Markdown Scanner with Region Skipping

**Milestone:** M1 — Parser & Indexer
**Labels:** `type:feature`, `area:parser`, `priority:high`
**Estimate:** 5 pts

**Description**
Implement a streaming Markdown scanner that identifies task list items and skips fenced code blocks, blockquotes, and tables by default.

**Acceptance Criteria**

* [ ] Scanner correctly ignores code fences, blockquotes, and tables.
* [ ] Detects `- [ ]` / `- [x]` with bullet variants `- * + 1.`.

**Tasks**

* [ ] Tokenizer with state for fences/quotes/tables.
* [ ] Unit tests with tricky fixtures (CRLF, unicode).

---

### Issue: Block ID Extractor & Generator

**Milestone:** M1 — Parser & Indexer
**Labels:** `type:feature`, `area:parser`, `priority:high`
**Estimate:** 3 pts

**Description**
Parse `^id` anchors on tasks and provide a generator that ensures uniqueness; auto-append when a task becomes a parent.

**Acceptance Criteria**

* [ ] Existing `^id` parsed and exposed.
* [ ] New `^id` generation avoids collisions (dedupe strategy).

**Tasks**

* [ ] Add `^id` regex + sanitizer.
* [ ] Dedupe with suffixing policy.

---

### Issue: Parent Pointer Parser (Inline/Heading/YAML)

**Milestone:** M1 — Parser & Indexer
**Labels:** `type:feature`, `area:parser`, `priority:high`
**Estimate:** 5 pts

**Description**
Parse parent references from inline comments, visible inline markers, heading-level markers, and YAML `parent:` frontmatter into a normalized `ParentRef`.

**Acceptance Criteria**

* [ ] Supports `<!-- parent: [[File#^id|Heading]] -->` and `[[parent:: [[File#...]] ]]`.
* [ ] Extracts heading boundaries and associates section pointers with sections.
* [ ] Parses YAML `parent:` when present.

**Tasks**

* [ ] Implement pointer parsers and normalizer.
* [ ] Tests for malformed pointers and tolerance.

---

### Issue: Heading Tree & Section Boundaries

**Milestone:** M1 — Parser & Indexer
**Labels:** `type:feature`, `area:parser`, `priority:medium`
**Estimate:** 3 pts

**Description**
Build a heading tree per file and compute section boundaries for section-scoped pointers.

**Acceptance Criteria**

* [ ] Sections computed for all heading levels.
* [ ] API to query nearest ancestor heading for any line.

**Tasks**

* [ ] Implement heading stack during scan.
* [ ] Unit tests for nested headings.

---

### Issue: Global Task Map & Incremental Indexer

**Milestone:** M1 — Parser & Indexer
**Labels:** `type:feature`, `area:parser`, `area:perf`, `priority:high`
**Estimate:** 5 pts

**Description**
Aggregate per-file results into a global task map with stable UIDs. Implement a file watcher for incremental updates.

**Acceptance Criteria**

* [ ] Full workspace scan builds task graph.
* [ ] Edits update the graph within 300ms; unchanged files skipped via hashing.

**Tasks**

* [ ] Global store; hashing; debounce.
* [ ] Baseline performance fixtures.

---

## M2 — Resolver & Diagnostics

### Issue: Parent Resolution Engine (Precedence Rules)

**Milestone:** M2 — Resolver & Diagnostics
**Labels:** `type:feature`, `area:resolver`, `priority:high`
**Estimate:** 5 pts

**Description**
Compute each task’s effective parent using precedence: inline > heading > YAML > physical indent.

**Acceptance Criteria**

* [ ] Matrix tests covering all precedence combinations pass.
* [ ] Output includes `effectiveParent` for every task.

**Tasks**

* [ ] Implement resolver.
* [ ] Golden tests.

---

### Issue: Physical Parent (Indentation) & Cycle Detection

**Milestone:** M2 — Resolver & Diagnostics
**Labels:** `type:feature`, `area:resolver`, `priority:medium`
**Estimate:** 3 pts

**Description**
Determine same-file physical parent by indentation and detect cycles when mixing logical pointers and physical parents.

**Acceptance Criteria**

* [ ] Physical parents computed for all tasks.
* [ ] Cycles detected and flagged.

**Tasks**

* [ ] Indent-based tree builder.
* [ ] Cycle detection util.

---

### Issue: Diagnostics Provider & Quick Fixes

**Milestone:** M2 — Resolver & Diagnostics
**Labels:** `type:diagnostics`, `area:diagnostics`, `priority:high`
**Estimate:** 5 pts

**Description**
Surface unresolved pointers, duplicate `^id`, cycles, malformed markers in VS Code Problems + decorations; add quick fixes.

**Acceptance Criteria**

* [ ] Diagnostics appear with precise ranges.
* [ ] Quick fixes: create missing `^id`, repair pointer syntax.

**Tasks**

* [ ] VS Code diagnostics + code actions.
* [ ] Tests.

---

## M3 — Read-Only Columns View

### Issue: Columns Rendering (Horizontal Virtualization)

**Milestone:** M3 — Read-Only Columns View
**Labels:** `type:feature`, `area:webview`, `priority:high`
**Estimate:** 5 pts

**Description**
Render columns per depth with horizontal virtualization and a responsive layout.

**Acceptance Criteria**

* [ ] Only visible columns render.
* [ ] Layout handles "tens of columns" smoothly.

**Tasks**

* [ ] Virtual column renderer + cache.

---

### Issue: Per-Column Vertical Virtualization & Sticky Headers

**Milestone:** M3 — Read-Only Columns View
**Labels:** `type:feature`, `area:webview`, `priority:high`
**Estimate:** 5 pts

**Description**
Each column scrolls independently with a windowed list and sticky header that shows title and item count.

**Acceptance Criteria**

* [ ] Smooth scroll with large columns.
* [ ] Scroll positions persist per column.

**Tasks**

* [ ] Windowed list, row measurement cache.
* [ ] Column state store.

---

### Issue: Breadcrumb Navigation & Reveal-in-Editor

**Milestone:** M3 — Read-Only Columns View
**Labels:** `type:ux`, `area:webview`, `priority:medium`
**Estimate:** 3 pts

**Description**
Show breadcrumb of selected ancestors; clicking a crumb focuses that column. Add "Reveal in Editor" action.

**Acceptance Criteria**

* [ ] Breadcrumb updates with selection.
* [ ] Reveal opens file at correct range.

**Tasks**

* [ ] Breadcrumb component.
* [ ] Reveal command wiring.

---

## M4 — Basic Editing (Same File)

### Issue: Toggle & Rename

**Milestone:** M4 — Basic Editing
**Labels:** `type:feature`, `area:editor`, `priority:high`
**Estimate:** 3 pts

**Description**
Implement checkbox toggle and inline rename; changes applied via single `WorkspaceEdit`.

**Acceptance Criteria**

* [ ] Toggle flips `[ ]` ↔ `[x]` without touching text.
* [ ] Rename preserves bullets, spacing, `^id`, and pointers.

**Tasks**

* [ ] Range-safe replace helpers.

---

### Issue: Add Sibling/Child; Delete Subtree

**Milestone:** M4 — Basic Editing
**Labels:** `type:feature`, `area:editor`, `priority:medium`
**Estimate:** 5 pts

**Description**
Add new sibling/child lines respecting indent policy; delete node + children as a single edit.

**Acceptance Criteria**

* [ ] New tasks appear at correct position/indent.
* [ ] Delete removes contiguous subtree text.

**Tasks**

* [ ] Subtree range calculator.

---

### Issue: WorkspaceEdit Orchestrator & Undo Labels

**Milestone:** M4 — Basic Editing
**Labels:** `type:infra`, `area:editor`, `priority:medium`
**Estimate:** 3 pts

**Description**
Utility to batch text edits bottom-up by offset, set undo labels, and apply atomically.

**Acceptance Criteria**

* [ ] Multi-file edits apply in one step with readable undo label.

**Tasks**

* [ ] Orchestrator + tests.

---

## M5 — Reorder & Reparent (Same File)

### Issue: Drag/Drop Among Siblings (Subtree Moves)

**Milestone:** M5 — Reorder/Reparent
**Labels:** `type:feature`, `area:editor`, `priority:high`
**Estimate:** 5 pts

**Description**
Enable drag/drop reordering; treat a node and its children as a subtree block.

**Acceptance Criteria**

* [ ] Before/after drop zones; insertion indicator.
* [ ] Children remain attached; formatting preserved.

**Tasks**

* [ ] Drag model; subtree slicer.

---

### Issue: Indent/Outdent Reparent & Keyboard Moves

**Milestone:** M5 — Reorder/Reparent
**Labels:** `type:feature`, `area:editor`, `priority:medium`
**Estimate:** 3 pts

**Description**
Tab/Shift+Tab changes depth; Alt+↑/↓ reorders among siblings.

**Acceptance Criteria**

* [ ] Indent/outdent updates physical parent.
* [ ] Keyboard operations mirror drag behavior.

---

### Issue: Autoscroll & Illegal Drop Guards

**Milestone:** M5 — Reorder/Reparent
**Labels:** `type:ux`, `area:webview`, `priority:medium`
**Estimate:** 3 pts

**Description**
Auto-scroll columns/horizontal strip during drag; block dropping into descendant.

**Acceptance Criteria**

* [ ] Autoscroll triggers near edges.
* [ ] Descendant drop blocked with toast.

---

## M6 — Cross-File Reparent (Logical)

### Issue: Cross-File Drop → Ensure Target ^id & Write Pointer

**Milestone:** M6 — Cross-File Reparent
**Labels:** `type:feature`, `area:editor`, `area:parser`, `priority:high`
**Estimate:** 5 pts

**Description**
On drop to a parent in another file, ensure the target has a `^id` (create if needed) and write/replace an inline parent pointer on the source task.

**Acceptance Criteria**

* [ ] No text move between files.
* [ ] Single undo step; tree updates instantly.

**Tasks**

* [ ] Pointer writer; `^id` creator.

---

### Issue: Multi-Select Cross-File Reparent (Batch)

**Milestone:** M6 — Cross-File Reparent
**Labels:** `type:feature`, `area:editor`, `priority:medium`
**Estimate:** 3 pts

**Description**
Batch reparent selected tasks across files in one `WorkspaceEdit`.

**Acceptance Criteria**

* [ ] Relative order preserved.
* [ ] One undo entry.

---

### Issue: Canonicalize Pointers to Block IDs

**Milestone:** M6 — Cross-File Reparent
**Labels:** `type:feature`, `area:parser`, `priority:medium`
**Estimate:** 2 pts

**Description**
Rewrite heading-based pointers to `#^id` targets; attach `^id` to heading when first referenced.

**Acceptance Criteria**

* [ ] All new pointers use `#^id` form.

---

## M7 — Heading & YAML Defaults

### Issue: Insert/Edit Heading Pointer (Section Default)

**Milestone:** M7 — Heading & YAML Defaults
**Labels:** `type:feature`, `area:editor`, `priority:medium`
**Estimate:** 3 pts

**Description**
Add a single heading-level pointer immediately after a heading to set a section default.

**Acceptance Criteria**

* [ ] Tasks under the section inherit unless overridden.

---

### Issue: Insert/Edit YAML `parent:` (File Default)

**Milestone:** M7 — Heading & YAML Defaults
**Labels:** `type:feature`, `area:editor`, `priority:medium`
**Estimate:** 3 pts

**Description**
Set file-level default `parent:` in frontmatter; used when no heading/inline pointers apply.

**Acceptance Criteria**

* [ ] YAML default applied to tasks outside section defaults.

---

### Issue: Heading Rename Watcher → Pointer Rewrite

**Milestone:** M7 — Heading & YAML Defaults
**Labels:** `type:feature`, `area:parser`, `area:editor`, `priority:medium`
**Estimate:** 5 pts

**Description**
Detect heading text/anchor changes and rewrite affected pointers to canonical `#^id` targets.

**Acceptance Criteria**

* [ ] No broken pointers after rename.

---

## M8 — Compactor (With Diff Preview)

### Issue: Compactor Rule A — Same-File Inline → Indentation

**Milestone:** M8 — Compactor
**Labels:** `type:feature`, `area:compactor`, `priority:high`
**Estimate:** 5 pts

**Description**
If an inline pointer targets a parent in the same file, move the subtree under that parent via indentation and remove the inline pointer.

**Acceptance Criteria**

* [ ] Subtree moved; inline pointer removed; formatting preserved.

---

### Issue: Compactor Rule B — Heading Runs

**Milestone:** M8 — Compactor
**Labels:** `type:feature`, `area:compactor`, `priority:high`
**Estimate:** 5 pts

**Description**
For ≥2 consecutive tasks under a heading sharing the same parent, insert a single heading-level pointer and remove the inline pointers.

**Acceptance Criteria**

* [ ] One heading marker replaces multiple identical inlines.

---

### Issue: Compactor Rule C — Promote to YAML Default

**Milestone:** M8 — Compactor
**Labels:** `type:feature`, `area:compactor`, `priority:medium`
**Estimate:** 3 pts

**Description**
If all top-level tasks resolve to the same parent, set YAML `parent:` and drop redundant heading/inline pointers.

**Acceptance Criteria**

* [ ] YAML default present; duplicates removed; idempotent.

---

### Issue: Diff Preview & Idempotency Tests

**Milestone:** M8 — Compactor
**Labels:** `type:feature`, `area:compactor`, `area:test`, `priority:medium`
**Estimate:** 5 pts

**Description**
Preview compaction changes via VS Code diff, then apply as a single edit. Add golden tests to ensure parse→compact→parse reaches fixed point.

**Acceptance Criteria**

* [ ] Diff preview works per file.
* [ ] Re-running compactor yields no further changes.

---

## M9 — Multi-Select, Bulk Ops, Safety

### Issue: Non-Contiguous Selection Model

**Milestone:** M9 — Multi-Select
**Labels:** `type:feature`, `area:webview`, `priority:high`
**Estimate:** 5 pts

**Description**
Enable ctrl/cmd-click selection of multiple tasks across columns; shift-click for range selection.

**Acceptance Criteria**

* [ ] Selection state persists across scroll/column changes.

---

### Issue: Bulk Ops Toolbar (Toggle/Reparent/Tag/Due)

**Milestone:** M9 — Multi-Select
**Labels:** `type:feature`, `area:editor`, `priority:medium`
**Estimate:** 5 pts

**Description**
Apply operations to selected tasks in a single `WorkspaceEdit`.

**Acceptance Criteria**

* [ ] Bulk toggle/reparent works; relative order preserved.

---

### Issue: Collision & Cycle Detection for Batch Moves

**Milestone:** M9 — Multi-Select
**Labels:** `type:feature`, `area:editor`, `priority:medium`
**Estimate:** 3 pts

**Description**
Detect illegal drops (into descendant) and show a toast explaining why.

**Acceptance Criteria**

* [ ] Illegal operations blocked with clear messaging.

---

## M10 — Performance, Views, Polish

### Issue: Worker-Thread Parser/Compactor

**Milestone:** M10 — Perf & Polish
**Labels:** `type:perf`, `area:parser`, `priority:high`
**Estimate:** 5 pts

**Description**
Offload parsing and compaction to a worker to keep the extension host responsive.

**Acceptance Criteria**

* [ ] No UI jank during large scans/compactions.

---

### Issue: Row Height Cache & Scroll Restore

**Milestone:** M10 — Perf & Polish
**Labels:** `type:perf`, `area:webview`, `priority:medium`
**Estimate:** 3 pts

**Description**
Cache measured row heights; restore per-column scroll position on navigation/refresh.

**Acceptance Criteria**

* [ ] Smooth scrolling with 10k+ tasks.

---

### Issue: Saved Views (Filters/Sorts/Breadcrumb)

**Milestone:** M10 — Perf & Polish
**Labels:** `type:feature`, `area:webview`, `priority:medium`
**Estimate:** 5 pts

**Description**
Persist and load named views stored as JSON in workspace.

**Acceptance Criteria**

* [ ] Create, switch, delete views.

---

### Issue: Settings UI & A11y Audit

**Milestone:** M10 — Perf & Polish
**Labels:** `type:ux`, `area:webview`, `area:editor`, `priority:medium`
**Estimate:** 3 pts

**Description**
Expose settings (indent width, pointer style, debounce, compactor mode). Audit ARIA roles and keyboard parity.

**Acceptance Criteria**

* [ ] All settings configurable.
* [ ] Passes high-contrast & screen reader checks.

---

## M11 — Docs, Packaging, Release

### Issue: README & Conventions Docs

**Milestone:** M11 — Docs & Release
**Labels:** `type:docs`, `area:release`, `priority:high`
**Estimate:** 3 pts

**Description**
Document concepts, pointer conventions, section scope, compactor rules, shortcuts.

**Acceptance Criteria**

* [ ] README complete with screenshots/gifs.
* [ ] `/docs/conventions.md` published.

---

### Issue: Troubleshooting & FAQ

**Milestone:** M11 — Docs & Release
**Labels:** `type:docs`, `area:diagnostics`, `priority:medium`
**Estimate:** 2 pts

**Description**
Common issues: unresolved pointers, duplicate IDs, cycles; remedies and tips.

**Acceptance Criteria**

* [ ] Users can resolve issues following the guide.

---

### Issue: E2E Pass, Versioning, Publish

**Milestone:** M11 — Docs & Release
**Labels:** `type:infra`, `area:release`, `priority:high`
**Estimate:** 5 pts

**Description**
Run E2E tests, bump version, generate changelog, and publish to Marketplace.

**Acceptance Criteria**

* [ ] All E2E scenarios pass (toggle, drag, cross-file reparent, compact).
* [ ] Extension published with release notes.

---

## Optional: Project Setup Issues

### Issue: Create Milestones & Labels

**Milestone:** M0 — Scaffold & CI
**Labels:** `type:infra`, `area:release`, `priority:medium`
**Estimate:** 1 pt

**Description**
Create milestones M0–M11 and the label set suggested above.

**Acceptance Criteria**

* [ ] Milestones present with due dates.
* [ ] Labels created with colors.
