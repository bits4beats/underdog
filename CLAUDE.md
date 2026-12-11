# Underdog: CLAUDE.md

Static, dependency-free browser scoreboard (black background, 7-segment digits). Volleyball first; the core is sport-independent. See `README.md` for usage, rules and shortcuts.

## Commands

- Run: open `index.html` (works from `file://`); `index.html?selftest` runs the checks in the browser.
- Test: `node --test tests/*.test.js` (use the glob; `node --test tests/` fails on Node 22).
- No build step, no npm dependencies, no ES modules.

## Layout

- `index.html`: page, CSS, theme variables (`data-theme`), placeholder `<link id="favicon">`.
- `js/engine.js`: state, undo/redo (500 steps), persistence, sport registry. Never contains sport rules.
- `js/sports/*.js`: one plugin per sport (`defaultConfig`, `initialState`, `reduce`, `view`, `shortcuts`, `configFields`). Copy `_template.js` to add one, then add a `<script>` line in `index.html` after `engine.js`.
- `js/ui.js`: 7-segment SVG rendering, keyboard/touch, help/settings, themes, favicon.
- `js/i18n.js`: UI strings. One block per language (needs `langName`); a test fails if a language misses a key.
- `tests/checks.js`: shared checks (used by Node and `?selftest`); `tests/engine.test.js` is the runner.

## Conventions

- Scripts are UMD-style plain files so they load via `<script>` and `require()` in Node.
- Sport logic stays in pure functions (`reduce`, `view`); no DOM in engine or sports.
- All identifiers, files, docs and commit messages in English; UI strings go through `i18n.js` (Italian default, browser language detected).
- Browser storage (`localStorage`): match state under `scoreboard.v1`, color theme under `scoreboard.theme`, language under `LANG_KEY` (see `js/ui.js`).
- Update `README.md` when behavior, shortcuts, rules or layout change.
- Branches follow `<prefix>-<codename>-<card number>`; the default branch is `main`.
