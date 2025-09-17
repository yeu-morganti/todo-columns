# Product Charter

## Mission

Build a VS Code extension (Foam-friendly) that renders Markdown todos in a horizontally scrolling, columnar view where indent = depth; supports cross-file hierarchy via minimal "parent pointers" (inline/heading/YAML with section scope); enables fast in-webview editing (toggle, rename, add, delete, reorder, reparent, multi-select); and includes a compactor that rewrites pointers to the least-noisy representation—while keeping Markdown as the single source of truth, fully local, performant, and accessible at scale.

## Principles

- Markdown-first: no proprietary storage; all state lives in `.md`.
- Deterministic parent precedence: resolve parents via inline > heading > YAML > indent, with heading pointers scoped to their heading section.
- Minimal pointer noise: prefer same-file indentation, then heading/YAML defaults; inline only for exceptions; compactor is idempotent.
- Atomic edits: one user action maps to one undo step, even when multiple files update.
- Performance & accessibility: virtualized UI (horizontal columns + per-column vertical lists); full keyboard parity; zero network.

## Success Metrics

- Index/react ≤150 ms for small edits; smooth scrolling at 60 fps on a 10k-task synthetic workspace.
- All edit ops apply as a single `WorkspaceEdit` with correct undo/redo labeling.
- Compactor re-run yields zero diffs (fixed point).
- Zero broken pointers after heading renames (canonical `#^id` targets).

## Non-Goals (v1)

- Printing, cloud sync, live collaboration, mobile clients, non-Markdown formats, third-party task/calendar integrations, AI/NLP parsing.

# Functional Requirements

## Markdown Parsing & Indexing

- Stream Markdown documents, skipping fenced code blocks, blockquotes, and tables by default.
- Detect task markers `- [ ]` / `- [x]` with bullet aliases `- * + 1.`.
- Parse and generate `^id` anchors and collect heading hierarchy for section scoping.
- Watch files incrementally to keep the index up to date.

## Parent Resolution & Pointers

- Resolve each task's effective parent using inline > heading > YAML > indent precedence.
- Treat heading pointers as section-scoped defaults for descendant tasks until another pointer overrides them.
- Maintain same-file physical parents using indentation; detect cycles and unresolved pointers.
- Canonicalize cross-file references to `#^id`, auto-adding `^id` anchors to targeted headings.

## Columns UI

- Render tasks in horizontally scrolling columns with per-column vertical virtualization and sticky headers.
- Provide breadcrumb navigation, reveal-in-editor integration, column resizing, and column pinning.
- Surface dedicated columns for inbox/orphans based on pointer resolution results.

## Editing Capabilities

- Toggle completion, rename, add sibling/child, and delete subtrees from the webview.
- Reorder tasks among siblings and adjust indent/outdent while preserving Markdown formatting.
- Support drag-and-drop with horizontal/vertical autoscroll, illegal-drop guards, and multi-select operations.

## Cross-File Reparenting & Defaults

- When reparenting across files, ensure the target has a canonical `^id` and write/replace inline pointers as needed.
- Insert or update heading-level pointers to set section defaults; manage YAML `parent:` as the file-level default.
- Apply pointer hygiene on heading rename to keep references valid.

## Diagnostics, Compactor, and Saved Views

- Provide diagnostics for unresolved pointers, duplicate `^id` anchors, cycles, and malformed markers, with quick fixes (`^id` creation, pointer repair).
- Offer an idempotent compactor with diff preview to apply pointer minimization policies.
- Persist and restore named views (filters, sorts, breadcrumb) stored locally in the workspace.
- Expose extension settings for indent width, pointer style, indexing debounce, compactor aggressiveness, ignore regions, and accessibility aids.

# Non-Functional Requirements

## Performance & Scale

- Maintain ≤150 ms reaction time for small edits and smooth 60 fps scrolling with workspaces containing 10k tasks.
- Offload expensive parsing or compaction work to background workers when necessary to keep the extension host responsive.

## Determinism & Local-First

- Run entirely offline; never send user data over the network.
- Treat Markdown as the single source of truth and preserve existing formatting, bullets, spacing, line endings, and encodings.
- Guarantee the compactor reaches a fixed point: rerunning it without intervening changes yields no diffs.

## Accessibility & Input

- Provide full keyboard parity for navigation and editing actions.
- Use appropriate ARIA roles (treegrid/lists) and respect VS Code high-contrast themes and screen readers.
- Offer focus management and announcements so screen readers reflect selection changes and mutations.

## Data Integrity & Undo

- Each user action emits a descriptive undo/redo label.
- Batch all text edits triggered by one command into a single `WorkspaceEdit`, even when multiple files change.
- Validate pointer operations before applying edits to avoid introducing broken references.

# UX Acceptance Criteria

## Navigation & Layout

- The `Open Columns View` command launches a horizontally scrolling layout where indent depth maps to column position.
- Column widths can be resized, pinned, and remembered between sessions.
- Breadcrumbs and selection state stay in sync with the active task and reveal the corresponding editor location on request.

## Editing Feedback

- Toggling a task updates the UI instantly and preserves focus.
- Drag-and-drop shows insertion previews and communicates reasons for disallowed drops.
- Bulk operations (multi-select, reparent) display confirmations or toasts summarizing the change.

## Diagnostics & Empty States

- Diagnostics appear inline with tasks and link to quick fixes or suggestions.
- Orphan/inbox columns describe why items appear there and how to resolve them.
- Empty workspace states explain how to get started and link to documentation.

## Accessibility Experience

- All interactive elements offer keyboard shortcuts and focus rings.
- Announce state changes (completion toggles, pointer updates) via VS Code accessibility APIs.
- Ensure color choices satisfy contrast requirements in light/dark/high-contrast themes.

# Editing Model

- Execute each user-visible action as a single VS Code `WorkspaceEdit`, batching cross-file mutations when required.
- Queue displayed status updates (loading, success, failure) so the UI reflects edit lifecycle without double-applying operations.
- Provide a transactional guard that rolls back mutations if any part of the edit fails validation.
- Emit diagnostics for failed edits to surface actionable error messages to the user.

# Pointer Compactor Policy

1. **Same-file inline collapse:** When a subtree can be expressed by indentation within the same file, remove redundant inline pointers after moving the block.
2. **Section default promotion:** If two or more consecutive tasks under a heading share the same parent, record a single heading-level pointer and drop identical inline pointers in that section.
3. **File default promotion:** When all top-level tasks resolve to the same parent, elevate that pointer to the file's YAML `parent:` metadata and prune duplicate heading/inline pointers.
4. **Exception handling:** Retain inline pointers only when they represent cross-file parents or explicit exceptions that cannot be expressed by heading or YAML defaults.
5. Re-running the compactor after applying these rules must produce no further text changes.
