# Contributing to Classbook

Thanks for helping! Useful contributions:

- **Widgets and animation recipes** for `skill/classbook/references/widgets.md` (keep them under ~150 lines, offline, theme-aware).
- **Example classbooks** in other subjects and languages (put the source notes in `examples/` and the built site in `docs/`).
- **Engine improvements** in `skill/classbook/engine/` (accessibility, new macros, syntax highlighting for more languages).
- **Translations** of the interface strings.

## Workflow

1. Fork, create a branch.
2. Change the engine in `skill/classbook/engine/`, then refresh the demo:
   `python skill/classbook/scripts/new_classbook.py docs/demo --title x --force && python skill/classbook/scripts/check.py docs/demo`
3. `check.py` must report 0 errors. Look at the pages on desktop and at phone width.
4. Re-zip the skill: `cd skill && zip -r ../docs/download/classbook.zip classbook`
5. Open a pull request with a screenshot.

Keep the visual language (warm paper, ink borders, monospace) and the rule that every feature is optional.
