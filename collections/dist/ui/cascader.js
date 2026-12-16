"use client";
import { isBranch, pathTo } from "../core/model.js";
import { withChildren } from "../core/tree.js";
import { useControllable } from "../react/controllable.js";
import { overlayZIndex } from "../react/popup.js";
import { cn, fieldClass, markClass, mutedClass, rowClass, surfaceClass } from "./styles.js";
import { useCollectionsMessages } from "./messages.js";
import { CheckIcon, ChevronDownIcon, ChevronRightIcon, SpinnerIcon, XIcon } from "./parts.js";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { DirectionProvider, HiddenInputs, Menu, RequiredProxy, useDirection, useFieldControl } from "@kitora/primitives/react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { directionOf } from "@kitora/keyboard/roving";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/cascader.tsx
const DEFAULT_COLUMN_HEIGHT = 224;
/** The popup's gap from the field, in px. */
const POPUP_GAP = 4;
/** One column: a menu popup beside the one before it, its rows the column's items and its radio group the picked one. */
function Column({ items, level, tree, anchor, name }) {
	const [popup, setPopup] = useState(null);
	const pickedId = tree.picked[level];
	const hasNext = items.some((item) => isOpen(item, level, tree));
	const style = { zIndex: overlayZIndex() };
	return /* @__PURE__ */ jsx(Menu.Portal, { children: /* @__PURE__ */ jsx(Menu.Positioner, {
		"data-collections-popup": "",
		anchor,
		side: level === 0 ? "bottom" : "inline-end",
		align: "start",
		sideOffset: level === 0 ? POPUP_GAP : 0,
		style,
		children: /* @__PURE__ */ jsx(Menu.Popup, {
			ref: setPopup,
			"aria-label": name,
			dir: tree.dir,
			onKeyDown: (event) => {
				if (event.key === "Tab") tree.close();
			},
			className: cn(surfaceClass, "w-44 shrink-0 overscroll-contain", level > 0 && "rounded-s-none border-s-0", hasNext && "rounded-e-none", tree.popupClassName),
			style: { maxHeight: `min(${tree.height}px, var(--available-height))` },
			children: /* @__PURE__ */ jsx(Menu.RadioGroup, {
				value: pickedId ?? null,
				children: items.map((item) => /* @__PURE__ */ jsx(ColumnItem, {
					item,
					level,
					tree,
					anchor: popup
				}, item.id))
			})
		})
	}) });
}
/** Whether the column's `item` is the open branch of its level and has children to show (a branch still loading shows no column). */
function isOpen(item, level, tree) {
	return tree.path[level] === item.id && (item.children?.length ?? 0) > 0;
}
const itemClass = "pe-2";
/** The inside of a row: the icon, the label and the state at the end (the spinner while loading, a chevron on a branch, a check on the picked leaf). */
function RowContent({ item, end }) {
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [
		item.icon ? /* @__PURE__ */ jsx("span", {
			className: "grid size-4 shrink-0 place-items-center text-muted-foreground [&_svg]:size-3.5",
			children: item.icon
		}) : null,
		/* @__PURE__ */ jsx(TruncatedText, {
			measure: "rest",
			className: "flex-1",
			children: item.label
		}),
		end
	] });
}
/** A branch is a submenu (its column opens beside this one); a leaf is a radio item that picks the path and closes. */
function ColumnItem({ item, level, tree, anchor }) {
	const common = {
		label: item.label,
		disabled: item.disabled,
		focusableWhenDisabled: false,
		"data-roving-label": item.label
	};
	if (!isBranch(item)) return /* @__PURE__ */ jsx(Menu.RadioItem, {
		...common,
		value: item.id,
		closeOnClick: true,
		className: cn(rowClass, itemClass),
		onClick: () => tree.pick(item, level),
		children: /* @__PURE__ */ jsx(RowContent, {
			item,
			end: /* @__PURE__ */ jsx(Menu.RadioItemIndicator, { children: /* @__PURE__ */ jsx(CheckIcon, { className: markClass }) })
		})
	});
	const open = isOpen(item, level, tree);
	const kids = item.children ?? [];
	return /* @__PURE__ */ jsxs(Menu.SubmenuRoot, {
		open,
		closeParentOnEsc: true,
		onOpenChange: (next) => {
			if (next) tree.openItem(item, level);
			else if (tree.path[level] === item.id) tree.closeFrom(level);
		},
		children: [/* @__PURE__ */ jsx(Menu.SubmenuTrigger, {
			...common,
			openOnHover: tree.expandOnHover,
			"aria-current": tree.picked[level] === item.id ? "true" : void 0,
			className: cn(rowClass, itemClass, "data-[popup-open]:bg-[color:var(--dk-menu-hl-open-soft,color-mix(in_oklab,var(--accent)_70%,transparent))] data-[popup-open]:not-focus:text-[color:var(--dk-menu-hl-plain-fg,currentcolor)]"),
			onClick: () => {
				if (tree.changeOnSelect) tree.pick(item, level);
			},
			children: /* @__PURE__ */ jsx(RowContent, {
				item,
				end: tree.loadingId === item.id ? /* @__PURE__ */ jsx(SpinnerIcon, { className: mutedClass }) : /* @__PURE__ */ jsx(ChevronRightIcon, { className: cn(mutedClass, "rtl:rotate-180") })
			})
		}), open ? /* @__PURE__ */ jsx(Column, {
			items: kids,
			level: level + 1,
			tree,
			anchor,
			name: item.label
		}) : null]
	});
}
/** See the file header. */
function Cascader({ items, value, defaultValue = [], onChange, changeOnSelect = false, expandOnHover = false, loadChildren, placeholder: placeholderProp, id, disabled: disabledProp = false, invalid: invalidProp = false, name, form, required, separator = " / ", className, open: openProp, defaultOpen = false, onOpenChange, classNames = {}, columnHeight = DEFAULT_COLUMN_HEIGHT, ...aria }) {
	const msg = useCollectionsMessages();
	const placeholder = placeholderProp ?? msg.selectPlaceholder;
	const [picked, setPicked] = useControllable(value, defaultValue);
	const [loaded, setLoaded] = useState(items);
	useEffect(() => setLoaded(items), [items]);
	const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange);
	const [path, setPath] = useState(() => picked.slice(0, -1));
	const [loadingId, setLoadingId] = useState(null);
	const [field, setField] = useState(null);
	const actions = useRef(null);
	const inherited = useDirection();
	const [dir, setDir] = useState(inherited);
	useLayoutEffect(() => {
		if (open && field) setDir(inherited === "rtl" || directionOf(field) === "rtl" ? "rtl" : "ltr");
	}, [
		open,
		field,
		inherited
	]);
	const pickedItems = useMemo(() => {
		const last = picked[picked.length - 1];
		return last === void 0 ? [] : pathTo(loaded, last);
	}, [loaded, picked]);
	const ariaLabel = aria["aria-label"];
	const ownLabelId = useId();
	const valueId = useId();
	const binding = useFieldControl({
		id,
		value: picked,
		name,
		disabled: disabledProp,
		invalid: invalidProp
	});
	const disabled = binding.disabled;
	const invalid = binding.invalid;
	const labelId = ariaLabel ? ownLabelId : binding.labelId;
	const openItem = (item, level) => {
		setPath([...path.slice(0, level), item.id]);
		if (item.hasChildren && !item.children?.length && loadChildren) {
			setLoadingId(item.id);
			loadChildren(item).then((kids) => {
				setLoaded((tree) => withChildren(tree, item.id, kids));
				setLoadingId(null);
			}, () => setLoadingId(null));
		}
	};
	const pick = (item, level) => {
		if (isBranch(item) && !changeOnSelect) return;
		const next = [...path.slice(0, level), item.id];
		const chain = pathTo(loaded, item.id);
		setPicked(next);
		onChange?.(next, chain);
	};
	const tree = {
		path,
		picked,
		loadingId,
		height: columnHeight,
		label: ariaLabel ?? msg.options,
		expandOnHover,
		changeOnSelect,
		popupClassName: classNames.popup,
		dir,
		close: () => actions.current?.close(),
		openItem,
		closeFrom: (level) => setPath(path.slice(0, level)),
		pick
	};
	const text = pickedItems.length > 0 ? pickedItems.map((p) => p.label).join(separator) : null;
	return /* @__PURE__ */ jsxs("div", {
		ref: setField,
		"data-invalid": invalid ? "" : void 0,
		"aria-disabled": disabled || void 0,
		"data-state": open ? "open" : "closed",
		className: cn(fieldClass, "relative cursor-default select-none px-0", classNames.field, className),
		children: [
			/* @__PURE__ */ jsx(DirectionProvider, {
				direction: dir,
				children: /* @__PURE__ */ jsxs(Menu.Root, {
					modal: false,
					open,
					onOpenChange: (next) => {
						if (next) setPath(picked.slice(0, -1));
						setOpen(next);
					},
					actionsRef: actions,
					children: [/* @__PURE__ */ jsxs(Menu.Trigger, {
						id: binding.inField || id !== void 0 ? binding.id : void 0,
						"aria-labelledby": labelId ? `${labelId} ${valueId}` : void 0,
						"aria-describedby": [aria["aria-describedby"], binding.describedBy].filter(Boolean).join(" ") || void 0,
						"aria-invalid": invalid || void 0,
						disabled,
						"data-invalid": invalid ? "" : void 0,
						className: "flex w-full min-w-0 items-center gap-1.5 self-stretch rounded-md bg-transparent px-2 text-start outline-none",
						children: [
							ariaLabel ? /* @__PURE__ */ jsx("span", {
								id: labelId,
								className: "sr-only",
								children: ariaLabel
							}) : null,
							/* @__PURE__ */ jsx(TruncatedText, {
								id: valueId,
								className: cn("flex-1", picked.length > 0 && !disabled && "pe-[22px]"),
								children: text ?? /* @__PURE__ */ jsx("span", {
									className: "text-[color:var(--row-muted,var(--muted-foreground))]",
									children: placeholder
								})
							}),
							/* @__PURE__ */ jsx(ChevronDownIcon, { className: cn("text-muted-foreground transition-transform", open && "rotate-180") })
						]
					}), open ? /* @__PURE__ */ jsx(Column, {
						items: loaded,
						level: 0,
						tree,
						anchor: field,
						name: ariaLabel ?? msg.options
					}) : null]
				})
			}),
			/* @__PURE__ */ jsx(HiddenInputs, {
				name: binding.name,
				value: picked,
				form,
				disabled
			}),
			/* @__PURE__ */ jsx(RequiredProxy, {
				required,
				filled: picked.length > 0,
				focusTarget: () => field?.querySelector("button"),
				form,
				disabled
			}),
			picked.length > 0 && !disabled ? /* @__PURE__ */ jsx("button", {
				type: "button",
				"aria-label": msg.clearSelection,
				style: { insetInlineEnd: 24 },
				className: "group/clear absolute top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded text-muted-foreground",
				onClick: (event) => {
					event.stopPropagation();
					setPicked([]);
					onChange?.([], []);
				},
				children: /* @__PURE__ */ jsx("span", {
					"aria-hidden": true,
					className: "grid size-4 place-items-center rounded group-hover/clear:bg-muted group-hover/clear:text-foreground",
					children: /* @__PURE__ */ jsx(XIcon, { className: "size-3" })
				})
			}) : null
		]
	});
}
//#endregion
export { Cascader };
