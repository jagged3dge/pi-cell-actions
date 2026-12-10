# pi cell actions

A [pi](https://www.npmjs.com/package/@earendil-works/pi-coding-agent) extension that makes the
fullscreen chat feel less read-only: copies come from the source text, tables select like a
spreadsheet, and every message gets a small action menu.

This repository is a maintained fork of [EJX537/pi-cell-actions](https://github.com/EJX537/pi-cell-actions).
The original author published it as a code dump and does not plan to keep it working across pi
releases. This fork packages it properly and keeps it loading on current pi versions. See
[Maintenance](#maintenance) for what that means in practice.

## Install

Install the package straight from this repository:

```sh
pi install git:github.com/jagged3dge/pi-cell-actions
```

Pin a tag or commit if you want a stable copy:

```sh
pi install git:github.com/jagged3dge/pi-cell-actions@v1.0.0
```

Try it for one run without touching your settings:

```sh
pi -e git:github.com/jagged3dge/pi-cell-actions
```

To uninstall:

```sh
pi remove git:github.com/jagged3dge/pi-cell-actions
```

The selection features need pi's fullscreen mode. Settings live under `cellActions` in pi's
`settings.json`, globally or per project:

```json
{ "cellActions": { "copyMarkdown": "rendered" } }
```

`copyMarkdown` sets what a Markdown selection copies. The default, `rendered`, copies the text as
drawn, without Markdown syntax. `source` copies the raw Markdown, and whole table rows as Markdown rows.

## What it does

**Copy from source text.** pi normally copies the rows it drew, so wrapped lines turn into newlines
and gutters come along. With this extension, a selection copies the text each block came from.

| Selection over | Copies |
| --- | --- |
| A wrapped paragraph | One line, with no wrap newlines |
| A code block | The code without line numbers or the language label, with wrapped lines whole and tabs restored |
| Bars, margins, padding | Nothing: they stay out of both the highlight and the copy |

**Spreadsheet-style table selection.**

| Gesture | Selects | Copies |
| --- | --- | --- |
| Drag inside one cell | Text in that cell | The cell's text, with words broken by a wrap rejoined |
| Drag out of the cell | A rectangle of whole cells, following the pointer | TSV |
| Double-click | One cell | The cell's text |
| Triple-click | One row | The row as TSV |

**Action menu.** Hover a message, code block, table or tool call, and a `⋯` button appears at its top
right. Click it for actions: copy, copy a table as Markdown, TSV or CSV, copy a tool call's input or
output, and run a shell code block. Arrow keys, Enter and Esc work in the menu.

## Compatibility

This extension patches **private internals** of pi's TUI, such as the selection methods on
`TuiAltScreen`. Those internals are not an API, so a pi release can move them at any time.

Two things follow from that:

- Patches are duck-typed and layered. A method that has gone missing is skipped, and a layer that
  throws is dropped, so a bad upgrade degrades the extension instead of crashing pi.
- `npm run check:patches` resolves every internal this extension patches against the installed pi
  and fails loudly when one has moved. CI runs it on every push and on every new pi release.

If a patch check fails after a pi upgrade, open an issue with the pi version (`pi --version`) and the
failing target names.

The run action runs a code block in your login shell, outside any sandbox.

## Development

```sh
npm install
npm run check        # typecheck, validate the pi manifest, verify the patched pi internals resolve
```

Run one check on its own with `npm run typecheck`, `npm run check:package`, or `npm run check:patches`.

`npm run typecheck` also needs an installed pi, because the extension is type-checked against the
real component and TUI classes.

| Path | What it is |
| --- | --- |
| `cell-actions/index.ts` | Entry point: the hover button and action menus |
| `cell-actions/selection-source.ts` | Maps a selection to the components that drew it and asks each one for its source text |
| `cell-actions/table-selection.ts` | In-cell drags, cell rectangles, and double- and triple-click in tables |
| `cell-actions/markdown-source.ts`, `source-text.ts` | Source text for Markdown, and the row-to-source mapping |
| `cell-actions/code-blocks.ts`, `tables.ts`, `fences.ts` | Code block and table rendering |
| `cell-actions/run.ts` | Runs shell code blocks |
| `lib/pi-patcher/` | Layered, reload-safe patches on pi internals |
| `lib/custom-tui/` | The chip, action strip and cell chrome helpers it uses |
| `scripts/check-package.ts` | Validates the `pi` manifest in `package.json` |
| `scripts/check-patches.ts` | Resolves the patched pi internals and reports the ones that moved |

The source files arrived from a larger personal extensions tree and are otherwise unchanged. Tests
stay behind in that tree, because they need its harness.

## Maintenance

This fork is maintained on a best-effort basis:

- **Accepted:** fixes that keep the extension loading and behaving correctly on new pi releases,
  packaging and documentation fixes.
- **Not planned:** new features, or supporting pi versions older than the one in `devDependencies`.

Version numbers follow semver for the package itself. A pi release that breaks a patched internal is
reported in [CHANGELOG.md](CHANGELOG.md) rather than as a breaking version bump, since nothing in
this package's own API changed.

## Credits

Original author: [EJX537](https://github.com/EJX537). This fork keeps the original MIT license and
the original source code.

## License

[MIT](LICENSE)