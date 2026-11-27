"use client";
import { EN_MESSAGES } from "../core/messages.js";
import { CONFLICT_KINDS, CONFLICT_PICKS, diffConflict, resolveConflict } from "../core/conflict.js";
import { useMessages } from "../react/messages.js";
import { useMemo, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
//#region src/fields/conflict-resolver.tsx
/** Catalog key of each fixed resolver text (core/messages.ts); `text` overrides single entries per resolver. */
const CONFLICT_TEXT_KEYS = {
	heading: "conflict.heading",
	field: "conflict.field",
	mine: "conflict.mine",
	theirs: "conflict.theirs",
	keepMine: "conflict.keepMine",
	takeTheirs: "conflict.takeTheirs",
	autoMine: "conflict.autoMine",
	autoTheirs: "conflict.autoTheirs",
	apply: "conflict.apply"
};
/** English text of the resolver's fixed strings — a view of the catalog, kept for callers that read it. */
const CONFLICT_RESOLVER_TEXT = {
	heading: EN_MESSAGES["conflict.heading"],
	field: EN_MESSAGES["conflict.field"],
	mine: EN_MESSAGES["conflict.mine"],
	theirs: EN_MESSAGES["conflict.theirs"],
	keepMine: EN_MESSAGES["conflict.keepMine"],
	takeTheirs: EN_MESSAGES["conflict.takeTheirs"],
	autoMine: EN_MESSAGES["conflict.autoMine"],
	autoTheirs: EN_MESSAGES["conflict.autoTheirs"],
	apply: EN_MESSAGES["conflict.apply"]
};
/** Every fixed text in the form's locale. */
function localizedText(msg) {
	const out = { ...CONFLICT_RESOLVER_TEXT };
	for (const k of Object.keys(CONFLICT_TEXT_KEYS)) out[k] = msg.t(CONFLICT_TEXT_KEYS[k]);
	return out;
}
const show = (v) => v === void 0 || v === null || v === "" ? "—" : typeof v === "string" ? v : JSON.stringify(v);
/** Theirs-vs-mine table with a per-field choice on true conflicts and an Apply button. */
function ConflictResolver({ form, theirs, labels, format, onResolved, text, buttonClassName, className }) {
	const msg = useMessages();
	const t = {
		...localizedText(msg),
		...text
	};
	const rows = useMemo(() => diffConflict({
		base: form.baseline(),
		mine: form.getValues(),
		theirs
	}), [form, theirs]);
	const [picks, setPicks] = useState({});
	const cell = (v, path) => format ? format(v, path) : show(v);
	return /* @__PURE__ */ jsxs("section", {
		"aria-label": t.heading,
		"data-slot": "conflict-resolver",
		className: cn("space-y-2 rounded-lg border border-amber-500/40 bg-amber-500/5 p-3 text-[13px]", className),
		children: [
			/* @__PURE__ */ jsx("p", {
				className: "font-medium",
				children: t.heading
			}),
			/* @__PURE__ */ jsx("div", {
				className: "overflow-x-auto",
				children: /* @__PURE__ */ jsxs("table", {
					className: "w-full border-collapse text-start",
					children: [/* @__PURE__ */ jsx("thead", {
						className: "text-[11px] uppercase tracking-wide text-muted-foreground",
						children: /* @__PURE__ */ jsxs("tr", { children: [
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								className: "py-1 pe-2 text-start font-medium",
								children: t.field
							}),
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								className: "py-1 pe-2 text-start font-medium",
								children: t.mine
							}),
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								className: "py-1 pe-2 text-start font-medium",
								children: t.theirs
							}),
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								className: "py-1 text-start font-medium",
								"aria-label": msg.t("conflict.resolution")
							})
						] })
					}), /* @__PURE__ */ jsx("tbody", { children: rows.map((r) => {
						const label = labels?.[r.path] ?? r.path;
						const pick = picks[r.path] ?? CONFLICT_PICKS.mine;
						return /* @__PURE__ */ jsxs("tr", {
							"data-conflict-kind": r.kind,
							className: "border-t border-border/60 align-top",
							children: [
								/* @__PURE__ */ jsx("th", {
									scope: "row",
									className: "py-1.5 pe-2 text-start font-medium",
									children: label
								}),
								/* @__PURE__ */ jsx("td", {
									className: cn("py-1.5 pe-2 tabular-nums", r.kind !== CONFLICT_KINDS.theirs && "font-medium"),
									children: cell(r.mine, r.path)
								}),
								/* @__PURE__ */ jsx("td", {
									className: cn("py-1.5 pe-2 tabular-nums", r.kind === CONFLICT_KINDS.theirs && "font-medium"),
									children: cell(r.theirs, r.path)
								}),
								/* @__PURE__ */ jsx("td", {
									className: "py-1.5",
									children: r.kind === CONFLICT_KINDS.both ? /* @__PURE__ */ jsx("div", {
										role: "radiogroup",
										"aria-label": msg.t("conflict.whichValue", { label }),
										className: "inline-flex rounded-[var(--dk-input-radius,calc(var(--radius)*0.75))] border border-input p-0.5",
										children: [CONFLICT_PICKS.mine, CONFLICT_PICKS.theirs].map((p) => /* @__PURE__ */ jsx("button", {
											type: "button",
											role: "radio",
											"aria-checked": pick === p,
											className: cn("whitespace-nowrap rounded px-2 py-0.5 text-xs", pick === p ? "bg-primary text-primary-foreground" : "hover:bg-accent"),
											onClick: () => setPicks((cur) => ({
												...cur,
												[r.path]: p
											})),
											children: p === CONFLICT_PICKS.mine ? t.keepMine : t.takeTheirs
										}, p))
									}) : /* @__PURE__ */ jsx("span", {
										className: "text-xs text-muted-foreground",
										children: r.kind === CONFLICT_KINDS.mine ? t.autoMine : t.autoTheirs
									})
								})
							]
						}, r.path);
					}) })]
				})
			}),
			/* @__PURE__ */ jsx("button", {
				type: "button",
				className: buttonClassName,
				onClick: () => onResolved?.(resolveConflict(form, theirs, picks)),
				children: t.apply
			})
		]
	});
}
//#endregion
export { CONFLICT_RESOLVER_TEXT, ConflictResolver };
