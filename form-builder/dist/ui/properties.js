"use client";
import "../core/types.js";
import { CONDITION_OPS, VALUE_OPS, coerceConditionValue, parseCondition, toExpr } from "../core/conditions.js";
import { allFields, findItem } from "../core/tree.js";
import { BOOLEAN_TYPES, MULTI_OPTION_TYPES, NUMBER_TYPES, OPTION_TYPES, PLACEHOLDER_TYPES, TEXT_TYPES, entryFor } from "../core/catalog.js";
import { isValidName } from "../core/problems.js";
import { textDefault, withTextDefault } from "../core/text.js";
import { useBuilder } from "../react/context.js";
import { TypeIcon } from "./icons.js";
import { BareInput, Check as Check$1, MenuSelect, PanelSection, Segmented, TextInput, TextKeyInput, TextValueInput } from "./controls.js";
import { textOf } from "@kitora/form/core";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { IconName } from "@kitora/ui/icon-name";
import { Button } from "@kitora/ui/button";
import { AlertTriangle, ArrowDown, ArrowUp, Copy, Lock, Plus, Trash2, X } from "lucide-react";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/properties.tsx
/** The panel; follows the selection. `data-selection` names what it edits (`none`, `field`, `section`, `step`, `raw`). */
function BuilderProperties({ className, classNames, empty }) {
	const { selected } = useBuilder();
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex h-full w-full min-h-0 flex-col", classNames?.root, className),
		"data-fb": "properties",
		"data-selection": selected === null ? "none" : selected.kind,
		children: /* @__PURE__ */ jsx("div", {
			tabIndex: 0,
			role: "region",
			"aria-label": "Properties",
			className: cn("min-h-0 flex-1 overflow-y-auto focus-visible:outline-none", classNames?.body),
			children: selected === null ? empty ?? /* @__PURE__ */ jsx(FormOverview, {}) : selected.kind === "field" ? /* @__PURE__ */ jsx(FieldProperties, { item: selected }, selected.id) : selected.kind === "raw" ? /* @__PURE__ */ jsxs(PanelSection, {
				title: `${selected.node.kind} node`,
				children: [/* @__PURE__ */ jsxs("p", {
					className: "flex items-center gap-1.5 text-[12px] text-muted-foreground",
					children: [/* @__PURE__ */ jsx(Lock, {
						"aria-hidden": true,
						className: "size-3.5"
					}), "The builder keeps this node and exports it unchanged; edit it in the JSON."]
				}), /* @__PURE__ */ jsx("pre", {
					className: "max-h-80 overflow-auto rounded-md bg-muted p-2 text-[11px] leading-relaxed",
					children: JSON.stringify(selected.node, null, 2)
				})]
			}) : /* @__PURE__ */ jsx(ContainerProperties, { item: selected }, selected.id)
		})
	});
}
function Header({ icon, title, sub, id }) {
	const { dispatch } = useBuilder();
	return /* @__PURE__ */ jsxs("div", {
		className: "flex h-10 items-center gap-2 border-b px-3",
		children: [
			/* @__PURE__ */ jsx("span", {
				className: "flex size-6 items-center justify-center rounded bg-muted text-muted-foreground",
				children: /* @__PURE__ */ jsx(TypeIcon, { type: icon })
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "min-w-0 flex-1",
				children: [/* @__PURE__ */ jsx(TruncatedText, {
					render: /* @__PURE__ */ jsx("div", {}),
					className: "text-[13px] font-medium",
					children: title
				}), /* @__PURE__ */ jsx(TruncatedText, {
					render: /* @__PURE__ */ jsx("div", {}),
					className: "text-[11px] text-muted-foreground",
					children: sub
				})]
			}),
			/* @__PURE__ */ jsx(IconName, {
				label: "Duplicate (Ctrl/⌘ D)",
				children: /* @__PURE__ */ jsx(Button, {
					variant: "ghost",
					size: "icon-sm",
					"aria-label": "Duplicate",
					onClick: () => dispatch({
						type: "duplicate",
						id
					}),
					className: "text-muted-foreground",
					children: /* @__PURE__ */ jsx(Copy, {})
				})
			}),
			/* @__PURE__ */ jsx(IconName, {
				label: "Delete (Del)",
				children: /* @__PURE__ */ jsx(Button, {
					variant: "ghost",
					size: "icon-sm",
					"aria-label": "Delete",
					onClick: () => dispatch({
						type: "remove",
						id
					}),
					className: "text-muted-foreground hover:bg-destructive/10 hover:text-destructive",
					children: /* @__PURE__ */ jsx(Trash2, {})
				})
			}),
			/* @__PURE__ */ jsx(IconName, {
				label: "Close (Esc)",
				children: /* @__PURE__ */ jsx(Button, {
					variant: "ghost",
					size: "icon-sm",
					"aria-label": "Close properties",
					onClick: () => dispatch({
						type: "select",
						id: null
					}),
					className: "text-muted-foreground",
					children: /* @__PURE__ */ jsx(X, {})
				})
			})
		]
	});
}
function ProblemList({ itemId }) {
	const { problems } = useBuilder();
	const mine = problems.filter((p) => p.itemId === itemId);
	if (mine.length === 0) return null;
	return /* @__PURE__ */ jsx("ul", {
		className: "border-b bg-amber-500/10 px-3 py-2 text-[12px] text-amber-700 dark:text-amber-300",
		"aria-label": "Problems",
		children: mine.map((p) => /* @__PURE__ */ jsxs("li", {
			className: "flex items-start gap-1.5",
			children: [/* @__PURE__ */ jsx(AlertTriangle, {
				"aria-hidden": true,
				className: "mt-0.5 size-3.5 shrink-0"
			}), p.message]
		}, p.message))
	});
}
/** A rule with its message, or without one when the message is empty. */
function withMessage(rule, message) {
	return message === void 0 ? rule : {
		...rule,
		message
	};
}
function FieldProperties({ item }) {
	const { dispatch, palette, doc } = useBuilder();
	const { node } = item;
	const entry = entryFor(palette, node.type);
	const edit = (fn, key) => dispatch({
		type: "editField",
		id: item.id,
		edit: fn,
		mergeKey: key === void 0 ? void 0 : `${key}:${item.id}`
	});
	const parent = findItem(doc, item.id);
	const parentCols = parent && parent.parentId !== "root" ? findItem(doc, parent.parentId) : null;
	const inGrid = parentCols !== null && parentCols.item.kind === "section" && typeof parentCols.item.node.cols === "number" && parentCols.item.node.cols > 1;
	return /* @__PURE__ */ jsxs("div", { children: [
		/* @__PURE__ */ jsx(Header, {
			icon: node.type,
			title: node.label === void 0 ? node.name : textOf(node.label),
			sub: `${entry.label} field`,
			id: item.id
		}),
		/* @__PURE__ */ jsx(ProblemList, { itemId: item.id }),
		/* @__PURE__ */ jsxs(PanelSection, {
			title: "Field",
			children: [
				/* @__PURE__ */ jsx(TextValueInput, {
					label: "Label",
					value: node.label,
					onChange: (t, part) => edit((n) => ({
						...n,
						label: t
					}), `label-${part}`)
				}),
				/* @__PURE__ */ jsx(TextInput, {
					label: "Name",
					mono: true,
					value: node.name,
					invalid: !isValidName(node.name),
					hint: "The key in the submitted data. Conditions that read it follow a rename.",
					onChange: (v) => dispatch({
						type: "rename",
						id: item.id,
						name: v.replace(/\s+/g, "")
					})
				}),
				/* @__PURE__ */ jsx(TextValueInput, {
					label: "Help text",
					value: node.description,
					onChange: (t, part) => edit((n) => ({
						...n,
						description: t
					}), `description-${part}`)
				}),
				PLACEHOLDER_TYPES.has(node.type) ? /* @__PURE__ */ jsx(TextValueInput, {
					label: "Placeholder",
					value: node.placeholder,
					onChange: (t, part) => edit((n) => ({
						...n,
						placeholder: t
					}), `placeholder-${part}`)
				}) : null,
				inGrid ? /* @__PURE__ */ jsx(MenuSelect, {
					label: "Width",
					value: node.layout?.span === "full" ? "full" : typeof node.layout?.span === "number" ? String(node.layout.span) : "1",
					options: [
						{
							value: "1",
							label: "One column"
						},
						{
							value: "2",
							label: "Two columns"
						},
						{
							value: "full",
							label: "Full row"
						}
					],
					onChange: (v) => edit((n) => ({
						...n,
						layout: v === "1" ? void 0 : { span: v === "full" ? "full" : Number(v) }
					}))
				}) : null
			]
		}),
		/* @__PURE__ */ jsx(RequiredSection, { item }),
		/* @__PURE__ */ jsx(PanelSection, {
			title: "Shown",
			children: /* @__PURE__ */ jsx(ConditionToggle, {
				label: "Shown",
				offLabel: "Always",
				value: node.visibleIf,
				selfName: node.name,
				onChange: (c, key) => edit((n) => ({
					...n,
					visibleIf: c
				}), key === void 0 ? void 0 : `visible-${key}`)
			})
		}),
		OPTION_TYPES.has(node.type) ? /* @__PURE__ */ jsx(OptionsSection, { item }) : null,
		/* @__PURE__ */ jsx(DefaultSection, { item }),
		/* @__PURE__ */ jsx(RulesSection, { item }),
		node.type === "slider" || node.type === "stepper" ? /* @__PURE__ */ jsx(RangeProps, { item }) : null
	] });
}
function RequiredSection({ item }) {
	const { dispatch, doc } = useBuilder();
	const firstOther = allFields(doc).find((f) => f.id !== item.id)?.node.name ?? "";
	const { node } = item;
	const mode = node.required === true ? "always" : node.required === void 0 || node.required === false ? "never" : "when";
	const edit = (fn, key) => dispatch({
		type: "editField",
		id: item.id,
		edit: fn,
		mergeKey: key === void 0 ? void 0 : `${key}:${item.id}`
	});
	return /* @__PURE__ */ jsxs(PanelSection, {
		title: "Required",
		children: [
			/* @__PURE__ */ jsx(Segmented, {
				label: "Required",
				value: mode,
				options: [
					{
						value: "never",
						label: "Optional"
					},
					{
						value: "always",
						label: "Required"
					},
					{
						value: "when",
						label: "When…"
					}
				],
				onChange: (v) => edit((n) => ({
					...n,
					required: v === "never" ? void 0 : v === "always" ? true : toExpr({
						field: firstOther,
						op: "filled"
					}),
					requiredMessage: v === "never" ? void 0 : n.requiredMessage
				}))
			}),
			mode === "when" && typeof node.required !== "boolean" && node.required !== void 0 ? /* @__PURE__ */ jsx(ConditionEditor, {
				value: node.required,
				selfName: node.name,
				onChange: (c, key) => edit((n) => ({
					...n,
					required: c ?? void 0
				}), key === void 0 ? void 0 : `required-${key}`)
			}) : null,
			mode !== "never" ? /* @__PURE__ */ jsx(TextValueInput, {
				label: "Message when empty",
				placeholder: "This field is required",
				value: node.requiredMessage,
				onChange: (t, part) => edit((n) => ({
					...n,
					requiredMessage: t
				}), `requiredMessage-${part}`)
			}) : null
		]
	});
}
function ConditionToggle({ label, offLabel, value, selfName, onChange }) {
	const { doc } = useBuilder();
	const others = allFields(doc).filter((f) => f.node.name !== selfName);
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Segmented, {
		label,
		value: value === void 0 ? "always" : "when",
		options: [{
			value: "always",
			label: offLabel
		}, {
			value: "when",
			label: "When…"
		}],
		onChange: (v) => onChange(v === "always" ? void 0 : toExpr({
			field: others[0]?.node.name ?? "",
			op: "filled"
		}))
	}), value !== void 0 ? /* @__PURE__ */ jsx(ConditionEditor, {
		value,
		selfName,
		onChange
	}) : null] });
}
/** Field · operator · value. A custom expression is shown verbatim with a way to replace it. */
function ConditionEditor({ value, selfName, onChange }) {
	const { doc } = useBuilder();
	const fields = allFields(doc).filter((f) => f.node.name !== selfName);
	const c = parseCondition(value);
	if (c === null) return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col gap-1.5",
		children: [
			/* @__PURE__ */ jsx("p", {
				className: "text-[12px] text-muted-foreground",
				children: "A custom expression (kept as is):"
			}),
			/* @__PURE__ */ jsx("pre", {
				className: "max-h-32 overflow-auto rounded-md bg-muted p-2 text-[11px]",
				children: JSON.stringify(value)
			}),
			/* @__PURE__ */ jsx(Button, {
				variant: "outline",
				size: "xs",
				className: "self-start",
				onClick: () => onChange(toExpr({
					field: fields[0]?.node.name ?? "",
					op: "filled"
				})),
				children: "Replace with a simple condition"
			})
		]
	});
	const target = fields.find((f) => f.node.name === c.field);
	const targetType = target?.node.type;
	const opts = target && Array.isArray(target.node.options) ? target.node.options : null;
	const set = (patch, key) => onChange(toExpr({
		...c,
		...patch
	}), key);
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col gap-1.5 rounded-md border bg-muted/30 p-2",
		"data-fb-condition": "",
		children: [
			/* @__PURE__ */ jsx(MenuSelect, {
				label: "Field",
				value: c.field,
				placeholder: "Pick a field",
				options: fields.map((f) => ({
					value: f.node.name,
					label: f.node.label === void 0 ? f.node.name : `${textOf(f.node.label)} (${f.node.name})`
				})),
				onChange: (v) => set({ field: v })
			}),
			/* @__PURE__ */ jsx(MenuSelect, {
				label: "Operator",
				hideLabel: true,
				value: c.op,
				options: Object.entries(CONDITION_OPS).map(([value, label]) => ({
					value,
					label
				})),
				onChange: (v) => set({ op: isConditionOp(v) ? v : "eq" })
			}),
			VALUE_OPS.has(c.op) ? targetType !== void 0 && BOOLEAN_TYPES.has(targetType) ? /* @__PURE__ */ jsx(Segmented, {
				label: "Value",
				value: c.value === true ? "true" : "false",
				options: [{
					value: "true",
					label: "On"
				}, {
					value: "false",
					label: "Off"
				}],
				onChange: (v) => set({ value: v === "true" })
			}) : opts && opts.length > 0 ? /* @__PURE__ */ jsx(MenuSelect, {
				label: "Value",
				hideLabel: true,
				value: String(c.value ?? ""),
				options: opts.map((o) => ({
					value: String(o.value),
					label: textOf(o.label)
				})),
				onChange: (v) => set({ value: v })
			}) : /* @__PURE__ */ jsx(BareInput, {
				label: "Value",
				value: String(c.value ?? ""),
				placeholder: "Value",
				onChange: (v) => set({ value: scalar(coerceConditionValue(v, targetType)) }, "value")
			}) : null
		]
	});
}
function isConditionOp(v) {
	return v in CONDITION_OPS;
}
function scalar(j) {
	return typeof j === "string" || typeof j === "number" || typeof j === "boolean" ? j : String(j);
}
function OptionsSection({ item }) {
	const { dispatch } = useBuilder();
	const options = Array.isArray(item.node.options) ? item.node.options : [];
	const setOptions = (next, key) => dispatch({
		type: "editField",
		id: item.id,
		edit: (n) => ({
			...n,
			options: next
		}),
		mergeKey: key === void 0 ? void 0 : `options-${key}:${item.id}`
	});
	const update = (i, patch, key) => setOptions(options.map((o, j) => j === i ? {
		...o,
		...patch
	} : o), `${key}-${i}`);
	const move = (i, d) => {
		const next = [...options];
		const [o] = next.splice(i, 1);
		next.splice(i + d, 0, o);
		setOptions(next);
	};
	const add = () => {
		const taken = new Set(options.map((o) => String(o.value)));
		let n = options.length + 1;
		while (taken.has(`option${n}`)) n++;
		setOptions([...options, {
			value: `option${n}`,
			label: `Option ${n}`
		}]);
	};
	return /* @__PURE__ */ jsxs(PanelSection, {
		title: "Options",
		action: /* @__PURE__ */ jsxs(Button, {
			variant: "ghost",
			size: "xs",
			onClick: add,
			className: "h-5 text-[11px] text-muted-foreground",
			children: [/* @__PURE__ */ jsx(Plus, { "aria-hidden": true }), "Add"]
		}),
		children: [options.length === 0 ? /* @__PURE__ */ jsx("p", {
			className: "text-[12px] text-muted-foreground",
			children: "No options yet."
		}) : null, /* @__PURE__ */ jsxs("div", {
			className: "grid grid-cols-[1fr_1fr_auto] items-center gap-1",
			role: "table",
			"aria-label": "Options",
			children: [options.length > 0 ? /* @__PURE__ */ jsxs("div", {
				role: "row",
				className: "contents text-[11px] text-muted-foreground",
				children: [
					/* @__PURE__ */ jsx("span", {
						role: "columnheader",
						children: "Label"
					}),
					/* @__PURE__ */ jsx("span", {
						role: "columnheader",
						children: "Value"
					}),
					/* @__PURE__ */ jsx("span", {
						role: "columnheader",
						className: "sr-only",
						children: "Actions"
					})
				]
			}) : null, options.map((o, i) => /* @__PURE__ */ jsxs("div", {
				role: "row",
				className: "contents",
				children: [
					/* @__PURE__ */ jsx(BareInput, {
						label: `Option ${i + 1} label`,
						value: textDefault(o.label),
						onChange: (v) => update(i, { label: withTextDefault(o.label, v) ?? "" }, "label")
					}),
					/* @__PURE__ */ jsx(BareInput, {
						label: `Option ${i + 1} value`,
						mono: true,
						value: String(o.value),
						onChange: (v) => update(i, { value: v }, "value")
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center",
						children: [
							/* @__PURE__ */ jsx(SmallIcon, {
								label: "Move up",
								disabled: i === 0,
								onClick: () => move(i, -1),
								children: /* @__PURE__ */ jsx(ArrowUp, { className: "size-3" })
							}),
							/* @__PURE__ */ jsx(SmallIcon, {
								label: "Move down",
								disabled: i === options.length - 1,
								onClick: () => move(i, 1),
								children: /* @__PURE__ */ jsx(ArrowDown, { className: "size-3" })
							}),
							/* @__PURE__ */ jsx(SmallIcon, {
								label: "Remove option",
								onClick: () => setOptions(options.filter((_, j) => j !== i)),
								children: /* @__PURE__ */ jsx(X, { className: "size-3" })
							})
						]
					}),
					/* @__PURE__ */ jsx("div", {
						role: "cell",
						className: "col-span-3 empty:hidden",
						children: /* @__PURE__ */ jsx(TextKeyInput, {
							label: `Option ${i + 1} label`,
							value: o.label,
							onChange: (t) => update(i, { label: t ?? "" }, "labelKey")
						})
					})
				]
			}, i))]
		})]
	});
}
function SmallIcon({ label, onClick, disabled, children }) {
	return /* @__PURE__ */ jsx(IconName, {
		label,
		children: /* @__PURE__ */ jsx(Button, {
			variant: "ghost",
			size: "icon-xs",
			"aria-label": label,
			disabled,
			onClick,
			className: "text-muted-foreground",
			children
		})
	});
}
function DefaultSection({ item }) {
	const { dispatch } = useBuilder();
	const { node } = item;
	const setDefault = (v, key) => dispatch({
		type: "editField",
		id: item.id,
		edit: (n) => ({
			...n,
			default: v
		}),
		mergeKey: key === void 0 ? void 0 : `default:${item.id}`
	});
	const options = Array.isArray(node.options) ? node.options : [];
	let control;
	if (BOOLEAN_TYPES.has(node.type)) control = /* @__PURE__ */ jsx(Segmented, {
		label: "Default",
		value: node.default === true ? "on" : "off",
		options: [{
			value: "off",
			label: "Off"
		}, {
			value: "on",
			label: "On"
		}],
		onChange: (v) => setDefault(v === "on" ? true : void 0)
	});
	else if (MULTI_OPTION_TYPES.has(node.type)) {
		const chosen = new Set(Array.isArray(node.default) ? node.default.map(String) : []);
		control = /* @__PURE__ */ jsx("div", {
			className: "flex flex-col",
			children: options.map((o) => /* @__PURE__ */ jsx(Check$1, {
				label: textOf(o.label),
				checked: chosen.has(String(o.value)),
				onChange: (on) => {
					const next = options.filter((x) => x.value === o.value ? on : chosen.has(String(x.value))).map((x) => x.value);
					setDefault(next.length === 0 ? void 0 : next);
				}
			}, String(o.value)))
		});
	} else if (OPTION_TYPES.has(node.type)) control = /* @__PURE__ */ jsx(MenuSelect, {
		label: "Default",
		hideLabel: true,
		value: node.default === void 0 || node.default === null ? "" : String(node.default),
		placeholder: "No default",
		options: [{
			value: "$none",
			label: "No default"
		}, ...options.map((o) => ({
			value: String(o.value),
			label: textOf(o.label)
		}))],
		onChange: (v) => setDefault(v === "$none" || v === "" ? void 0 : v)
	});
	else if (NUMBER_TYPES.has(node.type)) control = /* @__PURE__ */ jsx(BareInput, {
		label: "Default",
		type: "number",
		value: typeof node.default === "number" ? String(node.default) : "",
		placeholder: "No default",
		onChange: (v) => setDefault(v.trim() === "" || !Number.isFinite(Number(v)) ? void 0 : Number(v), "default")
	});
	else if (TEXT_TYPES.has(node.type) || node.type === "date" || node.type === "time" || node.type === "color") control = /* @__PURE__ */ jsx(BareInput, {
		label: "Default",
		value: typeof node.default === "string" ? node.default : "",
		placeholder: node.type === "date" ? "YYYY-MM-DD" : node.type === "color" ? "#3b82f6" : "No default",
		onChange: (v) => setDefault(v === "" ? void 0 : v, "default")
	});
	else control = /* @__PURE__ */ jsx("p", {
		className: "text-[12px] text-muted-foreground",
		children: "Set a default for this type in the JSON."
	});
	return /* @__PURE__ */ jsx(PanelSection, {
		title: "Default value",
		children: control
	});
}
const EDITABLE = /* @__PURE__ */ new Set([
	"minLength",
	"maxLength",
	"pattern",
	"email",
	"url",
	"min",
	"max",
	"integer"
]);
function ruleOf(rules, name) {
	return rules?.find((r) => r.rule === name);
}
/** Replace (or with `undefined` drop) the rule named `name`, keeping the others in place. */
function withRule(rules, name, next) {
	const list = rules ?? [];
	const at = list.findIndex((r) => r.rule === name);
	const out = at === -1 ? next ? [...list, next] : [...list] : next ? list.map((r, i) => i === at ? next : r) : list.filter((_, i) => i !== at);
	return out.length === 0 ? void 0 : out;
}
function RulesSection({ item }) {
	const { dispatch } = useBuilder();
	const { node } = item;
	const isText = TEXT_TYPES.has(node.type);
	const isNumber = NUMBER_TYPES.has(node.type);
	const others = (node.rules ?? []).filter((r) => !EDITABLE.has(r.rule));
	if (!isText && !isNumber && others.length === 0) return null;
	const setRule = (name, next, key) => dispatch({
		type: "editField",
		id: item.id,
		edit: (n) => ({
			...n,
			rules: withRule(n.rules, name, next)
		}),
		mergeKey: key === void 0 ? void 0 : `rule-${name}-${key}:${item.id}`
	});
	const numberRule = (name, label) => {
		const r = ruleOf(node.rules, name);
		const value = r && "value" in r && typeof r.value === "number" ? String(r.value) : "";
		const message = r?.message;
		return /* @__PURE__ */ jsxs("div", {
			className: "grid grid-cols-[88px_1fr] items-center gap-1",
			children: [
				/* @__PURE__ */ jsx("span", {
					className: "text-[12px] text-muted-foreground",
					children: label
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "grid grid-cols-[64px_1fr] gap-1",
					children: [/* @__PURE__ */ jsx(BareInput, {
						label,
						type: "number",
						value,
						placeholder: "—",
						onChange: (v) => setRule(name, v.trim() === "" || !Number.isFinite(Number(v)) ? void 0 : {
							rule: name,
							value: Number(v),
							...message !== void 0 ? { message } : {}
						}, "value")
					}), /* @__PURE__ */ jsx(BareInput, {
						label: `${label} message`,
						value: textDefault(message),
						placeholder: "Default message",
						onChange: (v) => r && setRule(name, withMessage({
							rule: name,
							value: Number(value)
						}, withTextDefault(message, v)), "message")
					})]
				}),
				r ? /* @__PURE__ */ jsx("div", {
					className: "col-start-2",
					children: /* @__PURE__ */ jsx(TextKeyInput, {
						label: `${label} message`,
						value: message,
						onChange: (t) => setRule(name, withMessage({
							rule: name,
							value: Number(value)
						}, t), "messageKey")
					})
				}) : null
			]
		}, name);
	};
	const flagRule = (name, label) => /* @__PURE__ */ jsx(Check$1, {
		label,
		checked: ruleOf(node.rules, name) !== void 0,
		onChange: (on) => setRule(name, on ? { rule: name } : void 0)
	}, name);
	const pattern = ruleOf(node.rules, "pattern");
	const patternValue = pattern && "value" in pattern && typeof pattern.value === "string" ? pattern.value : "";
	const patternMessage = pattern?.message;
	return /* @__PURE__ */ jsxs(PanelSection, {
		title: "Validation",
		children: [
			isText ? /* @__PURE__ */ jsxs(Fragment, { children: [
				numberRule("minLength", "Min length"),
				numberRule("maxLength", "Max length"),
				/* @__PURE__ */ jsxs("div", {
					className: "grid grid-cols-[88px_1fr] items-center gap-1",
					children: [
						/* @__PURE__ */ jsx("span", {
							className: "text-[12px] text-muted-foreground",
							children: "Pattern"
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "grid grid-cols-[1fr_1fr] gap-1",
							children: [/* @__PURE__ */ jsx(BareInput, {
								label: "Pattern",
								mono: true,
								value: patternValue,
								placeholder: "^[A-Z]+$",
								onChange: (v) => setRule("pattern", v === "" ? void 0 : {
									rule: "pattern",
									value: v,
									...patternMessage !== void 0 ? { message: patternMessage } : {}
								}, "value")
							}), /* @__PURE__ */ jsx(BareInput, {
								label: "Pattern message",
								value: textDefault(patternMessage),
								placeholder: "Default message",
								onChange: (v) => pattern && setRule("pattern", withMessage({
									rule: "pattern",
									value: patternValue
								}, withTextDefault(patternMessage, v)), "message")
							})]
						}),
						pattern ? /* @__PURE__ */ jsx("div", {
							className: "col-start-2",
							children: /* @__PURE__ */ jsx(TextKeyInput, {
								label: "Pattern message",
								value: patternMessage,
								onChange: (t) => setRule("pattern", withMessage({
									rule: "pattern",
									value: patternValue
								}, t), "messageKey")
							})
						}) : null
					]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "flex gap-4",
					children: [flagRule("email", "Must be an email"), flagRule("url", "Must be a URL")]
				})
			] }) : null,
			isNumber ? /* @__PURE__ */ jsxs(Fragment, { children: [
				numberRule("min", "Minimum"),
				numberRule("max", "Maximum"),
				flagRule("integer", "Whole numbers only")
			] }) : null,
			others.length > 0 ? /* @__PURE__ */ jsx("div", {
				className: "flex flex-wrap gap-1",
				"aria-label": "Other rules (kept)",
				children: others.map((r, i) => /* @__PURE__ */ jsx(IconName, {
					label: "Kept as is; edit in the JSON",
					hint: true,
					children: /* @__PURE__ */ jsxs("span", {
						className: "inline-flex h-5 items-center gap-1 rounded bg-muted px-1.5 font-mono text-[11px] text-muted-foreground",
						children: [/* @__PURE__ */ jsx(Lock, {
							"aria-hidden": true,
							className: "size-3"
						}), r.rule]
					})
				}, i))
			}) : null
		]
	});
}
function RangeProps({ item }) {
	const { dispatch } = useBuilder();
	const props = item.node.props ?? {};
	const num = (k) => typeof props[k] === "number" ? String(props[k]) : "";
	const set = (k, v) => dispatch({
		type: "editField",
		id: item.id,
		mergeKey: `prop-${k}:${item.id}`,
		edit: (n) => {
			const next = { ...n.props };
			if (v.trim() === "" || !Number.isFinite(Number(v))) delete next[k];
			else next[k] = Number(v);
			return {
				...n,
				props: Object.keys(next).length === 0 ? void 0 : next
			};
		}
	});
	return /* @__PURE__ */ jsx(PanelSection, {
		title: "Range",
		children: /* @__PURE__ */ jsxs("div", {
			className: "grid grid-cols-3 gap-1",
			children: [
				/* @__PURE__ */ jsx(TextInput, {
					label: "Min",
					type: "number",
					value: num("min"),
					onChange: (v) => set("min", v)
				}),
				/* @__PURE__ */ jsx(TextInput, {
					label: "Max",
					type: "number",
					value: num("max"),
					onChange: (v) => set("max", v)
				}),
				/* @__PURE__ */ jsx(TextInput, {
					label: "Step",
					type: "number",
					value: num("step"),
					onChange: (v) => set("step", v)
				})
			]
		})
	});
}
function ContainerProperties({ item }) {
	const { dispatch } = useBuilder();
	const edit = (fn, key) => dispatch({
		type: "editContainer",
		id: item.id,
		edit: fn,
		mergeKey: key === void 0 ? void 0 : `${key}:${item.id}`
	});
	const condition = /* @__PURE__ */ jsx(PanelSection, {
		title: "Shown",
		children: /* @__PURE__ */ jsx(ConditionToggle, {
			label: "Shown",
			offLabel: "Always",
			value: item.node.visibleIf,
			onChange: (c, key) => edit((x) => x.kind === "section" ? {
				...x,
				node: {
					...x.node,
					visibleIf: c
				}
			} : {
				...x,
				node: {
					...x.node,
					visibleIf: c
				}
			}, key === void 0 ? void 0 : `visible-${key}`)
		})
	});
	if (item.kind === "section") {
		const cols = typeof item.node.cols === "number" ? item.node.cols : 1;
		return /* @__PURE__ */ jsxs("div", { children: [
			/* @__PURE__ */ jsx(Header, {
				icon: "$section",
				title: item.node.title === void 0 ? "Section" : textOf(item.node.title),
				sub: `Section · ${item.children.length} items`,
				id: item.id
			}),
			/* @__PURE__ */ jsx(ProblemList, { itemId: item.id }),
			/* @__PURE__ */ jsxs(PanelSection, {
				title: "Section",
				children: [
					/* @__PURE__ */ jsx(TextValueInput, {
						label: "Title",
						value: item.node.title,
						onChange: (t, part) => edit((x) => x.kind === "section" ? {
							...x,
							node: {
								...x.node,
								title: t
							}
						} : x, `title-${part}`)
					}),
					/* @__PURE__ */ jsx(TextValueInput, {
						label: "Description",
						multiline: true,
						value: item.node.description,
						onChange: (t, part) => edit((x) => x.kind === "section" ? {
							...x,
							node: {
								...x.node,
								description: t
							}
						} : x, `description-${part}`)
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex flex-col gap-1",
						children: [/* @__PURE__ */ jsx("span", {
							className: "text-[12px] text-muted-foreground",
							children: "Columns"
						}), /* @__PURE__ */ jsx(Segmented, {
							label: "Columns",
							value: String(cols),
							options: [
								"1",
								"2",
								"3",
								"4"
							].map((v) => ({
								value: v,
								label: v
							})),
							onChange: (v) => edit((x) => x.kind === "section" ? {
								...x,
								node: {
									...x.node,
									cols: Number(v)
								}
							} : x)
						})]
					})
				]
			}),
			condition
		] });
	}
	return /* @__PURE__ */ jsxs("div", { children: [
		/* @__PURE__ */ jsx(Header, {
			icon: "$step",
			title: item.node.label === void 0 ? item.node.id : textOf(item.node.label),
			sub: `Wizard step · ${item.children.length} items`,
			id: item.id
		}),
		/* @__PURE__ */ jsx(ProblemList, { itemId: item.id }),
		/* @__PURE__ */ jsxs(PanelSection, {
			title: "Step",
			children: [/* @__PURE__ */ jsx(TextValueInput, {
				label: "Label",
				value: item.node.label,
				onChange: (t, part) => edit((x) => x.kind === "step" ? {
					...x,
					node: {
						...x.node,
						label: t
					}
				} : x, `label-${part}`)
			}), /* @__PURE__ */ jsx(TextInput, {
				label: "Step id",
				mono: true,
				value: item.node.id,
				onChange: (v) => edit((x) => x.kind === "step" ? {
					...x,
					node: {
						...x.node,
						id: v.replace(/\s+/g, "")
					}
				} : x, "stepId")
			})]
		}),
		condition
	] });
}
function FormOverview() {
	const { doc, problems, dispatch } = useBuilder();
	const fields = allFields(doc);
	const steps = doc.items.filter((i) => i.kind === "step").length;
	return /* @__PURE__ */ jsxs("div", { children: [
		/* @__PURE__ */ jsx("div", {
			className: "flex h-10 items-center border-b px-3 text-[13px] font-medium",
			children: "Form"
		}),
		/* @__PURE__ */ jsx(PanelSection, {
			title: "Summary",
			children: /* @__PURE__ */ jsxs("dl", {
				className: "grid grid-cols-2 gap-x-3 gap-y-1 text-[12px]",
				children: [
					/* @__PURE__ */ jsx("dt", {
						className: "text-muted-foreground",
						children: "Fields"
					}),
					/* @__PURE__ */ jsx("dd", {
						className: "text-right tabular-nums",
						children: fields.length
					}),
					/* @__PURE__ */ jsx("dt", {
						className: "text-muted-foreground",
						children: "Required"
					}),
					/* @__PURE__ */ jsx("dd", {
						className: "text-right tabular-nums",
						children: fields.filter((f) => f.node.required !== void 0 && f.node.required !== false).length
					}),
					/* @__PURE__ */ jsx("dt", {
						className: "text-muted-foreground",
						children: "Conditional"
					}),
					/* @__PURE__ */ jsx("dd", {
						className: "text-right tabular-nums",
						children: fields.filter((f) => f.node.visibleIf !== void 0).length
					}),
					/* @__PURE__ */ jsx("dt", {
						className: "text-muted-foreground",
						children: "Layout"
					}),
					/* @__PURE__ */ jsx("dd", {
						className: "text-right",
						children: steps > 0 ? `Wizard · ${steps} steps` : "Single page"
					})
				]
			})
		}),
		/* @__PURE__ */ jsx(PanelSection, {
			title: `Problems${problems.length ? ` · ${problems.length}` : ""}`,
			children: problems.length === 0 ? /* @__PURE__ */ jsx("p", {
				className: "text-[12px] text-muted-foreground",
				children: "None. The form exports cleanly."
			}) : /* @__PURE__ */ jsx("ul", {
				className: "flex flex-col gap-0.5",
				children: problems.map((p, i) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("button", {
					type: "button",
					onClick: () => dispatch({
						type: "select",
						id: p.itemId
					}),
					className: "flex w-full items-start gap-1.5 rounded px-1 py-0.5 text-left text-[12px] text-amber-700 hover:bg-accent dark:text-amber-300",
					children: [/* @__PURE__ */ jsx(AlertTriangle, {
						"aria-hidden": true,
						className: "mt-0.5 size-3.5 shrink-0"
					}), p.message]
				}) }, i))
			})
		}),
		/* @__PURE__ */ jsx(PanelSection, {
			title: "Keys",
			children: /* @__PURE__ */ jsx("dl", {
				className: "grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-[12px]",
				children: [
					["⌘/Ctrl Z", "Undo"],
					["⌘/Ctrl ⇧ Z", "Redo"],
					["↑ ↓", "Select the previous / next item"],
					["⌘/Ctrl D", "Duplicate"],
					["Del", "Delete"],
					["Esc", "Clear the selection"]
				].map(([k, v]) => /* @__PURE__ */ jsxs("div", {
					className: "contents",
					children: [/* @__PURE__ */ jsx("dt", { children: /* @__PURE__ */ jsx("kbd", {
						className: "rounded border bg-muted px-1 font-mono text-[11px]",
						children: k
					}) }), /* @__PURE__ */ jsx("dd", {
						className: "text-muted-foreground",
						children: v
					})]
				}, k))
			})
		})
	] });
}
//#endregion
export { BuilderProperties };
