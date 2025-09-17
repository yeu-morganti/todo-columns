# Project Charter

**Mission**  
Build a VS Code extension (Foam-friendly) that renders Markdown todos in a horizontally scrolling, columnar view where **indent = depth**; supports **cross-file hierarchy** via minimal “parent pointers” (inline/heading/YAML with **section scope**); enables **fast in-webview editing** (toggle, rename, add, delete, reorder, reparent, multi-select); and includes a **compactor** that rewrites pointers to the least-noisy representation—while keeping **Markdown as the single source of truth**, fully local, performant, and accessible at scale.

**Principles**
- **Markdown-first:** no proprietary storage; all state lives in `.md`.
- **Deterministic rules:** parent resolution = **inline > heading > YAML > indent**; heading pointers are **section-scoped**.
- **Minimal noise:** prefer same-file indentation; then heading/YAML defaults; inline only for exceptions; compactor is idempotent.
- **Atomic edits:** one user action = one undo step (even across files).
- **Performance & a11y:** virtualized UI (horizontal columns + per-column vertical lists); full keyboard parity; zero network.

**Success Metrics**
- Index/react ≤150 ms for small edits; smooth scrolling at 60 fps on a 10k-task synthetic workspace.
- All edit ops apply as a single `WorkspaceEdit` with correct undo/redo.
- Compactor re-run yields zero diffs (fixed point).
- Zero broken pointers after heading renames (canonical `#^id` targets).

**Non-Goals (v1)**
- Printing, cloud sync, live collaboration, mobile clients, non-Markdown formats, third-party task/calendar integrations, AI/NLP parsing.


# Scope

## In Scope (v1)
- **Parsing & Indexing:** streamed Markdown scan; task lists (`- [ ]` / `- [x]`); parse/generate `^id`; parse pointers (inline, heading, YAML); heading tree + section boundaries; incremental file watching.
- **Resolution Engine:** effective parent via **inline > heading > YAML > indent**; compute same-file physical parents by indent; detect cycles/unresolved pointers.
- **Columns UI:** horizontally virtualized columns; **per-column vertical virtualization** with sticky headers; breadcrumb; reveal-in-editor; column resizing & pinning; orphans/inbox columns.
- **Editing:** toggle, rename, add sibling/child, delete subtree; reorder among siblings; indent/outdent (same file); drag-and-drop with vertical/horizontal autoscroll; illegal-drop guards; readable undo labels.
- **Cross-File Reparent (logical):** ensure target `^id`; write/replace inline pointer; **canonicalize to `#^id`** (auto-attach `^id` to headings that become targets); multi-select batch reparent.
- **Defaults:** insert/edit **heading pointer** (section default) and **YAML `parent:`** (file default); subheadings inherit unless overridden; pointer hygiene on heading rename.
- **Compactor (idempotent, with diff preview):**
  - **A)** Same-file inline → move subtree by indent; drop inline.
  - **B)** ≥2 consecutive tasks under a heading share parent → one heading pointer; drop identical inlines.
  - **C)** All top-level tasks resolve to same parent → promote to YAML; drop redundant heading/inline pointers.
  - **D)** Keep inline only for exceptions/cross-file.
- **Diagnostics:** unresolved pointers, duplicate `^id`, cycles, malformed markers; quick fixes (create `^id`, repair pointer).
- **Saved Views & Settings:** named views (filters/sorts/breadcrumb); settings for indent width, pointer style (quiet/visible), ignore regions, indexing debounce, compactor aggressiveness, a11y.

## Out of Scope (v1)
- Default cross-file physical moves of text (except compactor Rule A within the same file).
- Third-party sync/services; real-time multi-user merges/locks.
- Non-Markdown sources (DB/CSV/JSON).
- Browser/mobile builds of the UI.
- Printer/receipt workflows; QR codes.

## Constraints & Assumptions
- Runs in VS Code without Foam, while respecting Foam/Obsidian conventions (`[[wikilinks]]`, `^id`).
- No network usage; all processing local.
- Preserve formatting (bullets, spacing, line endings, encodings).
- Accessibility: keyboard parity; ARIA roles (treegrid/lists); high-contrast friendly.
