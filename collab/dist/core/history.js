import { systemClock } from "./adapter.js";
//#region src/core/history.ts
/** Default most undo steps kept. */
const HISTORY_LIMIT = 200;
/** Default window in which same-key commands fold (ms). */
const MERGE_WINDOW_MS = 600;
/** Create an empty history. */
function createHistory(opts = {}) {
	const limit = Math.max(1, opts.limit ?? 200);
	const mergeWindowMs = opts.mergeWindowMs ?? 600;
	const clock = opts.clock ?? systemClock;
	let steps = [];
	let index = 0;
	let nextId = 1;
	let applying = false;
	let group = null;
	let depth = 0;
	let snapshot = null;
	const listeners = /* @__PURE__ */ new Set();
	const changed = () => {
		snapshot = null;
		for (const l of listeners) l();
	};
	const push = (step) => {
		steps = steps.slice(0, index);
		steps.push(step);
		if (steps.length > limit) steps = steps.slice(steps.length - limit);
		index = steps.length;
	};
	const add = (command) => {
		if (applying) return;
		const now = clock.now();
		if (group) {
			group.commands.push(command);
			group.at = now;
			return;
		}
		const top = index === steps.length ? steps[index - 1] : void 0;
		if (top && !top.sealed && command.mergeKey !== void 0 && top.mergeKey === command.mergeKey && now - top.at <= mergeWindowMs) {
			const last = top.commands[top.commands.length - 1];
			const merged = last?.merge ? last.merge(command) : null;
			if (merged) top.commands[top.commands.length - 1] = merged;
			else top.commands.push(command);
			top.at = now;
			changed();
			return;
		}
		push({
			id: nextId++,
			label: command.label,
			at: now,
			mergeKey: command.mergeKey,
			commands: [command],
			sealed: false
		});
		changed();
	};
	const runUndo = (step) => {
		applying = true;
		try {
			for (let i = step.commands.length - 1; i >= 0; i--) step.commands[i]?.undo();
		} finally {
			applying = false;
		}
	};
	const runRedo = (step) => {
		applying = true;
		try {
			for (const c of step.commands) c.do();
		} finally {
			applying = false;
		}
	};
	const history = {
		getSnapshot() {
			if (!snapshot) snapshot = {
				entries: steps.map((s) => ({
					id: s.id,
					label: s.label,
					at: s.at,
					size: s.commands.length
				})),
				index,
				canUndo: index > 0,
				canRedo: index < steps.length
			};
			return snapshot;
		},
		subscribe(listener) {
			listeners.add(listener);
			return () => listeners.delete(listener);
		},
		execute(command) {
			command.do();
			add(command);
		},
		record: add,
		beginGroup(label) {
			depth++;
			if (depth === 1) group = {
				id: nextId++,
				label,
				at: clock.now(),
				mergeKey: void 0,
				commands: [],
				sealed: true
			};
		},
		endGroup() {
			if (depth === 0) return;
			depth--;
			if (depth > 0 || !group) return;
			const done = group;
			group = null;
			if (done.commands.length > 0) {
				push(done);
				changed();
			}
		},
		transact(label, fn) {
			history.beginGroup(label);
			try {
				return fn();
			} finally {
				history.endGroup();
			}
		},
		seal() {
			const top = steps[index - 1];
			if (top) top.sealed = true;
		},
		undo() {
			const step = steps[index - 1];
			if (!step || group) return;
			runUndo(step);
			step.sealed = true;
			index--;
			changed();
		},
		redo() {
			const step = steps[index];
			if (!step || group) return;
			runRedo(step);
			index++;
			changed();
		},
		goto(target) {
			const to = Math.max(0, Math.min(steps.length, Math.trunc(target)));
			if (group || to === index) return;
			while (index > to) {
				const step = steps[index - 1];
				if (step) runUndo(step);
				index--;
			}
			while (index < to) {
				const step = steps[index];
				if (step) runRedo(step);
				index++;
			}
			for (const s of steps) s.sealed = true;
			changed();
		},
		truncate(count) {
			const keep = Math.max(0, Math.min(steps.length, Math.trunc(count)));
			if (keep === steps.length || group) return;
			steps = steps.slice(0, keep);
			index = Math.min(index, keep);
			changed();
		},
		clear() {
			steps = [];
			index = 0;
			group = null;
			depth = 0;
			changed();
		}
	};
	return history;
}
//#endregion
export { HISTORY_LIMIT, MERGE_WINDOW_MS, createHistory };
