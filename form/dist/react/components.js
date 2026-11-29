"use client";
import { BUSY_STATUSES } from "../core/types.js";
import { deepEqual } from "../core/path.js";
import { SubmitError } from "../core/submit-error.js";
import { truthy } from "../core/model/expr.js";
import { kit } from "../core/model/builders.js";
import { parseNumberInput } from "../core/number.js";
import { toFormData } from "../core/form-data.js";
import { ArrayContext, CellLabelContext, ConditionalContext, FormContext, FormDomContext, ModelOnlyContext, ModelParentContext, ModelScopeContext, ModelSuppressContext, RowContext, ScopeContext, TemplateChainContext, VariantContext, findFocusTarget, scopePaths, useFormStore } from "./context.js";
import { useMessages } from "./messages.js";
import { PRESENCE_ATTR, PRESENCE_STATES, PresenceContext, waitForExit } from "./presence.js";
import { ProgressiveFormContext, awaitServerState } from "./server-state.js";
import { useField, useFormErrors, useFormState, useIsClient, useIsoLayoutEffect, useModelNode, useValue } from "./hooks.js";
import { VISUALLY_HIDDEN } from "./visually-hidden.js";
import "./field-array.js";
import { useIntegrityGate } from "./integrity.js";
import { FormHelpProvider } from "./help.js";
import { useFormEvent } from "./observe.js";
import { Children, createContext, isValidElement, startTransition, useCallback, useContext, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { createPortal, flushSync } from "react-dom";
//#region src/react/components.tsx
/** Untyped condition builders for JSX sugar (`<When path is>`): the same JSON a typed `c.eq` emits. */
const { c: looseC } = kit();
/** Focus a target and bring it into view. */
function focusEl(el) {
	el.focus();
	if (typeof el.scrollIntoView === "function") el.scrollIntoView({ block: "center" });
}
/**
* A11y (H17): focus the FIRST errored field — first in the document order of
* what is on screen (not the schema's issue order), looked up inside THIS form
* only. Runs after the full sync + async validation of the submit. Fields a
* {@link FocusRegion} owns are ordered and revealed by it: a virtualized grid
* scrolls the row in; a wizard's other steps are deferred — when nothing
* visible errs, the wizard jumps to the earliest step with an error and the
* search runs again there. A non-focusable target focuses its group.
*/
async function focusFirstError(issues, dom, depth = 0) {
	const seen = /* @__PURE__ */ new Set();
	const candidates = [];
	for (const i of issues) {
		if (!i.path || seen.has(i.path)) continue;
		seen.add(i.path);
		const region = [...dom.regions].find((r) => {
			const a = r.anchor();
			return r.rank(i.path) !== void 0 && (a === null || a.isConnected);
		});
		if (region) {
			candidates.push({
				path: i.path,
				anchor: region.anchor(),
				rank: region.rank(i.path) ?? 0,
				region
			});
			continue;
		}
		const el = findFocusTarget(dom, i.path);
		if (el) candidates.push({
			path: i.path,
			anchor: el,
			rank: 0,
			el
		});
	}
	const order = (a, b) => {
		if (a.anchor === b.anchor || !a.anchor || !b.anchor) return a.rank - b.rank;
		const pos = a.anchor.compareDocumentPosition(b.anchor);
		return pos & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : pos & Node.DOCUMENT_POSITION_PRECEDING ? 1 : a.rank - b.rank;
	};
	const pick = candidates.filter((c) => c.anchor !== null).toSorted(order)[0] ?? candidates.filter((c) => c.anchor === null).toSorted(order)[0];
	if (!pick) return;
	if (pick.el) return focusEl(pick.el);
	if (!pick.region) return;
	const deferred = pick.anchor === null;
	const focused = await pick.region.reveal(pick.path);
	if (deferred && !focused && depth < MAX_FOCUS_REVEALS) await focusFirstError(issues, dom, depth + 1);
}
/** Reveal rounds before focus-first-error gives up (a wizard step switch is one). */
const MAX_FOCUS_REVEALS = 3;
/**
* The default `<Form>` layout. Spacing is `gap`, never `space-y-*`: fields in
* `<When>` / `<Variant.Case>` / wizard branches sit in `display: contents`
* wrappers, and margins from `space-y` only reach direct children, so branch
* fields would touch; `gap` spaces the flex items those wrappers expose.
* Inline (react/ ships no CSS), so a `gap-*` class cannot override it: change
* `--form-field-gap`, or pass `layout="none"`.
*/
const STACK_STYLE = {
	display: "flex",
	flexDirection: "column",
	gap: "var(--form-field-gap, calc(var(--spacing, 0.25rem) * 4))"
};
/** Field messages of a FormState that carries no SubmitError (an `invalid` answer): `""` is the form-level message. */
function failureOf(state) {
	if (state.error) return SubmitError.from(state.error);
	const fields = {};
	let message;
	for (const i of state.issues) if (i.path === "") message = i.message;
	else fields[i.path] = i.message;
	return new SubmitError({
		message,
		fields
	});
}
/** Lets `<Form.Status>` re-run the form's own submit (`retry()` of a retryable SubmitError). */
const FormSubmitContext = /* @__PURE__ */ createContext(null);
/** Gap I — the attribute `<Form.Submit intent>` puts on its button; `<Form>` reads it off the event's submitter. */
const SUBMIT_INTENT_ATTR = "data-submit-intent";
/** The intent of the button that submitted (`SubmitEvent.submitter`), or `undefined` (Enter in a field with no submit button, `requestSubmit()`). */
function submitterIntent(e) {
	const submitter = "submitter" in e ? e.submitter : null;
	return submitter instanceof HTMLElement ? submitter.getAttribute("data-submit-intent") ?? void 0 : void 0;
}
/**
* `<fieldset>` that is disabled while the form is busy; `display: contents` + no group role so layout and a11y tree are
* unchanged, and `border-radius: inherit` so a child that inherits its corners (a dialog footer's band) still gets the
* form's.
*/
function BusyFieldset({ children }) {
	const busy = useFormState((f) => BUSY_STATUSES.has(f.getStatus()));
	return /* @__PURE__ */ jsx("fieldset", {
		disabled: busy,
		role: "presentation",
		style: {
			display: "contents",
			borderRadius: "inherit"
		},
		children
	});
}
/** The root values of the structural contexts (stable references: a fresh `[]` would re-render every consumer). */
const NO_MODEL_SCOPES = [];
const NO_TEMPLATE_CHAIN = [];
/**
* Every `<Form>` is a model ROOT. React context crosses portals, so a form
* rendered inside another form's subtree — a sub-form dialog opened from a
* repeater row, inside a `<When>` or a `<Variant>` case — would otherwise
* inherit the outer form's row scope, model parent, branch and variant
* frames: its fields would register under a node id of the OTHER store's
* model (orphaned there, so neither validated nor submitted) and resolve
* relative names against the outer row. This resets them to their roots.
*/
/** The form's help choice around its fields, only when it makes one (no extra provider otherwise). */
function withHelp(children, renderHelp, helpDisplay) {
	return renderHelp === void 0 && helpDisplay === void 0 ? children : /* @__PURE__ */ jsx(FormHelpProvider, {
		renderHelp,
		helpDisplay,
		children
	});
}
function FormRoot({ children }) {
	return /* @__PURE__ */ jsx(ModelParentContext.Provider, {
		value: null,
		children: /* @__PURE__ */ jsx(ModelScopeContext.Provider, {
			value: NO_MODEL_SCOPES,
			children: /* @__PURE__ */ jsx(TemplateChainContext.Provider, {
				value: NO_TEMPLATE_CHAIN,
				children: /* @__PURE__ */ jsx(ModelSuppressContext.Provider, {
					value: false,
					children: /* @__PURE__ */ jsx(ModelOnlyContext.Provider, {
						value: false,
						children: /* @__PURE__ */ jsx(ScopeContext.Provider, {
							value: null,
							children: /* @__PURE__ */ jsx(ConditionalContext.Provider, {
								value: false,
								children: /* @__PURE__ */ jsx(VariantContext.Provider, {
									value: void 0,
									children: /* @__PURE__ */ jsx(ArrayContext.Provider, {
										value: null,
										children: /* @__PURE__ */ jsx(RowContext.Provider, {
											value: null,
											children: /* @__PURE__ */ jsx(CellLabelContext.Provider, {
												value: null,
												children: /* @__PURE__ */ jsx(PresenceContext.Provider, {
													value: null,
													children: /* @__PURE__ */ jsx(LazyBranchContext.Provider, {
														value: false,
														children
													})
												})
											})
										})
									})
								})
							})
						})
					})
				})
			})
		})
	});
}
function FormBase({ form, onSubmit, action, disableWhileSubmitting = true, layout = "stack", integrity, renderHelp, helpDisplay, children, className }) {
	const idPrefix = useId();
	const integrityGate = useIntegrityGate(integrity);
	const latestGate = useRef(integrityGate.gate);
	latestGate.current = integrityGate.gate;
	const formRef = useRef(null);
	const dom = useMemo(() => ({
		idPrefix,
		formRef,
		regions: /* @__PURE__ */ new Set()
	}), [idPrefix]);
	useIsoLayoutEffect(() => {
		form.syncModel();
	});
	useIsoLayoutEffect(() => {
		if (formRef.current) formRef.current.noValidate = true;
	}, []);
	const leaveTimer = useRef(null);
	useEffect(() => {
		if (leaveTimer.current !== null) clearTimeout(leaveTimer.current);
		leaveTimer.current = null;
		return () => {
			leaveTimer.current = setTimeout(() => {
				leaveTimer.current = null;
				form.leave("unmount");
			}, 0);
		};
	}, [form]);
	const latest = useRef(onSubmit);
	latest.current = onSubmit;
	const latestAction = useRef(action);
	latestAction.current = action;
	/**
	* The handler a `<Form action>` submits with when there is no `onSubmit`:
	* post `serialize()` (codecs, derived `send` fields and activity applied — not
	* the DOM) and settle with the FormState the action answers.
	*/
	const actionHandler = useCallback((payload) => {
		const act = latestAction.current;
		if (typeof act === "string") {
			const el = formRef.current;
			if (el) HTMLFormElement.prototype.submit.call(el);
			return Promise.resolve(void 0);
		}
		if (act === void 0 || typeof payload !== "object" || payload === null) return Promise.resolve(void 0);
		const data = toFormData(payload);
		return new Promise((resolve, reject) => {
			awaitServerState(form, (state) => {
				if (state.status === "success") resolve(state.result);
				else if (state.status === "idle") resolve(void 0);
				else reject(failureOf(state));
			});
			startTransition(() => {
				act(data);
			});
		});
	}, [form]);
	const submit = useCallback((intent) => {
		const onInvalid = (issues) => {
			flushSync(() => void 0);
			focusFirstError(issues, dom);
		};
		const handler = latest.current ?? (latestAction.current === void 0 ? void 0 : actionHandler);
		form.submit(handler, {
			onInvalid,
			intent,
			gate: latestGate.current
		}).catch((err) => {
			console.error("[form-react] submit handler threw:", err);
		});
	}, [
		form,
		dom,
		actionHandler
	]);
	return /* @__PURE__ */ jsx(FormContext.Provider, {
		value: form,
		children: /* @__PURE__ */ jsx(FormDomContext.Provider, {
			value: dom,
			children: /* @__PURE__ */ jsx(FormSubmitContext.Provider, {
				value: submit,
				children: /* @__PURE__ */ jsx(ProgressiveFormContext.Provider, {
					value: action !== void 0,
					children: /* @__PURE__ */ jsxs("form", {
						ref: formRef,
						className,
						style: layout === "stack" ? STACK_STYLE : void 0,
						"data-form-layout": layout,
						action,
						method: typeof action === "string" ? "post" : void 0,
						onSubmit: (e) => {
							e.preventDefault();
							submit(submitterIntent(e.nativeEvent));
						},
						children: [
							action !== void 0 ? /* @__PURE__ */ jsx("button", {
								type: "submit",
								tabIndex: -1,
								"aria-hidden": "true",
								style: VISUALLY_HIDDEN
							}) : null,
							integrityGate.trap,
							/* @__PURE__ */ jsx(FormRoot, { children: withHelp(disableWhileSubmitting ? /* @__PURE__ */ jsx(BusyFieldset, { children }) : children, renderHelp, helpDisplay) })
						]
					})
				})
			})
		})
	});
}
function FormSubmit({ children, className, disableInvalid = false, disableUntilComplete = false, disabled, disabledIf, pendingLabel, intent, confirm }) {
	const msg = useMessages();
	const submit = useContext(FormSubmitContext);
	const busy = useFormState((f) => BUSY_STATUSES.has(f.getStatus()));
	const invalid = useFormState((f) => (disableInvalid ? f.getIssues().length > 0 : false) || (disableUntilComplete ? !f.scopeStatus("").complete : false));
	const coolingDown = useRetryCountdown() > 0;
	const [confirming, setConfirming] = useState(false);
	const conditionDisabled = useCondition(disabledIf ?? false);
	const isDisabled = disabled ?? (busy || invalid || coolingDown || confirming || conditionDisabled);
	const onClick = (e) => {
		if (confirm === void 0 || submit === null) return;
		e.preventDefault();
		setConfirming(true);
		Promise.resolve().then(confirm).catch(() => false).then((ok) => {
			setConfirming(false);
			if (ok) submit(intent);
		});
	};
	return /* @__PURE__ */ jsx("button", {
		type: "submit",
		className,
		disabled: isDisabled,
		"aria-busy": busy || confirming || void 0,
		onClick: confirm === void 0 ? void 0 : onClick,
		...intent === void 0 ? {} : { [SUBMIT_INTENT_ATTR]: intent },
		children: busy && pendingLabel !== void 0 ? pendingLabel : children ?? msg.t("form.submit")
	});
}
/** How often the countdown re-reads the store while a cooldown runs (ms). */
const RETRY_COUNTDOWN_TICK_MS = 1e3;
const MS_PER_SECOND = 1e3;
/**
* Whole seconds until the form may submit again after a rate limit (a
* 429's `retryAfterMs`), 0 when it may submit now. Re-renders once a second
* while counting and stops at 0; `Form.Submit` and `Form.Status` use it.
*/
function useRetryCountdown() {
	const store = useFormStore();
	const read = useCallback(() => Math.ceil(store.retryIn() / MS_PER_SECOND), [store]);
	const [seconds, setSeconds] = useState(read);
	useFormEvent("status", () => setSeconds(read()));
	const counting = seconds > 0;
	useEffect(() => {
		if (!counting) return;
		const timer = setInterval(() => setSeconds(read()), RETRY_COUNTDOWN_TICK_MS);
		return () => clearInterval(timer);
	}, [counting, read]);
	return seconds;
}
/** When a shown outcome goes away: on the next user edit (default), on the next submit, or never. */
const STATUS_CLEAR_ON = [
	"edit",
	"submit",
	"never"
];
/** Statuses whose outcome Form.Status keeps showing until cleared. */
const OUTCOMES = /* @__PURE__ */ new Set([
	"success",
	"error",
	"conflict",
	"invalid"
]);
/**
* The submit outcome, in an assertive live region that is always mounted (so
* screen readers announce changes). On a form-level failure with no field
* error it takes focus — otherwise such a failure goes unnoticed.
*/
function FormStatus({ success, error, pending, invalid, loading, loadError, clearOn = "edit", className }) {
	const store = useFormStore();
	const retrySubmit = useContext(FormSubmitContext);
	const [shown, setShown] = useState(() => store.getStatus());
	useFormEvent([
		"status",
		"change",
		"submit",
		"reset"
	], (e) => {
		if (e.type === "status") setShown(e.status);
		else if (e.type === "reset") setShown("idle");
		else if (e.type === "change" && e.origin === "user" && clearOn === "edit") setShown((cur) => OUTCOMES.has(cur) ? "idle" : cur);
	});
	const ref = useRef(null);
	useIsoLayoutEffect(() => {
		if (shown !== "error" && shown !== "conflict") return;
		if (store.getIssues().some((i) => i.path !== "")) return;
		ref.current?.focus();
	}, [shown, store]);
	const [load, setLoad] = useState(() => store.getLoadState());
	useFormEvent("load", () => setLoad(store.getLoadState()));
	const retryLoad = useCallback(() => void store.reload(), [store]);
	const retryIn = useRetryCountdown();
	let content = null;
	if (load.status === "loading" && loading !== void 0) content = loading;
	else if (load.status === "error" && loadError) content = loadError(load.error, retryLoad);
	else if (BUSY_STATUSES.has(shown)) content = pending ?? null;
	else if (shown === "success") content = success ? success(store.getResult()) : null;
	else if (shown === "invalid") content = invalid ?? null;
	else if (shown === "error" || shown === "conflict") {
		const err = store.getSubmitError();
		if (err && error) content = error(err, {
			conflict: shown === "conflict",
			retryIn,
			retry: err.retryable && retrySubmit && retryIn === 0 ? () => retrySubmit() : void 0
		});
	}
	return /* @__PURE__ */ jsx("div", {
		ref,
		tabIndex: -1,
		"aria-live": "assertive",
		"aria-atomic": "true",
		className,
		"data-form-status": shown,
		children: content
	});
}
/** The form's outstanding issues as a list whose items focus their field; renders nothing while the form is clean. Also `Form.ErrorSummary`. */
function ErrorSummary({ className, title, renderIssue }) {
	const { issues, count, focus } = useFormErrors();
	const msg = useMessages();
	const heading = title === void 0 ? msg.t("errorSummary.title") : title;
	if (count === 0) return null;
	return /* @__PURE__ */ jsxs("div", {
		role: "alert",
		tabIndex: -1,
		className,
		"data-error-summary": "",
		children: [heading ? /* @__PURE__ */ jsx("p", { children: heading }) : null, /* @__PURE__ */ jsx("ul", { children: issues.map((issue, i) => renderIssue ? /* @__PURE__ */ jsx("li", { children: renderIssue(issue, focus) }, `${issue.path}:${i}`) : /* @__PURE__ */ jsx("li", { children: issue.path ? /* @__PURE__ */ jsx("button", {
			type: "button",
			onClick: () => focus(issue.path),
			children: issue.message
		}) : /* @__PURE__ */ jsx("span", { children: issue.message }) }, `${issue.path}:${i}`)) })]
	});
}
/**
* The `<form>` element bound to a store, with `Form.Submit`, `Form.Status` and
* `Form.ErrorSummary` attached so one import covers the form chrome. Lays its
* children out as a vertical stack by default — see `FormProps.layout` and
* STACK_STYLE for why the spacing is `gap`.
*/
const Form = /* @__PURE__ */ Object.assign(FormBase, {
	Submit: FormSubmit,
	Status: FormStatus,
	ErrorSummary
});
/** A `role="status"` live region; announce text by changing its children. `srOnly` keeps it for assistive tech only. */
function LiveRegion({ children, politeness = "polite", srOnly, className }) {
	return /* @__PURE__ */ jsx("div", {
		role: "status",
		"aria-live": politeness,
		"aria-atomic": "true",
		className: [srOnly ? "sr-only" : null, className].filter(Boolean).join(" ") || void 0,
		children
	});
}
/**
* Props for a FieldArray row wrapper so assistive tech announces it as a labelled
* group ("Line item 2 of 3"). Spread onto the element wrapping a row's fields.
*/
function rowGroupProps(label, index, total) {
	return {
		role: "group",
		"aria-label": `${label} ${index + 1} of ${total}`
	};
}
function FieldBase({ name, children }) {
	const field = useField(name);
	return /* @__PURE__ */ jsx(Fragment, { children: children(field) });
}
function TextField({ name, label, placeholder, type = "text" }) {
	const f = useField(name, {
		type,
		label,
		placeholder
	});
	return /* @__PURE__ */ jsxs("label", { children: [
		label ? /* @__PURE__ */ jsx("span", { children: label }) : null,
		/* @__PURE__ */ jsx("input", {
			name,
			type,
			value: f.value ?? "",
			placeholder,
			onChange: (e) => f.setValue(e.target.value),
			onBlur: f.onBlur,
			onFocus: f.onFocus,
			"aria-invalid": f.error ? true : void 0,
			"aria-labelledby": f.labelledBy
		}),
		f.error ? /* @__PURE__ */ jsx("span", {
			role: "alert",
			children: f.error
		}) : null
	] });
}
/** Headless number input: stores a finite number or the `empty` value (default `undefined`), never NaN. */
function NumberField({ name, label, placeholder, empty }) {
	const f = useField(name, {
		type: "number",
		label,
		placeholder
	});
	return /* @__PURE__ */ jsxs("label", { children: [
		label ? /* @__PURE__ */ jsx("span", { children: label }) : null,
		/* @__PURE__ */ jsx("input", {
			name,
			type: "number",
			value: typeof f.value === "number" && Number.isFinite(f.value) ? f.value : "",
			placeholder,
			onChange: (e) => f.setValue(parseNumberInput(e.target.value, empty)),
			onBlur: f.onBlur,
			onFocus: f.onFocus,
			"aria-invalid": f.error ? true : void 0,
			"aria-labelledby": f.labelledBy
		}),
		f.error ? /* @__PURE__ */ jsx("span", {
			role: "alert",
			children: f.error
		}) : null
	] });
}
function DisplayField({ name, label, format, render, live = false, rules, warn, className }) {
	const f = useField(name, {
		display: true,
		label,
		rules,
		warn,
		props: format ? { format } : void 0
	});
	const shown = render ? render(f.value) : String(f.value ?? "");
	const inCell = useContext(CellLabelContext) !== null;
	const messageId = `${f.id}-message`;
	return /* @__PURE__ */ jsxs("div", {
		className,
		children: [
			label && !inCell ? /* @__PURE__ */ jsx("span", { children: label }) : null,
			/* @__PURE__ */ jsx("output", {
				"aria-labelledby": f.labelledBy,
				"aria-describedby": f.error || f.warning ? messageId : void 0,
				"aria-live": live ? "polite" : void 0,
				"aria-atomic": live ? true : void 0,
				children: shown
			}),
			f.error ? /* @__PURE__ */ jsx("small", {
				id: messageId,
				role: "alert",
				"data-display-error": "",
				children: f.error
			}) : f.warning ? /* @__PURE__ */ jsx("small", {
				id: messageId,
				"data-display-warning": "",
				children: f.warning
			}) : null
		]
	});
}
/** Render-prop field (`<Field name>{(f) => …}</Field>`) plus unstyled `Field.Text` / `Field.Number` / `Field.Display` shortcuts. */
const Field = /* @__PURE__ */ Object.assign(FieldBase, {
	Text: TextField,
	Number: NumberField,
	Display: DisplayField
});
/**
* Inactive branches cost a render. Measured 2026-10-09 (jsdom, an 8-case <Variant>
* × 20 text fields each): mount 22.9 ms eager vs 3.9 ms lazy (~6×), case switch
* 5.1 vs 3.6 ms, keystroke 0.2 vs 0.1 ms. Mount is the cost. `lazy` opts a
* branch back into unmount-when-inactive: cheaper for huge branches, at the
* price that the JSX model only holds the nodes of mounted branches (use a
* definition — `defineForm` + `model` — when the full model matters).
*/
const LazyBranchContext = /* @__PURE__ */ createContext(false);
/**
* Mounted-hidden branch (see the block comment above); also used by `<Wizard.Step>` for non-current steps.
*
* With `exit` (L2), hiding is a phase, not an instant: the host stays in the DOM
* with `data-state="exiting"` and `inert` until the animations under it finish
* (`waitForExit`), its fields keep rendering their values (PresenceContext), and
* the core holds their `whenHidden: "clear"` while `hidden()` is true — the
* branch's own condition, so a field hidden by its own `visibleIf` still clears
* at once. Shown again mid-exit: the exit is cancelled and nothing was lost.
*/
function ModelBranch({ active, exit, hidden, children }) {
	const lazy = useContext(LazyBranchContext);
	const store = useFormStore();
	const parentPresence = useContext(PresenceContext);
	const animated = exit !== void 0 && exit !== false;
	const exitOpts = useRef({});
	exitOpts.current = typeof exit === "object" ? exit : {};
	const hiddenRef = useRef(hidden);
	hiddenRef.current = hidden;
	const paths = useRef(/* @__PURE__ */ new Map());
	const holdRef = useRef(null);
	const [exiting, setExiting] = useState(false);
	useIsoLayoutEffect(() => {
		if (!animated) return;
		const hold = store.holdExit(() => paths.current.keys(), { when: () => hiddenRef.current?.() ?? true });
		holdRef.current = hold;
		return () => {
			hold.release();
			holdRef.current = null;
		};
	}, [store, animated]);
	const presence = useMemo(() => ({
		exiting,
		collect(path) {
			const m = paths.current;
			m.set(path, (m.get(path) ?? 0) + 1);
			const up = parentPresence?.collect(path);
			return () => {
				const n = (m.get(path) ?? 1) - 1;
				if (n <= 0) m.delete(path);
				else m.set(path, n);
				up?.();
			};
		}
	}), [exiting, parentPresence]);
	const shown = useRef(false);
	const exitRun = useRef(0);
	const [portalHost] = useState(() => {
		if (typeof document === "undefined") return null;
		const el = document.createElement("div");
		el.style.display = "contents";
		return el;
	});
	const container = useIsClient() ? portalHost : null;
	const anchor = useRef(null);
	const hadFocus = useRef(false);
	useIsoLayoutEffect(() => {
		if (!container) return;
		const onIn = () => {
			hadFocus.current = true;
		};
		container.addEventListener("focusin", onIn);
		return () => container.removeEventListener("focusin", onIn);
	}, [container]);
	useIsoLayoutEffect(() => {
		const host = container;
		const at = anchor.current;
		if (!host || !at) return;
		if (active) {
			exitRun.current++;
			at.appendChild(host);
			shown.current = true;
			if (animated) {
				host.setAttribute(PRESENCE_ATTR, PRESENCE_STATES.entered);
				host.inert = false;
				setExiting(false);
			}
			return;
		}
		const ae = document.activeElement;
		const orphaned = ae === null || ae === document.body;
		if (hadFocus.current && (orphaned || host.contains(ae))) {
			const form = at.closest("form");
			if (form instanceof HTMLElement) {
				if (!form.hasAttribute("tabindex")) form.setAttribute("tabindex", "-1");
				form.focus();
			}
		}
		hadFocus.current = false;
		if (animated && shown.current) {
			const run = ++exitRun.current;
			host.setAttribute(PRESENCE_ATTR, PRESENCE_STATES.exiting);
			host.inert = true;
			setExiting(true);
			waitForExit(host, exitOpts.current.timeoutMs ?? 1e3).then(() => {
				if (run !== exitRun.current) return;
				host.remove();
				host.inert = false;
				shown.current = false;
				setExiting(false);
				holdRef.current?.settle();
				exitOpts.current.onExitComplete?.();
			});
			return;
		}
		host.remove();
		shown.current = false;
	}, [
		active,
		container,
		animated
	]);
	useIsoLayoutEffect(() => () => container?.remove(), [container]);
	if (!container || lazy) return active ? /* @__PURE__ */ jsx(Fragment, { children }) : null;
	const body = animated ? /* @__PURE__ */ jsx(PresenceContext.Provider, {
		value: presence,
		children
	}) : children;
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("span", {
		ref: anchor,
		style: { display: "contents" }
	}), createPortal(body, container)] });
}
/** Re-evaluate `cond` on every form event; a boolean snapshot is stable for useSyncExternalStore. */
function useCondition(cond) {
	const store = useFormStore();
	const frame = useContext(ScopeContext);
	const latest = useRef(cond);
	latest.current = cond;
	const subscribe = useCallback((cb) => store.onEvent(() => cb()), [store]);
	const getSnapshot = useCallback(() => truthy(store.evaluate(latest.current, { scopes: scopePaths(frame) })), [store, frame]);
	return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
/**
* Show `children` while a condition holds: `path` + `is`, or an `if` expression (`not` inverts).
* The branch is recorded in the model as a conditional, so hidden fields follow `whenHidden`
* in the core rather than depending on whether React happens to mount them.
*/
function When({ path, is, if: cond, not, lazy = false, exit, children }) {
	const base = cond ?? (path === void 0 ? true : Array.isArray(is) ? looseC.in(path, is) : looseC.eq(path, is));
	const visibleIf = not ? looseC.not(base) : base;
	const id = useModelNode({
		kind: "scope",
		visibleIf,
		children: []
	});
	const active = useCondition(visibleIf);
	const store = useFormStore();
	const frame = useContext(ScopeContext);
	const latestCond = useRef(visibleIf);
	latestCond.current = visibleIf;
	const hidden = useCallback(() => !truthy(store.evaluate(latestCond.current, { scopes: scopePaths(frame) })), [store, frame]);
	return /* @__PURE__ */ jsx(ModelParentContext.Provider, {
		value: id,
		children: /* @__PURE__ */ jsx(ConditionalContext.Provider, {
			value: true,
			children: /* @__PURE__ */ jsx(LazyBranchContext.Provider, {
				value: lazy,
				children: /* @__PURE__ */ jsx(ModelBranch, {
					active,
					exit,
					hidden,
					children
				})
			})
		})
	});
}
/** <Variant of="path"> (or an expression) — compiles to a VariantNode; cases are its children. */
function VariantBase({ of, lazy = false, exit, whenHidden, children }) {
	const on = typeof of === "string" ? { var: of } : of;
	const store = useFormStore();
	const frame = useContext(ScopeContext);
	const latestOn = useRef(on);
	latestOn.current = on;
	const current = useCallback(() => store.evaluate(latestOn.current, { scopes: scopePaths(frame) }), [store, frame]);
	const id = useModelNode(whenHidden ? {
		kind: "variant",
		on,
		cases: [],
		whenHidden
	} : {
		kind: "variant",
		on,
		cases: []
	});
	const pathValue = useValue(typeof of === "string" ? of : "");
	const exprValue = useExprValue(typeof of === "string" ? null : of);
	const value = typeof of === "string" ? pathValue : exprValue;
	const cases = [];
	Children.forEach(children, (child) => {
		if (isValidElement(child) && child.type === VariantCase) {
			const is = child.props.is;
			cases.push(Array.isArray(is) ? is : [is]);
		}
	});
	return /* @__PURE__ */ jsx(ModelParentContext.Provider, {
		value: id,
		children: /* @__PURE__ */ jsx(VariantContext.Provider, {
			value: {
				value,
				cases,
				exit,
				current
			},
			children: /* @__PURE__ */ jsx(ConditionalContext.Provider, {
				value: true,
				children: /* @__PURE__ */ jsx(LazyBranchContext.Provider, {
					value: lazy,
					children
				})
			})
		})
	});
}
/** Evaluate an expression discriminant reactively (null when `expr` is null). */
function useExprValue(expr) {
	const store = useFormStore();
	const frame = useContext(ScopeContext);
	const latest = useRef(expr);
	latest.current = expr;
	const cache = useRef(void 0);
	const subscribe = useCallback((cb) => store.onEvent(() => cb()), [store]);
	const getSnapshot = useCallback(() => {
		if (latest.current === null) return null;
		const next = store.evaluate(latest.current, { scopes: scopePaths(frame) });
		if (!deepEqual(next, cache.current)) cache.current = next;
		return cache.current;
	}, [store, frame]);
	return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
function readVariantCtx(v) {
	return typeof v === "object" && v !== null && "cases" in v ? v : {
		value: v,
		cases: []
	};
}
/**
* One case: active while the discriminant equals `is` (an array matches any of its values).
* `defaults` seeds this branch's fields when it turns active (H5, `BranchDefaults`).
*/
function VariantCase({ is, defaults, children }) {
	const ctx = readVariantCtx(useContext(VariantContext));
	const list = useMemo(() => Array.isArray(is) ? is : [is], [is]);
	const id = useModelNode(defaults ? {
		kind: "case",
		is: list,
		defaults
	} : {
		kind: "case",
		is: list
	});
	const active = list.some((v) => deepEqual(v, ctx.value));
	const now = ctx.current;
	const hidden = useCallback(() => now ? !list.some((v) => deepEqual(v, now())) : true, [now, list]);
	return /* @__PURE__ */ jsx(ModelParentContext.Provider, {
		value: id,
		children: /* @__PURE__ */ jsx(ModelBranch, {
			active,
			exit: ctx.exit,
			hidden,
			children
		})
	});
}
/** The fallback: active when no sibling <Variant.Case> matches (`defaults` as on a case). */
function VariantDefault({ defaults, children }) {
	const ctx = readVariantCtx(useContext(VariantContext));
	const id = useModelNode(defaults ? {
		kind: "case",
		is: [],
		isDefault: true,
		defaults
	} : {
		kind: "case",
		is: [],
		isDefault: true
	});
	const active = !ctx.cases.some((list) => list.some((v) => deepEqual(v, ctx.value)));
	const now = ctx.current;
	const cases = ctx.cases;
	const hidden = useCallback(() => now ? cases.some((list) => list.some((v) => deepEqual(v, now()))) : true, [now, cases]);
	return /* @__PURE__ */ jsx(ModelParentContext.Provider, {
		value: id,
		children: /* @__PURE__ */ jsx(ModelBranch, {
			active,
			exit: ctx.exit,
			hidden,
			children
		})
	});
}
/** Switch child sets on the value at `of`: `Variant.Case is=…` per value, `Variant.Default` when none matches. */
const Variant = /* @__PURE__ */ Object.assign(VariantBase, {
	Case: VariantCase,
	Default: VariantDefault
});
//#endregion
export { ErrorSummary, Field, Form, LiveRegion, ModelBranch, RETRY_COUNTDOWN_TICK_MS, STATUS_CLEAR_ON, SUBMIT_INTENT_ATTR, Variant, When, focusFirstError, rowGroupProps, useRetryCountdown };
