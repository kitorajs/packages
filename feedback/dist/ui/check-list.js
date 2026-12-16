"use client";
import { CHECK_STATUS_ALIASES, CHECK_STATUS_LABELS, CHECK_STATUS_OUTCOME, canonicalCheckStatus } from "../core/check-list.js";
import { Spinner } from "./progress.js";
import { createContext, useContext, useId, useMemo } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Check, Info, Minus, TriangleAlert, X } from "lucide-react";
import { cn } from "@kitora/ui/utils";
import { TONE_INK_CLASS } from "@kitora/display";
import { useUIDefaults } from "@kitora/ui/defaults";
//#region src/ui/check-list.tsx
/** The tone of each status in the kit's tone vocabulary (`BADGE_TONES`). */
const CHECK_STATUS_TONE = {
	running: "info",
	passed: "success",
	failed: "danger",
	skipped: "neutral",
	elsewhere: "info",
	limited: "warning",
	delegated: "info"
};
/** The definitions a list hands its lines, merged from the provider and the list (names folded in as `label`s). */
const StatusesContext = /* @__PURE__ */ createContext({});
const LevelContext = /* @__PURE__ */ createContext(3);
/** The list (`<ul>`): `CheckListItem`s, or `CheckListGroup`s that each hold items under a heading. */
function CheckList({ labels, statuses, headingLevel = 3, className, children, ...props }) {
	const app = useUIDefaults("checkList");
	const value = useMemo(() => mergeStatuses(mergeStatuses(app.statuses, named(app.labels)), mergeStatuses(statuses, named(labels))), [
		app.labels,
		app.statuses,
		labels,
		statuses
	]);
	return /* @__PURE__ */ jsx(StatusesContext, {
		value,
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
/** Spoken names as definitions that set only the `label`. */
function named(labels) {
	if (!labels) return void 0;
	const out = {};
	for (const [key, label] of Object.entries(labels)) if (label !== void 0) out[key] = { label };
	return out;
}
/** Two sets of definitions, `over` winning per status and per key (an unset key keeps `base`'s). */
function mergeStatuses(base, over) {
	if (!base) return over ?? {};
	if (!over) return base;
	const out = { ...base };
	for (const [key, def] of Object.entries(over)) out[key] = {
		...base[key],
		...Object.fromEntries(Object.entries(def).filter(([, v]) => v !== void 0))
	};
	return out;
}
const isBuiltIn = (status) => Object.hasOwn(CHECK_STATUS_LABELS, status) && !Object.hasOwn(CHECK_STATUS_ALIASES, status);
/** The other name of a renamed status (`delegated` for `elsewhere` and back), else undefined. */
function otherName(status) {
	for (const [old, now] of Object.entries(CHECK_STATUS_ALIASES)) {
		if (status === old) return now;
		if (status === now) return old;
	}
}
/**
* The status as a line inside a `CheckList` draws it: the line's own settings over the list's and the provider's
* definitions, over the built-ins (an app status nobody defined reads its own name, neutral, with a dash).
*/
function useCheckStatus(status, own) {
	const definitions = useContext(StatusesContext);
	const other = otherName(status);
	const exact = definitions[status];
	const def = other !== void 0 && definitions[other] ? {
		...definitions[other],
		...exact
	} : exact;
	const name = canonicalCheckStatus(status);
	const builtIn = isBuiltIn(name);
	return {
		label: own?.label ?? def?.label ?? (builtIn ? CHECK_STATUS_LABELS[name] : status),
		tone: own?.tone ?? def?.tone ?? (builtIn ? CHECK_STATUS_TONE[name] : "neutral"),
		icon: own?.icon ?? def?.icon ?? /* @__PURE__ */ jsx(StatusIcon, { status: builtIn ? name : "skipped" }),
		outcome: own?.outcome ?? def?.outcome ?? (builtIn ? CHECK_STATUS_OUTCOME[name] : "neutral")
	};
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
	if (status === "elsewhere") return /* @__PURE__ */ jsx(Info, {
		className: ICON_CLASS,
		strokeWidth: 2.25
	});
	if (status === "limited") return /* @__PURE__ */ jsx(TriangleAlert, {
		className: ICON_CLASS,
		strokeWidth: 2.25
	});
	return /* @__PURE__ */ jsx(Minus, {
		className: ICON_CLASS,
		strokeWidth: 2.5
	});
}
/**
* One check's line (`<li>`): status icon, title, the description under the title, and an optional action at the end.
* Exposes `data-status`, `data-tone` and `data-outcome`; `aria-busy` while running.
*/
function CheckListItem({ status, statusLabel, tone: toneProp, icon: iconProp, title, description, action, className, classNames, ...props }) {
	const { label, tone, icon, outcome } = useCheckStatus(status, statusLabel === void 0 && toneProp === void 0 && iconProp === void 0 ? void 0 : {
		label: statusLabel,
		tone: toneProp,
		icon: iconProp
	});
	return /* @__PURE__ */ jsxs("li", {
		"data-check-list-item": "",
		"data-status": status,
		"data-tone": tone,
		"data-outcome": outcome,
		"aria-busy": status === "running" || void 0,
		className: cn("grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-2.5", className),
		...props,
		children: [
			/* @__PURE__ */ jsx("span", {
				"aria-hidden": true,
				className: cn("flex h-5 items-center [&_svg:not([class*='size-'])]:size-4", TONE_INK_CLASS[tone], classNames?.icon),
				children: icon
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ jsxs("div", {
					className: cn("leading-5 font-medium text-foreground", classNames?.title),
					children: [/* @__PURE__ */ jsx("span", {
						className: "sr-only",
						children: `${label}: `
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
export { CHECK_STATUS_TONE, CheckList, CheckListGroup, CheckListItem, useCheckStatus };
