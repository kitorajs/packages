//#region src/core/toast.ts
/** How urgently a toast is announced: `low` politely (the viewport is a polite live region), `high` urgently (an `alertdialog` and an `alert` announcement). */
const TOAST_PRIORITIES = ["low", "high"];
/** Why a toast closed: its clock ran out, the user closed it (the × button, an action), swiped it, pressed Escape, code closed it, or a full group dropped it. */
const TOAST_CLOSE_REASONS = [
	"timeout",
	"user",
	"swipe",
	"escape",
	"action",
	"programmatic",
	"dropped"
];
/** What happens when a group already shows `limit` toasts (see the file comment). */
const TOAST_OVERFLOW_POLICIES = [
	"limit",
	"queue",
	"drop-oldest"
];
/** The default time a toast stays up, ms (Base UI's `timeout`). */
const TOAST_DEFAULT_TIMEOUT_MS = 5e3;
/** The default number of toasts shown at once (Base UI's `limit`). */
const TOAST_DEFAULT_LIMIT = 3;
const browserClock = {
	now: () => Date.now(),
	setTimeout: (fn, ms) => Number(setTimeout(fn, ms)),
	clearTimeout: (handle) => clearTimeout(handle)
};
/** `list.map(fn)`, but the same array back when `fn` returned every item as it was (so a subscriber is not woken for nothing). */
function mapKeep(list, fn) {
	let changed = false;
	const next = list.map((item) => {
		const out = fn(item);
		if (out !== item) changed = true;
		return out;
	});
	return changed ? next : list;
}
/** The keys the store writes itself (and `id`): an add that updates a toast in place never copies them from the caller's options (a manager's `add` carries `transitionStatus: "starting"`). */
const STORE_KEYS = /* @__PURE__ */ new Set([
	"id",
	"updateKey",
	"limited",
	"queued",
	"height",
	"count",
	"createdAt",
	"remaining",
	"startedAt",
	"transitionStatus"
]);
function userFields(options) {
	return Object.fromEntries(Object.entries(options).filter(([key]) => !STORE_KEYS.has(key)));
}
/** Position of every toast: its index in the list, its index among the ones not closing, and the sum of the heights before it. */
function toastLayoutOf(toasts) {
	const map = /* @__PURE__ */ new Map();
	let visibleIndex = 0;
	let offsetY = 0;
	toasts.forEach((toast, domIndex) => {
		const ending = toast.transitionStatus === "ending";
		map.set(toast.id, {
			domIndex,
			visibleIndex: ending ? -1 : visibleIndex,
			offsetY
		});
		offsetY += toast.height || 0;
		if (!ending) visibleIndex += 1;
	});
	return map;
}
/** The value of `--toast-index`: a closing toast keeps its list index (it leaves from where it was), the others count the visible ones. */
function toastIndexVariable(toast, entry) {
	if (!entry) return 0;
	return toast.transitionStatus === "ending" ? entry.domIndex : entry.visibleIndex;
}
/** The toast focus moves to when the one at `id` closes: the next one in the list that is not closing, else the previous one; undefined when none is left. */
function nextToastToFocus(toasts, id) {
	const index = toasts.findIndex((t) => t.id === id);
	if (index === -1) return void 0;
	for (let i = index + 1; i < toasts.length; i += 1) if (toasts[i]?.transitionStatus !== "ending") return toasts[i];
	for (let i = index - 1; i >= 0; i -= 1) if (toasts[i]?.transitionStatus !== "ending") return toasts[i];
}
/** A promise toast's option: a string is the description, a function is called with the settled value. */
function resolveToastPromiseOption(option, arg) {
	if (typeof option === "string") return { description: option };
	if (typeof option === "function") {
		const resolved = option(arg);
		return typeof resolved === "string" ? { description: resolved } : resolved;
	}
	return option;
}
/** Creates a toast store with no toasts. */
function createToastStore(opts = {}) {
	const clock = opts.clock ?? browserClock;
	let defaultTimeout = opts.timeout ?? 5e3;
	let limit = Math.max(1, opts.limit ?? 3);
	const overflow = opts.overflow ?? "limit";
	const groupOf = opts.groupOf ?? (() => "");
	const sticky = new Set(opts.stickyTypes ?? ["loading"]);
	const exitMs = opts.exitMs;
	const zeroCloses = opts.zeroTimeout === "now";
	let counter = 0;
	const createId = opts.createId ?? (() => `toast-${counter += 1}`);
	let toasts = [];
	const hoveringScopes = /* @__PURE__ */ new Set();
	const focusedScopes = /* @__PURE__ */ new Set();
	let hovering = false;
	let focused = false;
	let windowFocused = true;
	const pauseReasons = /* @__PURE__ */ new Set();
	const listeners = /* @__PURE__ */ new Set();
	const timers = /* @__PURE__ */ new Map();
	const exits = /* @__PURE__ */ new Map();
	let state;
	let layoutCache;
	const isPaused = () => hovering || focused || !windowFocused || pauseReasons.size > 0;
	const getState = () => {
		if (!state || state.toasts !== toasts || state.hovering !== hovering || state.focused !== focused || state.windowFocused !== windowFocused || state.paused !== isPaused()) state = {
			toasts,
			hovering,
			focused,
			windowFocused,
			expanded: hovering || focused,
			paused: isPaused()
		};
		return state;
	};
	const emit = () => {
		for (const listener of listeners) listener();
	};
	const effectiveTimeout = (t) => {
		const timeout = t.timeout ?? defaultTimeout;
		if (t.type !== void 0 && sticky.has(t.type)) return Number.POSITIVE_INFINITY;
		if (timeout === 0 && zeroCloses) return 0;
		return timeout > 0 && Number.isFinite(timeout) ? timeout : Number.POSITIVE_INFINITY;
	};
	const clearTimer = (id) => {
		const handle = timers.get(id);
		if (handle !== void 0) {
			clock.clearTimeout(handle);
			timers.delete(id);
		}
	};
	/** Freezes a running toast's remaining time. */
	const stop = (t) => {
		clearTimer(t.id);
		if (t.startedAt === void 0) return t;
		return {
			...t,
			remaining: Math.max(0, t.remaining - (clock.now() - t.startedAt)),
			startedAt: void 0
		};
	};
	/** Starts a toast's clock if it is on screen, has a finite time left and nothing pauses it. */
	const start = (t) => {
		if (t.transitionStatus === "ending" || t.queued || t.startedAt !== void 0 || isPaused() || !Number.isFinite(t.remaining)) return t;
		const id = t.id;
		timers.set(id, clock.setTimeout(() => close(id, "timeout"), t.remaining));
		return {
			...t,
			startedAt: clock.now()
		};
	};
	/** Re-derives `limited` and `queued` per group from the toasts that are not closing, then starts the clocks of the ones that run. Called after every structural change. */
	const settle = () => {
		const groups = /* @__PURE__ */ new Map();
		for (const t of toasts) {
			if (t.transitionStatus === "ending") continue;
			const key = groupOf(t);
			const list = groups.get(key);
			if (list) list.push(t);
			else groups.set(key, [t]);
		}
		const flags = /* @__PURE__ */ new Map();
		for (const list of groups.values()) list.forEach((t, index) => {
			if (overflow === "queue") flags.set(t.id, {
				limited: false,
				queued: index < list.length - limit
			});
			else if (overflow === "limit") flags.set(t.id, {
				limited: index >= limit,
				queued: false
			});
			else flags.set(t.id, {
				limited: false,
				queued: false
			});
		});
		toasts = mapKeep(toasts, (t) => {
			const flag = flags.get(t.id);
			if (!flag) return t;
			const next = flag.limited === t.limited && flag.queued === t.queued ? t : {
				...t,
				limited: flag.limited,
				queued: flag.queued
			};
			return flag.queued ? stop(next) : start(next);
		});
	};
	/** Stops every clock while paused, starts the ones that should run otherwise. */
	const syncClocks = () => {
		toasts = mapKeep(toasts, (t) => isPaused() ? stop(t) : start(t));
	};
	const commit = () => {
		emit();
	};
	const resetViewer = () => {
		hoveringScopes.clear();
		focusedScopes.clear();
		hovering = false;
		focused = false;
	};
	const handleFocusManagement = (closedId) => {
		const host = opts.focus;
		if (!host || !host.active()) return;
		if (closedId === void 0) {
			host.restore();
			return;
		}
		const next = nextToastToFocus(toasts, closedId);
		if (next) host.focusToast(next.id);
		else host.restore();
	};
	function removeNow(id, skipOnRemove) {
		const t = toasts.find((x) => x.id === id);
		if (!t) return;
		const exit = exits.get(id);
		if (exit !== void 0) clock.clearTimeout(exit);
		exits.delete(id);
		clearTimer(id);
		toasts = toasts.filter((x) => x.id !== id);
		if (toasts.length === 0) {
			resetViewer();
			syncClocks();
		}
		commit();
		if (!skipOnRemove) t.onRemove?.();
	}
	function close(id, reason = "programmatic") {
		const closeAll = id === void 0;
		const targets = toasts.filter((t) => t.transitionStatus !== "ending" && (closeAll || t.id === id));
		if (targets.length === 0) return;
		const ids = new Set(targets.map((t) => t.id));
		toasts = toasts.map((t) => ids.has(t.id) ? {
			...stop(t),
			transitionStatus: "ending",
			height: 0
		} : t);
		if (exitMs !== void 0) for (const t of targets) exits.set(t.id, clock.setTimeout(() => {
			exits.delete(t.id);
			removeNow(t.id, false);
		}, exitMs));
		if (closeAll || toasts.length === 1) {
			resetViewer();
			syncClocks();
		}
		settle();
		commit();
		for (const t of targets) t.onClose?.({
			reason,
			toast: t
		});
		handleFocusManagement(id);
	}
	/** Writes a toast in place; the clock restarts when asked, when the time changed, or when the toast left `loading`. */
	function updateToastInternal(id, updates, behavior = {}) {
		const prev = toasts.find((t) => t.id === id);
		if (!prev) return;
		if (prev.transitionStatus === "ending") return;
		const stopped = stop(prev);
		let next = {
			...stopped,
			...updates,
			...behavior.markUpdated ? { updateKey: prev.updateKey + 1 } : null
		};
		if (!Number.isFinite(effectiveTimeout(next))) next = {
			...next,
			remaining: Number.POSITIVE_INFINITY
		};
		else {
			const hadClock = Number.isFinite(stopped.remaining);
			const timeoutUpdated = Object.hasOwn(updates, "timeout");
			const timeChanged = effectiveTimeout(prev) !== effectiveTimeout(next);
			const wasLoading = prev.type === "loading";
			if (!hadClock || timeChanged || timeoutUpdated || wasLoading || behavior.resetTimer) next = {
				...next,
				remaining: effectiveTimeout(next)
			};
		}
		toasts = toasts.map((t) => t.id === id ? start(next) : t);
		commit();
	}
	const add = (options) => {
		const key = options.dedupeKey;
		if (options.id !== void 0) {
			const existing = toasts.find((t) => t.id === options.id);
			if (existing) {
				if (existing.transitionStatus === "ending") removeNow(options.id, true);
				else {
					updateToastInternal(options.id, userFields(options), {
						resetTimer: true,
						markUpdated: true
					});
					return options.id;
				}
			}
		} else if (key !== void 0) {
			const existing = toasts.find((t) => t.transitionStatus !== "ending" && t.dedupeKey === key);
			if (existing) {
				updateToastInternal(existing.id, {
					...userFields(options),
					count: existing.count + 1
				}, {
					resetTimer: true,
					markUpdated: true
				});
				return existing.id;
			}
		}
		const id = options.id ?? createId();
		const draft = {
			...options,
			id,
			count: 1,
			limited: false,
			queued: false,
			updateKey: 0,
			createdAt: clock.now(),
			startedAt: void 0,
			transitionStatus: opts.enterTransition === false ? void 0 : "starting"
		};
		const toast = {
			...draft,
			remaining: effectiveTimeout(draft)
		};
		toasts = [toast, ...toasts];
		if (overflow === "drop-oldest") {
			const group = groupOf(toast);
			const live = toasts.filter((t) => t.transitionStatus !== "ending" && groupOf(t) === group);
			if (live.length > limit) {
				const excess = live.slice(limit);
				const dropped = new Set(excess.map((t) => t.id));
				toasts = toasts.map((t) => dropped.has(t.id) ? {
					...stop(t),
					transitionStatus: "ending",
					height: 0
				} : t);
				if (exitMs !== void 0) for (const t of excess) exits.set(t.id, clock.setTimeout(() => {
					exits.delete(t.id);
					removeNow(t.id, false);
				}, exitMs));
				settle();
				commit();
				for (const t of excess) t.onClose?.({
					reason: "dropped",
					toast: t
				});
				return id;
			}
		}
		settle();
		commit();
		return id;
	};
	const update = (id, updates) => updateToastInternal(id, updates, { markUpdated: true });
	const promise = (source, options) => {
		const loading = typeof options.loading === "string" ? { description: options.loading } : options.loading;
		const id = add({
			...loading,
			type: "loading"
		});
		return source.then((result) => {
			const success = resolveToastPromiseOption(options.success, result);
			update(id, {
				...success,
				type: "success",
				timeout: success.timeout
			});
			return result;
		}, (error) => {
			const failure = resolveToastPromiseOption(options.error, error);
			update(id, {
				...failure,
				type: "error",
				timeout: failure.timeout
			});
			return Promise.reject(error);
		});
	};
	const changeViewer = (apply) => {
		apply();
		syncClocks();
		commit();
	};
	const pause = (reason) => {
		if (pauseReasons.has(reason)) return;
		changeViewer(() => pauseReasons.add(reason));
	};
	const resume = (reason) => {
		if (!pauseReasons.has(reason)) return;
		changeViewer(() => pauseReasons.delete(reason));
	};
	return {
		getState,
		subscribe: (listener) => {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
		add,
		update,
		updateInternal: updateToastInternal,
		close,
		remove: (id, behavior) => removeNow(id, behavior?.skipOnRemove ?? false),
		promise,
		pause,
		resume,
		isPaused,
		setHovering: (value, scope = "") => {
			if (hoveringScopes.has(scope) === value) return;
			changeViewer(() => {
				if (value) hoveringScopes.add(scope);
				else hoveringScopes.delete(scope);
				hovering = hoveringScopes.size > 0;
			});
		},
		setFocused: (value, scope = "") => {
			if (focusedScopes.has(scope) === value) return;
			changeViewer(() => {
				if (value) focusedScopes.add(scope);
				else focusedScopes.delete(scope);
				focused = focusedScopes.size > 0;
			});
		},
		setWindowFocused: (value) => {
			if (windowFocused !== value) changeViewer(() => windowFocused = value);
		},
		configure: (next) => {
			const nextLimit = next.limit === void 0 ? limit : Math.max(1, next.limit);
			const nextTimeout = next.timeout ?? defaultTimeout;
			if (nextLimit === limit && nextTimeout === defaultTimeout) return;
			limit = nextLimit;
			defaultTimeout = nextTimeout;
			settle();
			commit();
		},
		sync: () => {
			settle();
			commit();
		},
		dispose: () => {
			for (const handle of timers.values()) clock.clearTimeout(handle);
			timers.clear();
			for (const handle of exits.values()) clock.clearTimeout(handle);
			exits.clear();
			toasts = toasts.map((t) => t.startedAt === void 0 ? t : {
				...t,
				remaining: Math.max(0, t.remaining - (clock.now() - t.startedAt)),
				startedAt: void 0
			});
		},
		layout: () => {
			if (!layoutCache || layoutCache.list !== toasts) layoutCache = {
				list: toasts,
				map: toastLayoutOf(toasts)
			};
			return layoutCache.map;
		},
		timeout: () => defaultTimeout,
		limit: () => limit
	};
}
//#endregion
export { TOAST_CLOSE_REASONS, TOAST_DEFAULT_LIMIT, TOAST_DEFAULT_TIMEOUT_MS, TOAST_OVERFLOW_POLICIES, TOAST_PRIORITIES, createToastStore, nextToastToFocus, resolveToastPromiseOption, toastIndexVariable, toastLayoutOf };
