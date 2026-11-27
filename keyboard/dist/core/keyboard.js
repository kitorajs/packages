import "./vocabulary.js";
import { isComposingStroke, isModifierStroke, strokeKey, usKeyForCode } from "./keys.js";
import { MOD_BITS } from "./binding.js";
import { isShortcutCandidate, matchChord, strokeToChordString } from "./match.js";
import { evaluateWhen } from "./when.js";
import { createContextKeys } from "./context.js";
import { createCommandRegistry, messageText } from "./commands.js";
import { createKeymap } from "./keymap.js";
import { isCharacterBinding } from "./a11y.js";
import { analyzeKeymap } from "./analyze.js";
//#region src/core/keyboard.ts
/** Thrown by `bind` under the `error` policy (K34). */
var KeymapConflictError = class extends Error {
	findings;
	constructor(findings) {
		super(`keyboard: ${findings.map((finding) => finding.message).join("; ")}`);
		this.name = "KeymapConflictError";
		this.findings = findings;
	}
};
const COMMAND_MODIFIER_BITS = MOD_BITS.Ctrl | MOD_BITS.Meta | MOD_BITS.Alt;
/** Keys a `smart` input policy lets through in a field without Ctrl, Meta or Alt (K89). */
const SMART_FIELD_KEYS = /* @__PURE__ */ new Set(["Escape"]);
/** The default `report`: warns in the console for everything but `shadowed` (an override doing its job). */
function defaultReport(finding) {
	if (finding.kind !== "shadowed") console.warn(`keyboard: ${finding.message}`);
}
/** Whether the rule's input policy lets `chord` fire while focus is in a field (K88, K89). */
function inputAllows(rule, chord, env) {
	if (!env.editable) return true;
	const policy = rule.rule.inputs ?? "smart";
	if (policy === "allow") return true;
	if (policy === "ignore") return false;
	return (chord.modifiers & COMMAND_MODIFIER_BITS) !== 0 || chord.by === "key" && SMART_FIELD_KEYS.has(chord.value);
}
/** Whether the rule takes part under the overlay on top (K28): its own overlay's rules and `ANY_OVERLAY` ones do; with none on top, only page rules and `ANY_OVERLAY` ones do. */
function overlayAllows(rule, env) {
	const owner = rule.rule.overlay;
	if (owner === "*") return true;
	return (owner ?? null) === (env.overlay ?? null);
}
/** Creates a keyboard engine. `M` is the command manifest type (`typeof manifest`). */
function createKeyboard(options) {
	const { platform } = options;
	const timeout = options.sequenceTimeout ?? 1e3;
	const now = options.now ?? (() => Date.now());
	const policy = options.conflicts ?? "warn";
	const report = options.report ?? defaultReport;
	const context = createContextKeys();
	const commands = createCommandRegistry();
	const keymap = createKeymap(platform);
	const middleware = [];
	const plugins = /* @__PURE__ */ new Set();
	const listeners = /* @__PURE__ */ new Set();
	let pending = null;
	let paused = false;
	let characterKeys = options.characterKeys ?? true;
	const emit = (kind) => {
		for (const listener of listeners) listener(kind);
	};
	commands.subscribe(() => emit("commands"));
	keymap.subscribe(() => emit("keymap"));
	context.subscribe(() => emit("context"));
	const setPending = (next) => {
		if (pending === null && next === null) return;
		pending = next;
		emit("pending");
	};
	const commandRunnable = (id) => {
		const entry = commands.get(id);
		return entry !== void 0 && evaluateWhen(entry.spec.enabled, context);
	};
	/** The first failing check for `rule` at chord `step`, or `null` when it takes part (rule 3). */
	const verdictAt = (rule, stroke, env, step) => {
		if ((rule.rule.on ?? "keydown") !== stroke.type) return "event-type";
		const chord = rule.binding[step];
		if (!chord || !matchChord(chord, stroke, platform)) return "chord";
		if (!characterKeys && isCharacterBinding(rule.binding)) return "character-key";
		if (!evaluateWhen(rule.rule.when, context)) return "when";
		const entry = commands.get(rule.command);
		if (!entry) return "unknown-command";
		if (!evaluateWhen(entry.spec.enabled, context)) return "disabled-command";
		if (!inputAllows(rule, chord, env)) return "input";
		if (!overlayAllows(rule, env)) return "overlay";
		return null;
	};
	const execute = (id, args, invokedBy, binding) => {
		const entry = commands.get(id);
		if (!entry) return Promise.resolve({ status: "unknown" });
		if (!evaluateWhen(entry.spec.enabled, context)) {
			const reason = entry.spec.disabledReason;
			return Promise.resolve(reason === void 0 ? { status: "disabled" } : {
				status: "disabled",
				reason: messageText(reason)
			});
		}
		const invocation = binding === void 0 ? {
			id,
			args,
			invokedBy,
			context
		} : {
			id,
			args,
			invokedBy,
			context,
			binding
		};
		const chain = [...middleware];
		const call = async (index) => {
			const next = chain[index];
			if (next) return next.run(invocation, () => call(index + 1));
			return {
				status: "ok",
				value: await entry.spec.run(args, {
					invokedBy,
					context
				})
			};
		};
		return call(0).catch((error) => ({
			status: "error",
			error
		}));
	};
	const fire = (rule) => ({
		outcome: "ran",
		consume: true,
		command: rule.command,
		binding: rule.canonical,
		result: execute(rule.command, rule.rule.args, "keyboard", rule.canonical)
	});
	const ignoreReason = (stroke, env) => {
		if (paused) return "paused";
		if (env.defaultPrevented) return "prevented";
		if (isShortcutCandidate(stroke)) return null;
		if (isComposingStroke(stroke)) return "composing";
		if (isModifierStroke(stroke)) return "modifier-only";
		return "dead-key";
	};
	const expire = () => {
		if (!pending || now() < pending.deadline) return null;
		const { fallback } = pending;
		setPending(null);
		return fallback ? fire(fallback) : {
			outcome: "no-match",
			consume: false
		};
	};
	const dispatchKeydown = (stroke, env) => {
		expire();
		if (stroke.repeat && pending) return {
			outcome: "ignored",
			reason: "repeat",
			consume: true
		};
		const step = pending?.step ?? 0;
		const matched = (pending ? pending.continuations : keymap.candidates(stroke)).filter((rule) => rule.binding.length > step && verdictAt(rule, stroke, env, step) === null);
		if (matched.length === 0) {
			if (!pending) return {
				outcome: "no-match",
				consume: false
			};
			const { fallback } = pending;
			setPending(null);
			if (fallback) fire(fallback);
			return dispatchKeydown(stroke, env);
		}
		const complete = matched.filter((rule) => rule.binding.length === step + 1);
		const longer = matched.filter((rule) => rule.binding.length > step + 1);
		const best = complete[0];
		if (longer.length > 0) {
			const pressed = [...pending?.pressed ?? [], strokeToChordString(stroke, platform) ?? strokeKey(stroke)];
			setPending({
				step: step + 1,
				pressed,
				continuations: longer,
				deadline: now() + timeout,
				...best ? { fallback: best } : {}
			});
			return {
				outcome: "pending",
				consume: true
			};
		}
		setPending(null);
		if (!best) return {
			outcome: "no-match",
			consume: false
		};
		if (stroke.repeat && (best.rule.repeat ?? "ignore") !== "allow") return {
			outcome: "ignored",
			reason: "repeat",
			consume: true,
			command: best.command
		};
		return fire(best);
	};
	const dispatchKeyup = (stroke, env) => {
		const best = keymap.candidates(stroke).find((rule) => rule.binding.length === 1 && verdictAt(rule, stroke, env, 0) === null);
		return best ? fire(best) : {
			outcome: "no-match",
			consume: false
		};
	};
	const checkBatch = (handle, rules) => {
		if (policy === "allow") return;
		const only = new Set(handle.uids);
		const batchRules = new Set(rules);
		const findings = analyzeKeymap(keymap.effective(), {
			platform,
			only,
			screenReader: options.screenReaderLint ?? false,
			invalid: keymap.invalid().filter((bad) => batchRules.has(bad.rule))
		}).filter((finding) => finding.kind !== "shadowed");
		if (policy === "error") {
			const blocking = findings.filter((finding) => finding.kind === "conflict" || finding.kind === "invalid");
			if (blocking.length > 0) {
				handle.dispose();
				throw new KeymapConflictError(blocking);
			}
		}
		for (const finding of findings) report(finding);
	};
	const bindRules = (layer, rules, addOptions) => {
		const handle = keymap.add(layer, rules, addOptions);
		checkBatch(handle, rules);
		return handle;
	};
	const registerManifest = (manifest, owner) => {
		const disposers = Object.entries(manifest).map(([id, spec]) => commands.add(id, spec, owner));
		return () => {
			for (const dispose of disposers) dispose();
		};
	};
	const keyboard = {
		platform,
		context,
		commands,
		keymap,
		register: (manifest, owner) => registerManifest(Object.fromEntries(Object.entries(manifest).filter((entry) => entry[1] !== void 0)), owner),
		registerCommand: (id, spec) => commands.add(id, spec),
		bind: (layer, rules, addOptions) => bindRules(layer, rules, addOptions),
		run: (id, ...args) => execute(id, args[0], "api"),
		runAs: (invokedBy, id, ...args) => execute(id, args[0], invokedBy),
		handle(stroke, env = {}) {
			const reason = ignoreReason(stroke, env);
			if (reason) return {
				outcome: "ignored",
				reason,
				consume: false
			};
			return stroke.type === "keyup" ? dispatchKeyup(stroke, env) : dispatchKeydown(stroke, env);
		},
		tick: () => expire(),
		pending: () => pending,
		pendingDeadline: () => pending?.deadline ?? null,
		cancelPending: () => setPending(null),
		pause() {
			if (paused) return;
			paused = true;
			setPending(null);
			emit("paused");
		},
		resume() {
			if (!paused) return;
			paused = false;
			emit("paused");
		},
		isPaused: () => paused,
		use(added) {
			middleware.push(added);
			return () => {
				const at = middleware.indexOf(added);
				if (at >= 0) middleware.splice(at, 1);
			};
		},
		plugin(plugin) {
			if (plugins.has(plugin.name)) throw new Error(`keyboard: plugin "${plugin.name}" is already installed`);
			const foreign = Object.keys(plugin.commands ?? {}).filter((id) => !id.startsWith(`${plugin.name}.`));
			if (foreign.length > 0) throw new Error(`keyboard: plugin "${plugin.name}" registers ${foreign.join(", ")} outside its "${plugin.name}." namespace`);
			plugins.add(plugin.name);
			const disposers = [];
			if (plugin.commands) disposers.push(registerManifest(plugin.commands, plugin.name));
			if (plugin.keybindings) {
				const weighted = plugin.keybindings.map((rule) => rule.weight === void 0 && plugin.weight !== void 0 ? {
					...rule,
					weight: plugin.weight
				} : rule);
				const handle = bindRules("plugin", weighted, { source: plugin.name });
				disposers.push(() => handle.dispose());
			}
			for (const provider of plugin.context ?? []) disposers.push(context.provide(provider));
			for (const added of plugin.middleware ?? []) disposers.push(keyboard.use(added));
			const cleanup = plugin.setup?.(keyboard);
			if (cleanup) disposers.push(cleanup);
			return () => {
				if (!plugins.delete(plugin.name)) return;
				for (const dispose of disposers.toReversed()) dispose();
			};
		},
		isVisible: (id) => {
			const entry = commands.get(id);
			return entry !== void 0 && evaluateWhen(entry.spec.when, context);
		},
		isEnabled: (id) => commandRunnable(id),
		analyze: (analyzeOptions) => analyzeKeymap(keymap.effective(), {
			platform,
			invalid: keymap.invalid(),
			commandIds: new Set(commands.list().map((entry) => entry.id)),
			screenReader: analyzeOptions?.screenReader ?? false
		}),
		setCharacterKeys(enabled) {
			if (characterKeys === enabled) return;
			characterKeys = enabled;
			if (!enabled) setPending(null);
			emit("settings");
		},
		characterKeys: () => characterKeys,
		explain(stroke, env = {}) {
			const ignored = ignoreReason(stroke, env);
			const keys = /* @__PURE__ */ new Set([strokeKey(stroke), usKeyForCode(stroke.code)]);
			const removed = new Map(keymap.removed().map((entry) => [entry.rule.uid, entry]));
			const related = keymap.all().filter((rule) => {
				const first = rule.binding[0];
				return !rule.removal && first !== void 0 && (first.by === "code" ? first.value === stroke.code : keys.has(first.value));
			}).toReversed();
			let winner = false;
			const rules = related.map((rule) => {
				if (!rule.enabled) return {
					rule,
					verdict: "disabled-rule"
				};
				if (removed.has(rule.uid)) return {
					rule,
					verdict: "removed"
				};
				const verdict = verdictAt(rule, stroke, env, 0);
				if (verdict !== null) return {
					rule,
					verdict
				};
				if (winner) return {
					rule,
					verdict: "shadowed"
				};
				winner = true;
				return {
					rule,
					verdict: "fired"
				};
			});
			return ignored ? {
				ignored,
				rules
			} : { rules };
		},
		subscribe(listener) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		}
	};
	return keyboard;
}
//#endregion
export { KeymapConflictError, createKeyboard };
