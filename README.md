# Developer Portfolio

A professional, dark-theme developer portfolio built with plain HTML, CSS, and JavaScript. No frameworks, no build step, no dependencies (Google Fonts are optional and fall back gracefully to system fonts).

## Sections

**Home** · **About Me** · **Skills** · **Projects** · **Education** · **Contact**

## Files

```
index.html              # All sections, semantic markup, case-study modal
css/styles.css          # Dark theme tokens, animations, responsive layouts
js/main.js              # Typing effect, reveals, filters, modal, form validation
assets/favicon.svg      # Site icon
README.md               # This guide
```

## Preview

Open `index.html` in a browser, or serve locally:

```bash
python3 -m http.server 8000
# visit http://localhost:8000
```

## Features & animations

- **Dark theme** with layered surfaces, lime accent, violet highlights, and subtle glow orbs
- **Mobile-friendly** — fluid typography, single-column layouts, and a slide-down navigation drawer
- **Animations** — rotating typed role, staggered code-line reveal, scroll reveal, count-up stats, animated proficiency meters, infinite tech marquee, pointer-following card spotlight, and hover lifts (all respect `prefers-reduced-motion`)
- **Projects** — filterable grid with custom CSS artwork and accessible case-study modals
- **Contact** — inline form validation that opens a `mailto:` draft, plus copy-email button and toast feedback

## Customize

| What | Where |
| --- | --- |
| Name, bio, skills, education, certifications, projects markup | `index.html` |
| Case-study descriptions | `projects` object in `js/main.js` |
| Typed roles list | `roles` array in `js/main.js` |
| Colors, spacing, typography | `:root` tokens in `css/styles.css` |
| Skill bar values | `--level` on each `<i>` inside `.meter-track` in `index.html` |

The contact form uses `mailto:` so it works on a static host. To send to a backend such as Formspree or Netlify Forms, replace the `window.location.href = ...` line in `js/main.js` with a `fetch()` POST.

## Python + SQL Study Material

A hands-on study pack lives in [`study_material/`](study_material/README.md): a guide, a runnable `sqlite3` demo (`app.py`), SQL exercises, and captured demo output (`demo.html`).

```bash
python study_material/app.py
sqlite3 study_material/study.db
```

