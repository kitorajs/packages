"use client";
import { stepStates } from "../core/stepper.js";
import { createContext, useContext, useMemo } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { Check, X } from "lucide-react";
import { STEP_TRIGGER_CLASS, STEP_TRIGGER_REACHABLE_CLASS, cn } from "@kitora/ui/utils";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/stepper.tsx
/** The list's accessible name when the host gives none. */
const DEFAULT_STEPPER_LABEL = "Progress";
const StepperContext = /* @__PURE__ */ createContext(null);
const ItemContext = /* @__PURE__ */ createContext(null);
function useStepperContext() {
	const value = useContext(StepperContext);
	if (!value) throw new Error("feedback: Stepper.* parts must sit inside <Stepper.Root>");
	return value;
}
function useItemContext() {
	const value = useContext(ItemContext);
	if (!value) throw new Error("feedback: Stepper.Indicator / Title / Description / Separator / Trigger must sit inside <Stepper.Item>");
	return value;
}
/** The stepper's list (`<ol>`): gives the model and orientation to every `Stepper.Item` inside. */
function Root({ stepper, orientation = "horizontal", className, "aria-label": label = DEFAULT_STEPPER_LABEL, ...props }) {
	const value = useMemo(() => ({
		stepper,
		orientation
	}), [stepper, orientation]);
	return /* @__PURE__ */ jsx(StepperContext, {
		value,
		children: /* @__PURE__ */ jsx("ol", {
			"aria-label": label,
			"data-orientation": orientation,
			className: cn("flex text-[13px]", orientation === "horizontal" ? "w-full items-start" : "flex-col", className),
			...props
		})
	});
}
/** One step (`<li>`): reads its state from the model and gives it to the indicator, title, separator and trigger inside. */
function Item({ index, className, ...props }) {
	const { stepper, orientation } = useStepperContext();
	const state = stepper.states[index] ?? "upcoming";
	const last = index === stepper.count - 1;
	const value = useMemo(() => ({
		index,
		state,
		last
	}), [
		index,
		state,
		last
	]);
	return /* @__PURE__ */ jsx(ItemContext, {
		value,
		children: /* @__PURE__ */ jsx("li", {
			"data-state": state,
			"data-orientation": orientation,
			"aria-current": state === "current" ? "step" : void 0,
			className: cn("relative flex", orientation === "horizontal" ? cn("min-w-0 items-start", !last && "flex-1") : "flex-col", className),
			...props
		})
	});
}
/**
* The step's button: selects the step when the navigation policy allows it, and is disabled otherwise. Wrap the indicator and the title
* in it. A step that can be selected is one click target (`data-reachable`): the pointer cursor, a rounded hover fill, the title
* underlined on hover and Button's focus ring (`STEP_TRIGGER_CLASS` / `STEP_TRIGGER_REACHABLE_CLASS` from `@kitora/ui/utils`, shared
* with form's `WizardProgress`, reading the design-language `list` slot).
*/
function Trigger({ className, children, ...props }) {
	const { stepper, orientation } = useStepperContext();
	const { index, state } = useItemContext();
	const clickable = stepper.canSelect(index) && state !== "current";
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		"data-state": state,
		disabled: !clickable && state !== "current",
		"aria-disabled": !clickable || void 0,
		onClick: () => stepper.select(index),
		"data-reachable": clickable || void 0,
		className: cn("group/step flex min-w-0 gap-2 text-start", STEP_TRIGGER_CLASS, orientation === "horizontal" ? "items-center" : "items-start", clickable && STEP_TRIGGER_REACHABLE_CLASS, className),
		...props,
		children
	});
}
const INDICATOR_STATE = {
	complete: "border-primary bg-primary text-primary-foreground",
	current: "border-primary bg-background text-primary ring-3 ring-primary/15",
	upcoming: "border-border-strong bg-background text-muted-foreground",
	error: "border-destructive bg-destructive text-destructive-foreground",
	disabled: "border-border bg-muted text-muted-foreground/60"
};
/** The step's circle: its number, a check when complete or a cross on error. */
function Indicator({ className, children }) {
	const { index, state } = useItemContext();
	const glyph = state === "complete" ? /* @__PURE__ */ jsx(Check, {
		className: "size-3",
		strokeWidth: 3
	}) : state === "error" ? /* @__PURE__ */ jsx(X, {
		className: "size-3",
		strokeWidth: 3
	}) : index + 1;
	return /* @__PURE__ */ jsx("span", {
		"data-state": state,
		className: cn("flex size-6 shrink-0 items-center justify-center rounded-full border text-[12px] font-medium tabular-nums transition-colors", INDICATOR_STATE[state], className),
		children: children ?? glyph
	});
}
/** The step's name, dimmed while upcoming or disabled and red on error. */
function Title({ className, children, ...props }) {
	const { state } = useItemContext();
	return /* @__PURE__ */ jsx(TruncatedText, {
		"data-state": state,
		"data-step-title": "",
		className: cn("block leading-5 font-medium", state === "upcoming" || state === "disabled" ? "text-muted-foreground" : "text-foreground", state === "error" && "text-destructive", className),
		...props,
		children
	});
}
/** A smaller muted line under the step's title. */
function Description({ className, children, ...props }) {
	return /* @__PURE__ */ jsx(TruncatedText, {
		className: cn("block text-[12px] leading-4 text-muted-foreground", className),
		...props,
		children
	});
}
/** The line joining a step to the next, filled once the step is complete; nothing on the last step. */
function Separator({ className }) {
	const { orientation } = useStepperContext();
	const { state, last } = useItemContext();
	if (last) return null;
	return /* @__PURE__ */ jsx("span", {
		"aria-hidden": "true",
		"data-state": state,
		className: cn("transition-colors", orientation === "horizontal" ? "mx-2 mt-3 h-px min-w-4 flex-1" : "my-1 min-h-3 w-px flex-1", state === "complete" ? "bg-primary" : "bg-border", className)
	});
}
/** The stepper's parts; `Steps` is built from these. */
const Stepper = {
	Root,
	Item,
	Trigger,
	Indicator,
	Title,
	Description,
	Separator
};
/** The ready-made stepper, built only from the `Stepper.*` parts: indicator, title and description per step, joined by lines. */
function Steps({ stepper, steps, orientation = "horizontal", renderIndicator, "aria-label": label, className, classNames: cx }) {
	const indicator = (index) => /* @__PURE__ */ jsx(Stepper.Indicator, {
		className: cx?.indicator,
		children: renderIndicator?.(index, stepper.states[index] ?? "upcoming")
	});
	const text = (step) => /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(Stepper.Title, {
		className: cx?.title,
		children: step.title
	}), step.description ? /* @__PURE__ */ jsx(Stepper.Description, {
		className: cx?.description,
		children: step.description
	}) : null] });
	return /* @__PURE__ */ jsx(Stepper.Root, {
		stepper,
		orientation,
		"aria-label": label,
		className: cn(className, cx?.root),
		children: steps.map((step, index) => /* @__PURE__ */ jsx(Stepper.Item, {
			index,
			className: cn(orientation === "vertical" && "min-h-12 pb-3 last:pb-0", cx?.item),
			children: orientation === "vertical" ? /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsxs(Stepper.Trigger, {
				className: cx?.trigger,
				children: [indicator(index), /* @__PURE__ */ jsx("span", {
					className: "min-w-0 pt-0.5",
					children: text(step)
				})]
			}), /* @__PURE__ */ jsx(Stepper.Separator, { className: cn("absolute top-7 bottom-1 start-3 m-0 min-h-0 -translate-x-1/2 rtl:translate-x-1/2", cx?.separator) })] }) : /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsxs(Stepper.Trigger, {
				className: cx?.trigger,
				children: [indicator(index), /* @__PURE__ */ jsx("span", {
					className: "min-w-0",
					children: text(step)
				})]
			}), /* @__PURE__ */ jsx(Stepper.Separator, { className: cx?.separator })] })
		}, index))
	});
}
/** StepProgress's dot per state: one notch bolder than the clickable `Steps`, in the feedback tones. */
const STEP_DOT = {
	complete: "border-primary bg-primary text-primary-foreground",
	current: "border-primary bg-background text-primary ring-4 ring-primary/15",
	upcoming: "border-border bg-background text-muted-foreground",
	error: "border-red-500 bg-red-500 text-white",
	disabled: "border-border bg-muted text-muted-foreground/60"
};
const STEP_LABEL = {
	complete: "text-foreground",
	current: "text-foreground",
	upcoming: "text-muted-foreground",
	error: "text-red-600 dark:text-red-400",
	disabled: "text-muted-foreground"
};
/** A controller that only reports states: StepProgress shows progress, it never navigates. */
function readOnlyStepper(count, current, errorAt) {
	return {
		count,
		active: current,
		states: stepStates(count, current, errorAt === void 0 ? {} : { errors: /* @__PURE__ */ new Set([errorAt]) }),
		navigation: "linear",
		canSelect: () => false,
		select: () => false,
		next: () => {},
		back: () => {}
	};
}
/**
* Read-only numbered steps (a checkout, an import job), built from the
* `Stepper.Root`, `Item`, `Indicator` and `Separator` parts: label centred
* under the dot when horizontal, beside it when vertical, and the state
* spoken after each label.
*/
function StepProgress({ steps, current, errorAt, orientation = "horizontal", renderDot, className, classNames = {} }) {
	const stepper = useMemo(() => readOnlyStepper(steps.length, current, errorAt), [
		steps.length,
		current,
		errorAt
	]);
	const vertical = orientation === "vertical";
	return /* @__PURE__ */ jsx(Stepper.Root, {
		stepper,
		orientation,
		"aria-label": DEFAULT_STEPPER_LABEL,
		className: cn("text-[12px]", vertical ? "" : "w-auto", classNames.root, className),
		children: steps.map((step, i) => {
			const state = stepper.states[i] ?? "upcoming";
			return /* @__PURE__ */ jsxs(Stepper.Item, {
				index: i,
				className: cn(vertical ? "flex-row gap-2.5 pb-4 last:pb-0" : "min-w-auto flex-1 flex-col items-center gap-1.5 text-center", classNames.step),
				children: [
					/* @__PURE__ */ jsx(Stepper.Separator, { className: cn("absolute m-0 min-h-0 min-w-0 flex-none", vertical ? "top-6 bottom-0 start-[11px] w-px" : "top-[11px] end-[calc(-50%+16px)] start-[calc(50%+16px)] h-px", classNames.connector) }),
					renderDot ? /* @__PURE__ */ jsx("span", {
						className: cn("relative z-10 grid size-6 shrink-0 place-items-center", classNames.dot),
						children: renderDot(state, i)
					}) : /* @__PURE__ */ jsx(Stepper.Indicator, {
						className: cn("relative z-10 grid place-items-center text-[11px] font-semibold", STEP_DOT[state], classNames.dot),
						children: state === "complete" ? /* @__PURE__ */ jsx(Check, { className: "size-3.5" }) : state === "error" ? /* @__PURE__ */ jsx(X, { className: "size-3.5" }) : i + 1
					}),
					/* @__PURE__ */ jsxs("span", {
						className: cn("min-w-0", vertical && "pt-0.5"),
						children: [
							/* @__PURE__ */ jsx("span", {
								className: cn("block leading-4 font-medium", STEP_LABEL[state], classNames.label),
								children: step.label
							}),
							step.description ? /* @__PURE__ */ jsx("span", {
								className: cn("block text-[11px] leading-4 text-muted-foreground", classNames.description),
								children: step.description
							}) : null,
							/* @__PURE__ */ jsx("span", {
								className: "sr-only",
								children: ` (${state})`
							})
						]
					})
				]
			}, step.label);
		})
	});
}
//#endregion
export { DEFAULT_STEPPER_LABEL, StepProgress, Stepper, Steps };
