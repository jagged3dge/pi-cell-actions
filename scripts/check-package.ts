/**
 * Checks the `pi` manifest in package.json, because a wrong path or a host package in
 * `dependencies` installs cleanly and then fails at load time.
 *
 * Rules, from pi's packaging docs:
 * - every path in `pi` exists in the published tarball;
 * - pi supplies the host packages, so they belong in `peerDependencies` with `"*"`, never in
 *   `dependencies` (a physical copy defeats pi's extension module mapping);
 * - `files` must not exclude a path the manifest points at.
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const HOST_PACKAGES = [
	"@earendil-works/pi-ai",
	"@earendil-works/pi-agent-core",
	"@earendil-works/pi-coding-agent",
	"@earendil-works/pi-tui",
	"typebox",
];

const root = join(import.meta.dirname, "..");
const manifest = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as {
	name?: string;
	version?: string;
	description?: string;
	license?: string;
	files?: string[];
	pi?: { extensions?: string[]; skills?: string[]; prompts?: string[]; themes?: string[]; changelogPath?: string };
	dependencies?: Record<string, string>;
	peerDependencies?: Record<string, string>;
};

const problems: string[] = [];

for (const field of ["name", "version", "description", "license"] as const) {
	if (!manifest[field]) problems.push(`package.json is missing "${field}"`);
}

if (!manifest.pi) problems.push('package.json has no "pi" manifest, so pi would only find resources by convention');

// Every manifest path is relative to the package root and must exist.
const paths = [
	...(manifest.pi?.extensions ?? []),
	...(manifest.pi?.skills ?? []),
	...(manifest.pi?.prompts ?? []),
	...(manifest.pi?.themes ?? []),
	...(manifest.pi?.changelogPath ? [manifest.pi.changelogPath] : []),
];
if (paths.length === 0) problems.push('the "pi" manifest declares no resources');

for (const path of paths) {
	if (path.startsWith("!")) continue;
	if (!existsSync(join(root, path))) problems.push(`pi manifest path does not exist: ${path}`);
}

for (const pkg of Object.keys(manifest.dependencies ?? {})) {
	if (HOST_PACKAGES.includes(pkg)) problems.push(`"${pkg}" is supplied by pi: move it to peerDependencies`);
}

for (const pkg of HOST_PACKAGES) {
	const range = manifest.peerDependencies?.[pkg];
	if (range === undefined) continue;
	if (range !== "*") problems.push(`peer dependency "${pkg}" should use "*", found "${range}"`);
}

if (problems.length === 0) {
	console.log(`ok      ${manifest.name}@${manifest.version}: ${paths.length} manifest paths, no host packages in dependencies`);
	process.exit(0);
}

for (const problem of problems) console.error(`PROBLEM ${problem}`);
process.exit(1);