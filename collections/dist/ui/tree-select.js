"use client";
import { allItems, pathTo } from "../core/model.js";
import { withLoaded } from "../core/tree.js";
import { useControllable } from "../react/controllable.js";
import { Popup } from "../react/popup.js";
import { runKeyTable } from "../react/keys.js";
import { cn, fieldClass, mutedClass, surfaceClass } from "./styles.js";
import { useCollectionsMessages } from "./messages.js";
import { ChevronDownIcon, SearchIcon, XIcon } from "./parts.js";
import { Chip } from "./chips.js";
import { TreeView } from "./tree-view.js";
import { useCallback, useId, useMemo, useState } from "react";
import { HiddenInputs, RequiredProxy, useFieldControl } from "@kitora/primitives/react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { interpolate } from "@kitora/i18n/core";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/tree-select.tsx
const DEFAULT_POPUP_HEIGHT = 280;
/** See the file header. */
function TreeSelect({ items, selectionMode = "single", value, defaultValue = [], onChange, selectBranches = false, loadChildren, match, placeholder: placeholderProp, id, disabled: disabledProp = false, invalid: invalidProp = false, name, form, required, maxChips = 3, className, open: openProp, defaultOpen = false, onOpenChange, positioner, classNames = {}, popupHeight = DEFAULT_POPUP_HEIGHT, ...aria }) {
	const msg = useCollectionsMessages();
	const placeholder = placeholderProp ?? msg.selectPlaceholder;
	const treeId = useId();
	const [selected, setSelected] = useControllable(value, defaultValue, (ids) => onChange?.([...ids]));
	const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange);
	const [query, setQuery] = useState("");
	const [field, setField] = useState(null);
	const [treeEl, setTreeEl] = useState(null);
	const multiple = selectionMode === "multiple";
	const binding = useFieldControl({
		id,
		value: selected,
		name,
		disabled: disabledProp,
		invalid: invalidProp,
		focusTarget: () => field
	});
	const disabled = binding.disabled;
	const invalid = binding.invalid;
	const [loaded, setLoaded] = useState(() => /* @__PURE__ */ new Map());
	const tree = useMemo(() => withLoaded(items, loaded), [items, loaded]);
	const byId = useMemo(() => new Map(allItems(tree).map((i) => [i.id, i])), [tree]);
	const initialExpanded = useMemo(() => [...new Set(selected.flatMap((sid) => pathTo(tree, sid).slice(0, -1).map((i) => i.id)))], [tree, selected]);
	const focusOnMount = useCallback((el) => el?.focus({ preventScroll: true }), []);
	const close = (refocus = true) => {
		setOpen(false);
		setQuery("");
		if (refocus) field?.focus();
	};
	const focusTree = () => {
		const el = treeEl?.querySelector("[data-roving-item][tabindex=\"0\"]");
		if (el instanceof HTMLElement) el.focus();
	};
	const onFieldKey = (event) => {
		if (disabled) return;
		runKeyTable(event, [
			{
				keys: "ArrowDown",
				when: !open,
				run: () => setOpen(true)
			},
			{
				keys: "Enter",
				when: !open,
				run: () => setOpen(true)
			},
			{
				keys: "Space",
				when: !open,
				run: () => setOpen(true)
			},
			{
				keys: "Backspace",
				when: !open && multiple && selected.length > 0,
				run: () => setSelected(selected.slice(0, -1))
			}
		]);
	};
	const onPopupKey = (event) => {
		runKeyTable(event, [
			{
				keys: "Escape",
				run: () => close()
			},
			{
				keys: "Tab",
				preventDefault: false,
				run: () => close(false)
			},
			{
				keys: "Shift+Tab",
				preventDefault: false,
				run: () => close(false)
			}
		]);
	};
	const label = (sid) => byId.get(sid)?.label ?? sid;
	const single = !multiple && selected[0] !== void 0 ? pathTo(tree, selected[0]) : [];
	const chips = multiple ? selected.slice(0, maxChips) : [];
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [
		/* @__PURE__ */ jsxs("div", {
			ref: setField,
			id: binding.inField || id !== void 0 ? binding.id : void 0,
			role: "combobox",
			tabIndex: disabled ? -1 : 0,
			"aria-haspopup": "tree",
			"aria-expanded": open,
			"aria-controls": open ? treeId : void 0,
			"aria-label": aria["aria-label"],
			"aria-labelledby": aria["aria-label"] === void 0 ? binding.labelId : void 0,
			"aria-describedby": binding.describedBy,
			"aria-disabled": disabled || void 0,
			"aria-invalid": invalid || void 0,
			"data-invalid": invalid ? "" : void 0,
			onKeyDown: onFieldKey,
			onClick: () => {
				if (disabled) return;
				if (open) close();
				else setOpen(true);
			},
			className: cn(fieldClass, "cursor-default flex-wrap py-[3px] select-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30", classNames.field, className),
			"data-state": open ? "open" : "closed",
			children: [
				multiple ? selected.length === 0 ? /* @__PURE__ */ jsx("span", {
					className: cn("flex-1", mutedClass),
					children: placeholder
				}) : /* @__PURE__ */ jsxs(Fragment$1, { children: [
					chips.map((sid) => /* @__PURE__ */ jsx(Chip, {
						removeLabel: interpolate(msg.removeItem, { label: label(sid) }),
						onRemove: disabled ? void 0 : () => setSelected(selected.filter((s) => s !== sid)),
						children: label(sid)
					}, sid)),
					selected.length > chips.length ? /* @__PURE__ */ jsxs("span", {
						className: cn("text-[12px] tabular-nums", mutedClass),
						children: ["+", selected.length - chips.length]
					}) : null,
					/* @__PURE__ */ jsx("span", { className: "flex-1" })
				] }) : single.length > 0 ? /* @__PURE__ */ jsxs(TruncatedText, {
					className: "flex-1",
					children: [single.slice(0, -1).map((p) => /* @__PURE__ */ jsxs("span", {
						className: mutedClass,
						children: [
							p.label,
							" /",
							" "
						]
					}, p.id)), single[single.length - 1]?.label]
				}) : /* @__PURE__ */ jsx("span", {
					className: cn("flex-1", mutedClass),
					children: placeholder
				}),
				selected.length > 0 && !disabled ? /* @__PURE__ */ jsx("button", {
					type: "button",
					tabIndex: -1,
					"aria-label": msg.clearSelection,
					className: "grid size-4 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground",
					onClick: (event) => {
						event.stopPropagation();
						setSelected([]);
					},
					children: /* @__PURE__ */ jsx(XIcon, { className: "size-3" })
				}) : null,
				/* @__PURE__ */ jsx(ChevronDownIcon, { className: cn("text-muted-foreground transition-transform", open && "rotate-180") })
			]
		}),
		/* @__PURE__ */ jsx(HiddenInputs, {
			name: binding.name,
			value: selected,
			form,
			disabled
		}),
		/* @__PURE__ */ jsx(RequiredProxy, {
			required,
			filled: selected.length > 0,
			focusTarget: () => field,
			form,
			disabled
		}),
		/* @__PURE__ */ jsx(Popup, {
			open,
			positioner,
			className: classNames.popup,
			anchor: field,
			matchWidth: true,
			onOutside: () => close(false),
			children: /* @__PURE__ */ jsxs("div", {
				role: "presentation",
				className: cn(surfaceClass, "flex w-full min-w-64 flex-col p-0"),
				onKeyDown: onPopupKey,
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex h-8 shrink-0 items-center gap-2 border-b border-border px-2",
					children: [/* @__PURE__ */ jsx(SearchIcon, { className: "text-muted-foreground" }), /* @__PURE__ */ jsx("input", {
						ref: focusOnMount,
						"aria-label": msg.filter,
						"aria-controls": treeId,
						placeholder: msg.filterPlaceholder,
						value: query,
						onChange: (event) => setQuery(event.target.value),
						onKeyDown: (event) => runKeyTable(event, [{
							keys: "ArrowDown",
							run: focusTree
						}]),
						className: "h-7 min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-muted-foreground"
					})]
				}), /* @__PURE__ */ jsx("div", {
					ref: setTreeEl,
					id: treeId,
					className: "p-1",
					children: /* @__PURE__ */ jsx(TreeView, {
						items,
						"aria-label": aria["aria-label"] ?? msg.options,
						filter: query,
						match,
						loadChildren,
						loaded,
						onLoadedChange: setLoaded,
						defaultExpanded: initialExpanded,
						height: popupHeight,
						...multiple ? {
							checkboxes: true,
							checked: selected,
							onCheckedChange: (ids) => setSelected(ids)
						} : {
							selectionMode: "single",
							value: selected,
							onChange: (ids) => {
								const pick = ids[0];
								const item = pick === void 0 ? void 0 : byId.get(pick);
								if (pick === void 0 || !item) return;
								if (((item.children?.length ?? 0) > 0 || item.hasChildren === true) && !selectBranches) return;
								setSelected([pick]);
								close();
							}
						}
					})
				})]
			})
		})
	] });
}
//#endregion
export { TreeSelect };
