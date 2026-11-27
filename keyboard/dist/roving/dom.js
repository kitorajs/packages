import { createTypeahead, gridIndex, gridMove, isTypeaheadKey, listIndex, listMove } from "./nav.js";
//#region src/roving/dom.ts
/** The default item marker of the DOM source. */
const ROVING_ITEM_ATTR = "data-roving-item";
/** An optional label for typeahead when the text content is not the label. */
const ROVING_LABEL_ATTR = "data-roving-label";
/** Set on the active item in `activedescendant` mode, for styling (the item never takes focus). */
const ROVING_ACTIVE_ATTR = "data-active";
/** The dom layer's owned-keys attribute (`@kitora/keyboard` `OWNS_ATTR`), named here to keep this entry import-free. */
const KEYBOARD_OWNS_ATTR = "data-kb-owns";
/** How focus is shown: real focus moving between items, or a highlighted item while focus stays on `keyTarget`. */
const ROVING_MODES = ["tabindex", "activedescendant"];
/** One axis (or both) of a list, or rows and columns of a grid. */
const ROVING_LAYOUTS = ["list", "grid"];
/** True for an element node from any realm (no `instanceof`, so iframe nodes count). */
function isElementTarget(value) {
	return typeof value === "object" && value !== null && "nodeType" in value && value.nodeType === 1;
}
/** True for a key event from any realm (`instanceof KeyboardEvent` fails for an iframe's events). */
function isKeyboardEvent(event) {
	return "key" in event && "ctrlKey" in event && "metaKey" in event;
}
/** True for an element that can take focus (`focus()` and `tabIndex`), from any realm. */
function isFocusTarget(value) {
	return value !== null && value !== void 0 && "focus" in value && "tabIndex" in value && "dataset" in value;
}
/** The default source: the container's marked items, read fresh on every call (the host may re-render at will). */
function domRovingSource(container, selector = `[${ROVING_ITEM_ATTR}]`) {
	const items = () => [...container.querySelectorAll(selector)].filter(isFocusTarget);
	return {
		count: () => items().length,
		elementAt: (index) => items()[index] ?? null,
		mounted: () => items().map((item, index) => [index, item]),
		indexOf: (element) => items().findIndex((item) => item === element || item.contains(element)),
		isDisabled: (index) => {
			const el = items()[index];
			return el !== void 0 && (el.getAttribute("aria-disabled") === "true" || el.hasAttribute("disabled") || el.hasAttribute("data-disabled"));
		},
		labelAt: (index) => {
			const el = items()[index];
			return el?.getAttribute("data-roving-label") ?? el?.getAttribute("aria-label") ?? el?.textContent ?? "";
		},
		reveal: (index) => {
			const el = items()[index];
			if (el && typeof el.scrollIntoView === "function") el.scrollIntoView({
				block: "nearest",
				inline: "nearest"
			});
		}
	};
}
/**
* The mounted items of `source` with their indexes: its `mounted()` when it has
* one, else every index asked through `elementAt` (the O(count) fallback that
* keeps a source written before `mounted` existed working unchanged).
*/
function* mountedItems(source) {
	if (source.mounted) {
		yield* source.mounted();
		return;
	}
	const count = source.count();
	for (let i = 0; i < count; i++) {
		const el = source.elementAt(i);
		if (el) yield [i, el];
	}
}
/** The text direction at `el`: the nearest `dir` attribute, else the computed style, else `ltr`. */
function directionOf(el) {
	const attr = el.closest("[dir]")?.getAttribute("dir");
	if (attr === "rtl" || attr === "ltr") return attr;
	return el.ownerDocument.defaultView?.getComputedStyle(el).direction === "rtl" ? "rtl" : "ltr";
}
/** Columns of a CSS grid container, counted from its resolved `grid-template-columns` (the media grid's rule). */
function gridColumnsOf(el) {
	const tracks = el.ownerDocument.defaultView?.getComputedStyle(el).gridTemplateColumns ?? "";
	return Math.max(1, tracks.split(" ").filter((t) => t !== "" && t !== "none").length);
}
/** Keys the binding answers, per layout, for `data-kb-owns`. */
const OWNED = {
	list: "ArrowUp ArrowDown ArrowLeft ArrowRight Home End PageUp PageDown",
	grid: "ArrowUp ArrowDown ArrowLeft ArrowRight Home End PageUp PageDown Ctrl+Home Ctrl+End"
};
let nextId = 0;
/** Binds roving focus to `container`; see the file header. Call `destroy()` to remove every listener and attribute it set. */
function createRoving(container, options = {}) {
	const mode = options.mode ?? "tabindex";
	const layout = options.layout ?? "list";
	const source = options.source ?? domRovingSource(container);
	const keyTarget = mode === "activedescendant" ? options.keyTarget ?? container : container;
	const typeahead = options.typeahead ?? mode === "tabindex" ? createTypeahead({
		timeout: typeof options.typeahead === "object" ? options.typeahead.timeout : void 0,
		now: options.now
	}) : null;
	const disabledPolicy = options.disabled ?? "skip";
	const isDisabled = (index) => source.isDisabled?.(index) ?? false;
	const collection = () => ({
		count: source.count(),
		isDisabled,
		disabled: disabledPolicy
	});
	const idPrefix = `kb-roving-${++nextId}`;
	let active = -1;
	/** The item that had real focus (tabindex mode) and its id, for K74. */
	let focused = null;
	/** The active item as last rendered, so a deletion or insertion before it re-finds it by element (or id) rather than keeping a stale index. */
	let anchor = null;
	/** An index to focus as soon as it mounts (a virtual target revealed off screen). */
	let pendingFocus = -1;
	let applying = false;
	const columns = () => {
		const c = options.columns ?? "auto";
		if (typeof c === "number") return c;
		if (typeof c === "function") return c();
		return gridColumnsOf(container);
	};
	const dir = () => options.dir === void 0 || options.dir === "auto" ? directionOf(container) : options.dir;
	/** First landable index, -1 when none. */
	const firstIndex = () => listIndex("first", -1, collection()) ?? -1;
	const focusIndex = (index) => {
		const el = source.elementAt(index);
		if (!el) {
			pendingFocus = index;
			source.reveal?.(index);
			const mounted = source.elementAt(index);
			if (mounted) {
				pendingFocus = -1;
				apply();
				focusElement(index, mounted);
			}
			return;
		}
		focusElement(index, el);
	};
	const focusElement = (index, el) => {
		if (mode === "tabindex") {
			el.focus();
			focused = {
				element: el,
				id: source.idAt?.(index)
			};
		} else source.reveal?.(index);
	};
	const apply = () => {
		applying = true;
		try {
			const count = source.count();
			if (active >= count) active = count - 1;
			if (active < 0 && count > 0) active = firstIndex();
			const activeEl = active >= 0 ? source.elementAt(active) : null;
			if (activeEl) anchor = {
				element: activeEl,
				id: source.idAt?.(active)
			};
			if (mode === "tabindex") {
				let anyZero = false;
				/** The lowest-index mounted item, the fallback tab stop. */
				let first = null;
				for (const [i, el] of mountedItems(source)) {
					if (i >= count) continue;
					if (first === null || i < first.index) first = {
						index: i,
						el
					};
					const zero = i === active;
					anyZero ||= zero;
					const want = zero ? "0" : "-1";
					if (el.getAttribute("tabindex") !== want) el.setAttribute("tabindex", want);
				}
				if (!anyZero && first) first.el.tabIndex = 0;
			} else {
				let activeEl = null;
				for (const [i, el] of mountedItems(source)) {
					if (i >= count) continue;
					if (i === active) {
						activeEl = el;
						el.setAttribute(ROVING_ACTIVE_ATTR, "");
					} else if (el.hasAttribute("data-active")) el.removeAttribute(ROVING_ACTIVE_ATTR);
				}
				if (activeEl) {
					if (!activeEl.id) activeEl.id = `${idPrefix}-${active}`;
					keyTarget.setAttribute("aria-activedescendant", activeEl.id);
				} else keyTarget.removeAttribute("aria-activedescendant");
			}
		} finally {
			applying = false;
		}
	};
	const setActive = (index, opts = {}) => {
		const count = source.count();
		if (count === 0) {
			active = -1;
			apply();
			return;
		}
		const next = Math.min(count - 1, Math.max(0, index));
		const changed = next !== active;
		active = next;
		apply();
		if (opts.focus) focusIndex(next);
		if (changed) options.onActiveChange?.(next);
	};
	/** The doc's focused element is gone or `body`: focus was dropped, not moved by the host. */
	const focusDropped = () => {
		const current = container.ownerDocument.activeElement;
		return current === null || current === container.ownerDocument.body || !current.isConnected;
	};
	/** K74: the focused item left the DOM. A deletion moves focus to the neighbour; an unmount (virtual scroll) does not. */
	const recover = () => {
		if (!focused || focused.element.isConnected) return;
		const lost = focused;
		focused = null;
		if (lost.id !== void 0 && source.indexOfId) {
			const still = source.indexOfId(lost.id);
			if (still >= 0) {
				active = still;
				return;
			}
		}
		if (!focusDropped()) return;
		const count = source.count();
		if (count === 0) {
			if (container.getAttribute("tabindex") === null) container.tabIndex = -1;
			container.focus();
			return;
		}
		const at = Math.min(Math.max(0, active), count - 1);
		const target = listIndex("next", at - 1, collection()) ?? listIndex("prev", at, collection()) ?? at;
		setActive(target, { focus: true });
	};
	const observer = typeof MutationObserver === "undefined" ? null : new MutationObserver(() => {
		if (applying) return;
		if (options.recover !== false) recover();
		if (anchor) {
			const at = anchor.element.isConnected ? source.indexOf(anchor.element) : anchor.id !== void 0 && source.indexOfId ? source.indexOfId(anchor.id) : -1;
			if (at >= 0) active = at;
		}
		if (pendingFocus >= 0) {
			const el = source.elementAt(pendingFocus);
			if (el) {
				const index = pendingFocus;
				pendingFocus = -1;
				apply();
				focusElement(index, el);
				return;
			}
		}
		apply();
	});
	observer?.observe(container, {
		childList: true,
		subtree: true
	});
	const onKeyDown = (event) => {
		if (!isKeyboardEvent(event) || event.defaultPrevented) return;
		if (mode === "tabindex") {
			const target = event.target;
			if (!isElementTarget(target)) return;
			if (source.elementAt(source.indexOf(target)) !== target) return;
			active = source.indexOf(target);
		}
		if (event.key === "Enter" && options.onActivate && active >= 0) {
			event.preventDefault();
			options.onActivate(active, event);
			return;
		}
		const nav = collection();
		const move = layout === "grid" ? gridMove(event, { dir: dir() }) : listMove(event, {
			orientation: options.orientation,
			dir: dir(),
			homeEnd: options.homeEnd
		});
		if (move !== null) {
			event.preventDefault();
			typeahead?.reset();
			const index = layout === "grid" ? gridIndex(move, active, {
				...nav,
				columns: columns(),
				flow: options.flow,
				loop: options.loop,
				pageRows: options.pageSize
			}) : listIndex(move, active, {
				...nav,
				loop: options.loop,
				pageSize: options.pageSize
			});
			if (index !== null && index !== active) setActive(index, { focus: true });
			else if (index !== null && mode === "tabindex") focusIndex(index);
			return;
		}
		if (typeahead && isTypeaheadKey(event, typeahead.buffer())) {
			const labelAt = (index) => source.labelAt?.(index) ?? "";
			const index = typeahead.next(event.key, active, {
				...nav,
				labelAt
			});
			event.preventDefault();
			if (index !== null) setActive(index, { focus: true });
		}
	};
	const onFocusIn = (event) => {
		const target = event.target;
		if (!isElementTarget(target)) return;
		const index = source.indexOf(target);
		if (index < 0) return;
		const el = source.elementAt(index);
		if (el !== target) return;
		focused = {
			element: el,
			id: source.idAt?.(index)
		};
		if (index !== active) setActive(index);
	};
	const ownKeys = options.ownKeys !== false;
	const ownedBefore = keyTarget.getAttribute(KEYBOARD_OWNS_ATTR);
	if (ownKeys) keyTarget.setAttribute(KEYBOARD_OWNS_ATTR, [
		ownedBefore ?? "",
		OWNED[layout],
		options.onActivate ? "Enter" : ""
	].join(" ").trim());
	keyTarget.addEventListener("keydown", onKeyDown);
	container.addEventListener("focusin", onFocusIn);
	const initial = options.initial;
	if (initial !== void 0 && initial >= 0) active = Math.min(initial, source.count() - 1);
	apply();
	return {
		active: () => active,
		setActive,
		sync: apply,
		destroy() {
			observer?.disconnect();
			keyTarget.removeEventListener("keydown", onKeyDown);
			container.removeEventListener("focusin", onFocusIn);
			if (ownKeys) {
				if (ownedBefore === null) keyTarget.removeAttribute(KEYBOARD_OWNS_ATTR);
				else keyTarget.setAttribute(KEYBOARD_OWNS_ATTR, ownedBefore);
			}
			if (mode === "activedescendant") keyTarget.removeAttribute("aria-activedescendant");
		}
	};
}
//#endregion
export { KEYBOARD_OWNS_ATTR, ROVING_ACTIVE_ATTR, ROVING_ITEM_ATTR, ROVING_LABEL_ATTR, ROVING_LAYOUTS, ROVING_MODES, createRoving, directionOf, domRovingSource, gridColumnsOf, isElementTarget, isFocusTarget, isKeyboardEvent, mountedItems };
