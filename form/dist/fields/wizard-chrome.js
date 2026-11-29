"use client";
import { useMessages } from "../react/messages.js";
import { Form } from "../react/components.js";
import { SUMMARY_MASK, Wizard, useWizard } from "../react/wizard.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { STEP_TRIGGER_CLASS, STEP_TRIGGER_REACHABLE_CLASS, cn } from "@kitora/ui/utils";
import { Check, Minus } from "lucide-react";
import { Button, buttonVariants } from "@kitora/ui/button";
//#region src/fields/wizard-chrome.tsx
/**
* Numbered progress list; completed steps (passed in this session, or recorded by the server
* through `<Wizard completed>`, G7) show a check mark, reachable steps are buttons (forward too,
* once every earlier step is complete), the current one is marked `aria-current="step"`. Below
* `sm` only the current step keeps its label (the others stay as numbered dots) so a 4-step list
* fits a 390px phone without sideways scroll.
*
* A step the wizard lets a person open (`useWizard().canGoTo`: not the current one, not one they cannot reach yet) is one click
* target over its circle and title: the pointer cursor, a rounded hover fill, the title underlined on hover and Button's focus
* ring, the look of feedback's `Steps` (`STEP_TRIGGER_CLASS` and `STEP_TRIGGER_REACHABLE_CLASS` from `@kitora/ui/utils`, which read
* the design-language `list` slot). Its accessible name says what the step is and that it opens ("Account (complete, go to this
* step)", the catalog's `wizard.complete` and `wizard.goTo`). The current step and the steps not reached yet keep their look.
*/
function WizardProgress({ className, classNames: cx }) {
	const w = useWizard();
	const msg = useMessages();
	return /* @__PURE__ */ jsx("ol", {
		className: cn("mb-4 flex flex-wrap in-data-[form-layout=stack]:mb-0 items-center gap-x-2 gap-y-2", className),
		"aria-label": w.labels.progress,
		children: w.progressSteps.map((s, i) => {
			const current = s.id === w.current?.id;
			const before = w.steps.findIndex((x) => x.id === s.id) < w.index;
			const complete = !current && (w.order === "linear" && before || w.isComplete(s.id));
			const skipped = !current && w.isSkipped(s.id);
			const reachable = !current && w.canGoTo(s.id);
			const state = current ? "current" : skipped ? "skipped" : complete ? "complete" : "upcoming";
			const reach = reachable || void 0;
			const status = [complete ? msg.t(skipped ? "wizard.skipped" : "wizard.complete") : null, reachable ? msg.t("wizard.goTo") : null].filter(Boolean).join(", ");
			return /* @__PURE__ */ jsxs("li", {
				className: cn("flex items-center gap-2", cx?.item),
				"data-state": state,
				"data-reachable": reach,
				children: [/* @__PURE__ */ jsxs("button", {
					type: "button",
					onClick: () => w.goTo(s.id),
					disabled: !current && !reachable,
					"aria-current": current ? "step" : void 0,
					"data-state": state,
					"data-reachable": reach,
					className: cn("flex items-center gap-2 text-[13px]", STEP_TRIGGER_CLASS, current ? "font-medium text-foreground" : "text-muted-foreground", reachable && STEP_TRIGGER_REACHABLE_CLASS, cx?.trigger),
					children: [
						/* @__PURE__ */ jsx("span", {
							"data-state": state,
							"aria-hidden": true,
							className: cn("grid size-5 shrink-0 place-items-center rounded-full text-[11px] tabular-nums", complete ? "bg-primary text-primary-foreground" : current ? "border border-primary text-primary" : "border border-border", cx?.indicator),
							children: skipped ? /* @__PURE__ */ jsx(Minus, {
								className: "size-3",
								"aria-hidden": true
							}) : complete ? /* @__PURE__ */ jsx(Check, {
								className: "size-3",
								"aria-hidden": true
							}) : i + 1
						}),
						/* @__PURE__ */ jsx("span", {
							className: cn(!current && "sr-only sm:not-sr-only", cx?.title),
							"data-step-title": "",
							"data-state": state,
							"data-skipped": skipped || void 0,
							children: s.label
						}),
						status ? /* @__PURE__ */ jsx("span", {
							className: "sr-only",
							children: ` (${status})`
						}) : null
					]
				}), i < w.progressSteps.length - 1 ? /* @__PURE__ */ jsx("span", {
					className: cn("h-px w-4 bg-border sm:w-6", cx?.separator),
					"data-state": state,
					"aria-hidden": true
				}) : null]
			}, s.id);
		})
	});
}
/**
* Back / Next, and `Form.Submit` on the last step (legacy wizards: a completing button). All three share the default button height.
* While a step commit runs (`onStepComplete`) Next shows a spinner (busy, focus kept) and the other buttons are disabled; a failed
* commit shows its message under the buttons (`useWizard().stepError`), so a per-step save needs no route glue. On the first step
* `first` picks what stands in Back's place: the disabled Back (default), nothing, or a Cancel that leaves the flow.
*/
function WizardNav({ className, disableUntilComplete = false, skip, first = "back" }) {
	const w = useWizard();
	const msg = useMessages();
	const blocked = disableUntilComplete && !w.stepComplete;
	const cancel = w.isFirst && typeof first === "object" ? first.cancel : void 0;
	return /* @__PURE__ */ jsxs("div", {
		className: cn("mt-4 flex flex-wrap items-center gap-2 border-t pt-3 in-data-[form-layout=stack]:mt-0", className),
		children: [
			cancel ? /* @__PURE__ */ jsx(Button, {
				type: "button",
				variant: "outline",
				size: "sm",
				onClick: cancel.onClick,
				disabled: w.pending,
				"data-wizard-cancel": "",
				children: cancel.label ?? msg.t("wizard.cancel")
			}) : w.isFirst && first === "hidden" ? null : /* @__PURE__ */ jsx(Button, {
				type: "button",
				variant: "outline",
				size: "sm",
				onClick: w.back,
				disabled: w.isFirst || w.pending,
				children: w.labels.back
			}),
			skip && !w.legacy ? /* @__PURE__ */ jsx(Button, {
				type: "button",
				variant: "ghost",
				size: "sm",
				onClick: () => w.skip(),
				disabled: w.pending,
				children: skip === true ? msg.t("wizard.skip") : skip
			}) : null,
			w.isLast && !w.legacy ? /* @__PURE__ */ jsx(Form.Submit, {
				className: buttonVariants({ size: "sm" }),
				disableUntilComplete,
				children: w.labels.submit
			}) : /* @__PURE__ */ jsx(Button, {
				type: "button",
				size: "sm",
				onClick: () => void w.next(),
				disabled: blocked,
				loading: w.pending,
				children: w.isLast ? w.labels.submit : w.labels.next
			}),
			w.stepError ? /* @__PURE__ */ jsx("p", {
				role: "alert",
				className: "basis-full text-[12px] text-destructive",
				children: w.stepError.message
			}) : null
		]
	});
}
/**
* The review summary styled as one bordered block per step: a header line with the step name and
* its Edit link, then a two-column label/value list. Styles target the headless markup
* (`section > h3 > button`, `dl > div > dt + dd`), so the summary's behaviour stays react/'s.
*/
const WIZARD_SUMMARY_CLASS = /* @__PURE__ */ cn("space-y-3 text-[13px]", "[&_section]:overflow-hidden [&_section]:rounded-md [&_section]:border", "[&_h3]:flex [&_h3]:items-center [&_h3]:justify-between [&_h3]:border-b [&_h3]:bg-muted/40 [&_h3]:px-3 [&_h3]:py-1.5 [&_h3]:text-[12px] [&_h3]:font-medium", "[&_h3_button]:text-[12px] [&_h3_button]:font-normal [&_h3_button]:text-primary [&_h3_button:hover]:underline", "[&_dl]:divide-y [&_dl>div]:grid [&_dl>div]:grid-cols-[minmax(0,11rem)_minmax(0,1fr)] [&_dl>div]:gap-3 [&_dl>div]:px-3 [&_dl>div]:py-1.5", "[&_dt]:text-muted-foreground [&_dd]:break-words");
/** A secret row with a value: the headless default masks it, but a caller `format` would not. */
function isFilledSecret(r) {
	return r.secret && r.value !== void 0 && r.value !== null && r.value !== "";
}
/**
* Styled `<Wizard.Summary>`; `className` merges after {@link WIZARD_SUMMARY_CLASS}. A caller
* `format` never sees a filled password / `sensitive` row: those always render {@link SUMMARY_MASK},
* so a value formatter (dates, currency) cannot leak a secret onto the review step by accident.
*/
function WizardSummary({ className, format, ...rest }) {
	const safeFormat = format ? (r) => isFilledSecret(r) ? SUMMARY_MASK : format(r) : void 0;
	return /* @__PURE__ */ jsx(Wizard.Summary, {
		...rest,
		format: safeFormat,
		className: cn(WIZARD_SUMMARY_CLASS, className)
	});
}
//#endregion
export { WIZARD_SUMMARY_CLASS, WizardNav, WizardProgress, WizardSummary };
