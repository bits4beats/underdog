# Underdog: online scoreboard

<img src="icon.svg" alt="" width="96">

A browser scoreboard with a digital look (black background, bright red 7-segment digits). No server, no build, no dependencies. State is saved in the browser (`localStorage`), so a reload or a closed tab loses nothing. Volleyball is the first sport; the core is sport-independent.

## Use it

Open `index.html` in a browser (also works from `file://`), or use it online at <https://bits4beats.github.io/underdog/>. Best used in landscape on a tablet or a laptop; press `F` for fullscreen.

The big digits are the current set points; the medium digits are the sets won; the small line shows finished sets. Tap/click a big score to add 1 point. Click a team name to rename it. UI language (Italian default with browser detection, English; add a language by adding one block to `js/i18n.js`), display color (red default, green, amber, cyan, white; the browser tab icon follows the color; changing it does not reset the match) and match rules are in **Settings**.

## Shortcuts

Press `H` or `?` in the page for the list.

- Generic: `Z` / `Ctrl+Z` undo, `Y` / `Ctrl+Y` redo, `S` swap sides, `F` fullscreen, `N` new match, `H` / `?` help.
- Volleyball: `A` or `←` +1 home, `L` or `→` +1 away, `Shift+A` / `Shift+L` −1, `T` / `Shift+T` timeout home / away.

Mistakes are always fixable: undo/redo (up to 500 steps), −1 buttons, editable names.

## Volleyball rules (configurable)

- Best of 5 (default) or 3. Sets to 25 with a 2-point lead, no cap; deciding set to 15 with a 2-point lead.
- A won set closes automatically; undo reopens it. After the last set, scoring is locked until undo or New match.
- The team that scored last serves (red dot). "Change ends" notice at 8 in the deciding set. 2 timeouts per team per set.

## Tests

```
node --test tests/*.test.js
```

The same checks run in the browser at `index.html?selftest`.

## Add a sport

1. Copy `js/sports/_template.js` to `js/sports/<sport>.js` and fill in rules, `view`, `shortcuts`, `configFields`.
2. Add a `<script>` line for it in `index.html`, after `engine.js`.
3. Add the UI strings it uses to `js/i18n.js`.

The core (`js/engine.js`) and the UI (`js/ui.js`) need no change. Ideas: table tennis (11 points, 2-point lead, serve every 2 points), basketball (periods, +1/+2/+3, fouls).

## Layout

- `index.html`: page and styles
- `js/engine.js`: state, undo/redo, persistence, sport registry
- `js/sports/`: one file per sport
- `js/ui.js`: 7-segment rendering, controls, help and settings
- `js/i18n.js`: UI strings
- `tests/`: shared checks and Node runner
- `icon.svg`: the project icon (red version of the favicon)
- `CLAUDE.md`: short guide for contributors and AI assistants (commands, layout, conventions)

## GitHub Pages

GitHub Pages publishes the default branch, so every push to `main` updates <https://bits4beats.github.io/underdog/>.

## License

[MIT](LICENSE)
