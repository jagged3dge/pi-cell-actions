/**
 * Reports the pi internals this extension patches that the installed pi no longer has.
 *
 * Every target is a private method or getter of pi, so a pi upgrade can move or rename one
 * without a type error. `patch()` then silently installs nothing and the feature goes quiet.
 * This script resolves each target the extension actually uses and exits non-zero when one is
 * missing, so a broken upgrade fails here instead of in the terminal.
 *
 * Static targets only: instance targets need a live TUI. The per-cell `render` and
 * `handleMouse` targets are not listed because they always resolve through a fallback.
 */

import {
	assistantUpdateContent,
	layoutMouseDispatch,
	original,
	selectionTargets,
	type Target,
	tuiHasOverlay,
} from "../lib/pi-patcher/index.ts";

const targets: Target<any, any, any>[] = [
	assistantUpdateContent,
	layoutMouseDispatch,
	tuiHasOverlay,
	...Object.values(selectionTargets),
];

const missing: string[] = [];
const found: string[] = [];

for (const target of targets) {
	const host = target.host();
	if (!host || !original(target)) {
		missing.push(target.id);
		continue;
	}
	found.push(target.id);
}

for (const id of found) console.log(`ok      ${id}`);
for (const id of missing) console.error(`MISSING ${id}`);

if (missing.length === 0) {
	console.log(`\nAll ${targets.length} patched pi internals resolve.`);
	process.exit(0);
}

console.error(
	`\n${missing.length} of ${targets.length} patched pi internals no longer resolve on the installed pi.\n` +
		`Fix them in lib/pi-patcher/targets.ts, or pin a pi version this extension still supports.`,
);
process.exit(1);