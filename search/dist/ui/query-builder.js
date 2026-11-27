"use client";
import { OPERATORS_BY_TYPE, OPERATOR_META, addChild, countActive, createGroup, createRule, depthOf, parseQuery, removeNode, setRuleField, setRuleOperator, toJson, updateNode } from "../core/query.js";
import { useControllableState } from "../react/use-controllable.js";
import { MiniSelect } from "./parts.js";
import { TrashIcon } from "./icons.js";
import { useState } from "react";
import { ChevronDownIcon, PlusIcon } from "@kitora/collections";
import { cn } from "@kitora/ui/utils";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Button } from "@kitora/ui/button";
import { Checkbox } from "@kitora/ui/checkbox";
import { Input } from "@kitora/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@kitora/ui/popover";
import { Textarea } from "@kitora/ui/textarea";
//#region src/ui/query-builder.tsx
/** The compact (h-7, 13px) size every value editor shares; `@kitora/ui`'s Input defaults to h-8 / 14px. */
const inputClass = "h-7 min-w-0 rounded-md px-2 text-[13px] md:text-[13px]";
function PickList({ field, value, onChange }) {
	const options = field.options ?? [];
	const labels = value.map((v) => options.find((o) => o.value === v)?.label ?? v);
	return /* @__PURE__ */ jsxs(Popover, { children: [/* @__PURE__ */ jsxs(PopoverTrigger, {
		"aria-label": `${field.label} values`,
		className: cn(inputClass, "inline-flex w-48 items-center gap-1 rounded-md border border-input bg-background text-left outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"),
		children: [
			/* @__PURE__ */ jsx("span", {
				className: cn("min-w-0 flex-1 truncate", labels.length === 0 && "text-muted-foreground"),
				children: labels.length ? labels.join(", ") : "Choose…"
			}),
			labels.length > 1 ? /* @__PURE__ */ jsx("span", {
				className: "rounded bg-muted px-1 text-[11px] tabular-nums",
				children: labels.length
			}) : null,
			/* @__PURE__ */ jsx(ChevronDownIcon, { className: "size-3 shrink-0 text-muted-foreground" })
		]
	}), /* @__PURE__ */ jsx(PopoverContent, {
		align: "start",
		className: "w-52 gap-0 p-1",
		children: options.map((option) => {
			const checked = value.includes(option.value);
			return /* @__PURE__ */ jsxs("label", {
				className: "flex h-7 cursor-pointer items-center gap-2 rounded px-1.5 text-[13px] hover:bg-muted",
				children: [/* @__PURE__ */ jsx(Checkbox, {
					checked,
					onCheckedChange: () => onChange(checked ? value.filter((v) => v !== option.value) : [...value, option.value]),
					className: "size-3.5"
				}), option.label]
			}, option.value);
		})
	})] });
}
function ValueEditor({ field, rule, onChange }) {
	const arity = OPERATOR_META[rule.operator].arity;
	const inputType = field.type === "number" ? "number" : field.type === "date" ? "date" : "text";
	if (arity === "none") return null;
	if (arity === "many") return /* @__PURE__ */ jsx(PickList, {
		field,
		value: Array.isArray(rule.value) ? rule.value : [],
		onChange
	});
	if (arity === "two") {
		const [from = "", to = ""] = Array.isArray(rule.value) ? rule.value : [];
		return /* @__PURE__ */ jsxs("span", {
			className: "inline-flex items-center gap-1",
			children: [
				/* @__PURE__ */ jsx(Input, {
					type: inputType,
					"aria-label": `${field.label} from`,
					value: from,
					onChange: (e) => onChange([e.target.value, to]),
					className: cn(inputClass, "w-28")
				}),
				/* @__PURE__ */ jsx("span", {
					className: "text-[12px] text-muted-foreground",
					children: "and"
				}),
				/* @__PURE__ */ jsx(Input, {
					type: inputType,
					"aria-label": `${field.label} to`,
					value: to,
					onChange: (e) => onChange([from, e.target.value]),
					className: cn(inputClass, "w-28")
				})
			]
		});
	}
	const one = typeof rule.value === "string" ? rule.value : "";
	if (field.type === "select") return /* @__PURE__ */ jsx(MiniSelect, {
		label: `${field.label} value`,
		value: one,
		placeholder: "Choose…",
		options: field.options ?? [],
		onChange,
		className: "w-40"
	});
	return /* @__PURE__ */ jsx(Input, {
		type: inputType,
		"aria-label": `${field.label} value`,
		placeholder: "Value",
		value: one,
		onChange: (e) => onChange(e.target.value),
		className: cn(inputClass, inputType === "text" ? "w-44" : "w-32")
	});
}
function RuleRow({ rule, fields, root, onChange }) {
	const field = fields.find((f) => f.id === rule.field);
	const edit = (next) => onChange(updateNode(root, rule.id, (node) => node.kind === "rule" ? next(node) : node));
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-wrap items-center gap-1.5",
		"data-rule": rule.id,
		children: [
			/* @__PURE__ */ jsx(MiniSelect, {
				label: "Field",
				value: rule.field,
				options: fields.map((f) => ({
					value: f.id,
					label: f.label
				})),
				onChange: (id) => {
					const next = fields.find((f) => f.id === id);
					if (next) edit((r) => setRuleField(r, next, field));
				},
				className: "w-36"
			}),
			field ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(MiniSelect, {
				label: "Operator",
				value: rule.operator,
				options: OPERATORS_BY_TYPE[field.type].map((op) => ({
					value: op,
					label: OPERATOR_META[op].label
				})),
				onChange: (op) => {
					const operator = OPERATORS_BY_TYPE[field.type].find((o) => o === op);
					if (operator) edit((r) => setRuleOperator(r, operator));
				},
				className: "w-36"
			}), /* @__PURE__ */ jsx(ValueEditor, {
				field,
				rule,
				onChange: (value) => edit((r) => ({
					...r,
					value
				}))
			})] }) : /* @__PURE__ */ jsx("span", {
				className: "text-[12px] text-destructive",
				children: "Unknown field"
			}),
			/* @__PURE__ */ jsx(Button, {
				type: "button",
				variant: "ghost",
				size: "icon-sm",
				"aria-label": "Remove condition",
				onClick: () => onChange(removeNode(root, rule.id)),
				className: "ml-auto text-muted-foreground hover:text-destructive",
				children: /* @__PURE__ */ jsx(TrashIcon, { className: "size-3.5" })
			})
		]
	});
}
function GroupBox({ group, depth, ...props }) {
	const { fields, root, onChange, maxDepth } = props;
	const isRoot = group.id === root.id;
	const setGroup = (next) => onChange(updateNode(root, group.id, (node) => node.kind === "group" ? {
		...node,
		...next
	} : node));
	const firstField = fields[0];
	const lead = (index) => {
		if (index === 0) return /* @__PURE__ */ jsx("span", {
			className: "px-1 text-muted-foreground",
			children: "Where"
		});
		if (index === 1) return /* @__PURE__ */ jsxs(Button, {
			type: "button",
			variant: "outline",
			size: "sm",
			"aria-label": `Match ${group.combinator === "and" ? "all" : "any"}; switch to ${group.combinator === "and" ? "any (OR)" : "all (AND)"}`,
			onClick: () => setGroup({ combinator: group.combinator === "and" ? "or" : "and" }),
			className: "w-full justify-between px-1.5 font-medium uppercase",
			children: [group.combinator, /* @__PURE__ */ jsx(ChevronDownIcon, { className: "size-3 text-muted-foreground" })]
		});
		return /* @__PURE__ */ jsx("span", {
			className: "px-1 text-muted-foreground uppercase",
			children: group.combinator
		});
	};
	return /* @__PURE__ */ jsxs("div", {
		role: "group",
		"aria-label": isRoot ? "Query" : `Group of ${group.children.length}`,
		className: cn("space-y-1.5 rounded-lg text-[13px]", !isRoot && "border bg-muted/30 p-2", isRoot && "space-y-2"),
		children: [
			group.children.length === 0 ? /* @__PURE__ */ jsx("p", {
				className: "px-1 py-1 text-muted-foreground",
				children: isRoot ? "No conditions: every row matches." : "Empty group: add a condition."
			}) : null,
			group.children.map((child, index) => /* @__PURE__ */ jsxs("div", {
				className: "flex items-start gap-1.5",
				children: [/* @__PURE__ */ jsx("div", {
					className: "flex h-7 w-16 shrink-0 items-center text-[12px]",
					children: lead(index)
				}), /* @__PURE__ */ jsx("div", {
					className: "min-w-0 flex-1",
					children: child.kind === "rule" ? /* @__PURE__ */ jsx(RuleRow, {
						rule: child,
						...props
					}) : /* @__PURE__ */ jsx(GroupBox, {
						group: child,
						depth: depth + 1,
						...props
					})
				})]
			}, child.id)),
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap items-center gap-1 pl-[70px]",
				children: [
					firstField ? /* @__PURE__ */ jsxs(Button, {
						type: "button",
						size: "xs",
						variant: "ghost",
						className: "text-muted-foreground",
						onClick: () => onChange(addChild(root, group.id, createRule(firstField))),
						children: [/* @__PURE__ */ jsx(PlusIcon, { className: "size-3" }), " Condition"]
					}) : null,
					depth < maxDepth && firstField ? /* @__PURE__ */ jsxs(Button, {
						type: "button",
						size: "xs",
						variant: "ghost",
						className: "text-muted-foreground",
						onClick: () => onChange(addChild(root, group.id, createGroup([createRule(firstField)], group.combinator === "and" ? "or" : "and"))),
						children: [/* @__PURE__ */ jsx(PlusIcon, { className: "size-3" }), " Group"]
					}) : null,
					/* @__PURE__ */ jsxs("label", {
						className: "ml-1 inline-flex h-6 cursor-pointer items-center gap-1.5 text-[12px] text-muted-foreground",
						children: [/* @__PURE__ */ jsx(Checkbox, {
							checked: group.not,
							onCheckedChange: (checked) => setGroup({ not: checked === true }),
							className: "size-3.5"
						}), "Negate (NOT)"]
					}),
					!isRoot ? /* @__PURE__ */ jsxs(Button, {
						type: "button",
						size: "xs",
						variant: "ghost",
						className: "ml-auto text-muted-foreground hover:text-destructive",
						onClick: () => onChange(removeNode(root, group.id)),
						children: [/* @__PURE__ */ jsx(TrashIcon, {}), " Remove group"]
					}) : null
				]
			})
		]
	});
}
const emptyQuery = () => createGroup();
/** The builder. Controlled (`value` + `onChange`) or uncontrolled (`defaultValue`, changes still reported). */
function QueryBuilder({ fields, value: valueProp, defaultValue, onChange, maxDepth = 3, className }) {
	const [value, setValue] = useControllableState(valueProp, defaultValue ?? emptyQuery, onChange);
	return /* @__PURE__ */ jsx("div", {
		"data-query-builder": "",
		className: cn("text-[13px]", className),
		children: /* @__PURE__ */ jsx(GroupBox, {
			group: value,
			depth: 1,
			fields,
			root: value,
			onChange: setValue,
			maxDepth
		})
	});
}
/** "3 conditions · depth 2" summary for a toolbar. */
function querySummary(value, fields) {
	const active = countActive(value, fields);
	return `${active} active condition${active === 1 ? "" : "s"} · depth ${depthOf(value)}`;
}
/** The tree as editable JSON. Apply parses and validates against `fields`; errors list with their paths. */
function QueryJsonEditor({ fields, value, onChange, className }) {
	const current = JSON.stringify(toJson(value), null, 2);
	const [draft, setDraft] = useState(null);
	const [errors, setErrors] = useState([]);
	const text = draft ?? current;
	const apply = () => {
		const result = parseQuery(text, fields);
		if (result.ok) {
			onChange(result.query);
			setDraft(null);
			setErrors([]);
		} else setErrors(result.errors);
	};
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex flex-col gap-1.5 text-[13px]", className),
		children: [
			/* @__PURE__ */ jsx(Textarea, {
				"aria-label": "Query JSON",
				spellCheck: false,
				value: text,
				onChange: (e) => setDraft(e.target.value),
				onKeyDown: (e) => {
					if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
						e.preventDefault();
						apply();
					}
				},
				className: "min-h-48 flex-1 resize-y bg-muted/30 p-2 font-mono text-[12px] leading-snug md:text-[12px] [field-sizing:fixed]"
			}),
			errors.length > 0 ? /* @__PURE__ */ jsx("ul", {
				role: "alert",
				className: "space-y-0.5 rounded-md bg-destructive/10 px-2 py-1.5 font-mono text-[11px] text-destructive",
				children: errors.map((error) => /* @__PURE__ */ jsx("li", { children: error }, error))
			}) : null,
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-1.5",
				children: [
					/* @__PURE__ */ jsx(Button, {
						type: "button",
						size: "xs",
						onClick: apply,
						disabled: draft === null,
						children: "Apply JSON"
					}),
					/* @__PURE__ */ jsx(Button, {
						type: "button",
						size: "xs",
						variant: "ghost",
						onClick: () => {
							setDraft(null);
							setErrors([]);
						},
						disabled: draft === null,
						children: "Reset"
					}),
					/* @__PURE__ */ jsx("span", {
						className: "ml-auto text-[11px] text-muted-foreground",
						children: "⌘↵ applies"
					})
				]
			})
		]
	});
}
//#endregion
export { QueryBuilder, QueryJsonEditor, querySummary };
