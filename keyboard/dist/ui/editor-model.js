import "../core/vocabulary.js";
import { formatBinding, resolveChord, tryParseBinding } from "../core/binding.js";
import { whensMayOverlap } from "../core/when.js";
import { messageText } from "../core/commands.js";
import { createKeymap } from "../core/keymap.js";
import { isCharacterBinding, withModifier } from "../core/a11y.js";
//#region src/ui/editor-model.ts
/** How a `when` written as a function reads in the table. */
const WHEN_FUNCTION_LABEL = "(function)";
/** The order of categories without one. */
const NO_CATEGORY = "Other";
/** Every command with each of its effective bindings, plus unbound commands; sorted by category, then title. */
function buildEditorRows(keyboard) {
	const userCommands = new Set(keyboard.keymap.exportUser().map((rule) => commandOf(rule)));
	const byCommand = /* @__PURE__ */ new Map();
	for (const rule of keyboard.keymap.effective()) {
		const list = byCommand.get(rule.command) ?? [];
		list.push(rule);
		byCommand.set(rule.command, list);
	}
	const rows = [];
	for (const entry of keyboard.commands.list()) {
		const title = messageText(entry.spec.title);
		const category = entry.spec.category === void 0 ? NO_CATEGORY : messageText(entry.spec.category);
		const base = {
			commandId: entry.id,
			title,
			category,
			modified: userCommands.has(entry.id)
		};
		const rules = byCommand.get(entry.id) ?? [];
		if (rules.length === 0) {
			rows.push({
				...base,
				key: `${entry.id}#none`,
				rule: null,
				keyText: null,
				when: null,
				source: null,
				sourceName: null
			});
			continue;
		}
		for (const rule of rules) rows.push({
			...base,
			key: `${entry.id}#${rule.uid}`,
			rule,
			keyText: rule.keyText,
			when: whenText(rule.rule.when),
			source: rule.layer,
			sourceName: rule.source ?? null
		});
	}
	return rows.toSorted((a, b) => a.category.localeCompare(b.category) || a.title.localeCompare(b.title));
}
function whenText(when) {
	if (when === void 0) return null;
	return typeof when === "string" ? when : WHEN_FUNCTION_LABEL;
}
/** The command id of a rule without a removal's leading `-`. */
function commandOf(rule) {
	return rule.command.startsWith("-") ? rule.command.slice(1) : rule.command;
}
/** Resolves a binding text for `platform` to the canonical form rules compare by; `null` when it does not parse. */
function canonicalFor(text, platform) {
	const parsed = tryParseBinding(text);
	if ("error" in parsed) return null;
	return formatBinding(parsed.binding.map((chord) => resolveChord(chord, platform)));
}
/** The rows `filter` keeps (K100, K105). */
function filterRows(rows, filter, platform) {
	const words = (filter.text ?? "").toLowerCase().split(/\s+/).filter((word) => word.length > 0);
	const recorded = filter.keys ? canonicalFor(filter.keys, platform) : null;
	return rows.filter((row) => {
		if (filter.modifiedOnly && !row.modified) return false;
		if (filter.source && filter.source !== "all" && row.source !== filter.source) return false;
		if (recorded !== null) {
			const canonical = row.rule?.canonical;
			if (canonical === void 0 || !(canonical === recorded || canonical.startsWith(`${recorded} `))) return false;
		}
		if (words.length === 0) return true;
		const haystack = [
			row.title,
			row.commandId,
			row.category,
			row.keyText ?? "",
			row.when ?? "",
			row.sourceName ?? ""
		].join(" ").toLowerCase();
		return words.every((word) => haystack.includes(word));
	});
}
/**
* The effective bindings a proposed binding would collide with (K103):
* another command on the same keys, or on a prefix of them (or they on a
* prefix of it), with `when` clauses that can hold together and on the same
* overlay. Decision code: the editor's warning is only as good as this.
*/
function findConflicts(keyboard, query) {
	const proposed = canonicalFor(query.keyText, keyboard.platform);
	if (proposed === null) return [];
	const when = query.when ?? void 0;
	const out = [];
	for (const rule of keyboard.keymap.effective()) {
		if (rule.command === query.commandId) continue;
		if (query.replacing && rule.uid === query.replacing.uid) continue;
		if (rule.rule.overlay !== void 0 && rule.rule.overlay !== "*") continue;
		if (!whensMayOverlap(when, rule.rule.when)) continue;
		const kind = rule.canonical === proposed ? "same" : rule.canonical.startsWith(`${proposed} `) || proposed.startsWith(`${rule.canonical} `) ? "prefix" : null;
		if (kind === null) continue;
		const entry = keyboard.commands.get(rule.command);
		out.push({
			rule,
			kind,
			title: entry ? messageText(entry.spec.title) : rule.command
		});
	}
	return out;
}
/** The index of `rule` in the exported user layer (rules are compared by content: the export copies them). */
function userIndex(user, rule) {
	const wanted = JSON.stringify(rule);
	return user.findIndex((candidate) => JSON.stringify(candidate) === wanted);
}
/** A rule with only the fields the editor writes, keeping args and policies. Platform variants are dropped: the user wrote one key. */
function withKey(rule, key, when) {
	const { mac: _mac, win: _win, linux: _linux, when: _when, key: _key, ...rest } = rule;
	return when === null ? {
		...rest,
		key
	} : {
		...rest,
		key,
		when
	};
}
/** A removal of `row`'s rule: same key, and the same `when` when it is a string (so only that binding goes). */
function removalOf(row) {
	const when = row.rule?.rule.when;
	const base = {
		key: row.keyText ?? "",
		command: `-${row.commandId}`
	};
	return typeof when === "string" ? {
		...base,
		when
	} : base;
}
/** Rebinds `row` to `key` (K101, K102). An unbound row gains its first binding. */
function rebind(user, row, key) {
	const rule = row.rule;
	if (!rule) return [...user, {
		key,
		command: row.commandId
	}];
	if (rule.layer === "user") {
		const at = userIndex(user, rule.rule);
		if (at >= 0) return user.map((existing, index) => index === at ? withKey(existing, key, typeof existing.when === "string" ? existing.when : null) : existing);
	}
	return [
		...user,
		removalOf(row),
		withKey(rule.rule, key, typeof rule.rule.when === "string" ? rule.rule.when : null)
	];
}
/** Adds another binding for the row's command (a second key, K21). */
function addBinding(user, commandId, key, when = null) {
	return [...user, when === null ? {
		key,
		command: commandId
	} : {
		key,
		command: commandId,
		when
	}];
}
/** Removes the row's binding: a user rule is deleted, a default or plugin one gets a removal rule (K38). */
function removeBinding(user, row) {
	const rule = row.rule;
	if (!rule) return [...user];
	if (rule.layer === "user") {
		const at = userIndex(user, rule.rule);
		return at >= 0 ? user.filter((_, index) => index !== at) : [...user];
	}
	return [...user, removalOf(row)];
}
/** Changes the row's `when` (an empty string clears it). */
function changeWhen(user, row, when) {
	const rule = row.rule;
	if (!rule || row.keyText === null) return [...user];
	const next = when.trim() === "" ? null : when.trim();
	if (rule.layer === "user") {
		const at = userIndex(user, rule.rule);
		if (at >= 0) return user.map((existing, index) => index === at ? withKey(existing, existing.key, next) : existing);
	}
	return [
		...user,
		removalOf(row),
		withKey(rule.rule, row.keyText, next)
	];
}
/** True when the row's binding starts with a character key alone, so the WCAG 2.1.4 switch turns it off (K129). */
function isCharacterRow(row) {
	return row.rule !== null && !row.rule.removal && isCharacterBinding(row.rule.binding);
}
/** Rebinds a character row to the same keys with `modifier` on the first press (K130: `g i` → `Alt+G I`); other rows are unchanged. */
function addModifier(user, row, modifier = "Alt") {
	if (!isCharacterRow(row) || row.keyText === null) return [...user];
	return rebind(user, row, withModifier(row.keyText, modifier));
}
/** Drops every user rule of the command: its defaults come back (K104). */
function resetCommand(user, commandId) {
	return user.filter((rule) => commandOf(rule) !== commandId);
}
/**
* Validates a user keymap file (K40) without touching the engine: JSON, the
* rule shape, bindings and `when` clauses that parse, and commands that exist
* (when `commandIds` is given). Any error rejects the whole file, so a typo
* never silently drops half of someone's keymap. Decision code.
*/
function checkKeymapImport(text, platform, commandIds) {
	let json;
	try {
		json = JSON.parse(text);
	} catch (error) {
		return {
			rules: [],
			errors: [`Not valid JSON: ${error instanceof Error ? error.message : String(error)}`]
		};
	}
	const scratch = createKeymap(platform);
	const errors = scratch.importUser(json).errors.map((error) => error.index < 0 ? error.message : `Rule ${error.index + 1}: ${error.message}`);
	for (const bad of scratch.invalid()) errors.push(`"${bad.rule.key}" → ${bad.rule.command}: ${bad.reason}`);
	const rules = scratch.exportUser();
	if (commandIds) for (const rule of rules) {
		const id = commandOf(rule);
		if (!commandIds.has(id)) errors.push(`"${rule.key}" → ${rule.command}: no command "${id}"`);
	}
	return errors.length > 0 ? {
		rules: [],
		errors
	} : {
		rules,
		errors: []
	};
}
/** The user layer as a pretty JSON file (K40). */
function exportKeymapText(keyboard) {
	return `${JSON.stringify(keyboard.keymap.exportUser(), null, 2)}\n`;
}
//#endregion
export { WHEN_FUNCTION_LABEL, addBinding, addModifier, buildEditorRows, canonicalFor, changeWhen, checkKeymapImport, exportKeymapText, filterRows, findConflicts, isCharacterRow, rebind, removeBinding, resetCommand };
