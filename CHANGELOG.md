# Changelog

## [1.0.0] - 2026-06-16

First release as an installable pi package, maintained as a fork of
[EJX537/pi-cell-actions](https://github.com/EJX537/pi-cell-actions).

### Added

- `package.json` with a `pi` manifest, so the extension installs with
  `pi install git:github.com/jagged3dge/pi-cell-actions`.
- `npm run check:patches`, which resolves every pi internal the extension patches and reports the
  ones that moved. `npm run check` runs it after a typecheck.
- TypeScript typechecking against the installed pi packages.
- CI that runs the checks on push, pull request, and a weekly pi release check.

### Changed

- README installation, compatibility and maintenance sections.
- Verified against pi 1.9.0: all ten patched internals still resolve.