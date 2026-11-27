import { createToastStore } from "@kitora/primitives/core";
//#region src/core/toast.ts
/** Every toast type, in the order the gallery lists them. `loading` never auto-closes. */
const TOAST_TYPES = [
	"default",
	"success",
	"info",
	"warning",
	"error",
	"loading"
];
/** The six screen corners and edges a toast can stack at. */
const TOAST_POSITIONS = [
	"top-left",
	"top-center",
	"top-right",
	"bottom-left",
	"bottom-center",
	"bottom-right"
];
/**
* How long each type stays up, in ms. Errors and warnings stay longer because
* they usually need reading; loading stays until its promise settles.
*/
const DEFAULT_DURATIONS = {
	default: 4e3,
	success: 4e3,
	info: 5e3,
	warning: 6e3,
	error: 8e3,
	loading: Number.POSITIVE_INFINITY
};
/** Time a dismissed toast spends in `leaving` before it is removed, matching the exit transition. */
const DEFAULT_EXIT_MS = 200;
/** Why a toast went away, passed to `onDismiss`. */
const DISMISS_REASONS = [
	"timeout",
	"user",
	"swipe",
	"action",
	"programmatic",
	"dropped"
];
/**
* How urgently a toast is announced: `high` interrupts (an assertive `role="alert"` copy, as the primitives' `Toast.Viewport` does), `low` waits for a pause (the polite
* list). Errors default to `high`, every other type to `low` ({@link defaultToastPriority}).
*/
function defaultToastPriority(type) {
	return type === "error" ? "high" : "low";
}
/**
* `queued` waits for a slot (the position already shows `max`), `active` is
* on screen with a running or paused timer, `leaving` is animating out.
*/
const TOAST_STATES = [
	"queued",
	"active",
	"leaving"
];
/**
* What happens when a position already shows `max` toasts: `queue` holds the
* new one until a slot frees (nothing is lost), `drop-oldest` dismisses the
* oldest on screen so the newest is always visible.
*/
const OVERFLOW_POLICIES = ["queue", "drop-oldest"];
/** The default dedupe key: same type, title and description means the same message. */
function defaultDedupeKey(input) {
	return `${input.type ?? "default"}|${input.title}|${input.description ?? ""}`;
}
/**
* The default key of any input, or undefined when it has none: only string content (a missing description counts as empty) can be compared, so a JSX title or
* description, and a custom-rendered toast, never collapse into another without an explicit `dedupeKey`.
*/
function dedupeKeyOf(input) {
	const { type, title, description } = input;
	if (input.render !== void 0 || typeof title !== "string") return void 0;
	if (description === void 0) return defaultDedupeKey({
		type,
		title
	});
	return typeof description === "string" ? defaultDedupeKey({
		type,
		title,
		description
	}) : void 0;
}
function resolveMessage(value, arg) {
	return typeof value === "string" ? value : value(arg);
}
function createToastStore$1(opts = {}) {
	const options = {
		position: opts.position ?? "bottom-right",
		max: Math.max(1, opts.max ?? 3),
		overflow: opts.overflow ?? "queue",
		dedupe: opts.dedupe ?? true,
		exitMs: opts.exitMs ?? 200
	};
	const durations = {
		...DEFAULT_DURATIONS,
		...opts.durations
	};
	const core = createToastStore({
		limit: options.max,
		overflow: options.overflow,
		groupOf: (t) => t.position,
		stickyTypes: [],
		zeroTimeout: "now",
		exitMs: options.exitMs,
		enterTransition: false,
		clock: opts.clock,
		createId: opts.createId
	});
	const views = /* @__PURE__ */ new WeakMap();
	const view = (t) => {
		const cached = views.get(t);
		if (cached) return cached;
		const type = t.type ?? "default";
		const out = {
			id: t.id,
			type,
			title: t.title,
			description: t.description,
			priority: t.priority ?? defaultToastPriority(type),
			data: t.data,
			render: t.render,
			duration: t.timeout ?? 0,
			position: t.position,
			action: t.action,
			cancel: t.cancel,
			dismissible: t.dismissible,
			dedupeKey: t.dedupeKey,
			count: t.count,
			state: t.transitionStatus === "ending" ? "leaving" : t.queued ? "queued" : "active",
			createdAt: t.createdAt,
			remaining: t.remaining,
			startedAt: t.startedAt,
			revision: t.updateKey,
			onDismiss: t.onDismiss
		};
		views.set(t, out);
		return out;
	};
	let source;
	let snapshot = [];
	const getSnapshot = () => {
		const toasts = core.getState().toasts;
		if (toasts !== source) {
			source = toasts;
			snapshot = toasts.map(view).toReversed();
		}
		return snapshot;
	};
	const closeHandler = (input) => {
		const onDismiss = input.onDismiss;
		return onDismiss ? ({ reason, toast }) => onDismiss(view(toast), reason) : void 0;
	};
	/** The record fields of one `ToastInput`; a toast that already exists keeps its position and dedupe key, and its `onDismiss` unless a new one is given. */
	const keyOf = (input) => input.dedupeKey === false || !options.dedupe ? void 0 : input.dedupeKey ?? dedupeKeyOf(input);
	const toOptions = (input, existing) => {
		const type = input.type ?? "default";
		const key = keyOf(input);
		const onClose = closeHandler(input);
		return {
			id: input.id,
			type,
			title: input.title,
			description: input.description,
			priority: input.priority ?? defaultToastPriority(type),
			data: input.data,
			render: input.render,
			timeout: input.duration ?? durations[type],
			action: input.action,
			cancel: input.cancel,
			dismissible: input.dismissible ?? true,
			...existing ? null : {
				position: input.position ?? options.position,
				dedupeKey: key
			},
			...onClose ? {
				onClose,
				onDismiss: input.onDismiss
			} : null
		};
	};
	const add = (input) => {
		const key = keyOf(input);
		const existing = core.getState().toasts.some((t) => t.transitionStatus !== "ending" && (input.id !== void 0 ? t.id === input.id : key !== void 0 && t.dedupeKey === key));
		const base = toOptions(input, existing);
		return core.add(existing && input.id === void 0 ? {
			...base,
			dedupeKey: key
		} : base);
	};
	const update = (id, patch) => {
		const current = core.getState().toasts.find((t) => t.id === id);
		if (!current) return;
		const typeChanged = patch.type !== void 0;
		core.update(id, {
			...typeChanged ? { type: patch.type } : null,
			...typeChanged || patch.priority !== void 0 ? { priority: patch.priority ?? defaultToastPriority(patch.type) } : null,
			..."data" in patch ? { data: patch.data } : null,
			...typeChanged || patch.duration !== void 0 ? { timeout: patch.duration ?? durations[patch.type ?? current.type ?? "default"] } : null,
			...patch.title !== void 0 ? { title: patch.title } : null,
			..."description" in patch ? { description: patch.description } : null,
			..."action" in patch ? { action: patch.action } : null,
			..."cancel" in patch ? { cancel: patch.cancel } : null,
			...patch.dismissible !== void 0 ? { dismissible: patch.dismissible } : null
		});
	};
	const text = (value) => value;
	const promise = (p, messages, input = {}) => {
		const settled = (type, title, description) => ({
			type,
			title: text(title),
			description: description === void 0 ? void 0 : text(description),
			timeout: durations[type],
			dismissible: true,
			priority: input.priority ?? defaultToastPriority(type)
		});
		core.promise(p, {
			loading: toOptions({
				...input,
				type: "loading",
				title: text(messages.loading),
				dedupeKey: false,
				dismissible: input.dismissible ?? false
			}, false),
			success: (value) => settled("success", resolveMessage(messages.success, value), messages.description?.success === void 0 ? void 0 : resolveMessage(messages.description.success, value)),
			error: (error) => settled("error", resolveMessage(messages.error, error), messages.description?.error === void 0 ? void 0 : resolveMessage(messages.description.error, error))
		}).catch(() => {});
		return p;
	};
	return {
		getSnapshot,
		subscribe: core.subscribe,
		add,
		update,
		dismiss: (id, reason = "programmatic") => core.close(id, reason),
		pause: core.pause,
		resume: core.resume,
		isPaused: core.isPaused,
		viewer: core,
		promise,
		options
	};
}
//#endregion
export { DEFAULT_DURATIONS, DEFAULT_EXIT_MS, DISMISS_REASONS, OVERFLOW_POLICIES, TOAST_POSITIONS, TOAST_STATES, TOAST_TYPES, createToastStore$1 as createToastStore, defaultDedupeKey, defaultToastPriority };
