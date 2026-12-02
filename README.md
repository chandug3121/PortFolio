# Chandu Gantasala — Portfolio

Static portfolio site. No build step needed: open `index.html` or serve the folder.

```
portfolio/
├── index.html                 # Page markup (header, hero, stack, projects, experience, footer, modals)
└── assets/
    ├── css/
    │   ├── base.css           # Minimal reset
    │   ├── fonts.css          # @font-face for Geist Sans / Geist Mono
    │   ├── tailwind.css       # Compiled Tailwind v4 utilities + theme tokens (light/dark)
    │   └── custom.css         # Scroll padding + resume modal styles
    ├── js/
    │   ├── main.js            # Theme toggle, rotating title, timezone clock, Ctrl/⌘K palette,
    │   │                      # "More" menu, visitor counter, resume modal + download
    │   ├── drones.js          # Cursor-following multicopter + fixed-wing waypoint drone
    │   └── effects.js         # Mission-path header, intros, scroll reveals, card tilt
    ├── fonts/                 # GeistSans.woff2, GeistMono.woff2
    ├── images/                # Header, profile, project covers, company logos
    │   └── icons/             # Tech-stack SVG icons
    └── docs/resume.pdf
```

## Run locally

```bash
cd portfolio
python3 -m http.server 8000     # or: npx serve .
# open http://localhost:8000
```

## Deploy

Pushes to `main` deploy to GitHub Pages through `.github/workflows/pages.yml`.
One-time setup: in the repo go to **Settings → Pages** and set **Source** to **GitHub Actions**.
The site is then served at https://chandug3121.github.io/PortFolio/.

If you move to a custom domain, update the `canonical`, `og:url` and `og:image` URLs in the
`<head>` of `index.html`.

## Notes

- **Visitor counter** uses the Claude artifact database (`window.claude`). Outside a Claude
  artifact it stays hidden; swap in Firebase/Supabase or a counter API to use it on your own host.
- **Resume download** falls back to a normal browser download when not running as an artifact.
- `tailwind.css` is a compiled build. Put style tweaks in `custom.css`, or set up Tailwind v4
  and regenerate it from `index.html`.
- Edit content (text, links, projects) directly in `index.html`. Project details shown by
  "View Details" live in the `<template id="pd-…">` blocks near the end of `index.html`.
- `og-image.jpg` is the preview card shown when the link is shared.
