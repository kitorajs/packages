"use client";
import { keyBinder } from "../core/binder.js";
import { useKeyboard, useKeyboardContext } from "./provider.js";
import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
//#region src/react/hooks.ts
/**
* A value computed from the engine, recomputed when one of `kinds` changes
* (default: any). `read` must be cheap or return a stable value for the same
* engine state; it runs on every render after a change.
*/
function useKeyboardValue(read, kinds) {
	const keyboard = useKeyboard();
	const version = useRef(0);
	const cache = useRef(null);
	const kindsKey = kinds?.join(",") ?? "";
	const subscribe = useMemo(() => {
		const wanted = kindsKey === "" ? null : new Set(kindsKey.split(","));
		return (notify) => {
			version.current++;
			return keyboard.subscribe((kind) => {
				if (wanted && !wanted.has(kind)) return;
				version.current++;
				notify();
			});
		};
	}, [keyboard, kindsKey]);
	const snapshot = () => {
		const cached = cache.current;
		if (cached && cached.version === version.current && cached.read === read) return cached.value;
		const value = read(keyboard);
		cache.current = {
			version: version.current,
			read,
			value
		};
		return value;
	};
	return useSyncExternalStore(subscribe, snapshot, snapshot);
}
/** A spec whose every field reads `latest.current`, so the registered object never goes stale (K146). */
function proxySpec(latest) {
	const whenOf = (pick) => {
		const first = pick(latest.current);
		if (first === void 0) return void 0;
		if (typeof first === "string") return first;
		return (ctx) => {
			const current = pick(latest.current);
			return current === void 0 || typeof current === "string" ? true : current(ctx);
		};
	};
	const message = (pick) => {
		if (pick(latest.current) === void 0) return void 0;
		return () => {
			const value = pick(latest.current);
			return value === void 0 ? "" : typeof value === "function" ? value() : value;
		};
	};
	return {
		get title() {
			return message((spec) => spec.title) ?? "";
		},
		get category() {
			return message((spec) => spec.category);
		},
		get description() {
			return message((spec) => spec.description);
		},
		get keywords() {
			return latest.current.keywords;
		},
		get icon() {
			return latest.current.icon;
		},
		get when() {
			return whenOf((spec) => spec.when);
		},
		get enabled() {
			return whenOf((spec) => spec.enabled);
		},
		get disabledReason() {
			return message((spec) => spec.disabledReason);
		},
		run: (args, ctx) => latest.current.run(args, ctx)
	};
}
/**
* Registers `spec` under `id` while the component is mounted (K53). The spec
* may change on every render; the registered command always runs the latest
* one (K146). A change of `id` re-registers.
*/
function useCommand(id, spec) {
	const keyboard = useKeyboard();
	const latest = useRef(widen(spec));
	latest.current = widen(spec);
	useEffect(() => keyboard.commands.add(id, proxySpec(latest)), [keyboard, id]);
}
/** Registers every command of a manifest while mounted; the same freshness rules as `useCommand`. */
function useCommands(manifest) {
	const keyboard = useKeyboard();
	const latest = useRef(manifest);
	latest.current = manifest;
	const ids = Object.keys(manifest).join("\n");
	useEffect(() => {
		const disposers = ids.split("\n").filter((id) => id.length > 0).map((id) => {
			return keyboard.commands.add(id, proxySpec({ get current() {
				return latest.current[id] ?? EMPTY_SPEC;
			} }));
		});
		return () => {
			for (const dispose of disposers) dispose();
		};
	}, [keyboard, ids]);
}
const EMPTY_SPEC = {
	title: "",
	run: () => void 0
};
/**
* A command spec typed by its args, seen as `CommandSpec<unknown>`. `run` is a
* method, which TypeScript checks bivariantly, so this widening is the same
* one `CommandManifest` relies on; the registry passes back the args the
* keybinding or caller supplied.
*/
function widen(spec) {
	return spec;
}
/** Adds keybinding rules to a layer while mounted (K37). Rules are compared by content, so an inline array is fine. */
function useKeymap(layer, rules, source) {
	const keyboard = useKeyboard();
	const key = JSON.stringify(rules.map((rule) => ({
		...rule,
		when: typeof rule.when === "function" ? "<fn>" : rule.when
	})));
	const latest = useRef(rules);
	latest.current = rules;
	useEffect(() => {
		const handle = keyboard.keymap.add(layer, latest.current, source === void 0 ? void 0 : { source });
		return () => handle.dispose();
	}, [
		keyboard,
		layer,
		key,
		source
	]);
}
/**
* Binds `key` to `handler` while mounted: a command (registered under
* `options.id`) plus one rule in the default layer. The handler is always the
* latest one (K146). Returns the command id.
*/
function useKeybinding(key, handler, options = {}) {
	const id = options.id ?? `shortcut:${key}`;
	useCommand(id, {
		title: options.title ?? key,
		...options.category === void 0 ? {} : { category: options.category },
		...options.enabled === void 0 ? {} : { enabled: options.enabled },
		run: (_args, ctx) => handler(ctx)
	});
	const rule = {
		key,
		command: id,
		...options.when === void 0 ? {} : { when: options.when },
		...options.inputs === void 0 ? {} : { inputs: options.inputs },
		...options.repeat === void 0 ? {} : { repeat: options.repeat },
		...options.on === void 0 ? {} : { on: options.on }
	};
	useKeymap(options.layer ?? "default", [rule]);
	return id;
}
/** Sets a context key while mounted, following `value` (K30). `undefined` sets nothing. */
function useContextKey(key, value) {
	const keyboard = useKeyboard();
	const stable = Array.isArray(value) ? value.join("\0") : value;
	const latest = useRef(value);
	latest.current = value;
	useEffect(() => {
		if (latest.current === void 0) return void 0;
		return keyboard.context.set(key, latest.current);
	}, [
		keyboard,
		key,
		stable
	]);
}
/** Sets several context keys while mounted (K30). */
function useContextKeys(values) {
	const keyboard = useKeyboard();
	const signature = JSON.stringify(values);
	const latest = useRef(values);
	latest.current = values;
	useEffect(() => {
		const disposers = Object.entries(latest.current).filter((entry) => entry[1] !== void 0).map(([key, value]) => keyboard.context.set(key, value));
		return () => {
			for (const dispose of disposers) dispose();
		};
	}, [keyboard, signature]);
}
/** The current value of a context key, re-read when the context changes. */
function useContextValue(key) {
	return useKeyboardValue((keyboard) => keyboard.context.get(key), CONTEXT_KINDS);
}
const CONTEXT_KINDS = ["context"];
const KEYMAP_KINDS = ["keymap", "commands"];
/** The key texts bound to a command now (`Mod+K`, `g i`), highest priority first; the first one is "the" shortcut. */
function useCommandKeys(id) {
	return useKeyboardValue(useMemo(() => (keyboard) => commandKeys(keyboard, id), [id]), KEYMAP_KINDS);
}
/**
* Every effective key text that runs `id`, the "primary" key first: the
* highest layer wins (a user override is what the user now presses), and
* inside a layer the rule declared first (`Mod+K` before its alias
* `Mod+Shift+P`), unlike dispatch, where the later rule wins a tie.
*/
function commandKeys(keyboard, id) {
	const rules = keyboard.keymap.effective().filter((rule) => rule.command === id).toSorted((a, b) => (b.priority[0] ?? 0) - (a.priority[0] ?? 0) || (b.priority[1] ?? 0) - (a.priority[1] ?? 0) || (a.priority[2] ?? 0) - (b.priority[2] ?? 0));
	return [...new Set(rules.map((rule) => rule.keyText))];
}
/** Runs a command for a surface (K123), bound to the provider's engine. */
function useRunCommand() {
	const keyboard = useKeyboard();
	return useMemo(() => (id, invokedBy = "click", args) => {
		keyboard.runAs(invokedBy, id, args);
	}, [keyboard]);
}
/** The document attachment (held keys, modality), `null` before mount. */
function useAttachment() {
	return useKeyboardContext().attachment;
}
/**
* A `keyBinder` over the provider's engine, stable across renders for the same
* id: pass it to another kit's structural `binder` prop (the overlay kit's
* `CommandPalette`) so its key becomes a command in this keymap.
*/
function useKeyBinder(options = {}) {
	const keyboard = useKeyboard();
	const { id, category, layer } = options;
	return useMemo(() => keyBinder(keyboard, {
		...id === void 0 ? {} : { id },
		...category === void 0 ? {} : { category },
		...layer === void 0 ? {} : { layer }
	}), [
		keyboard,
		id,
		category,
		layer
	]);
}
//#endregion
export { commandKeys, useAttachment, useCommand, useCommandKeys, useCommands, useContextKey, useContextKeys, useContextValue, useKeyBinder, useKeybinding, useKeyboardValue, useKeymap, useRunCommand };
