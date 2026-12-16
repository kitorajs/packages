"use client";
import { cn } from "./utils.js";
import { checkboxControlClassName, checkboxIndicatorClassName, radioControlClassName, radioDotClassName, radioIndicatorClassName } from "./choice-styles.js";
import { Checkbox, CheckboxGroup, Radio, RadioGroup, useIsoLayoutEffect } from "@kitora/primitives/react";
import * as React from "react";
import { CheckIcon } from "lucide-react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/choice-card.tsx
/** Literal Tailwind classes per column count (Tailwind needs whole class names); one column under `sm`. */
const CHOICE_CARD_COLUMNS = {
	1: "grid-cols-1",
	2: "grid-cols-1 sm:grid-cols-2",
	3: "grid-cols-1 sm:grid-cols-3",
	4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
};
const GroupContext = /* @__PURE__ */ React.createContext(null);
const CardContext = /* @__PURE__ */ React.createContext(null);
function useCard(part) {
	const card = React.useContext(CardContext);
	if (!card) throw new Error(`${part} must be inside a ChoiceCard`);
	return card;
}
const groupClassName = "relative grid w-full gap-2";
/**
* A heading over some of a group's cards, inside a `ChoiceCardGroup`: a `role="group"` named by the heading, with its
* own grid. The cards stay in the enclosing group (one radio group for the keys and for screen readers).
*/
function ChoiceCardSection({ heading, columns = 1, children, className, classNames, ...props }) {
	const id = React.useId();
	const named = heading !== void 0 && heading !== null && heading !== false && heading !== "";
	return /* @__PURE__ */ jsxs("div", {
		...named ? {
			role: "group",
			"aria-labelledby": id
		} : {},
		"data-slot": "choice-card-section",
		className: cn("flex flex-col gap-1.5 not-first:mt-2", className),
		...props,
		children: [named ? /* @__PURE__ */ jsx("div", {
			id,
			"data-slot": "choice-card-section-heading",
			className: cn("text-[12px] font-medium text-muted-foreground", classNames?.heading),
			children: heading
		}) : null, /* @__PURE__ */ jsx("div", {
			className: cn("grid gap-2", CHOICE_CARD_COLUMNS[columns], classNames?.grid),
			children
		})]
	});
}
/** The group of cards (see the module comment). */
function ChoiceCardGroup(props) {
	const { type, name, form, disabled, readOnly = false, required = false, columns = 1, orientation, descriptionLines, className, children, value, defaultValue, onValueChange, ...rest } = props;
	const context = React.useMemo(() => ({
		type,
		name,
		form,
		readOnly,
		required,
		descriptionLines
	}), [
		type,
		name,
		form,
		readOnly,
		required,
		descriptionLines
	]);
	const shared = {
		"data-slot": "choice-card-group",
		"data-type": type,
		"data-orientation": orientation,
		"aria-orientation": orientation,
		className: cn(groupClassName, CHOICE_CARD_COLUMNS[columns], className)
	};
	if (type === "radio") return /* @__PURE__ */ jsx(GroupContext.Provider, {
		value: context,
		children: /* @__PURE__ */ jsx(RadioGroup, {
			...rest,
			...shared,
			name,
			form,
			disabled,
			readOnly,
			required,
			value,
			defaultValue,
			onValueChange: onValueChange ? (next) => onValueChange(next) : void 0,
			children
		})
	});
	return /* @__PURE__ */ jsx(GroupContext.Provider, {
		value: context,
		children: /* @__PURE__ */ jsx(CheckboxRequired, {
			value,
			defaultValue,
			onValueChange,
			required,
			form,
			children: (group, proxy) => /* @__PURE__ */ jsxs(CheckboxGroup, {
				...rest,
				...shared,
				disabled,
				value: group.value,
				onValueChange: group.onValueChange,
				children: [children, proxy]
			})
		})
	});
}
/**
* The checkbox group's value (controlled or not) and, while `required` and nothing is ticked, an invisible required
* checkbox: a plain `<form>` then refuses to submit, and focusing it (the browser does, to show its message) moves
* focus to the first card. Native `required` on each card would instead ask for every card.
*/
function CheckboxRequired(props) {
	const { value: controlled, defaultValue, onValueChange, required, form, children } = props;
	const [own, setOwn] = React.useState(defaultValue ?? []);
	const value = controlled ?? own;
	const ref = React.useRef(null);
	const change = (next) => {
		if (controlled === void 0) setOwn(next);
		onValueChange?.(next);
	};
	const proxy = required && value.length === 0 ? /* @__PURE__ */ jsx("input", {
		ref,
		type: "checkbox",
		required: true,
		form,
		tabIndex: -1,
		"aria-hidden": true,
		"data-slot": "choice-card-required",
		className: "pointer-events-none absolute size-px opacity-0",
		onFocus: () => ref.current?.parentElement?.querySelector("[role=\"checkbox\"]:not([data-disabled])")?.focus()
	}) : null;
	return /* @__PURE__ */ jsx(Fragment, { children: children({
		value,
		onValueChange: change
	}, proxy) });
}
/**
* The card face: the `card` slot's corner, surface and edges, a 44px minimum height, the checked edge and ring. The text
* stays at the top of a card taller than its content (`content-start`); an enabled card that is not chosen takes the
* slot's hover surface under the pointer (`--dk-card-bg-hover`, the `accent` token by default).
*/
const cardClassName = "group/choice-card relative grid min-h-11 cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto_auto] content-start items-start rounded-[var(--dk-card-radius,calc(var(--radius)*1.25))] border border-[color:var(--dk-card-edge,color-mix(in_oklab,var(--foreground)_10%,transparent))] bg-[color:var(--dk-card-bg,var(--card))] p-3 text-start text-sm text-card-foreground outline-none transition-[border-color,box-shadow,background-color] hover:border-[color:var(--dk-card-edge-hover,color-mix(in_oklab,var(--foreground)_20%,transparent))] not-data-checked:not-data-disabled:not-data-readonly:hover:bg-[color:var(--dk-card-bg-hover,var(--accent))] focus-visible:ring-2 focus-visible:ring-ring data-checked:border-primary data-checked:bg-primary/5 data-checked:ring-1 data-checked:ring-primary data-checked:hover:border-primary data-checked:focus-visible:ring-2 data-checked:focus-visible:ring-ring data-disabled:cursor-not-allowed data-disabled:opacity-50 data-disabled:hover:border-[color:var(--dk-card-edge,color-mix(in_oklab,var(--foreground)_10%,transparent))] data-readonly:cursor-default data-invalid:border-destructive data-invalid:ring-1 data-invalid:ring-destructive/20 motion-reduce:transition-none";
/** One card: the radio or the checkbox of its group. */
function ChoiceCard({ value, disabled, className, classNames, children, id, help, ...props }) {
	const group = React.useContext(GroupContext);
	if (!group) throw new Error("ChoiceCard must be inside a ChoiceCardGroup");
	const baseId = React.useId();
	const titleId = `${baseId}-title`;
	const descriptionId = `${baseId}-description`;
	const metaId = `${baseId}-meta`;
	const [parts, setParts] = React.useState({
		title: 0,
		description: 0,
		meta: 0
	});
	const register = React.useCallback((part) => {
		setParts((current) => ({
			...current,
			[part]: current[part] + 1
		}));
		return () => setParts((current) => ({
			...current,
			[part]: current[part] - 1
		}));
	}, []);
	const hasHelp = help !== void 0 && help !== null && help !== false;
	const labelledBy = props["aria-labelledby"] ?? (parts.title > 0 ? titleId : void 0);
	const describedBy = [
		props["aria-describedby"],
		parts.description > 0 ? descriptionId : void 0,
		parts.meta > 0 ? metaId : void 0
	].filter(Boolean).join(" ") || void 0;
	const renderFace = (elementProps, state) => /* @__PURE__ */ jsx("div", {
		...elementProps,
		children: /* @__PURE__ */ jsx(CardContext.Provider, {
			value: {
				type: group.type,
				checked: state.checked === true,
				disabled: state.disabled === true,
				invalid: state.valid === false,
				titleId,
				descriptionId,
				metaId,
				register
			},
			children: elementProps.children
		})
	});
	const shared = {
		...props,
		id,
		disabled,
		"data-slot": "choice-card",
		...hasHelp ? { "data-help": "" } : {},
		...labelledBy === void 0 ? {} : { "aria-labelledby": labelledBy },
		...describedBy === void 0 ? {} : { "aria-describedby": describedBy },
		className: cn(cardClassName, hasHelp && "pe-10", className),
		render: renderFace,
		children
	};
	const card = group.type === "radio" ? /* @__PURE__ */ jsx(Radio.Root, {
		...shared,
		value
	}) : /* @__PURE__ */ jsx(Checkbox.Root, {
		...shared,
		value,
		name: group.name,
		form: group.form,
		readOnly: group.readOnly
	});
	if (!hasHelp) return card;
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "choice-card-cell",
		className: cn("relative grid", classNames?.cell),
		children: [card, /* @__PURE__ */ jsx("div", {
			"data-slot": "choice-card-help",
			className: cn("absolute end-2.5 top-2.5 flex items-center", classNames?.help),
			children: help
		})]
	});
}
/** The card's icon, at the start. */
function ChoiceCardIcon({ className, ...props }) {
	return /* @__PURE__ */ jsx("span", {
		"aria-hidden": true,
		"data-slot": "choice-card-icon",
		className: cn("col-start-1 row-span-2 me-3 mt-0.5 flex shrink-0 text-muted-foreground [&_svg:not([class*='size-'])]:size-4", className),
		...props
	});
}
function useRegister(part) {
	const card = useCard(`ChoiceCard${part[0]?.toUpperCase()}${part.slice(1)}`);
	const { register } = card;
	useIsoLayoutEffect(() => register(part), [register, part]);
	return card;
}
/** The card's title: its accessible name. */
function ChoiceCardTitle({ className, ...props }) {
	const card = useRegister("title");
	return /* @__PURE__ */ jsx("span", {
		id: card.titleId,
		"data-slot": "choice-card-title",
		className: cn("col-start-2 row-start-1 leading-5 font-medium", className),
		...props
	});
}
/** A short fact beside the title (a price, a limit), announced with the card. */
function ChoiceCardMeta({ className, ...props }) {
	const card = useRegister("meta");
	return /* @__PURE__ */ jsx("span", {
		id: card.metaId,
		"data-slot": "choice-card-meta",
		className: cn("col-start-3 row-start-1 ms-2 text-xs leading-5 text-muted-foreground tabular-nums", className),
		...props
	});
}
/** The clamped description's measure and tooltip, loaded only when a card clamps (`descriptionLines` / `lines`). */
const LazyTruncatedText = /* @__PURE__ */ React.lazy(() => import("./choice-card-clamp.js"));
/** The clamp classes, also used while the measure loads. */
const CLAMP = {
	1: "truncate",
	2: "line-clamp-2",
	3: "line-clamp-3"
};
/**
* More about the choice under the title, announced with the card. Clamped (group `descriptionLines` or `lines`), it is a
* `TruncatedText`: the whole text stays the card's description, and the tooltip shows it while it is cut.
*/
function ChoiceCardDescription({ className, lines, children, ...props }) {
	const card = useRegister("description");
	const group = React.useContext(GroupContext);
	const clamp = lines === false ? void 0 : lines ?? group?.descriptionLines;
	const classes = cn("col-span-2 col-start-2 row-start-2 mt-0.5 text-xs text-muted-foreground", className);
	if (clamp === void 0) return /* @__PURE__ */ jsx("span", {
		id: card.descriptionId,
		"data-slot": "choice-card-description",
		className: classes,
		...props,
		children
	});
	const { ref: _ref, ...rest } = props;
	const loading = /* @__PURE__ */ jsx("span", {
		id: card.descriptionId,
		"data-slot": "choice-card-description",
		"data-lines": clamp,
		className: cn("min-w-0", CLAMP[clamp], classes),
		...rest,
		children
	});
	return /* @__PURE__ */ jsx(React.Suspense, {
		fallback: loading,
		children: /* @__PURE__ */ jsx(LazyTruncatedText, {
			...rest,
			id: card.descriptionId,
			"data-slot": "choice-card-description",
			"data-lines": clamp,
			lines: clamp,
			className: classes,
			children
		})
	});
}
/** The radio dot or the checkbox tick at the end of the card, drawn with the controls' own classes. Optional. */
function ChoiceCardIndicator({ className, ...props }) {
	const card = useCard("ChoiceCardIndicator");
	const state = {
		"data-checked": card.checked ? "" : void 0,
		"data-unchecked": card.checked ? void 0 : "",
		"data-disabled": card.disabled ? "" : void 0,
		"aria-invalid": card.invalid || void 0
	};
	if (card.type === "radio") return /* @__PURE__ */ jsx("span", {
		"aria-hidden": true,
		"data-slot": "choice-card-indicator",
		...state,
		className: cn(radioControlClassName, "col-start-4 row-span-2 ms-3 mt-0.5 after:hidden", className),
		...props,
		children: card.checked ? /* @__PURE__ */ jsx("span", {
			className: radioIndicatorClassName,
			children: /* @__PURE__ */ jsx("span", { className: radioDotClassName })
		}) : null
	});
	return /* @__PURE__ */ jsx("span", {
		"aria-hidden": true,
		"data-slot": "choice-card-indicator",
		...state,
		className: cn(checkboxControlClassName, "col-start-4 row-span-2 ms-3 mt-0.5 after:hidden", className),
		...props,
		children: card.checked ? /* @__PURE__ */ jsx("span", {
			className: checkboxIndicatorClassName,
			children: /* @__PURE__ */ jsx(CheckIcon, {})
		}) : null
	});
}
//#endregion
export { ChoiceCard, ChoiceCardDescription, ChoiceCardGroup, ChoiceCardIcon, ChoiceCardIndicator, ChoiceCardMeta, ChoiceCardSection, ChoiceCardTitle };
