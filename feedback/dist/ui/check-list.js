"use client";
import { CHECK_STATUS_LABELS } from "../core/check-list.js";
import { Spinner } from "./progress.js";
import { createContext, useContext, useId } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Check, Minus, X } from "lucide-react";
import { cn } from "@kitora/ui/utils";
import { TONE_INK_CLASS } from "@kitora/display";
//#region src/ui/check-list.tsx
/** The tone of each status in the kit's tone vocabulary (`BADGE_TONES`). */
const CHECK_STATUS_TONE = {
	running: "info",
	passed: "success",
	failed: "danger",
	skipped: "neutral"
};
const LabelsContext = /* @__PURE__ */ createContext(CHECK_STATUS_LABELS);
const LevelContext = /* @__PURE__ */ createContext(3);
/** The list (`<ul>`): `CheckListItem`s, or `CheckListGroup`s that each hold items under a heading. */
function CheckList({ labels, headingLevel = 3, className, children, ...props }) {
	const merged = labels === void 0 ? CHECK_STATUS_LABELS : {
		...CHECK_STATUS_LABELS,
		...labels
	};
	return /* @__PURE__ */ jsx(LabelsContext, {
		value: merged,
		children: /* @__PURE__ */ jsx(LevelContext, {
			value: headingLevel,
			children: /* @__PURE__ */ jsx("ul", {
				"data-check-list": "",
				className: cn("flex flex-col gap-3 text-[13px]", className),
				...props,
				children
			})
		})
	});
}
/** A section of the list: a heading over its own list of items (an `<li>` of the outer list, so the groups stay in one list). */
function CheckListGroup({ heading, children, className, classNames, ...props }) {
	const id = useId();
	const Heading = `h${useContext(LevelContext)}`;
	return /* @__PURE__ */ jsxs("li", {
		"data-check-list-group": "",
		className: cn("flex flex-col gap-2 not-first:pt-1", className),
		...props,
		children: [/* @__PURE__ */ jsx(Heading, {
			id,
			className: cn("text-[13px] font-semibold text-foreground", classNames?.heading),
			children: heading
		}), /* @__PURE__ */ jsx("ul", {
			"aria-labelledby": id,
			className: cn("flex flex-col gap-3", classNames?.list),
			children
		})]
	});
}
const ICON_CLASS = "size-4";
function StatusIcon({ status }) {
	if (status === "running") return /* @__PURE__ */ jsx(Spinner, { size: "sm" });
	if (status === "passed") return /* @__PURE__ */ jsx(Check, {
		className: ICON_CLASS,
		strokeWidth: 2.5
	});
	if (status === "failed") return /* @__PURE__ */ jsx(X, {
		className: ICON_CLASS,
		strokeWidth: 2.5
	});
	return /* @__PURE__ */ jsx(Minus, {
		className: ICON_CLASS,
		strokeWidth: 2.5
	});
}
/**
* One check's line (`<li>`): status icon, title, the description under the title, and an optional action at the end.
* Exposes `data-status`; `aria-busy` while running.
*/
function CheckListItem({ status, title, description, action, className, classNames, ...props }) {
	const labels = useContext(LabelsContext);
	return /* @__PURE__ */ jsxs("li", {
		"data-check-list-item": "",
		"data-status": status,
		"aria-busy": status === "running" || void 0,
		className: cn("grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-2.5", className),
		...props,
		children: [
			/* @__PURE__ */ jsx("span", {
				"aria-hidden": true,
				className: cn("flex h-5 items-center", TONE_INK_CLASS[CHECK_STATUS_TONE[status]], classNames?.icon),
				children: /* @__PURE__ */ jsx(StatusIcon, { status })
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ jsxs("div", {
					className: cn("leading-5 font-medium text-foreground", classNames?.title),
					children: [/* @__PURE__ */ jsx("span", {
						className: "sr-only",
						children: `${labels[status]}: `
					}), title]
				}), description !== void 0 ? /* @__PURE__ */ jsx("div", {
					className: cn("mt-0.5 leading-5 text-muted-foreground [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:font-mono [&_code]:text-[12px]", classNames?.description),
					children: description
				}) : null]
			}),
			action !== void 0 ? /* @__PURE__ */ jsx("div", {
				className: cn("flex items-center self-center", classNames?.action),
				children: action
			}) : null
		]
	});
}
//#endregion
export { CHECK_STATUS_TONE, CheckList, CheckListGroup, CheckListItem };
