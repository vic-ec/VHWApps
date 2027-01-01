# CLAUDE.md

Guidance for Claude Code when working in this repository.

## What this is

A client-side-only web app that helps Victoria Hospital Emergency Centre staff request system accounts, a parking disc and a blood gas logon. No backend, no build step, no storage: answers live in the page and are gone on refresh. GitHub Pages serves the repo root of `main` at `vic-ec.github.io/VHWApps`, so **anything pushed to `main` is live at once**.

Run it by opening `index.html` or serving the folder. Outside requests are jsPDF (cdnjs) and the Barlow fonts (Google Fonts).

## Flow

Board (pick items) -> form (only the questions those items use) -> pack (files and emails). `body[data-view]` is `form` or `pack`.

- `core/app.js` (`App`): module registry and page flow. Every question is drawn once, then shown or hidden, so answers survive a change of picks.
- `core/fields.js` (`Fields`): the shared questions, the supervisor-to-email list, and drawing and checking of every question.
- `core/email-engine.js` (`EmailEngine`): turns a draft `{ to, cc, subject, body }` into a `mailto:` link. The same draft is shown as text to copy.
- `core/pdf-engine.js` (`PDFEngine`): jsPDF set-up and base64 logos. Large: search it, don't read it whole.
- `core/parking-disc.js` (`ParkingDisc`): lays out plate, vehicle and mobile in the disc's white block. One `layout()` feeds both the live preview (SVG) and the PDF, which it writes itself without jsPDF.
- `core/disc-artwork.js`: generated from the hospital's own parking disc PDF. Don't edit by hand.
- `core/download.js` (`Download`): saves a file.
- `styles.css`: the direction-sign look. Yellow (`--lit`) marks picked rows, the main action and the attach step, nothing else. Picked website rows are mint instead (`#board-links`).

## Modules

Each file in `modules/` calls `App.register({...})`; the `<script>` order in `index.html` is the order on the sign.

- Website items: `id, title, means?, summary, icon, link: { url, label, warning?, guide?: { url, label } }`.
- Form items: `id, title, summary, icon, needs` (keys from `Fields.SHARED`), `extraFields`, `pdfLabel`, `pdfName(userData)`, and either `generatePDF(userData)` (returns a jsPDF doc) or `getFile(userData)` (returns a Blob). Optional: `getEmail(userData)` (leave it out when there is nothing to send, as for the parking disc), `means` (spells out an abbreviation after the title on the sign), `short` (title for the phone menu), `uses` (shared answers it adds only when another chosen form asks for them), `requiresToo(value)`, `preview`, `pdfHint`, `pdfIsCopy`, `video`.
- Questions are required unless they have `optional: true`.
- `icon` names an `<symbol id="i-...">` in `index.html`.

**Gotcha:** `userData` holds only the shared questions. A module reads its own `extraFields` with `document.getElementById(id)`.

## Conventions

- PDF layouts use named dimensions and small helpers, not patched y-offsets.
- Check a question when the person leaves it; on submit, move to the first problem.
- Set anything people typed with `textContent`, never `innerHTML`.
- `modules/docx.iife.js` and `assets/eccr_template.docx` are not used by the page.
