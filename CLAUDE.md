# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A single-page, **client-side-only** web app that helps Victoria Hospital Emergency Centre staff apply for system accounts. It runs entirely in the browser — no backend, no build step, no data storage. Everything the user enters lives in the DOM and is discarded on refresh. Deployed as-is to GitHub Pages at `vic-ec.github.io/VHWApps`.

## Running / developing

There is no build, no package manager, no test suite, and no linter. To develop:

- Open `index.html` directly in a browser, or serve the folder statically (e.g. `python3 -m http.server`).
- Deployment = pushing to `main` (GitHub Pages serves the repo root).
- The only external runtime dependency is **jsPDF**, loaded from a CDN `<script>` in `index.html`. `modules/docx.iife.js` is a large vendored library present in the tree but not wired into the current flow.

## Architecture

The app is a three-step flow (Checklist → Capture Details → Generate & Submit) driven by a **module registry** pattern.

**Load order matters** and is fixed in `index.html`: engines first, then `checklist-core.js`, then each `modules/*.js`. Every module file is an IIFE that self-registers by calling `ChecklistCore.register({...})` at parse time, so a module only exists if its `<script>` tag is present. `DOMContentLoaded` then calls `ChecklistCore.render('checklist-container')`.

### Core singletons (all attached to `window`)

- **`ChecklistCore`** (`core/checklist-core.js`) — the controller. Holds the module list, renders the checklist, builds the **shared personal-details form**, runs validation, and orchestrates the reveal of Steps 2 and 3. `collectUserData()` returns the canonical user-data object passed to every module. Note the supervisor→email autocomplete map is hardcoded here in `onSupervisorChange()`.
- **`PDFEngine`** (`core/pdf-engine.js`) — thin jsPDF wrapper (`newDoc()`, `save()`). Also defines the base64-embedded logo constants (`window.LOGO_WCG`, `window.LOGO_NHLS`) that PDF modules draw. This file is very large (~100k tokens) because of the inline image data — read it with `offset`/`limit` or `grep`, not whole.
- **`EmailEngine`** (`core/email-engine.js`) — builds `mailto:` links. Two generators: `generateMailtoLink` (form-to-admin) and `generateSupervisorMailtoLink` (approval request routed to the supervisor). Admin email addresses are hardcoded in the `adminEmails` map.

### Module contract

Each module in `modules/` registers a config object. Two kinds:

- **Redirect-only** — set `isRedirect: true` plus `redirectUrl`, `redirectLabel`, `redirectNote`. No PDF/email; the checklist just shows an external-portal link (e.g. IT, PACS in `it-pacs-accounts.js`).
- **Action modules** — provide `generatePDF(userData)` and/or `getEmailLink(userData)`. Optional hooks: `renderExtraFields()` returns a DOM node of module-specific inputs injected under the shared form; `renderPostEmailActions()` returns an extra element shown in Step 3 (e.g. the Blood Gas how-to video link).

Common fields on every registration: `id`, `title`, `shortTitle`, `description`, and either `icon` (emoji) or `iconImg` (base64 PNG).

### Data flow gotcha

The shared form and module extra-fields are separate. `collectUserData()` reads only the shared fields by their `f-*` element ids. Module-specific values (e.g. `parking-plate`, `nhls-id`, `bg-username`) are **not** in `userData` — each module's `generatePDF`/`getEmailLink` reads its own inputs directly via `document.getElementById(...)`. When adding a field, wire it in the correct place.

Because the flow is `mailto:` + client-side PDF download, there is **no attachment automation** — the generated PDF is downloaded and the email body instructs the user to attach it manually.

## Adding a new module

1. Create `modules/<name>.js` as an IIFE that calls `ChecklistCore.register({...})`.
2. Add a `<script src="modules/<name>.js"></script>` to `index.html` **after** the core scripts.
3. For PDFs, use `PDFEngine.newDoc()` and draw with jsPDF (all existing PDF modules build the form by hand with mm coordinates against a 210mm-wide A4 page).
