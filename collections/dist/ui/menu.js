"use client";
import { flatten, isBranch } from "../core/model.js";
import { MENU_ITEM_KINDS, closesOnActivate } from "../core/menu.js";
import { overlayZIndex } from "../react/popup.js";
import { cn, groupLabelClass, mutedClass, rowClass, surfaceClass } from "./styles.js";
import { useCollectionsMessages } from "./messages.js";
import { CheckIcon, ChevronRightIcon } from "./parts.js";
import { useMemo, useRef, useState } from "react";
import { ContextMenu, Menu, Menubar } from "@kitora/primitives/react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/menu.tsx
/** What a menu item does when activated: the menu model's item kinds. */
const MENU_ITEM_TYPES = MENU_ITEM_KINDS;
/** Why a menu closed (focus goes back to the trigger for every reason but `outside`). */
const MENU_CLOSE_REASONS = [
	"select",
	"escape",
	"tab",
	"outside",
	"left",
	"edge"
];
/** A popup's gap from its anchor, in px. */
const POPUP_GAP = 4;
/** A submenu opens level with its item: its own padding and border (4px + 1px) pulled back. */
const SUBMENU_ALIGN_OFFSET = -5;
/** The primitives' `side` and `align` of a kit placement (`bottom-start` is below, left edges flush). */
function splitPlacement(placement) {
	const [side, align] = placement.split("-");
	return {
		side,
		align
	};
}
/** The surface every menu draws: portal, positioner (in the overlay paint band) and popup. `close` is what Tab does: the keyboard leaves the menu. */
function MenuSurface({ side, align, sideOffset = POPUP_GAP, alignOffset, label, close, focusFirst, children }) {
	const onKeyDown = (event) => {
		if (close && event.key === "Tab") close();
	};
	const onFocus = (event) => {
		if (!focusFirst?.current || event.target !== event.currentTarget) return;
		focusFirst.current = false;
		event.currentTarget.querySelector("[role^=menuitem]:not([aria-disabled=true])")?.focus();
	};
	return /* @__PURE__ */ jsx(Menu.Portal, { children: /* @__PURE__ */ jsx(Menu.Positioner, {
		"data-collections-popup": "",
		side,
		align,
		sideOffset,
		alignOffset,
		style: { zIndex: overlayZIndex() },
		children: /* @__PURE__ */ jsx(Menu.Popup, {
			"aria-label": label,
			onKeyDown,
			onFocus,
			className: cn(surfaceClass, "max-h-(--available-height) min-w-44 max-w-80"),
			children
		})
	}) });
}
/** The inside of an item: the check, icon, label, description, shortcut hint and the submenu chevron. */
function ItemContent({ item, indicator, branch }) {
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [
		indicator,
		item.icon ? /* @__PURE__ */ jsx("span", {
			className: cn("grid size-4 shrink-0 place-items-center [&_svg]:size-3.5", item.danger ? "" : mutedClass),
			children: item.icon
		}) : null,
		/* @__PURE__ */ jsx(TruncatedText, {
			measure: "rest",
			className: "flex-1",
			children: item.label
		}),
		item.description ? /* @__PURE__ */ jsx(TruncatedText, {
			measure: "rest",
			className: cn("text-[12px]", mutedClass),
			children: item.description
		}) : null,
		item.hint ? /* @__PURE__ */ jsx("kbd", {
			className: cn("ms-4 shrink-0 font-sans text-[11px] tracking-wide tabular-nums", mutedClass),
			children: item.hint
		}) : null,
		branch ? /* @__PURE__ */ jsx(ChevronRightIcon, { className: cn("-me-0.5 ms-2 rtl:rotate-180", mutedClass) }) : null
	] });
}
const itemClass = (item) => cn(rowClass, "pe-2 data-[popup-open]:bg-[color:var(--dk-menu-hl-bg,var(--accent))] data-[popup-open]:not-focus:text-[color:var(--dk-menu-hl-plain-fg,currentcolor)]", item.danger && "text-destructive focus:text-[color:var(--dk-menu-hl-danger,var(--destructive))] data-[popup-open]:not-focus:text-[color:var(--dk-menu-hl-danger,var(--destructive))]");
/** One item of a menu, as the primitives' part for its kind: an action, a checkbox, a radio, or a submenu with its own popup. */
function MenuEntry({ item, tree, close }) {
	if (isBranch(item)) return /* @__PURE__ */ jsxs(Menu.SubmenuRoot, { children: [/* @__PURE__ */ jsx(Menu.SubmenuTrigger, {
		label: item.label,
		disabled: item.disabled,
		focusableWhenDisabled: false,
		"data-roving-label": item.label,
		className: itemClass(item),
		children: /* @__PURE__ */ jsx(ItemContent, {
			item,
			branch: true
		})
	}), /* @__PURE__ */ jsx(MenuSurface, {
		side: "inline-end",
		align: "start",
		sideOffset: 0,
		alignOffset: SUBMENU_ALIGN_OFFSET,
		label: item.label,
		close,
		children: /* @__PURE__ */ jsx(MenuNodes, {
			nodes: item.children ?? [],
			tree,
			close
		})
	})] });
	const type = item.type ?? "item";
	const common = {
		label: item.label,
		disabled: item.disabled,
		focusableWhenDisabled: false,
		closeOnClick: closesOnActivate(type, item.keepOpen === void 0 ? void 0 : !item.keepOpen),
		"data-roving-label": item.label,
		className: itemClass(item),
		onClick: () => {
			item.onSelect?.();
			tree.onAction?.(item);
		}
	};
	if (type === "checkbox") return /* @__PURE__ */ jsx(Menu.CheckboxItem, {
		...common,
		checked: item.checked === true,
		children: /* @__PURE__ */ jsx(ItemContent, {
			item,
			indicator: /* @__PURE__ */ jsx("span", {
				className: "grid size-3.5 shrink-0 place-items-center",
				children: /* @__PURE__ */ jsx(Menu.CheckboxItemIndicator, { children: /* @__PURE__ */ jsx(CheckIcon, {}) })
			})
		})
	});
	if (type === "radio") return /* @__PURE__ */ jsx(Menu.RadioItem, {
		...common,
		value: item.id,
		children: /* @__PURE__ */ jsx(ItemContent, {
			item,
			indicator: /* @__PURE__ */ jsx("span", {
				className: "grid size-3.5 shrink-0 place-items-center",
				children: /* @__PURE__ */ jsx(Menu.RadioItemIndicator, { children: /* @__PURE__ */ jsx("span", { className: "size-1.5 rounded-full bg-current" }) })
			})
		})
	});
	return /* @__PURE__ */ jsx(Menu.Item, {
		...common,
		children: /* @__PURE__ */ jsx(ItemContent, { item })
	});
}
/** The rows of one block, with each run of consecutive radio items in its own radio group (the group holds which one is ticked). */
function BlockRows({ rows, tree, close }) {
	const out = [];
	for (let i = 0; i < rows.length;) {
		const row = rows[i];
		if (isRadio(row.item)) {
			const run = [];
			while (i < rows.length && isRadio(rows[i].item)) run.push(rows[i++]);
			out.push(/* @__PURE__ */ jsx(Menu.RadioGroup, {
				value: run.find((r) => r.item.checked)?.item.id ?? null,
				children: run.map((r) => /* @__PURE__ */ jsx(MenuEntry, {
					item: r.item,
					tree,
					close
				}, r.item.id))
			}, `radios:${run[0].key}`));
		} else {
			out.push(/* @__PURE__ */ jsx(MenuEntry, {
				item: row.item,
				tree,
				close
			}, row.item.id));
			i++;
		}
	}
	return /* @__PURE__ */ jsx(Fragment$1, { children: out });
}
function isRadio(item) {
	return !isBranch(item) && item.type === "radio";
}
/** The nodes of a menu as parts: loose items, and sections as labelled groups under a separator. */
function MenuNodes({ nodes, tree, close }) {
	const rows = useMemo(() => flatten(nodes), [nodes]);
	const blocks = [];
	for (const r of rows) if (r.kind === "header") blocks.push({
		key: r.key,
		label: r.section.label,
		first: r.first,
		rows: []
	});
	else {
		const last = blocks[blocks.length - 1];
		if (last) last.rows.push(r);
		else blocks.push({
			key: `loose:${r.key}`,
			label: null,
			first: true,
			rows: [r]
		});
	}
	return /* @__PURE__ */ jsx(Fragment$1, { children: blocks.map((block) => block.label === null ? /* @__PURE__ */ jsx(BlockRows, {
		rows: block.rows,
		tree,
		close
	}, block.key) : /* @__PURE__ */ jsx(MenuGroupBlock, {
		label: block.label,
		first: block.first,
		children: /* @__PURE__ */ jsx(BlockRows, {
			rows: block.rows,
			tree,
			close
		})
	}, block.key)) });
}
/** A section: a separator (not before the first), then a group named by its heading. */
function MenuGroupBlock({ label, first, children }) {
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [first ? null : /* @__PURE__ */ jsx(Menu.Separator, { className: "-mx-1 my-1 h-px bg-border" }), /* @__PURE__ */ jsxs(Menu.Group, {
		"aria-label": label || void 0,
		children: [label ? /* @__PURE__ */ jsx(Menu.GroupLabel, {
			className: groupLabelClass,
			children: label
		}) : null, children]
	})] });
}
/** A menu button (APG): see the file header. */
function Menu$1({ trigger, items, onAction, placement = "bottom-start", open, onOpenChange }) {
	const actions = useRef(null);
	const { side, align } = splitPlacement(placement);
	const tree = useMemo(() => ({ onAction }), [onAction]);
	const close = () => actions.current?.close();
	return /* @__PURE__ */ jsxs(Menu.Root, {
		modal: false,
		open,
		onOpenChange: onOpenChange ? (next) => onOpenChange(next) : void 0,
		actionsRef: actions,
		children: [/* @__PURE__ */ jsx(Menu.Trigger, { render: trigger }), /* @__PURE__ */ jsx(MenuSurface, {
			side,
			align,
			close,
			children: /* @__PURE__ */ jsx(MenuNodes, {
				nodes: items,
				tree,
				close
			})
		})]
	});
}
/** A region with a context menu: right-click, Shift+F10 or the Menu key on anything focused inside it. */
function ContextMenu$1({ items, itemsFor, onAction, label: labelProp, className, children }) {
	const msg = useCollectionsMessages();
	const label = labelProp ?? msg.contextMenu;
	const [open, setOpen] = useState(false);
	const focusFirst = useRef(false);
	const [shown, setShown] = useState(null);
	const tree = useMemo(() => ({ onAction }), [onAction]);
	const close = () => setOpen(false);
	return /* @__PURE__ */ jsxs(ContextMenu.Root, {
		modal: false,
		open,
		onOpenChange: (next, details) => {
			if (next) setShown(itemsFor && details.event?.target instanceof Element ? itemsFor(details.event.target) : null);
			focusFirst.current = next;
			setOpen(next);
		},
		children: [/* @__PURE__ */ jsx(ContextMenu.Trigger, {
			render: /* @__PURE__ */ jsx("div", { role: "presentation" }),
			className,
			onKeyDown: (event) => {
				const target = event.target;
				if (!(target instanceof Element) || !(event.key === "ContextMenu" || event.key === "F10" && event.shiftKey)) return;
				event.preventDefault();
				const r = target.getBoundingClientRect();
				target.dispatchEvent(new MouseEvent("contextmenu", {
					bubbles: true,
					cancelable: true,
					clientX: r.left + 8,
					clientY: r.bottom
				}));
			},
			children
		}), /* @__PURE__ */ jsx(MenuSurface, {
			side: "bottom",
			align: "start",
			label,
			close,
			sideOffset: 0,
			focusFirst,
			children: /* @__PURE__ */ jsx(MenuNodes, {
				nodes: shown ?? items,
				tree,
				close
			})
		})]
	});
}
/** A menubar (APG): ←/→ across the bar (and across open menus), ↓/Enter/Space open, hover switches while one is open. */
function Menubar$1({ menus, onAction, className, ...aria }) {
	const tree = useMemo(() => ({ onAction }), [onAction]);
	return /* @__PURE__ */ jsx(Menubar, {
		modal: false,
		"aria-label": aria["aria-label"],
		className: cn("flex h-8 items-center gap-0.5 rounded-md border border-border bg-background px-1 text-[13px]", className),
		children: menus.map((menu) => /* @__PURE__ */ jsx(BarMenu, {
			menu,
			tree
		}, menu.id))
	});
}
/** One menu of the bar: its title and its popup. */
function BarMenu({ menu, tree }) {
	const actions = useRef(null);
	const close = () => actions.current?.close();
	return /* @__PURE__ */ jsxs(Menu.Root, {
		modal: false,
		actionsRef: actions,
		children: [/* @__PURE__ */ jsx(Menu.Trigger, {
			disabled: menu.disabled,
			className: "flex h-6 cursor-default items-center rounded px-2 outline-none select-none hover:bg-accent focus-visible:bg-accent data-[popup-open]:bg-accent data-[disabled]:opacity-45",
			children: menu.label
		}), /* @__PURE__ */ jsx(MenuSurface, {
			side: "bottom",
			align: "start",
			close,
			children: /* @__PURE__ */ jsx(MenuNodes, {
				nodes: menu.items,
				tree,
				close
			})
		})]
	});
}
//#endregion
export { ContextMenu$1 as ContextMenu, MENU_CLOSE_REASONS, MENU_ITEM_TYPES, Menu$1 as Menu, Menubar$1 as Menubar };
