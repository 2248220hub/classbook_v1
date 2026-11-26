<div align="center">

<img src="docs/video/poster.jpg" alt="Classbook" width="100%">

# Classbook

**Your course notes → an interactive digital classbook.**
A Claude skill that turns lecture notes, slides or PDFs into a website with animations, hoverable formulas,
step-by-step reveals, checked exercises and code labs — one folder, works offline, publishes to GitHub Pages.

[**▶ Live demo**](https://2248220hub.github.io/Numerical_Methods/07.%20Discrete%20Signal%20Analysis/index.html#s1) · [**Landing page**](https://2248220hub.github.io/Numerical_Methods/index.html) · [**Watch the 30-second video**](docs/video/classbook-promo.mp4) · [**Download the skill**](docs/download/classbook.zip)

![MIT](https://img.shields.io/badge/licence-MIT-cfe3b2?style=flat-square&labelColor=1d1b18) ![Claude skill](https://img.shields.io/badge/Claude-skill-e4daf1?style=flat-square&labelColor=1d1b18) ![dependencies](https://img.shields.io/badge/dependencies-none-f8dcc4?style=flat-square&labelColor=1d1b18) ![offline](https://img.shields.io/badge/works-offline-d9e7f5?style=flat-square&labelColor=1d1b18)

<img src="docs/images/tour.gif" alt="A tour of a classbook" width="100%">

video
cla

</div>

---

## What you get

| | |
|---|---|
| 🎞️ **Animations** — a built-in player (play · pause · step · scrub · speed) for orbits, waves, algorithms, timelines | 🔎 **Hover every symbol** — name, meaning and code in Python, Fortran, MATLAB, R, C++, JS, Julia… |
| 🪜 **Step-by-step reveals** — derivations, proofs and stories, one step at a time | 🎛️ **A widget per idea** — sliders and live plots, with a tiny plotting library included |
| ✅ **Practice** — numeric exercises with hints and solutions, multiple-choice quick checks | 📋 **Cheatsheet & Code Lab** — every formula and snippet of a unit, built automatically |
| 🧭 **Learning journey** — stepper, story panel, key idea, checklist, progress saved in the browser | 📱 **Anywhere** — phone, tablet, dark mode, offline, GitHub Pages |

**Only what your course needs.** Every block is optional. A history unit with no code and no formulas gets no Code Lab
or Cheatsheet tab — they hide themselves. Animations only where something actually moves.

<table><tr>
<td><img src="docs/images/animation-orbit.png" alt="animation"></td>
<td><img src="docs/images/hover-symbol.png" alt="hover symbol"></td>
</tr><tr>
<td><img src="docs/images/history-steps.png" alt="step by step"></td>
<td><img src="docs/images/practice.png" alt="practice"></td>
</tr></table>

## How it works

```
 your notes (PDF · slides · markdown · photos)
        │
        ▼
 Claude + classbook skill ── plans units → writes lessons → adds widgets/animations/exercises → checks
        │
        ▼
 my-course/            ← a static website
 ├─ index.html         course map
 ├─ classbook.json     title, colours, languages, units
 ├─ 01. Motion/        content.html · widgets.js · code/ · figures/ · index.html
 └─ assets/            engine (style, app, plotting, KaTeX, font)
```

## Install

**Claude app (web / desktop)** — Settings → Capabilities: code execution on. Then **Customize → Skills → + → Create skill →
Upload a skill** and choose [`docs/download/classbook.zip`](docs/download/classbook.zip).

**Claude Code** — skills enabled in your Claude account load automatically; or copy the folder:

```bash
git clone https://github.com/<you>/classbook
cp -r classbook/skill/classbook ~/.claude/skills/classbook
```

**Without Claude** — the engine is plain Python (standard library) + HTML:

```bash
python skill/classbook/scripts/new_classbook.py my-course --title "Linear Algebra" --languages py:Python,m:MATLAB
python skill/classbook/scripts/add_unit.py my-course --id 02 --name "Eigenvalues" --lessons "Why eigenvectors|Power iteration"
python skill/classbook/scripts/check.py my-course       # build + validate, then open my-course/index.html
```

## Use it

> *"Here are my 12 lecture PDFs for Signals & Systems. Make a classbook: one unit per lecture, Python and MATLAB code,
> animations where something changes in time, exercises from the problem sheets."*

> *"Add a unit on the French Revolution from these notes — no code, a timeline animation and quick checks."*

> *"Turn this Jupyter notebook into a lab page: explain each block, show its output and the significance of the results."*

Then publish: GitHub Desktop → *Add local repository* → *Publish*, and on github.com **Settings → Pages → Deploy from a branch**.

## Repository

| path | |
|---|---|
| [`skill/classbook/`](skill/classbook) | **the skill**: `SKILL.md`, `engine/`, `templates/`, `scripts/`, `references/` |
| [`docs/`](docs) | the GitHub Pages site: landing page, images, video, downloadable skill zip |
| [`docs/demo/`](docs/demo) | a demo classbook built with the skill (motion & orbits, waves, history of astronomy) |
| [`examples/demo-notes/`](examples/demo-notes) | the plain notes the demo was written from — notes in, classbook out |
| [`promo/`](promo) | source of the promo video (an HTML stage filmed frame by frame with Playwright + ffmpeg) |

To publish this repository's own site: **Settings → Pages → Deploy from a branch → `main` / `/docs`**.

## Why it works

Each lesson follows one arc — hook → intuition → precise idea → worked numbers → limits → practice — built on
well-studied learning principles: concrete before abstract, dual coding (words + picture + code), active exploration,
retrieval practice with feedback, worked examples, and honesty about where a method fails.
See [`references/pedagogy.md`](skill/classbook/references/pedagogy.md).

## Built with Classbook

**Numerical Methods for Astrophysics** — the study guide the engine grew out of: 13 units, labs on real Planck
satellite maps, an interactive mind map, Python and Fortran in every formula.

<img src="docs/images/showcase-astro.png" alt="showcase" width="49%"> <img src="docs/images/showcase-lab.png" alt="showcase lab" width="49%">

## Contributing

Ideas, widgets, translations and new example classbooks are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md).
If Classbook helps you learn or teach, a ⭐ helps others find it.

## Licence

[MIT](LICENSE). KaTeX (MIT) and JetBrains Mono (OFL-1.1) are bundled in `assets/`.
