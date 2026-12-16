"use client";
import { sharedWord } from "../core/messages.js";
import { useMessages } from "../react/messages.js";
import { useField } from "../react/hooks.js";
import { ReadOnlyValue } from "./field-config.js";
import { labelSlotsOf, useResolvedHelp } from "./field-help.js";
import { FieldShell, ResultCount, describedBy } from "./field-shell.js";
import "./option-select.js";
import { fieldOptions } from "./field-options.js";
import { FieldOverlay, useOverlaySurface } from "./overlay.js";
import { TextField } from "./fields.js";
import { Children, isValidElement, useCallback, useId, useMemo, useRef, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { useUIDefaults } from "@kitora/ui/defaults";
import { Chip, Listbox } from "@kitora/collections/ui";
import { TruncatedText } from "@kitora/ui/truncate";
import { Input } from "@kitora/ui/input";
import { Checkbox } from "@kitora/ui/checkbox";
import { ChevronDown } from "lucide-react";
import { ChoiceCard, ChoiceCardDescription, ChoiceCardGroup, ChoiceCardIcon, ChoiceCardIndicator, ChoiceCardMeta, ChoiceCardSection, ChoiceCardTitle } from "@kitora/ui/choice-card";
import { SearchInput } from "@kitora/ui/search-input";
import { SegmentedControl, SegmentedControlItem } from "@kitora/ui/segmented-control";
//#region src/fields/choice.tsx
/** Root-anchored reference prefix of the expression language. */
const ROOT_REF = "/";
/** From this many options the multi-select shows a filter box and a "Select all" row. */
const MULTI_SELECT_LONG_LIST = 8;
/** Sheet heading when a multi-select has no label (the sheet needs an accessible name). */
/** Text of an option for read-only views and chips (a ReactNode label falls back to the value). */
const optionText = (o) => typeof o.label === "string" ? o.label : o.value;
const asList = (v) => Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
/** Selected values in option order (stable serialization), then any value no longer offered. */
function ordered(options, selected) {
	return [...options.map((o) => o.value).filter((v) => selected.includes(v)), ...selected.filter((v) => !options.some((o) => o.value === v))];
}
const labelsOf = (options, values) => values.map((v) => {
	const o = options.find((x) => x.value === v);
	return o ? optionText(o) : v;
}).join(", ");
/** Count rules as model validators (so the server enforces them too); `undefined` when there are none. */
function countRules(rules, min, max, messages, msg) {
	const extra = [];
	if (min !== void 0) extra.push({
		rule: "minItems",
		value: min,
		message: messages.min ?? msg.t("rule.count.atLeast", { n: min })
	});
	if (max !== void 0) extra.push({
		rule: "maxItems",
		value: max,
		message: messages.max ?? msg.t("rule.count.atMost", { n: max })
	});
	return extra.length ? [...rules ?? [], ...extra] : rules;
}
/** Popover height of the multi-select list in px (the sheet scrolls as a whole instead). */
const MULTI_SELECT_LIST_HEIGHT = 224;
/** A multi-select row on the phone sheet (h-9), the virtual window's row height there. */
const SHEET_ROW_HEIGHT = 36;
/** How long opening waits for the kit listbox to mark its tab stop (roving binds one render after mount). */
const TAB_STOP_WAIT_MS = 1e3;
/**
* Focus the listbox's tab stop (the roving active option) inside `root`. The
* kit's roving marks it with `tabindex="0"` one render after the list mounts,
* so this waits for that attribute when it is not there yet.
*/
function focusTabStop(root) {
	if (!root) return;
	const find = () => root.querySelector("[role=\"option\"][tabindex=\"0\"]");
	const now = find();
	if (now) {
		now.focus();
		return;
	}
	const watch = new MutationObserver(() => {
		const el = find();
		if (!el) return;
		watch.disconnect();
		el.focus();
	});
	watch.observe(root, {
		subtree: true,
		attributes: true,
		attributeFilter: ["tabindex"]
	});
	setTimeout(() => watch.disconnect(), TAB_STOP_WAIT_MS);
}
/**
* Many values from a static list. Chips in the trigger (each removable with
* its × button); the popup (a bottom sheet below `md`) is the collections
* kit's multiple-selection `Listbox`. Keys: ArrowDown/Enter/Space on the
* trigger opens; in the list ↑/↓/Home/End and typeahead move, Space/Enter
* toggle, Shift+↑/↓ extend, Ctrl/Cmd+A toggles all, Escape closes and returns
* focus to the trigger.
*/
function MultiSelectField({ name, options, max, searchable, ...rest }) {
	const msg = useMessages();
	const rules = countRules(rest.rules, void 0, max, {}, msg);
	const f = useField(name, fieldOptions({
		...rest,
		rules
	}, "multiSelect", {
		options,
		props: { max }
	}));
	const value = asList(f.value);
	const [open, setOpen] = useState(false);
	const surface = useOverlaySurface();
	const [query, setQuery] = useState("");
	const trigger = useRef(null);
	const list = useRef(null);
	const listId = useId();
	const long = searchable ?? options.length >= 8;
	const shown = useMemo(() => query ? options.filter((o) => optionText(o).toLowerCase().includes(query.toLowerCase())) : options, [options, query]);
	const atMax = max !== void 0 && value.length >= max;
	const isDisabled = (o) => o.disabled === true || atMax && !value.includes(o.value);
	const items = shown.map((o) => ({
		id: o.value,
		label: optionText(o),
		node: o.label,
		meta: o.meta,
		disabled: isDisabled(o)
	}));
	const off = rest.disabled || f.disabled;
	const toggle = (v) => {
		const next = value.includes(v) ? value.filter((x) => x !== v) : [...value, v];
		f.setValue(ordered(options, next));
	};
	const onListChange = (ids) => {
		const next = ordered(options, [...value.filter((v) => !shown.some((o) => o.value === v)), ...ids]);
		f.setValue(max === void 0 ? next : next.slice(0, max));
	};
	const pendingFocus = useRef(false);
	const listRef = useCallback((el) => {
		list.current = el;
		if (el && pendingFocus.current) {
			pendingFocus.current = false;
			focusTabStop(el);
		}
	}, []);
	const openList = () => {
		pendingFocus.current = surface === "popover";
		setOpen(true);
	};
	const close = () => {
		setOpen(false);
		setQuery("");
		trigger.current?.focus();
	};
	const allShownSelected = shown.length > 0 && shown.every((o) => value.includes(o.value) || o.disabled);
	const selectAll = () => {
		const vals = shown.filter((o) => !o.disabled).map((o) => o.value);
		const next = allShownSelected ? value.filter((v) => !vals.includes(v)) : [...value, ...vals.filter((v) => !value.includes(v))];
		f.setValue(ordered(options, max === void 0 ? next : next.slice(0, max)));
	};
	return /* @__PURE__ */ jsx(FieldShell, {
		hidden: !f.active,
		readOnly: f.readOnly,
		htmlFor: f.id,
		error: f.error,
		warning: f.warning,
		validating: f.validating,
		label: rest.label,
		...labelSlotsOf(rest),
		description: rest.description,
		required: f.required,
		span: rest.span,
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: value.length ? labelsOf(options, value) : void 0 }),
		submitAs: {
			name: f.name,
			value
		},
		children: /* @__PURE__ */ jsxs("div", {
			className: "relative",
			onBlur: (e) => {
				if (surface === "popover" && open && !e.currentTarget.contains(e.relatedTarget)) {
					setOpen(false);
					setQuery("");
				}
			},
			children: [/* @__PURE__ */ jsxs("div", {
				className: cn("flex min-h-7 flex-wrap items-center gap-1 rounded-[var(--dk-input-radius,calc(var(--radius)*0.75))] border border-input px-1.5 py-0.5 text-[13px]", f.error && "border-destructive", off && "opacity-50"),
				children: [value.map((v) => {
					const o = options.find((x) => x.value === v);
					const text = o ? optionText(o) : v;
					return /* @__PURE__ */ jsx(Chip, {
						removeLabel: msg.t("action.removeItem", { name: text }),
						onRemove: off ? void 0 : () => toggle(v),
						children: text
					}, v);
				}), /* @__PURE__ */ jsxs("button", {
					ref: trigger,
					id: f.id,
					type: "button",
					"aria-labelledby": f.labelledBy,
					"aria-haspopup": "listbox",
					"aria-expanded": open,
					"aria-controls": open ? listId : void 0,
					"data-invalid": f.error ? "" : void 0,
					"aria-describedby": describedBy(f.id, f.error, rest.description),
					disabled: off,
					className: "ms-auto inline-flex h-6 min-w-0 flex-1 items-center justify-between gap-1 px-1 text-start text-[13px] text-muted-foreground outline-none",
					onClick: () => open ? close() : openList(),
					onKeyDown: (e) => {
						if (!open && (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ")) {
							e.preventDefault();
							openList();
						}
					},
					onBlur: f.onBlur,
					onFocus: f.onFocus,
					children: [/* @__PURE__ */ jsx(TruncatedText, { children: value.length ? msg.t("picker.selectedCount", { n: value.length }) : rest.placeholder ?? msg.t("picker.choose") }), /* @__PURE__ */ jsx(ChevronDown, { className: "size-3.5 shrink-0" })]
				})]
			}), /* @__PURE__ */ jsxs(FieldOverlay, {
				surface,
				open,
				onOpenChange: (next) => next ? openList() : close(),
				title: rest.label ?? msg.t("picker.chooseOptions"),
				initialFocus: list,
				popover: (body) => /* @__PURE__ */ jsx("div", {
					className: "absolute z-50 mt-1 w-full rounded-[var(--dk-menu-radius,calc(var(--radius)*1.25))] border border-border bg-[color:var(--dk-menu-bg,var(--popover))] [backdrop-filter:var(--dk-menu-filter,none)] p-1 text-[13px] shadow-md",
					children: body
				}),
				children: [
					long ? /* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-2 border-b border-border pb-1",
						children: [/* @__PURE__ */ jsx(Input, {
							"aria-label": msg.t("picker.filterLabel"),
							value: query,
							placeholder: msg.t("picker.filter"),
							className: "h-7",
							onChange: (e) => setQuery(e.target.value),
							onKeyDown: (e) => {
								if (e.key === "ArrowDown") {
									e.preventDefault();
									focusTabStop(list.current);
								} else if (e.key === "Escape") close();
							}
						}), /* @__PURE__ */ jsx("button", {
							type: "button",
							className: "shrink-0 rounded px-1.5 py-1 text-xs hover:bg-accent",
							onClick: selectAll,
							children: msg.t(allShownSelected ? "picker.clearAll" : "picker.selectAll")
						})]
					}) : null,
					/* @__PURE__ */ jsx("div", {
						ref: listRef,
						role: "group",
						tabIndex: -1,
						className: "outline-none",
						onFocus: (e) => {
							if (e.target === e.currentTarget) focusTabStop(e.currentTarget);
						},
						onKeyDown: (e) => {
							if (e.key === "Escape") {
								e.preventDefault();
								close();
							} else if (e.key === "Tab") close();
						},
						children: /* @__PURE__ */ jsx(Listbox, {
							id: listId,
							items,
							selectionMode: "multiple",
							value: value.filter((v) => shown.some((o) => o.value === v)),
							onChange: onListChange,
							"aria-labelledby": f.id,
							height: MULTI_SELECT_LIST_HEIGHT,
							virtual: shown.length >= 100,
							rowHeight: surface === "sheet" ? SHEET_ROW_HEIGHT : void 0,
							emptyText: msg.t("picker.noMatches"),
							className: "border-0 bg-transparent p-0",
							style: surface === "sheet" ? { maxHeight: shown.length >= 100 ? "60vh" : "none" } : void 0,
							classNames: surface === "sheet" ? { option: shown.length >= 100 ? "h-9" : "h-auto min-h-9 py-2" } : void 0,
							renderItem: (item) => /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("span", {
								className: "min-w-0 flex-1",
								children: item.node
							}), item.meta ? /* @__PURE__ */ jsx("span", {
								className: "text-xs text-muted-foreground",
								children: item.meta
							}) : null] })
						})
					}),
					max !== void 0 ? /* @__PURE__ */ jsxs("p", {
						className: "px-2 pt-1 text-[11px] tabular-nums text-muted-foreground",
						children: [
							value.length,
							" / ",
							max
						]
					}) : null
				]
			})]
		})
	});
}
/** Default value an "Other" checkbox adds to the list. */
const OTHER_VALUE = "other";
/**
* Many values as checkboxes inside a `<fieldset>`/`<legend>`. Each box is a
* native-labelled checkbox; Tab moves between them, Space toggles.
*/
function CheckboxGroupField({ name, options, min, max, minMessage, maxMessage, other, inline, ...rest }) {
	const msg = useMessages();
	const rules = countRules(rest.rules, min, max, {
		min: minMessage,
		max: maxMessage
	}, msg);
	const otherValue = other?.value ?? "other";
	const all = other ? [...options, {
		value: otherValue,
		label: other.label ?? msg.t("choice.other")
	}] : options;
	const f = useField(name, fieldOptions({
		...rest,
		rules
	}, "checkboxGroup", {
		options: all,
		props: {
			min,
			max
		}
	}));
	const value = asList(f.value);
	const atMax = max !== void 0 && value.length >= max;
	const off = rest.disabled || f.disabled;
	const otherOn = { in: [otherValue, { var: `${ROOT_REF}${f.name}` }] };
	const toggle = (v, on) => {
		const next = on ? [...value.filter((x) => x !== v), v] : value.filter((x) => x !== v);
		f.setValue(ordered(all, next));
	};
	return /* @__PURE__ */ jsx(FieldShell, {
		group: true,
		hidden: !f.active,
		readOnly: f.readOnly,
		htmlFor: f.id,
		error: f.error,
		warning: f.warning,
		validating: f.validating,
		label: rest.label,
		...labelSlotsOf(rest),
		description: rest.description,
		required: f.required,
		span: rest.span,
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: value.length ? labelsOf(all, value) : void 0 }),
		submitAs: {
			name: f.name,
			value
		},
		children: /* @__PURE__ */ jsxs("div", {
			className: cn("flex gap-x-4 gap-y-1.5", inline ? "flex-row flex-wrap" : "flex-col"),
			onBlur: f.onBlur,
			children: [all.map((o) => {
				const checked = value.includes(o.value);
				const id = `${f.id}-${o.value}`;
				return /* @__PURE__ */ jsxs("div", {
					className: "flex items-start gap-2 text-[13px]",
					children: [/* @__PURE__ */ jsx(Checkbox, {
						id,
						"aria-labelledby": `${id}-label`,
						checked,
						disabled: off || o.disabled || atMax && !checked,
						onCheckedChange: (c) => toggle(o.value, c),
						className: "mt-0.5"
					}), /* @__PURE__ */ jsxs("span", {
						className: "flex flex-col",
						children: [/* @__PURE__ */ jsx("label", {
							id: `${id}-label`,
							htmlFor: id,
							children: o.label
						}), o.description ? /* @__PURE__ */ jsx("span", {
							className: "text-xs text-muted-foreground",
							children: o.description
						}) : null]
					})]
				}, o.value);
			}), other ? /* @__PURE__ */ jsx(TextField, {
				name: other.name,
				label: other.label ?? msg.t("choice.other"),
				placeholder: other.placeholder ?? msg.t("choice.otherPlaceholder"),
				visibleIf: otherOn,
				required: otherOn
			}) : null]
		})
	});
}
/**
* An option's help beside its card, through the same render hooks as a field's help (field, form, app), always as a
* popover: inline help has no room inside a card, and the card itself cannot hold it.
*/
function OptionHelp({ name, option }) {
	return useResolvedHelp({
		name,
		label: optionText(option),
		help: option.help,
		helpDisplay: "popover"
	}).node;
}
/** The cards of one option list: icon, title, meta, description and the indicator, as `@kitora/ui`'s ChoiceCard parts; an option's `help` sits beside its card. */
function OptionCards({ name, options }) {
	return options.map((o) => /* @__PURE__ */ jsxs(ChoiceCard, {
		value: o.value,
		disabled: o.disabled,
		help: o.help ? /* @__PURE__ */ jsx(OptionHelp, {
			name,
			option: {
				...o,
				help: o.help
			}
		}) : void 0,
		children: [
			o.icon ? /* @__PURE__ */ jsx(ChoiceCardIcon, { children: o.icon }) : null,
			/* @__PURE__ */ jsx(ChoiceCardTitle, { children: o.label }),
			o.meta ? /* @__PURE__ */ jsx(ChoiceCardMeta, { children: o.meta }) : null,
			o.description ? /* @__PURE__ */ jsx(ChoiceCardDescription, { children: o.description }) : null,
			/* @__PURE__ */ jsx(ChoiceCardIndicator, {})
		]
	}, o.value));
}
/** Consecutive options of one `group` as one block; an option with no group is a block of its own kind (no heading). */
function choiceBlocks(options) {
	return options.reduce((acc, o) => {
		const last = acc[acc.length - 1];
		if (last && last.group === o.group) last.options.push(o);
		else acc.push({
			group: o.group,
			options: [o]
		});
		return acc;
	}, []);
}
/** The plain text of a label or description, for the filter (strings and numbers, through elements' children). */
function nodeText(node) {
	if (typeof node === "string" || typeof node === "number") return String(node);
	if (Array.isArray(node)) return node.map(nodeText).join(" ");
	if (isValidElement(node)) return Children.toArray(node.props.children).map(nodeText).join(" ");
	return "";
}
/** Whether an option matches a filter query (lower-cased, trimmed): its label, description or group. */
function choiceMatches(o, query) {
	if (query === "") return true;
	return [
		nodeText(o.label),
		nodeText(o.description),
		o.group ?? ""
	].some((t) => t.toLowerCase().includes(query));
}
/**
* The cards fields' filter: the query, and the options to show. A selected option the query does not match stays shown
* (in its place), so the choice never disappears from view and a radio card keeps posting its value; `matched` counts
* only the real matches, for the result line and the empty line.
*/
function useCardsFilter(options, selected, searchable) {
	const enabled = searchable ?? options.length >= 8;
	const [query, setQuery] = useState("");
	const q = enabled ? query.trim().toLowerCase() : "";
	const matched = q === "" ? options.length : options.filter((o) => choiceMatches(o, q)).length;
	const shown = q === "" ? options : options.filter((o) => choiceMatches(o, q) || selected.includes(o.value));
	return {
		enabled,
		query,
		setQuery,
		filtering: q !== "",
		matched,
		shown
	};
}
/** The filter box (a search input with its clear button), the spoken result count and the empty line. */
function CardsFilter({ filter, controls }) {
	const msg = useMessages();
	const ui = useUIDefaults("searchInput").labels;
	if (!filter.enabled) return null;
	return /* @__PURE__ */ jsxs("div", {
		className: "mb-2 flex flex-col gap-1.5",
		children: [
			/* @__PURE__ */ jsx(SearchInput, {
				"aria-label": msg.t("picker.filterLabel"),
				"aria-controls": controls,
				placeholder: msg.t("picker.filter"),
				value: filter.query,
				onValueChange: filter.setQuery,
				labels: { clear: sharedWord(msg, "picker.clearFilter", ui?.clear) },
				containerClassName: "max-w-sm"
			}),
			filter.filtering ? /* @__PURE__ */ jsx(ResultCount, { count: filter.matched }) : null,
			filter.filtering && filter.matched === 0 ? /* @__PURE__ */ jsx("p", {
				className: "text-[12px] text-muted-foreground",
				"data-cards-empty": "",
				children: msg.t("picker.noMatches")
			}) : null
		]
	});
}
/** The cards, flat in the group's grid, or under their group headings (each a `ChoiceCardSection` with the columns). */
function CardBlocks({ name, options, columns }) {
	const blocks = choiceBlocks(options);
	if (!blocks.some((b) => b.group !== void 0)) return /* @__PURE__ */ jsx(OptionCards, {
		name,
		options
	});
	return blocks.map((b, i) => b.group === void 0 ? /* @__PURE__ */ jsx(ChoiceCardSection, {
		columns,
		children: /* @__PURE__ */ jsx(OptionCards, {
			name,
			options: b.options
		})
	}, `_${i}`) : /* @__PURE__ */ jsx(ChoiceCardSection, {
		heading: b.group,
		columns,
		children: /* @__PURE__ */ jsx(OptionCards, {
			name,
			options: b.options
		})
	}, `${b.group}-${i}`));
}
const isGrouped = (options) => options.some((o) => o.group !== void 0);
/**
* One value from rich option cards (title, description, meta such as a price, icon), drawn by `@kitora/ui`'s
* `ChoiceCardGroup type="radio"`: the primitives' radio group gives the keys (one tab stop, arrows move and select,
* disabled cards skipped, RTL flips ← →) and posts the value itself, so the shell does not post it again.
*/
function RadioCardsField({ name, options, columns = 3, searchable, descriptionLines, ...rest }) {
	const f = useField(name, fieldOptions(rest, "radioCards", {
		options,
		props: descriptionLines === void 0 ? { columns } : {
			columns,
			descriptionLines
		}
	}));
	const selected = options.find((o) => o.value === f.value);
	const filter = useCardsFilter(options, typeof f.value === "string" ? [f.value] : [], searchable);
	const cardsId = `${f.id}-cards`;
	return /* @__PURE__ */ jsxs(FieldShell, {
		group: true,
		hidden: !f.active,
		readOnly: f.readOnly,
		htmlFor: f.id,
		error: f.error,
		warning: f.warning,
		validating: f.validating,
		label: rest.label,
		...labelSlotsOf(rest),
		description: rest.description,
		required: f.required,
		span: rest.span,
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: selected ? optionText(selected) : void 0 }),
		submitAs: {
			name: f.name,
			value: f.value,
			native: true
		},
		children: [/* @__PURE__ */ jsx(CardsFilter, {
			filter,
			controls: cardsId
		}), /* @__PURE__ */ jsx(ChoiceCardGroup, {
			id: cardsId,
			type: "radio",
			name: f.name,
			columns: isGrouped(options) ? 1 : columns,
			descriptionLines,
			value: typeof f.value === "string" ? f.value : "",
			onValueChange: (next) => f.setValue(next),
			disabled: rest.disabled === true || f.disabled,
			"aria-labelledby": f.labelledBy ?? `${f.id}-legend`,
			"aria-invalid": f.error ? true : void 0,
			"aria-required": f.required || void 0,
			onBlur: f.onBlur,
			onFocus: f.onFocus,
			children: /* @__PURE__ */ jsx(CardBlocks, {
				name: f.name,
				options: filter.shown,
				columns
			})
		})]
	});
}
/**
* Several values from rich option cards: `@kitora/ui`'s `ChoiceCardGroup type="checkbox"` (every card a tab stop,
* Space toggles). The value is `string[]` in option order; the shell posts it as `name.0`, `name.1`, like
* `CheckboxGroupField`, so the cards carry no `name` of their own.
*/
function CheckboxCardsField({ name, options, columns = 3, searchable, descriptionLines, ...rest }) {
	const f = useField(name, fieldOptions(rest, "checkboxCards", {
		options,
		props: descriptionLines === void 0 ? { columns } : {
			columns,
			descriptionLines
		}
	}));
	const values = Array.isArray(f.value) ? f.value : [];
	const filter = useCardsFilter(options, values, searchable);
	const cardsId = `${f.id}-cards`;
	return /* @__PURE__ */ jsxs(FieldShell, {
		group: true,
		hidden: !f.active,
		readOnly: f.readOnly,
		htmlFor: f.id,
		error: f.error,
		warning: f.warning,
		validating: f.validating,
		label: rest.label,
		...labelSlotsOf(rest),
		description: rest.description,
		required: f.required,
		span: rest.span,
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: values.length ? labelsOf(options, values) : void 0 }),
		submitAs: {
			name: f.name,
			value: values
		},
		children: [/* @__PURE__ */ jsx(CardsFilter, {
			filter,
			controls: cardsId
		}), /* @__PURE__ */ jsx(ChoiceCardGroup, {
			id: cardsId,
			type: "checkbox",
			columns: isGrouped(options) ? 1 : columns,
			descriptionLines,
			value: values,
			onValueChange: (next) => f.setValue(ordered(options, next)),
			disabled: rest.disabled === true || f.disabled,
			role: "none",
			onBlur: f.onBlur,
			onFocus: f.onFocus,
			children: /* @__PURE__ */ jsx(CardBlocks, {
				name: f.name,
				options: filter.shown,
				columns
			})
		})]
	});
}
/** Segmented controls are for 2–5 options; more belong in a select or radio cards. */
const SEGMENTED_MAX_OPTIONS = 5;
/** Names already warned about (dev hint printed once per field name, not per render). */
const warnedSegmented = /* @__PURE__ */ new Set();
const SEGMENTED_ROOT_CLASSES = "inline-flex w-fit items-stretch gap-0 rounded-[var(--dk-input-radius,calc(var(--radius)*0.75))] border border-input bg-muted/40 p-0.5";
const SEGMENTED_ITEM_CLASSES = "h-auto cursor-pointer rounded-[max(0px,calc(var(--dk-input-radius,calc(var(--radius)*0.75))_-_2px))]! px-2.5! py-1 text-xs font-medium text-muted-foreground outline-none transition-colors hover:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-auto data-disabled:cursor-not-allowed data-disabled:opacity-50 [&_svg:not([class*='size-'])]:size-auto";
/**
* One value from 2–5 options as a segmented control: @kitora/ui's SegmentedControl with radio semantics (the
* primitive RadioGroup: one tab stop, arrows and Home/End move AND select, Space selects the focused option).
*/
function SegmentedField({ name, options, ...rest }) {
	const f = useField(name, fieldOptions(rest, "segmented", { options }));
	if (options.length > 5 && !warnedSegmented.has(name)) {
		warnedSegmented.add(name);
		console.warn(`[form-fields] SegmentedField "${name}" has ${options.length} options; use RadioCards or Select above 5`);
	}
	const selected = options.find((o) => o.value === f.value);
	return /* @__PURE__ */ jsx(FieldShell, {
		group: true,
		hidden: !f.active,
		readOnly: f.readOnly,
		htmlFor: f.id,
		error: f.error,
		warning: f.warning,
		validating: f.validating,
		label: rest.label,
		...labelSlotsOf(rest),
		description: rest.description,
		required: f.required,
		span: rest.span,
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: selected ? optionText(selected) : void 0 }),
		submitAs: {
			name: f.name,
			value: f.value
		},
		children: /* @__PURE__ */ jsx(SegmentedControl, {
			semantics: "radio",
			value: f.value ?? "",
			onValueChange: (v) => f.setValue(v),
			disabled: rest.disabled === true || f.disabled,
			"aria-labelledby": f.labelledBy ?? `${f.id}-legend`,
			"aria-invalid": f.error ? true : void 0,
			"aria-required": f.required || void 0,
			onBlur: f.onBlur,
			className: SEGMENTED_ROOT_CLASSES,
			children: options.map((o) => /* @__PURE__ */ jsx(SegmentedControlItem, {
				value: o.value,
				disabled: o.disabled,
				onFocus: f.onFocus,
				className: SEGMENTED_ITEM_CLASSES,
				children: /* @__PURE__ */ jsxs("span", {
					className: "inline-flex items-center gap-1",
					children: [o.icon, o.label]
				})
			}, o.value))
		})
	});
}
//#endregion
export { CheckboxCardsField, CheckboxGroupField, MULTI_SELECT_LONG_LIST, MultiSelectField, OTHER_VALUE, RadioCardsField, SEGMENTED_MAX_OPTIONS, SegmentedField, choiceBlocks, choiceMatches };
