import { isPolicyReason } from "./vocabulary.js";
import { counterIds } from "./ids.js";
import { dismissedResult, resolvedResult, resultValue } from "./result.js";
import { DEFAULT_MODAL, resolveDismissPolicy } from "./policy.js";
import { isConfirmVerdict } from "./guard.js";
import { walkOpenerChain } from "./opener.js";
import { createDismissLayers } from "@kitora/primitives/core";
//#region src/core/stack.ts
/** The only reason that may override a busy entry: code that knows what it is doing. */
const BUSY_OVERRIDE = "programmatic";
function isActive(rec) {
	return rec.status === "opening" || rec.status === "open";
}
function toCandidates(opener) {
	if (!opener) return [];
	return "focus" in opener ? [opener] : opener;
}
/** Creates one stack. One per `OverlayProvider`; tests create their own. */
function createOverlayStack(options = {}) {
	const createId = options.createId ?? counterIds();
	const fallbackFocus = options.fallbackFocus ?? null;
	const layers = options.layers ?? createDismissLayers();
	/** The policy record of every entry; the layer tree itself (order, nesting, top) is `layers`. */
	const records = /* @__PURE__ */ new Map();
	const listeners = /* @__PURE__ */ new Set();
	let snapshot = null;
	function notify() {
		snapshot = null;
		for (const listener of listeners) listener();
	}
	function touch(rec) {
		rec.snap = null;
	}
	function snap(rec) {
		if (rec.snap) return rec.snap;
		const entry = {
			id: rec.id,
			kind: rec.kind,
			modal: rec.modal,
			parentId: rec.parentId,
			opener: rec.opener,
			driver: rec.driver,
			name: rec.name,
			status: rec.status,
			busy: rec.busyFlag || rec.runCount > 0,
			error: rec.error,
			dismiss: rec.dismiss,
			guards: [...rec.guards],
			closeReason: rec.closeReason,
			result: rec.result
		};
		rec.snap = entry;
		return entry;
	}
	function need(id) {
		const rec = records.get(id);
		if (!rec) throw new Error(`overlay stack: unknown entry ${id}`);
		return rec;
	}
	/** The record and every descendant ENTRY, deepest-and-latest first, the record itself last (parts that are layers but not entries are not ours to close). */
	function subtreeChildFirst(rec) {
		return layers.subtree(rec.id).flatMap((id) => records.get(id) ?? []);
	}
	/** The top-most layer when it is one of our entries; null when nothing is open or a layer that is not an entry (a standalone dialog) is above. */
	function topActive() {
		const id = layers.top();
		return id === null ? null : records.get(id) ?? null;
	}
	/**
	* The top-most active ENTRY, whatever standalone layer is above it. Back is the browser's, not a gesture on the
	* layer in front: a popover opened by hand inside a route sheet unmounts with the sheet, so Back closes the sheet
	* (as it did before the layers shared a model). Escape and an outside press still belong to the layer in front.
	*/
	function topEntry() {
		const id = layers.top((layerId) => records.has(layerId));
		return id === null ? null : records.get(id) ?? null;
	}
	/** The entry a gesture of `reason` is addressed to: the front entry for Back, the top layer (when it is an entry) for the rest. */
	function gestureTarget(reason) {
		return reason === "back" ? topEntry() : topActive();
	}
	function isBusy(rec) {
		return rec.busyFlag || rec.runCount > 0;
	}
	function anyDirty(recs) {
		return recs.some((r) => r.guards.some((g) => g.dirty()));
	}
	/** Marks one record closing with `reason`. The result's resolved branch is settled by the caller. */
	function markClosing(rec, reason) {
		rec.status = "closing";
		rec.closeReason = reason;
		layers.setActive(rec.id, false);
		touch(rec);
	}
	function dismissRecord(rec, reason) {
		markClosing(rec, reason);
		rec.settleDismissed(reason);
	}
	/** Closes the active descendants of `rec` with `parent`, without asking guards. */
	function dismissDescendants(rec) {
		for (const r of subtreeChildFirst(rec)) if (r !== rec && isActive(r)) dismissRecord(r, "parent");
	}
	function commitClose(rec, reason) {
		dismissDescendants(rec);
		dismissRecord(rec, reason);
		notify();
	}
	/** Synchronous refusals, checked before any guard is asked. Returns true when the attempt may proceed. */
	function admits(rec, reason, subtree) {
		if (isPolicyReason(reason)) {
			if (gestureTarget(reason) !== rec) return false;
			const allowed = rec.dismiss[reason];
			if (allowed === false) return false;
			if (allowed === "when-pristine" && anyDirty(subtree)) return false;
		}
		if (reason !== BUSY_OVERRIDE && subtree.some(isBusy)) return false;
		return true;
	}
	async function askGuards(rec, reason, asks) {
		const confirms = [];
		for (const ask of asks) {
			const verdict = await ask.guard.check({
				id: ask.id,
				reason: ask.reason
			});
			if (!isActive(rec)) return true;
			if (verdict === "block") return false;
			if (isConfirmVerdict(verdict)) confirms.push(verdict.confirm);
		}
		const [spec] = confirms;
		if (spec) {
			if (!options.confirm) throw new Error(`overlay stack: a guard on ${rec.id} asked for a confirm but the stack has no \`confirm\` option`);
			const ok = await options.confirm({
				id: rec.id,
				reason,
				spec
			});
			if (!isActive(rec)) return true;
			if (!ok) return false;
		}
		if (!admits(rec, reason, subtreeChildFirst(rec).filter(isActive))) return false;
		commitClose(rec, reason);
		return true;
	}
	function requestClose(id, reason) {
		const rec = records.get(id);
		if (!rec) return Promise.resolve(false);
		if (!isActive(rec)) return Promise.resolve(true);
		if (rec.pending) return rec.pending;
		const subtree = subtreeChildFirst(rec).filter(isActive);
		if (!admits(rec, reason, subtree)) return Promise.resolve(false);
		if (reason === "escape" && rec.dismiss.escape === "back-first" && rec.stepBacks.at(-1)?.()) return Promise.resolve(false);
		if (reason === "outside" && rec.dismiss.outside === "resolve") return commitOutside(rec);
		const asks = subtree.flatMap((r) => r.guards.filter((g) => g.dirty()).map((guard) => ({
			guard,
			id: r.id,
			reason: r === rec ? reason : "parent"
		})));
		if (asks.length === 0) {
			commitClose(rec, reason);
			return Promise.resolve(true);
		}
		const attempt = askGuards(rec, reason, asks).finally(() => {
			rec.pending = null;
		});
		rec.pending = attempt;
		return attempt;
	}
	/** Invariant 7: the press is the entry's decision. True when the commit closed it (a sync resolve), false while it stays open. */
	function commitOutside(rec) {
		const commit = rec.outsideCommits.at(-1);
		if (!commit) return Promise.reject(/* @__PURE__ */ new Error(`overlay stack: ${rec.id} has outside: "resolve" but no outside commit registered (useOutsideCommit)`));
		commit();
		return Promise.resolve(!isActive(rec));
	}
	function openRecord(spec, inheritedOpener) {
		const parentId = spec.parentId ?? null;
		const parent = parentId ? records.get(parentId) : null;
		if (parentId && (!parent || !isActive(parent))) throw new Error(`overlay stack: parent ${parentId} is not an active entry`);
		const id = createId();
		if (records.has(id)) throw new Error(`overlay stack: id factory returned a duplicate id ${id}`);
		let settleResult = () => {};
		const result = new Promise((resolve) => {
			settleResult = resolve;
		});
		const opener = inheritedOpener ?? {
			candidates: toCandidates(spec.opener),
			parentId,
			parent: parent?.opener ?? null
		};
		const rec = {
			id,
			kind: spec.kind,
			modal: spec.modal ?? DEFAULT_MODAL[spec.kind],
			parentId,
			opener,
			driver: spec.driver ?? "jsx",
			name: spec.name ?? null,
			dismiss: resolveDismissPolicy(spec.kind, spec.dismiss),
			result,
			settleDismissed: (reason) => settleResult(dismissedResult(reason)),
			status: "opening",
			busyFlag: false,
			runCount: 0,
			error: void 0,
			guards: [...spec.guards ?? []],
			stepBacks: [],
			outsideCommits: [],
			content: null,
			closeReason: null,
			pending: null,
			snap: null
		};
		records.set(id, rec);
		layers.add(id, { parentId });
		notify();
		return {
			id,
			result,
			value: () => result.then(resultValue),
			resolve: (value) => {
				if (!isActive(rec)) return false;
				dismissDescendants(rec);
				markClosing(rec, "resolved");
				settleResult(resolvedResult(value));
				notify();
				return true;
			},
			close: (reason = "programmatic") => requestClose(id, reason)
		};
	}
	function removeSubtree(rec) {
		const doomed = subtreeChildFirst(rec);
		layers.remove(rec.id);
		for (const r of doomed) {
			r.status = "closed";
			touch(r);
			records.delete(r.id);
		}
	}
	return {
		layers,
		open: (spec) => openRecord(spec, null),
		requestClose,
		dismissTop: (reason) => {
			const top = gestureTarget(reason);
			return top ? requestClose(top.id, reason) : Promise.resolve(false);
		},
		replace: async (id, spec) => {
			const old = records.get(id);
			if (!old || !isActive(old)) return null;
			if (!await requestClose(id, "replaced")) return null;
			return openRecord({
				...spec,
				parentId: old.parentId
			}, old.opener);
		},
		markOpen: (id) => {
			const rec = need(id);
			if (rec.status !== "opening") return;
			rec.status = "open";
			touch(rec);
			notify();
		},
		setBusy: (id, busy) => {
			const rec = need(id);
			if (rec.busyFlag === busy) return;
			rec.busyFlag = busy;
			touch(rec);
			notify();
		},
		run: async (id, fn) => {
			const rec = need(id);
			rec.runCount += 1;
			rec.error = void 0;
			touch(rec);
			notify();
			try {
				return await fn();
			} catch (error) {
				rec.error = error;
				throw error;
			} finally {
				rec.runCount -= 1;
				touch(rec);
				notify();
			}
		},
		addGuard: (id, guard) => {
			const rec = need(id);
			rec.guards.push(guard);
			touch(rec);
			notify();
			return () => {
				const at = rec.guards.indexOf(guard);
				if (at === -1) return;
				rec.guards.splice(at, 1);
				touch(rec);
				notify();
			};
		},
		addStepBack: (id, stepBack) => register(need(id).stepBacks, stepBack),
		addOutsideCommit: (id, commit) => register(need(id).outsideCommits, commit),
		isDirty: (id) => {
			const rec = records.get(id);
			return rec ? anyDirty([rec]) : false;
		},
		setContentTarget: (id, target) => {
			need(id).content = target;
		},
		returnFocusTarget: (id) => {
			const rec = records.get(id);
			if (!rec) return null;
			return walkOpenerChain(rec.opener, (parentId) => {
				const parent = records.get(parentId);
				return parent && isActive(parent) ? parent.content : null;
			}, fallbackFocus);
		},
		settle: (id) => {
			const rec = records.get(id);
			if (!rec) return;
			if (isActive(rec)) {
				dismissDescendants(rec);
				dismissRecord(rec, "programmatic");
			}
			removeSubtree(rec);
			notify();
		},
		get: (id) => {
			const rec = records.get(id);
			return rec ? snap(rec) : null;
		},
		top: (filter) => {
			const id = layers.top((layerId) => {
				const rec = records.get(layerId);
				return rec !== void 0 && (filter ? filter(snap(rec)) : true);
			});
			const rec = id === null ? void 0 : records.get(id);
			return rec ? snap(rec) : null;
		},
		entries: getSnapshot,
		getSnapshot,
		subscribe: (listener) => {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		}
	};
	/** Adds `item` to a record's handler list; the returned function removes that registration only. */
	function register(list, item) {
		list.push(item);
		return () => {
			const at = list.lastIndexOf(item);
			if (at !== -1) list.splice(at, 1);
		};
	}
	function getSnapshot() {
		snapshot ??= Object.freeze([...records.values()].map(snap));
		return snapshot;
	}
}
//#endregion
export { createOverlayStack };
