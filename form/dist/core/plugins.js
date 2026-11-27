//#region src/core/plugins.ts
/** In-memory storage driver (tests / SSR-neutral default). */
function memoryStorage(initial = null) {
	let data = initial;
	return {
		load: () => data,
		save: (state) => {
			data = state;
		},
		clear: () => {
			data = null;
		}
	};
}
/** Default quiet period before a draft is written (ms). Long enough to coalesce a typing burst into one storage write. */
const PERSIST_DEBOUNCE_MS = 300;
/** Default draft schema version. Bump it (or pass `version`) when the form's value shape changes. */
const PERSIST_DRAFT_VERSION = 1;
/**
* Why a stored draft was thrown away instead of restored (L7). Closed set:
* - `futureVersion` — written by a NEWER build than this one (a rolled-back deploy, a second tab on the new version); this build cannot know its shape
* - `noMigration` — older, but the `migrations` chain has no step for one of the versions in between (a legacy unversioned draft is version 0)
* - `migrationFailed` — a step threw or returned `null` (the draft did not have the shape that step expects)
*/
const DRAFT_DISCARD_REASONS = {
	futureVersion: "future-version",
	noMigration: "no-migration",
	migrationFailed: "migration-failed"
};
/** Version a legacy draft (a bare value tree saved before drafts were versioned) is treated as. */
const LEGACY_DRAFT_VERSION = 0;
function isPersistedDraft(x) {
	return typeof x === "object" && x !== null && "version" in x && typeof x.version === "number" && "values" in x;
}
/**
* Bring a stored draft to `version` (pure; never throws). The chain runs one
* step per version; any gap, failure or future version is a discard.
*/
function readDraft(saved, version, opts = {}) {
	if (saved == null) return { kind: "none" };
	const envelope = isPersistedDraft(saved);
	const from = envelope ? saved.version : 0;
	const raw = envelope ? saved.values : saved;
	if (envelope && from === version) return typeof saved.step === "string" ? {
		kind: "apply",
		values: raw,
		step: saved.step
	} : {
		kind: "apply",
		values: raw
	};
	const discard = (reason, error) => ({
		kind: "discard",
		discard: {
			reason,
			fromVersion: from,
			toVersion: version,
			...error === void 0 ? {} : { error }
		}
	});
	if (from > version) return discard(DRAFT_DISCARD_REASONS.futureVersion);
	const { migrations, migrate } = opts;
	if (!migrations) {
		if (!migrate) return discard(DRAFT_DISCARD_REASONS.noMigration);
		try {
			const out = migrate(raw, envelope ? from : void 0);
			return out == null ? discard(DRAFT_DISCARD_REASONS.migrationFailed) : {
				kind: "apply",
				values: out
			};
		} catch (e) {
			return discard(DRAFT_DISCARD_REASONS.migrationFailed, e);
		}
	}
	let values = raw;
	for (let v = from; v < version; v++) {
		const step = migrations[v];
		if (!step) return discard(DRAFT_DISCARD_REASONS.noMigration);
		try {
			values = step(values);
		} catch (e) {
			return discard(DRAFT_DISCARD_REASONS.migrationFailed, e);
		}
		if (values == null) return discard(DRAFT_DISCARD_REASONS.migrationFailed);
	}
	return {
		kind: "apply",
		values
	};
}
/**
* Autosave/draft: restores a saved draft on setup (silently), then saves the
* value tree after edits. Sensitivity-aware: sensitive (no-persist) fields are dropped
* from the saved draft, so PII/PCI never lands in storage.
*
* Lifecycle (L7):
* - saves on `change` and `reset` events, debounced by `debounceMs`, when `saveIf` allows;
* - a successful submit cancels any pending save and CLEARS the draft, so the
*   next visit does not resurrect already-submitted data; a failed submit keeps it;
* - drafts are stored as {@link PersistedDraft}; an older one runs through the
*   `migrations` chain, and one that cannot be upgraded is cleared and reported
*   (`onDiscard` + `console.warn`) — never applied to a form whose shape changed, never a crash;
* - teardown (`store.destroy()`) flushes a pending save.
* An async `storage.load()` is applied when it resolves, keeping fields the
* user already edited.
*/
function persist(opts) {
	const { storage } = opts;
	const debounceMs = opts.debounceMs ?? 300;
	const version = opts.version ?? 1;
	const pending = /* @__PURE__ */ new Set();
	const withStep = opts.step !== false;
	/** Values to apply from a stored draft, or `null`; a discard is cleared from storage and reported loudly. */
	function restore(saved, store) {
		const read = readDraft(saved, version, opts);
		if (read.kind === "apply") {
			if (withStep && read.step !== void 0) store.goTo(read.step);
			return read.values;
		}
		if (read.kind === "discard") {
			storage.clear();
			console.warn(`[form-core] persist: discarded a v${read.discard.fromVersion} draft (${read.discard.reason}); the form expects v${version}`);
			opts.onDiscard?.(read.discard);
		}
		return null;
	}
	return {
		name: "persist",
		provides: { storage },
		setup(store) {
			const loaded = storage.load();
			if (loaded instanceof Promise) loaded.then((saved) => {
				const v = restore(saved, store);
				if (v && typeof v === "object") store.applyExternal(v, { keepDirty: true });
			});
			else {
				const v = restore(loaded, store);
				if (v && typeof v === "object") store.applyExternal(v, { silent: true });
			}
			let timer;
			const session = { cancel() {
				clearTimeout(timer);
				timer = void 0;
			} };
			pending.add(session);
			const save = () => {
				timer = void 0;
				if (opts.saveIf && !opts.saveIf()) return;
				const step = withStep ? store.step() : void 0;
				const draft = step === void 0 ? {
					version,
					values: store.getValues({ omitSensitive: true })
				} : {
					version,
					values: store.getValues({ omitSensitive: true }),
					step
				};
				storage.save(draft);
			};
			const off = store.onEvent((e) => {
				if (e.type !== "change" && e.type !== "reset" && !(withStep && e.type === "step")) return;
				session.cancel();
				if (debounceMs <= 0) save();
				else timer = setTimeout(save, debounceMs);
			});
			return () => {
				off();
				pending.delete(session);
				if (timer !== void 0) {
					session.cancel();
					save();
				}
			};
		},
		afterSubmit(result) {
			if (!result.ok) return;
			for (const s of pending) s.cancel();
			storage.clear();
		}
	};
}
/** Forwards every instrumentation event to a sink (analytics / telemetry). */
function analytics(track) {
	return {
		name: "analytics",
		onEvent: track
	};
}
/**
* Gap F — save a server draft when the form is left (`<Form>` unmounts, or the
* host calls `store.leave(reason)`). Built only on the `leave` event; the
* kernel decides nothing about drafts. Which keys go and how empties are
* stripped is the app's mapping in `save`, never a plugin policy.
*
* `T` is the values type of the form this plugin is passed to (`useForm<T>({ plugins })`).
*/
function saveOnLeave(opts) {
	let store = null;
	const report = opts.onError ?? ((error) => console.error("[form] saveOnLeave failed:", error));
	return {
		name: "saveOnLeave",
		setup: (s) => {
			store = s;
			return () => {
				store = null;
			};
		},
		onEvent: (e) => {
			if (e.type !== "leave" || !store) return;
			const ctx = {
				reason: e.reason,
				dirty: e.dirty,
				values: store.getValues(),
				payload: store.serialize()
			};
			if (!(opts.when ? opts.when(ctx) : ctx.dirty)) return;
			try {
				Promise.resolve(opts.save(ctx)).catch(report);
			} catch (error) {
				report(error);
			}
		}
	};
}
/** Submit transport: how the payload leaves the client. */
function transport(send) {
	return {
		name: "transport",
		provides: { transport: { send } }
	};
}
/** Records events + changes into in-memory buffers for inspection/debugging. */
function devtools() {
	const events = [];
	const changes = [];
	return {
		name: "devtools",
		events,
		changes,
		onEvent: (e) => {
			events.push(e);
		},
		onChange: (path, value, origin) => {
			changes.push({
				path,
				value,
				origin
			});
		}
	};
}
//#endregion
export { DRAFT_DISCARD_REASONS, LEGACY_DRAFT_VERSION, PERSIST_DEBOUNCE_MS, PERSIST_DRAFT_VERSION, analytics, devtools, memoryStorage, persist, readDraft, saveOnLeave, transport };
