"use client";
import { createSubmitPipeline } from "../core/submit-pipeline.js";
import { useRef, useState, useSyncExternalStore } from "react";
//#region src/react/submit-pipeline.ts
/** A phase's `gate` evaluated (gap J): `true`, `false`/absent, or its predicate's answer. */
function gateOf(p, payload, results) {
	return typeof p.gate === "function" ? p.gate(payload, results) : p.gate === true;
}
/** A phased submit handler plus its live per-phase state. */
function useSubmitPipeline(phases) {
	const latest = useRef(phases);
	latest.current = phases;
	const [pipeline] = useState(() => createSubmitPipeline(phases.map((p, i) => ({
		id: p.id,
		label: p.label,
		run: (payload, ctx) => (latest.current[i] ?? p).run(payload, ctx),
		inputs: p.inputs === void 0 ? void 0 : (payload) => (latest.current[i] ?? p).inputs?.(payload),
		when: p.when === void 0 ? void 0 : (payload, results) => (latest.current[i] ?? p).when?.(payload, results) ?? true,
		gate: p.gate === void 0 ? void 0 : (payload, results) => gateOf(latest.current[i] ?? p, payload, results)
	}))));
	const state = useSyncExternalStore(pipeline.subscribe, pipeline.phases, pipeline.phases);
	return {
		onSubmit: pipeline.handler,
		phases: state,
		pipeline
	};
}
//#endregion
export { useSubmitPipeline };
