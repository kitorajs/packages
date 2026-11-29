"use client";
import { EN_MESSAGES } from "../core/messages.js";
import { deepEqual, getIn } from "../core/path.js";
import { SUBMIT_ERROR_CODES, SubmitError, isSubmitError } from "../core/submit-error.js";
import { SECRET_FIELD_TYPES } from "../core/model/types.js";
import { resolveRef, truthy } from "../core/model/expr.js";
import { textOf } from "../core/model/runtime.js";
import { clean } from "../core/model/builders.js";
import { mapErrors } from "../core/map-errors.js";
import { ModelParentContext, useFormStore, useResolvedName } from "./context.js";
import { useMessages } from "./messages.js";
import { useFocusRegion, useIsoLayoutEffect, useModelNode } from "./hooks.js";
import { ScopeProvider } from "./scope.js";
import { VISUALLY_HIDDEN } from "./visually-hidden.js";
import { Form, ModelBranch } from "./components.js";
import { Children, createContext, isValidElement, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { flushSync } from "react-dom";
//#region src/react/wizard.tsx
/**
* English button / landmark text — a view of the catalog's `wizard.*` keys
* (core/messages.ts), kept for callers that read it. The wizard itself uses
* the form's locale; every text is also overridable through props.
*/
const WIZARD_LABELS = {
	next: EN_MESSAGES["wizard.next"],
	back: EN_MESSAGES["wizard.back"],
	submit: EN_MESSAGES["wizard.submit"],
	progress: EN_MESSAGES["wizard.progress"]
};
/** Mirror the step into `?param=` with the History API (no router). Safe on the server (reads undefined, writes nothing). */
function createSearchParamStepAdapter(param = "step") {
	return {
		read: () => typeof window === "undefined" ? void 0 : new URL(window.location.href).searchParams.get(param) ?? void 0,
		write: (id) => {
			if (typeof window === "undefined") return;
			const url = new URL(window.location.href);
			url.searchParams.set(param, id);
			window.history.replaceState(window.history.state, "", url);
		}
	};
}
const browserPathHistory = {
	pathname: () => typeof window === "undefined" ? "" : window.location.pathname,
	replace: (pathname) => {
		if (typeof window === "undefined") return;
		const url = new URL(window.location.href);
		url.pathname = pathname;
		window.history.replaceState(window.history.state, "", url);
	}
};
/**
* Mirror the step as the path segment after `base` (`/signup` → `/signup/account`),
* the `url="path"` mode. The app's router must serve `base/*` (a splat route) so a
* reload or a shared link lands; `history` swaps the location source (a router's
* own navigate, or an in-memory one in tests and demos).
*/
function createPathStepAdapter(base, history = browserPathHistory) {
	const root = base.replace(/\/+$/, "");
	return {
		read: () => {
			const path = history.pathname();
			if (!path.startsWith(`${root}/`)) return void 0;
			const seg = path.slice(root.length + 1).split("/")[0];
			return seg ? decodeURIComponent(seg) : void 0;
		},
		write: (id) => history.replace(`${root}/${encodeURIComponent(id)}`)
	};
}
/** Where a step stands for {@link WizardProps.renderStep}: passed (or skipped), shown now, or still ahead. */
const WIZARD_STEP_STATES = [
	"done",
	"current",
	"todo"
];
const WizardContext = /* @__PURE__ */ createContext(null);
/** Gap K — the steps skipped so far; a skipped step's node turns inactive (values kept). */
const SkippedStepsContext = /* @__PURE__ */ createContext(/* @__PURE__ */ new Set());
/** The id of the step currently shown, for <Wizard.Step>. */
const CurrentStepContext = /* @__PURE__ */ createContext(void 0);
/** N11 — the wizard's `renderStep`, for <Wizard.Step>. */
const RenderStepContext = /* @__PURE__ */ createContext(void 0);
/** The wizard around this component (chrome, custom nav). */
function useWizard() {
	const w = useContext(WizardContext);
	if (!w) throw new Error("form-react: useWizard() must be used inside a <Wizard>.");
	return w;
}
/** The step declarations among `children` (direct children only). */
function declaredSteps(children) {
	const out = [];
	Children.forEach(children, (child) => {
		if (isValidElement(child) && child.type === WizardStepView) out.push(child.props);
	});
	return out;
}
/**
* Absolute names of the value nodes a step contains (what Next validates when
* the step has no scope). A display node with blocking `rules` counts too: it
* is a step GATE (G4) — "setup confirmed" shown read-only, set by a sub-form,
* must hold before Next — exactly as its rules already block the submit.
*/
function stepFieldNames(nodes) {
	const out = [];
	for (const n of nodes) if (n.kind === "field" || n.kind === "group" || n.kind === "array" || n.kind === "display" && (n.rules?.length ?? 0) > 0) out.push(n.name);
	else if (n.kind === "composite") out.push(...n.write.map((w) => w.set));
	else if (n.kind === "variant") for (const c of [...n.cases.map((x) => x.children), n.default ?? []]) out.push(...stepFieldNames(c));
	else if (n.kind === "scope" || n.kind === "section" || n.kind === "step") out.push(...stepFieldNames(n.children));
	return out.filter((name) => !name.startsWith("."));
}
/** Does `path` belong to step `s` (its scope, else the value nodes it contains)? */
function stepOwns(store, s, path) {
	const within = (prefix) => path === prefix || path.startsWith(`${prefix}.`);
	if (s.scope !== void 0) return within(s.scope);
	const node = findStep(store.getModel().fields, s.id);
	return node ? stepFieldNames(node.children).some(within) : false;
}
/** Find a step node by id anywhere in the model. */
function findStep(nodes, id) {
	for (const n of nodes) {
		if (n.kind === "step" && n.id === id) return n;
		if (n.kind === "scope" || n.kind === "section" || n.kind === "group") {
			const hit = findStep(n.children, id);
			if (hit) return hit;
		}
	}
}
/**
* A failed step commit as the wizard reports it. A SubmitError keeps its fields and
* code; any other throw is read by `sources` (`mapErrors`); a throw no source
* recognises becomes the default message with code `unknown`, so the wizard always
* has something to show instead of an unhandled rejection.
*/
function stepFailure(e, sources) {
	if (isSubmitError(e)) return SubmitError.from(e);
	return mapErrors(e, { sources }) ?? new SubmitError({ code: SUBMIT_ERROR_CODES.unknown }, { cause: e });
}
let warnedLegacy = false;
function WizardBase(props) {
	const { children } = props;
	if (props.steps !== void 0 || typeof children === "function") return /* @__PURE__ */ jsx(LegacyWizard, { ...props });
	return /* @__PURE__ */ jsx(StepWizard, {
		...props,
		children
	});
}
/** Activity of each declared step, re-evaluated on every form event (a primitive key keeps the snapshot stable). */
function useStepActivity(decls) {
	const store = useFormStore();
	const latest = useRef(decls);
	latest.current = decls;
	const subscribe = useCallback((cb) => store.onEvent(() => cb()), [store]);
	const getSnapshot = useCallback(() => latest.current.map((d) => d.visibleIf === void 0 || truthy(store.evaluate(d.visibleIf)) ? "1" : "0").join(""), [store]);
	const key = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
	return useMemo(() => key.split("").map((k) => k === "1"), [key]);
}
/**
* G7: the monotonic set of completed step ids — every id ever seen in the
* server's `completed` prop plus the steps Next passed. Ids are only added (an
* idempotent add during render is safe), so progress never regresses.
*/
function useCompletedSteps(completed) {
	const seen = useRef(/* @__PURE__ */ new Set());
	for (const id of completed ?? []) seen.current.add(id);
	const [, bump] = useState(0);
	const markDone = useCallback((id) => {
		if (seen.current.has(id)) return;
		seen.current.add(id);
		bump((n) => n + 1);
	}, []);
	return {
		done: seen.current,
		markDone
	};
}
function StepWizard({ children, url, param, basePath, adapter: adapterProp, completed, order = "linear", onStepComplete, errorSources, progress, nav, renderStep, nextLabel, backLabel, submitLabel }) {
	const store = useFormStore();
	const decls = declaredSteps(children);
	const activity = useStepActivity(decls);
	const steps = decls.map((d, i) => ({
		id: d.id,
		label: d.label,
		scope: d.scope,
		active: activity[i] ?? true,
		...d.progress === false ? { progress: false } : {}
	})).filter((s) => s.active);
	const progressSteps = steps.filter((s) => s.progress !== false);
	const subscribe = useCallback((cb) => store.onEvent((e) => e.type === "step" && cb()), [store]);
	const getStep = useCallback(() => store.step(), [store]);
	const stored = useSyncExternalStore(subscribe, getStep, getStep);
	const index = Math.max(0, steps.findIndex((s) => s.id === stored));
	const current = steps[index];
	const { done, markDone } = useCompletedSteps(completed);
	const [skipped, setSkipped] = useState(() => /* @__PURE__ */ new Set());
	const unskip = (id) => setSkipped((s) => s.has(id) ? new Set([...s].filter((x) => x !== id)) : s);
	const passed = (id) => done.has(id) || skipped.has(id);
	/** Free order: the first active step after `from` (wrapping) that is neither complete nor skipped. */
	const firstOpen = (from, also) => {
		return [...steps.slice(from + 1), ...steps.slice(0, from + 1)].find((s) => !passed(s.id) && !also.has(s.id));
	};
	const [pending, setPending] = useState(false);
	const [stepError, setStepError] = useState(null);
	const committing = useRef(false);
	const declsRef = useRef(decls);
	declsRef.current = decls;
	const completeSubscribe = useCallback((cb) => store.onEvent(() => cb()), [store]);
	const getComplete = useCallback(() => {
		const id = store.step();
		const decl = declsRef.current.find((d) => d.id === id);
		if (!decl) return true;
		if (decl.scope !== void 0) return store.scopeStatus(decl.scope).complete;
		const node = findStep(store.getModel().fields, decl.id);
		return (node ? stepFieldNames(node.children) : []).every((n) => store.scopeStatus(n).complete);
	}, [store]);
	const stepComplete = useSyncExternalStore(completeSubscribe, getComplete, getComplete);
	const resumeAt = completed === void 0 ? void 0 : (steps.find((s) => !done.has(s.id)) ?? steps[steps.length - 1])?.id;
	const canGoTo = (id) => {
		const at = steps.findIndex((s) => s.id === id);
		if (at >= 0 && order === "free") return true;
		return at >= 0 && (at <= index || steps.slice(0, at).every((s) => passed(s.id)));
	};
	const adapter = useMemo(() => {
		if (adapterProp) return adapterProp;
		if (url === "search") return createSearchParamStepAdapter(param);
		if (url === "path") {
			if (basePath === void 0) throw new Error("form-react: <Wizard url=\"path\"> needs `basePath` (the route the wizard lives on).");
			return createPathStepAdapter(basePath);
		}
	}, [
		adapterProp,
		url,
		param,
		basePath
	]);
	const restoredStep = useRef(store.step());
	const validateStep = useCallback(async (s) => {
		if (s.scope !== void 0) return (await store.validate(s.scope)).valid;
		const node = findStep(store.getModel().fields, s.id);
		const names = node ? stepFieldNames(node.children) : [];
		return (await Promise.all(names.map((n) => store.validate(n)))).every((r) => r.valid);
	}, [store]);
	const landed = useRef(false);
	const stepsKey = steps.map((s) => s.id).join(",");
	useIsoLayoutEffect(() => {
		if (!steps.length) return;
		const now = store.step();
		if (now === void 0 || !steps.some((s) => s.id === now)) store.goTo(steps[Math.min(index, steps.length - 1)]?.id ?? steps[0].id);
	}, [
		store,
		stored,
		stepsKey
	]);
	const landing = useRef({
		steps,
		store,
		done,
		resumeAt,
		validateStep
	});
	landing.current = {
		steps,
		store,
		done,
		resumeAt,
		validateStep
	};
	useEffect(() => {
		const land = landing.current;
		if (landed.current || !land.steps.length) return;
		const target = adapter?.read() ?? restoredStep.current ?? land.resumeAt;
		if (target === void 0) return;
		landed.current = true;
		const at = land.steps.findIndex((s) => s.id === target);
		if (at <= 0) return;
		(async () => {
			for (const s of land.steps.slice(0, at)) {
				if (land.done.has(s.id)) continue;
				if (!await land.validateStep(s)) {
					land.store.goTo(s.id);
					return;
				}
			}
			land.store.goTo(land.steps[at].id);
		})();
	}, [adapter, stepsKey]);
	const currentId = current?.id;
	const msg = useMessages();
	useEffect(() => {
		if (currentId !== void 0) adapter?.write(currentId);
	}, [adapter, currentId]);
	useFocusRegion({
		rank: (path) => {
			const at = steps.findIndex((s) => s.id !== current?.id && stepOwns(store, s, path));
			return at < 0 ? void 0 : at;
		},
		anchor: () => null,
		reveal: (path) => {
			const target = steps.find((s) => s.id !== current?.id && stepOwns(store, s, path));
			if (target) flushSync(() => store.goTo(target.id));
			return Promise.resolve(false);
		}
	});
	const api = {
		steps,
		progressSteps,
		current,
		index,
		isFirst: index === 0,
		isLast: order === "free" ? steps.every((s) => s.id === current?.id || passed(s.id)) : index === steps.length - 1,
		legacy: false,
		labels: {
			next: nextLabel ?? msg.t("wizard.next"),
			back: backLabel ?? msg.t("wizard.back"),
			submit: submitLabel ?? msg.t("wizard.submit"),
			progress: msg.t("wizard.progress")
		},
		pending,
		stepError,
		stepComplete,
		async next() {
			if (!current || committing.current) return { moved: false };
			committing.current = true;
			setStepError(null);
			try {
				if (!await validateStep(current)) return { moved: false };
				if (onStepComplete) {
					setPending(true);
					const payload = store.serialize();
					try {
						await onStepComplete(current.id, current.scope === void 0 ? payload : getIn(payload, current.scope));
					} catch (e) {
						const failure = stepFailure(e, errorSources);
						const issues = Object.entries(failure.fields).map(([path, message]) => ({
							path,
							message
						}));
						if (issues.length) store.setServerErrors(issues);
						setStepError(failure);
						return {
							moved: false,
							error: failure
						};
					}
					store.commit(current.scope);
				}
				markDone(current.id);
				unskip(current.id);
				const nextStep = order === "free" ? firstOpen(index, /* @__PURE__ */ new Set([current.id])) : steps[index + 1];
				if (nextStep) store.goTo(nextStep.id);
				return { moved: true };
			} finally {
				committing.current = false;
				setPending(false);
			}
		},
		back() {
			const prev = steps[index - 1];
			if (prev && !committing.current) {
				setStepError(null);
				store.goTo(prev.id);
			}
		},
		goTo(id) {
			if (id !== current?.id && canGoTo(id) && !committing.current) {
				setStepError(null);
				store.goTo(id);
			}
		},
		isComplete: passed,
		canGoTo,
		skip(id) {
			const target = id ?? current?.id;
			if (target === void 0 || committing.current || !steps.some((s) => s.id === target)) return;
			setStepError(null);
			const nextSkipped = /* @__PURE__ */ new Set([...skipped, target]);
			setSkipped(nextSkipped);
			if (target !== current?.id) return;
			const nextStep = order === "free" ? firstOpen(index, nextSkipped) : steps[index + 1];
			if (nextStep) store.goTo(nextStep.id);
		},
		isSkipped: (id) => skipped.has(id),
		allComplete: steps.length > 0 && steps.every((s) => passed(s.id)),
		order
	};
	return /* @__PURE__ */ jsx(WizardContext.Provider, {
		value: api,
		children: /* @__PURE__ */ jsx(SkippedStepsContext.Provider, {
			value: skipped,
			children: /* @__PURE__ */ jsx(CurrentStepContext.Provider, {
				value: current?.id,
				children: /* @__PURE__ */ jsxs(RenderStepContext.Provider, {
					value: renderStep,
					children: [
						progress === void 0 ? /* @__PURE__ */ jsx(PlainProgress, {}) : progress,
						/* @__PURE__ */ jsx("span", {
							role: "status",
							"aria-live": "polite",
							"data-wizard-announce": "",
							style: VISUALLY_HIDDEN,
							children: announceStep(current, progressSteps, msg.t)
						}),
						children,
						nav === void 0 ? /* @__PURE__ */ jsx(PlainNav, {}) : nav
					]
				})
			})
		})
	});
}
/**
* One step. Registers a `step` node (id, label, scope, visibleIf) whose
* children are relative to `scope`; its content stays mounted and is shown
* only while it is the current step.
*/
function WizardStepView({ id, label, scope, visibleIf, children }) {
	const current = useContext(CurrentStepContext);
	const skipped = useContext(SkippedStepsContext).has(id);
	const node = useModelNode(clean(skipped ? {
		kind: "step",
		id,
		label,
		scope,
		visibleIf: false,
		whenHidden: "keep",
		children: []
	} : {
		kind: "step",
		id,
		label,
		scope,
		visibleIf,
		children: []
	}));
	const path = useResolvedName(scope ?? "");
	const model = useMemo(() => scope === void 0 ? void 0 : {
		path,
		row: false
	}, [scope, path]);
	const body = scope === void 0 ? children : /* @__PURE__ */ jsx(ScopeProvider, {
		path,
		model,
		children
	});
	const renderStep = useContext(RenderStepContext);
	const wizard = useContext(WizardContext);
	const branch = /* @__PURE__ */ jsx(ModelBranch, {
		active: current === id,
		children: body
	});
	const info = renderStep && wizard ? wizard.progressSteps.find((s) => s.id === id) : void 0;
	const state = current === id ? "current" : wizard?.isComplete(id) ? "done" : "todo";
	return /* @__PURE__ */ jsx(ModelParentContext.Provider, {
		value: node,
		children: renderStep && wizard && info ? renderStep(info, branch, state, wizard) : branch
	});
}
/**
* The live announcement of the current step: "Step 2 of 3: Profile", counted
* over the progress steps; a `progress={false}` step is announced by its label alone.
*/
function announceStep(current, progressSteps, t) {
	if (!current) return "";
	const n = progressSteps.findIndex((s) => s.id === current.id);
	return n < 0 ? current.label : t("wizard.stepOf", {
		n: n + 1,
		count: progressSteps.length,
		label: current.label
	});
}
/** Plain progress list: completed steps are buttons back to themselves. */
function PlainProgress() {
	const w = useWizard();
	return /* @__PURE__ */ jsx("ol", {
		"aria-label": w.labels.progress,
		children: w.progressSteps.map((s) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("button", {
			type: "button",
			"aria-current": s.id === w.current?.id ? "step" : void 0,
			onClick: () => w.goTo(s.id),
			children: s.label
		}) }, s.id))
	});
}
/** Plain Back / Next; `Form.Submit` on the last step (legacy: a completing button). */
function PlainNav() {
	const w = useWizard();
	return /* @__PURE__ */ jsxs("div", { children: [
		/* @__PURE__ */ jsx("button", {
			type: "button",
			onClick: w.back,
			disabled: w.isFirst || w.pending,
			children: w.labels.back
		}),
		w.isLast && !w.legacy ? /* @__PURE__ */ jsx(Form.Submit, { children: w.labels.submit }) : /* @__PURE__ */ jsx("button", {
			type: "button",
			onClick: () => void w.next(),
			disabled: w.pending,
			"aria-busy": w.pending || void 0,
			children: w.isLast ? w.labels.submit : w.labels.next
		}),
		w.stepError ? /* @__PURE__ */ jsx("p", {
			role: "alert",
			children: w.stepError.message
		}) : null
	] });
}
/** The older API: steps as data, a render function, step index in React state. */
function LegacyWizard({ form, steps = [], children, onComplete, submitLabel, nextLabel, backLabel, progress, nav }) {
	const ctxStore = useFormStore();
	const validator = form ?? ctxStore;
	const [index, setIndex] = useState(0);
	useEffect(() => {
		if (warnedLegacy) return;
		warnedLegacy = true;
		console.warn("[form-react] <Wizard steps>{fn}</Wizard> is deprecated; declare <Wizard.Step> children inside <Form> instead");
	}, []);
	const step = steps[index];
	const msg = useMessages();
	const api = {
		steps: steps.map((s) => ({
			...s,
			active: true
		})),
		progressSteps: steps.map((s) => ({
			...s,
			active: true
		})),
		current: step ? {
			...step,
			active: true
		} : void 0,
		index,
		isFirst: index === 0,
		isLast: index === steps.length - 1,
		legacy: true,
		labels: {
			next: nextLabel ?? msg.t("wizard.next"),
			back: backLabel ?? msg.t("wizard.back"),
			submit: submitLabel ?? msg.t("wizard.submit"),
			progress: msg.t("wizard.progress")
		},
		pending: false,
		stepError: null,
		stepComplete: true,
		async next() {
			if (step?.scope && !(await validator.validate(step.scope)).valid) return { moved: false };
			if (index === steps.length - 1) await onComplete?.();
			else setIndex(index + 1);
			return { moved: true };
		},
		back: () => setIndex((i) => Math.max(0, i - 1)),
		goTo: (id) => {
			const at = steps.findIndex((s) => s.id === id);
			if (at >= 0 && at < index) setIndex(at);
		},
		isComplete: (id) => {
			const at = steps.findIndex((s) => s.id === id);
			return at >= 0 && at < index;
		},
		canGoTo: (id) => {
			const at = steps.findIndex((s) => s.id === id);
			return at >= 0 && at <= index;
		},
		skip: () => void 0,
		isSkipped: () => false,
		allComplete: index === steps.length - 1,
		order: "linear"
	};
	const render = typeof children === "function" ? children : null;
	return /* @__PURE__ */ jsxs(WizardContext.Provider, {
		value: api,
		children: [
			progress === void 0 ? /* @__PURE__ */ jsx(PlainProgress, {}) : progress,
			/* @__PURE__ */ jsx("div", { children: step && render ? render({
				step,
				index,
				count: steps.length
			}) : null }),
			nav === void 0 ? /* @__PURE__ */ jsx(PlainNav, {}) : nav
		]
	});
}
/** What the review summary shows for a secret (password / sensitive) field that has a value. */
const SUMMARY_MASK = "••••••••";
/** Default value text: empty → "—", arrays joined, objects as their defined leaf values. */
function summaryText(v) {
	if (v === void 0 || v === null || v === "") return "—";
	if (Array.isArray(v)) return v.map(summaryText).join(", ");
	if (typeof v === "object") return Object.values(v).filter((x) => x !== void 0 && x !== "").map(summaryText).join(", ") || "—";
	return String(v);
}
/** Every ACTIVE value field under `nodes` (resolved against `scopes`), in model order, rows of arrays expanded. */
function summaryRows(store, nodes, scopes, msg) {
	const out = [];
	for (const n of nodes) if (n.kind === "field") {
		const path = resolveRef(n.name, scopes);
		const secret = SECRET_FIELD_TYPES.includes(n.type) || n.sensitive !== void 0;
		if (store.getState(path).active) out.push({
			path,
			label: n.label === void 0 ? path : textOf(n.label, "", msg),
			value: getIn(store.getValues(), path),
			secret
		});
	} else if (n.kind === "group") {
		const path = resolveRef(n.name, scopes);
		if (store.getState(path).active) out.push(...summaryRows(store, n.children, [...scopes, path], msg));
	} else if (n.kind === "array") {
		const path = resolveRef(n.name, scopes);
		const rows = getIn(store.getValues(), path);
		const count = Array.isArray(rows) ? rows.length : 0;
		for (let i = 0; i < count; i++) out.push(...summaryRows(store, n.children, [...scopes, `${path}.${i}`], msg));
	} else if (n.kind === "variant") {
		const on = store.evaluate(n.on, { scopes });
		const hits = n.cases.filter((x) => x.is.some((v) => deepEqual(v, on)));
		for (const c of hits.length ? hits.map((x) => x.children) : [n.default ?? []]) out.push(...summaryRows(store, c, scopes, msg));
	} else if (n.kind === "step") out.push(...summaryRows(store, n.children, n.scope === void 0 ? scopes : [...scopes, resolveRef(n.scope, scopes)], msg));
	else if (n.kind === "scope" || n.kind === "section") out.push(...summaryRows(store, n.children, scopes, msg));
	return out;
}
/**
* Review step (F13): label → value for every active field of the form, grouped
* by step, each step with an "Edit" button that jumps back to it. Steps after
* the current one and the step it renders in are included; inactive steps and
* hidden fields are not.
*/
function WizardSummary({ format, editLabel, className }) {
	const store = useFormStore();
	const msg = useMessages();
	const wizard = useContext(WizardContext);
	const own = useContext(CurrentStepContext);
	const subscribe = useCallback((cb) => store.onEvent(() => cb()), [store]);
	const getVersion = useCallback(() => store.getValues(), [store]);
	useSyncExternalStore(subscribe, getVersion, getVersion);
	const fields = store.getModel().fields;
	const stepNodes = fields.filter((n) => n.kind === "step");
	const sections = stepNodes.length ? stepNodes.filter((st) => st.id !== own && (wizard?.steps.some((x) => x.id === st.id) ?? true)).map((st) => ({
		stepId: st.id,
		label: st.label === void 0 ? st.id : textOf(st.label, "", msg),
		rows: summaryRows(store, [st], [], msg)
	})) : [{ rows: summaryRows(store, fields, [], msg) }];
	return /* @__PURE__ */ jsx("div", {
		className,
		children: sections.map((sec) => /* @__PURE__ */ jsxs("section", {
			"aria-label": sec.label,
			children: [sec.label ? /* @__PURE__ */ jsxs("h3", { children: [sec.label, sec.stepId && wizard ? /* @__PURE__ */ jsxs("button", {
				type: "button",
				onClick: () => sec.stepId && wizard.goTo(sec.stepId),
				children: [editLabel ?? msg.t("wizard.edit"), /* @__PURE__ */ jsx("span", {
					hidden: true,
					children: ` ${sec.label}`
				})]
			}) : null] }) : null, /* @__PURE__ */ jsx("dl", { children: sec.rows.map((r) => /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", { children: r.label }), /* @__PURE__ */ jsx("dd", { children: format ? format(r) : r.secret && summaryText(r.value) !== summaryText(void 0) ? SUMMARY_MASK : summaryText(r.value) })] }, r.path)) })]
		}, sec.stepId ?? "form"))
	});
}
/** The wizard: `<Wizard>` + `<Wizard.Step>` + `<Wizard.Summary>`; `Wizard.Progress` / `Wizard.Nav` are the plain chrome. */
const Wizard = /* @__PURE__ */ Object.assign(WizardBase, {
	Step: WizardStepView,
	Summary: WizardSummary,
	Progress: PlainProgress,
	Nav: PlainNav
});
//#endregion
export { SUMMARY_MASK, WIZARD_LABELS, WIZARD_STEP_STATES, Wizard, createPathStepAdapter, createSearchParamStepAdapter, stepFailure, useWizard };
