# Dr. Mohd Shoeb — Academic Website

A clean, responsive, single-page academic portfolio modeled closely on the visual layout and typography of `https://noraafshang.github.io/`, built from Dr. Mohd Shoeb's 13-page CV with zero build steps or external frameworks (ready for GitHub Pages).

## Features
- **Alternating full-bleed bands** (dark-field hero/footer, white and soft gray content sections) with automatic light/dark mode support (`light-dark()` CSS tokens) and `IBM Plex Sans`.
- **Interactive dark-field electrochemical simulation** in the hero: adjust the scan-rate slider (`5–200 mV s⁻¹`) to see illustrative ion transport across layered MXene/carbon-fiber electrodes, the CV envelope transition, and the kinetic `b`-value readout.
- **Expandable research themes** with custom vector graphical abstracts and curated Q1 publications.
- **All 82 SCI-indexed publications (2013–2026)** searchable and filterable by keyword, year, author role (First, Corresponding `*`, Equal `#`), and topic. Defaults to curated highlights with a one-click button to display all 82 papers.
- **Publications-per-year chart** generated directly from the CV count (`assets/plate-publications.svg`).
- **Complete CV sections**: About, Education, Fellowships & Guest Editor role, Academic Appointments, Teaching & Student Supervision, Research-to-Application mapping table, Instrument Skills, Peer Review service, all 13 Conferences & Seminars, and References.

## Easy Customization
1. **Update your headshot**: Replace `assets/portrait.jpg` with a newer photo anytime.
2. **Add individual paper DOIs / links**: Add a `url` field to entries in `data/publications.js` and update `scholarLink(p)` in `script.js` to prefer `p.url` when present.
3. **Add MDPI Polymers Special Issue URL**: Link the Guest Editor callout in `index.html` directly to your Special Issue page.

## Deploying to GitHub Pages
1. Create a public GitHub repository named `shoebnano-byte.github.io`.
2. Push or upload all files from this folder (`index.html`, `styles.css`, `script.js`, `data/`, and `assets/`).
3. In **Settings → Pages**, set the source to the `main` branch root (`/`). Your site will go live at `https://shoebnano-byte.github.io/`.
