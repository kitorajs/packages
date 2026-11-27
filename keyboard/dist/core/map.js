import { messageText } from "./commands.js";
//#region src/core/map.ts
/** How a `when` written as a function reads in the map (it cannot be serialised). */
const MAP_FUNCTION_WHEN = "(function)";
/** The category of commands that declare none. */
const MAP_NO_CATEGORY = "Other";
/** Every command with each of its effective bindings, sorted by category, then title, then key (K147). */
function keyboardMap(keyboard, options = {}) {
	const byCommand = /* @__PURE__ */ new Map();
	for (const entry of keyboard.commands.list()) {
		const title = messageText(entry.spec.title);
		const category = entry.spec.category === void 0 ? MAP_NO_CATEGORY : messageText(entry.spec.category);
		const rows = keyboard.keymap.effective().filter((rule) => rule.command === entry.id).map((rule) => ({
			command: entry.id,
			title,
			category,
			key: rule.keyText,
			when: rule.rule.when === void 0 ? null : typeof rule.rule.when === "string" ? rule.rule.when : MAP_FUNCTION_WHEN,
			source: rule.layer,
			plugin: rule.source ?? null
		}));
		if (rows.length === 0 && options.includeUnbound) rows.push({
			command: entry.id,
			title,
			category,
			key: null,
			when: null,
			source: null,
			plugin: null
		});
		byCommand.set(entry.id, rows);
	}
	return [...byCommand.values()].flat().toSorted((a, b) => a.category.localeCompare(b.category) || a.title.localeCompare(b.title) || (a.key ?? "").localeCompare(b.key ?? ""));
}
/** The map as pretty JSON with the platform it was resolved for. */
function keyboardMapJson(keyboard, options = {}) {
	return `${JSON.stringify({
		platform: keyboard.platform,
		bindings: keyboardMap(keyboard, options)
	}, null, 2)}\n`;
}
/** Escapes a markdown table cell: pipes and backticks would break the row. */
function cell(text) {
	return text.replaceAll("|", "\\|").replaceAll("\n", " ");
}
/** A key in a markdown cell: code spans, chords split so `g i` reads as two presses. */
function keyCell(key) {
	if (key === null) return "—";
	return key.split(" ").map((chord) => chord.includes("`") ? cell(chord) : `\`${cell(chord)}\``).join(" then ");
}
/** The map as markdown: one `##` section per category, a table of command, keys, when and source (K147). */
function keyboardMapMarkdown(keyboard, options = {}) {
	const entries = keyboardMap(keyboard, options);
	const lines = [
		`# ${options.title ?? "Keyboard shortcuts"}`,
		"",
		`Platform: ${keyboard.platform}. Generated from the command registry and the effective keymap.`
	];
	const categories = [...new Set(entries.map((entry) => entry.category))];
	for (const category of categories) {
		lines.push("", `## ${cell(category)}`, "", "| Command | Keys | When | Source |", "|---|---|---|---|");
		for (const entry of entries.filter((item) => item.category === category)) {
			const source = entry.source === null ? "—" : entry.plugin ? `${entry.source} (${cell(entry.plugin)})` : entry.source;
			lines.push(`| ${cell(entry.title)} | ${keyCell(entry.key)} | ${entry.when === null ? "" : `\`${cell(entry.when)}\``} | ${source} |`);
		}
	}
	return `${lines.join("\n")}\n`;
}
//#endregion
export { MAP_FUNCTION_WHEN, MAP_NO_CATEGORY, keyboardMap, keyboardMapJson, keyboardMapMarkdown };
