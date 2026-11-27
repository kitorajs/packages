import { isElementTarget, isFocusTarget, isKeyboardEvent } from "./dom.js";
//#region src/roving/group.ts
/** Marks a focus group; `open` while focus is inside. */
const FOCUS_GROUP_ATTR = "data-kb-group";
/** Remembers a child's own `tabindex` while the group is closed (`""` when it had none). */
const SAVED_TABINDEX_ATTR = "data-kb-group-tabindex";
/**
* Natively tabbable elements plus explicit `tabindex >= 0`. The dom layer keeps
* its own copy for regions; this entry imports nothing from the kit.
*/
const TABBABLE_SELECTOR = [
	"a[href]",
	"area[href]",
	"button:not([disabled])",
	"input:not([disabled]):not([type=hidden])",
	"select:not([disabled])",
	"textarea:not([disabled])",
	"iframe",
	"summary",
	"[contenteditable]:not([contenteditable=false])",
	"[tabindex]"
].join(",");
/** The group's tabbable descendants, nested groups' children included (they are closed while this one is). */
function children(group) {
	return [...group.querySelectorAll(`${TABBABLE_SELECTOR},[${SAVED_TABINDEX_ATTR}]`)].filter(isFocusTarget);
}
/** Binds a focus group to `group`; see the file header. */
function createFocusGroup(group, options = {}) {
	let open = false;
	const hadTabIndex = group.getAttribute("tabindex");
	if (hadTabIndex === null) group.tabIndex = 0;
	group.setAttribute(FOCUS_GROUP_ATTR, "closed");
	const hide = () => {
		for (const el of children(group)) {
			if (el.hasAttribute(SAVED_TABINDEX_ATTR)) {
				el.tabIndex = -1;
				continue;
			}
			el.setAttribute(SAVED_TABINDEX_ATTR, el.getAttribute("tabindex") ?? "");
			el.tabIndex = -1;
		}
	};
	const show = () => {
		for (const el of children(group)) {
			if (el.parentElement?.closest(`[data-kb-group]`) !== group) continue;
			const saved = el.getAttribute(SAVED_TABINDEX_ATTR);
			if (saved === null) continue;
			if (saved === "") el.removeAttribute("tabindex");
			else el.setAttribute("tabindex", saved);
			el.removeAttribute(SAVED_TABINDEX_ATTR);
		}
	};
	const api = {
		isOpen: () => open,
		enter() {
			if (open) return;
			open = true;
			group.setAttribute(FOCUS_GROUP_ATTR, "open");
			show();
			children(group).find((el) => el.tabIndex >= 0 && el.parentElement?.closest(`[data-kb-group]`) === group)?.focus();
			options.onEnter?.();
		},
		exit(opts = {}) {
			if (!open) return;
			open = false;
			group.setAttribute(FOCUS_GROUP_ATTR, "closed");
			hide();
			if (opts.focus !== false) group.focus();
			options.onExit?.();
		},
		refresh() {
			if (!open) hide();
		},
		destroy() {
			group.removeEventListener("keydown", onKeyDown);
			group.removeEventListener("focusout", onFocusOut);
			open = true;
			for (const el of children(group)) {
				const saved = el.getAttribute(SAVED_TABINDEX_ATTR);
				if (saved === null) continue;
				if (saved === "") el.removeAttribute("tabindex");
				else el.setAttribute("tabindex", saved);
				el.removeAttribute(SAVED_TABINDEX_ATTR);
			}
			group.removeAttribute(FOCUS_GROUP_ATTR);
			if (hadTabIndex === null) group.removeAttribute("tabindex");
		}
	};
	const onKeyDown = (event) => {
		if (!isKeyboardEvent(event) || event.defaultPrevented) return;
		if (event.key === "Enter" && event.target === group && !open) {
			event.preventDefault();
			api.enter();
		} else if (event.key === "Escape" && open && event.target !== group) {
			event.preventDefault();
			api.exit();
		}
	};
	const onFocusOut = (event) => {
		const next = "relatedTarget" in event && isElementTarget(event.relatedTarget) ? event.relatedTarget : null;
		if (!open || next === null || group.contains(next)) return;
		api.exit({ focus: false });
	};
	group.addEventListener("keydown", onKeyDown);
	group.addEventListener("focusout", onFocusOut);
	hide();
	return api;
}
//#endregion
export { FOCUS_GROUP_ATTR, TABBABLE_SELECTOR, createFocusGroup };
