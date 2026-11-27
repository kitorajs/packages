import "./vocabulary.js";
import { formatBinding, parseBinding, resolveChord } from "./binding.js";
import { whensMayOverlap } from "./when.js";
import { startsWithScreenReaderKey } from "./a11y.js";
//#region src/core/analyze.ts
/**
* Keys a web page cannot have, per platform (K36): the browser or the OS acts
* on them before (or instead of) delivering them to the page, in a normal tab.
* Written with `Mod` where the key is the platform's primary modifier.
*/
const RESERVED_KEYS = {
	mac: [
		"Mod+W",
		"Mod+T",
		"Mod+N",
		"Mod+Q",
		"Mod+Shift+T",
		"Mod+Shift+N",
		"Mod+Shift+W",
		"Mod+Tab",
		"Mod+H",
		"Mod+M",
		"Mod+Space",
		"Ctrl+Tab",
		"Ctrl+Shift+Tab"
	],
	win: [
		"Mod+W",
		"Mod+T",
		"Mod+N",
		"Mod+Shift+T",
		"Mod+Shift+N",
		"Mod+Shift+W",
		"Mod+Tab",
		"Mod+Shift+Tab",
		"Mod+PageUp",
		"Mod+PageDown",
		"Alt+F4",
		"Meta+L",
		"Meta+D"
	],
	linux: [
		"Mod+W",
		"Mod+T",
		"Mod+N",
		"Mod+Shift+T",
		"Mod+Shift+N",
		"Mod+Shift+W",
		"Mod+Tab",
		"Mod+Shift+Tab",
		"Mod+PageUp",
		"Mod+PageDown",
		"Alt+F4"
	]
};
/** The reserved keys of `platform`, canonical and resolved, for set lookups. */
function reservedKeys(platform) {
	return new Set(RESERVED_KEYS[platform].map((text) => formatBinding(parseBinding(text).map((chord) => resolveChord(chord, platform)))));
}
/** Two rules can see the same key unless they belong to two different overlays (or one to the page), K28. */
function overlaysMayOverlap(a, b) {
	const left = a.rule.overlay;
	const right = b.rule.overlay;
	return left === "*" || right === "*" || left === right;
}
function sameArgs(a, b) {
	return JSON.stringify(a) === JSON.stringify(b);
}
function isPrefix(short, long) {
	if (short.binding.length >= long.binding.length) return false;
	return formatBinding(long.binding.slice(0, short.binding.length)) === short.canonical;
}
/**
* Analyzes the effective rules (highest priority first, as `Keymap.effective()`
* returns them). Each pair is reported once.
*/
function analyzeKeymap(rules, options) {
	const findings = [];
	const involves = (...list) => options.only === void 0 || list.some((rule) => options.only?.has(rule.uid) ?? false);
	for (const bad of options.invalid ?? []) findings.push({
		kind: "invalid",
		message: bad.reason,
		rules: [],
		invalid: bad
	});
	const reserved = reservedKeys(options.platform);
	for (const rule of rules) {
		if (!involves(rule)) continue;
		if (options.commandIds && !options.commandIds.has(rule.command)) findings.push({
			kind: "invalid",
			message: `"${rule.keyText}" runs "${rule.command}", which is not a registered command`,
			rules: [rule]
		});
		const first = formatBinding(rule.binding.slice(0, 1));
		if (reserved.has(first)) findings.push({
			kind: "reserved",
			message: `"${first}" is kept by the browser or OS on ${options.platform}; the page never receives it`,
			rules: [rule]
		});
		if (options.screenReader && rule.rule.on !== "keyup" && startsWithScreenReaderKey(rule.binding)) findings.push({
			kind: "screen-reader",
			message: `"${rule.keyText}" (${rule.command}) starts with "${first}", a screen-reader browse-mode key: NVDA, JAWS and VoiceOver Quick Nav take it, so it never reaches the page there; add a modifier or keep the single-character switch available`,
			rules: [rule]
		});
	}
	for (let i = 0; i < rules.length; i++) {
		const a = rules[i];
		if (!a) continue;
		for (let j = i + 1; j < rules.length; j++) {
			const b = rules[j];
			if (!b || !involves(a, b)) continue;
			if ((a.rule.on ?? "keydown") !== (b.rule.on ?? "keydown")) continue;
			if (!whensMayOverlap(a.rule.when, b.rule.when)) continue;
			if (!overlaysMayOverlap(a, b)) continue;
			if (a.canonical === b.canonical) {
				if (a.command === b.command && sameArgs(a.rule.args, b.rule.args)) continue;
				if (a.layer === b.layer) findings.push({
					kind: "conflict",
					message: `"${a.canonical}" runs both "${a.command}" and "${b.command}" in the ${a.layer} layer; "${a.command}" wins by order`,
					rules: [a, b]
				});
				else findings.push({
					kind: "shadowed",
					message: `"${a.canonical}" in the ${a.layer} layer (${a.command}) hides the ${b.layer} binding of "${b.command}"`,
					rules: [a, b]
				});
				continue;
			}
			const [short, long] = a.binding.length < b.binding.length ? [a, b] : [b, a];
			if (isPrefix(short, long)) findings.push({
				kind: "prefix",
				message: `"${short.canonical}" (${short.command}) is the start of "${long.canonical}" (${long.command}); it fires only after the sequence timeout`,
				rules: [short, long]
			});
		}
	}
	return findings;
}
//#endregion
export { RESERVED_KEYS, analyzeKeymap, reservedKeys };
