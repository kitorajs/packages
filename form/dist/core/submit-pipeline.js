import { deepEqual } from "./path.js";
import { SubmitError, isSubmitError } from "./submit-error.js";
//#region src/core/submit-pipeline.ts
/** Where a phase stands. Canonical list for UIs that iterate it. */
const PHASE_STATUSES = [
	"pending",
	"running",
	"done",
	"failed",
	"skipped",
	"paused"
];
/** Machine code of a pipeline-produced SubmitError (a wrapped throw, or `each` items that failed). */
const PIPELINE_ERROR_CODES = { phaseFailed: "phase_failed" };
const freshState = (p) => ({
	id: p.id,
	label: p.label,
	status: "pending",
	done: 0,
	total: 0,
	attempts: 0
});
/** The message of a phase whose `each` items failed: "Systems: CRM, Chat failed". */
function itemsFailedMessage(phase, labels) {
	return `${phase}: ${labels.join(", ")} failed`;
}
/** Wrap whatever a phase threw into the SubmitError the store and the phase report. */
function toPhaseError(phase, e) {
	if (isSubmitError(e)) return SubmitError.from(e);
	const message = e instanceof Error && e.message !== "" ? `${phase}: ${e.message}` : `${phase} failed`;
	return new SubmitError({
		message,
		code: PIPELINE_ERROR_CODES.phaseFailed,
		retryable: true
	}, { cause: e });
}
/**
* A submit handler that runs `phases` in order and resumes a failed submission
* from the phase (and, inside `ctx.each`, the item) that failed.
*/
function createSubmitPipeline(phases) {
	const ids = /* @__PURE__ */ new Set();
	for (const p of phases) {
		if (ids.has(p.id)) throw new Error(`form-core: submit pipeline phase id "${p.id}" is used twice`);
		ids.add(p.id);
	}
	const memory = new Map(phases.map((p) => [p.id, {
		state: freshState(p),
		items: /* @__PURE__ */ new Map()
	}]));
	const listeners = /* @__PURE__ */ new Set();
	let snapshot = phases.map((p) => memoryOf(p.id).state);
	/** True once every phase succeeded: the next submit starts a new submission. */
	let finished = false;
	/** The gate phase the submission is paused at (gap J). */
	let paused = null;
	function memoryOf(id) {
		const m = memory.get(id);
		if (!m) throw new Error(`form-core: unknown submit pipeline phase "${id}"`);
		return m;
	}
	function update(id, patch) {
		const m = memoryOf(id);
		m.state = {
			...m.state,
			...patch
		};
		snapshot = phases.map((p) => memoryOf(p.id).state);
		for (const l of listeners) l();
	}
	function reset() {
		finished = false;
		paused = null;
		for (const p of phases) {
			const m = memoryOf(p.id);
			m.result = void 0;
			m.ranWith = void 0;
			m.items.clear();
			m.state = freshState(p);
		}
		snapshot = phases.map((p) => memoryOf(p.id).state);
		for (const l of listeners) l();
	}
	async function handler(payload, submit) {
		if (finished) reset();
		const results = {};
		const resumingAt = paused;
		paused = null;
		/** Did this call send anything before the gate? Then it is not a plain resume. */
		let ranBefore = false;
		for (const phase of phases) {
			const m = memoryOf(phase.id);
			if (phase.when && !phase.when(payload, results)) {
				if (m.state.status !== "skipped") update(phase.id, {
					status: "skipped",
					error: void 0
				});
				continue;
			}
			if ((typeof phase.gate === "function" ? phase.gate(payload, results) : phase.gate === true) && !(resumingAt === phase.id && !ranBefore)) {
				paused = phase.id;
				update(phase.id, {
					status: "paused",
					error: void 0
				});
				return results;
			}
			const inputs = phase.inputs?.(payload);
			if (m.state.status === "done" && (phase.inputs === void 0 || deepEqual(m.ranWith, inputs))) {
				results[phase.id] = m.result;
				continue;
			}
			ranBefore = true;
			if (m.state.status === "done") m.items.clear();
			update(phase.id, {
				status: "running",
				error: void 0,
				attempts: m.state.attempts + 1,
				done: m.items.size,
				total: 0
			});
			const ctx = {
				signal: submit.signal,
				results: { ...results },
				async each(items, work) {
					const out = {};
					const failed = [];
					update(phase.id, {
						total: items.length,
						done: items.filter((i) => m.items.has(i.key)).length
					});
					for (const item of items) {
						if (m.items.has(item.key)) {
							out[item.key] = m.items.get(item.key);
							continue;
						}
						try {
							const r = await work(item);
							m.items.set(item.key, r);
							out[item.key] = r;
						} catch (e) {
							if (submit.signal.aborted) throw e;
							failed.push({
								item,
								error: toPhaseError(item.label ?? item.key, e)
							});
						}
						update(phase.id, { done: items.filter((i) => m.items.has(i.key)).length });
					}
					if (failed.length > 0) {
						const fields = {};
						for (const f of failed) if (f.item.field !== void 0) fields[f.item.field] = f.error.message;
						throw new SubmitError({
							message: itemsFailedMessage(phase.label, failed.map((f) => f.item.label ?? f.item.key)),
							fields,
							code: PIPELINE_ERROR_CODES.phaseFailed,
							retryable: true
						});
					}
					return out;
				}
			};
			try {
				const result = await phase.run(payload, ctx);
				m.result = result;
				m.ranWith = inputs;
				m.items.clear();
				results[phase.id] = result;
				update(phase.id, {
					status: "done",
					error: void 0
				});
			} catch (e) {
				const error = toPhaseError(phase.label, e);
				update(phase.id, {
					status: "failed",
					error
				});
				throw error;
			}
		}
		finished = true;
		return results;
	}
	return {
		handler,
		phases: () => snapshot,
		subscribe(listener) {
			listeners.add(listener);
			return () => listeners.delete(listener);
		},
		reset,
		pausedAt: () => paused
	};
}
//#endregion
export { PHASE_STATUSES, PIPELINE_ERROR_CODES, createSubmitPipeline };
