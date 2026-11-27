import { INPUT_POLICIES, KEY_EVENT_TYPES, REPEAT_POLICIES, isMember } from "./vocabulary.js";
import { strokeKey, usKeyForCode } from "./keys.js";
import { BindingParseError, formatBinding, parseBinding, resolveChord } from "./binding.js";
import { WhenParseError, compileWhen } from "./when.js";
//#region src/core/keymap.ts
const LAYER_RANK = {
	default: 0,
	plugin: 1,
	user: 2
};
function compareRules(a, b) {
	for (let index = 0; index < 3; index++) {
		const diff = (a.priority[index] ?? 0) - (b.priority[index] ?? 0);
		if (diff !== 0) return diff;
	}
	return 0;
}
/** Index key for a chord or stroke: `k:` + canonical key, or `c:` + code. */
function indexKeysOfChord(binding) {
	const first = binding[0];
	if (!first) return void 0;
	return first.by === "code" ? `c:${first.value}` : `k:${first.value}`;
}
/** The text of a rule on a platform (variant, else `key`). */
function keyTextFor(rule, platform) {
	return rule[platform] ?? rule.key;
}
/** Creates an empty keymap resolved for `platform`. */
function createKeymap(platform) {
	const batches = [];
	const listeners = /* @__PURE__ */ new Set();
	let nextUid = 1;
	let nextOrder = 0;
	let cache;
	const compile = () => {
		if (cache) return cache;
		const all = [];
		const invalid = [];
		for (const batch of batches) batch.rules.forEach((rule, position) => {
			const uid = batch.uids[position] ?? 0;
			const removal = rule.command.startsWith("-");
			const command = removal ? rule.command.slice(1) : rule.command;
			const keyText = keyTextFor(rule, platform);
			const fail = (reason) => {
				invalid.push(batch.source === void 0 ? {
					rule,
					layer: batch.layer,
					reason
				} : {
					rule,
					layer: batch.layer,
					source: batch.source,
					reason
				});
			};
			let binding = [];
			try {
				if (!(removal && keyText === "")) binding = parseBinding(keyText).map((chord) => resolveChord(chord, platform));
				if (typeof rule.when === "string") compileWhen(rule.when);
			} catch (error) {
				if (error instanceof BindingParseError || error instanceof WhenParseError) return fail(error.message);
				throw error;
			}
			if (command.length === 0) return fail("empty command id");
			if (rule.on === "keyup" && binding.length > 1) return fail("a keyup rule cannot be a sequence");
			all.push({
				uid,
				rule,
				layer: batch.layer,
				...batch.source === void 0 ? {} : { source: batch.source },
				command,
				removal,
				keyText,
				binding,
				canonical: formatBinding(binding),
				priority: [
					LAYER_RANK[batch.layer],
					rule.weight ?? 0,
					batch.order * 1e4 + position
				],
				enabled: batch.enabled
			});
		});
		all.sort(compareRules);
		const kept = [];
		const removed = [];
		for (const rule of all) {
			if (!rule.enabled) continue;
			if (!rule.removal) {
				kept.push(rule);
				continue;
			}
			for (let index = kept.length - 1; index >= 0; index--) {
				const target = kept[index];
				if (!target || target.command !== rule.command) continue;
				if (rule.binding.length > 0 && target.canonical !== rule.canonical) continue;
				if (typeof rule.rule.when === "string" && target.rule.when !== rule.rule.when) continue;
				kept.splice(index, 1);
				removed.push({
					rule: target,
					by: rule
				});
			}
		}
		const effective = kept.toReversed();
		const index = /* @__PURE__ */ new Map();
		for (const rule of effective) {
			const key = indexKeysOfChord(rule.binding);
			if (key === void 0) continue;
			const bucket = index.get(key) ?? [];
			bucket.push(rule);
			index.set(key, bucket);
		}
		cache = {
			all,
			effective,
			removed,
			invalid,
			index
		};
		return cache;
	};
	const changed = () => {
		cache = void 0;
		for (const listener of listeners) listener();
	};
	const add = (layer, rules, options) => {
		const uids = rules.map(() => nextUid++);
		const batch = options?.source === void 0 ? {
			layer,
			rules,
			order: nextOrder++,
			uids,
			enabled: true
		} : {
			layer,
			source: options.source,
			rules,
			order: nextOrder++,
			uids,
			enabled: true
		};
		batches.push(batch);
		changed();
		return {
			uids,
			dispose() {
				const at = batches.indexOf(batch);
				if (at < 0) return;
				batches.splice(at, 1);
				changed();
			},
			setEnabled(enabled) {
				if (batch.enabled === enabled) return;
				batch.enabled = enabled;
				changed();
			}
		};
	};
	return {
		add,
		effective: () => compile().effective,
		removed: () => compile().removed,
		all: () => compile().all,
		invalid: () => compile().invalid,
		candidates(stroke) {
			const { index } = compile();
			const keys = /* @__PURE__ */ new Set([`k:${strokeKey(stroke)}`, `c:${stroke.code}`]);
			const us = usKeyForCode(stroke.code);
			if (us !== void 0) keys.add(`k:${us}`);
			const found = [...keys].flatMap((key) => index.get(key) ?? []);
			return keys.size > 1 ? found.toSorted((a, b) => compareRules(b, a)) : found;
		},
		exportUser() {
			return batches.filter((batch) => batch.layer === "user").flatMap((batch) => batch.rules).filter((rule) => typeof rule.when !== "function").map((rule) => ({ ...rule }));
		},
		importUser(json) {
			const errors = [];
			const rules = [];
			if (!Array.isArray(json)) return {
				imported: 0,
				errors: [{
					index: -1,
					message: "expected an array of rules"
				}]
			};
			json.forEach((entry, index) => {
				const rule = toRule(entry);
				if (typeof rule === "string") errors.push({
					index,
					message: rule
				});
				else rules.push(rule);
			});
			for (let at = batches.length - 1; at >= 0; at--) if (batches[at]?.layer === "user") batches.splice(at, 1);
			cache = void 0;
			add("user", rules);
			return {
				imported: rules.length,
				errors
			};
		},
		subscribe(listener) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		}
	};
}
/** A JSON value as one of `set`'s members: `undefined` when absent, `false` when present but not a member. */
function member(set, value) {
	if (value === void 0) return void 0;
	return isMember(set, value) ? value : false;
}
/** A JSON value as an optional string: `undefined` when absent, `false` when not a string. */
function optionalString(value) {
	if (value === void 0) return void 0;
	return typeof value === "string" ? value : false;
}
/** One JSON entry as a rule, or the reason it is not one. Values are checked here, the binding when compiled. */
function toRule(entry) {
	if (typeof entry !== "object" || entry === null || Array.isArray(entry)) return "expected an object";
	const fields = new Map(Object.entries(entry));
	const key = fields.get("key");
	const command = fields.get("command");
	if (typeof key !== "string") return "\"key\" must be a string";
	if (typeof command !== "string") return "\"command\" must be a string";
	const when = optionalString(fields.get("when"));
	const mac = optionalString(fields.get("mac"));
	const win = optionalString(fields.get("win"));
	const linux = optionalString(fields.get("linux"));
	if (when === false || mac === false || win === false || linux === false) return "\"when\", \"mac\", \"win\" and \"linux\" must be strings";
	const on = member(KEY_EVENT_TYPES, fields.get("on"));
	if (on === false) return `"on" must be one of ${KEY_EVENT_TYPES.join(", ")}`;
	const repeat = member(REPEAT_POLICIES, fields.get("repeat"));
	if (repeat === false) return `"repeat" must be one of ${REPEAT_POLICIES.join(", ")}`;
	const inputs = member(INPUT_POLICIES, fields.get("inputs"));
	if (inputs === false) return `"inputs" must be one of ${INPUT_POLICIES.join(", ")}`;
	const overlay = optionalString(fields.get("overlay"));
	if (overlay === false) return "\"overlay\" must be a string";
	const weight = fields.get("weight");
	if (weight !== void 0 && typeof weight !== "number") return "\"weight\" must be a number";
	return {
		key,
		command,
		...when === void 0 ? {} : { when },
		...mac === void 0 ? {} : { mac },
		...win === void 0 ? {} : { win },
		...linux === void 0 ? {} : { linux },
		...on === void 0 ? {} : { on },
		...repeat === void 0 ? {} : { repeat },
		...inputs === void 0 ? {} : { inputs },
		...weight === void 0 ? {} : { weight },
		...overlay === void 0 ? {} : { overlay },
		...fields.has("args") ? { args: fields.get("args") } : {}
	};
}
//#endregion
export { createKeymap, keyTextFor };
