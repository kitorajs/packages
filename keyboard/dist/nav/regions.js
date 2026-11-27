import { REGION_ATTR, deepActiveElement } from "../dom/env.js";
import { firstTabbable, focusElement, isFocusable, isHiddenOrInert } from "./focus.js";
//#region src/nav/regions.ts
/** An optional display label of a region, when neither `aria-label` nor `aria-labelledby` fits. */
const REGION_LABEL_ATTR = "data-kb-region-label";
/** Marks the skip-link block `mountSkipLinks` renders, for the host's CSS (visually hidden until focused). */
const SKIP_LINKS_ATTR = "data-kb-skip-links";
/** The region's accessible label (see the file header). */
function regionLabel(el) {
	const aria = el.getAttribute("aria-label");
	if (aria) return aria;
	const ids = el.getAttribute("aria-labelledby");
	if (ids) {
		const text = ids.split(/\s+/).map((id) => el.ownerDocument.getElementById(id)?.textContent?.trim() ?? "").filter(Boolean).join(" ");
		if (text) return text;
	}
	return el.getAttribute("data-kb-region-label") ?? el.getAttribute("data-kb-region") ?? "";
}
/** Builds the F6 navigator; see the file header. */
function createRegionNavigator(options = {}) {
	const doc = options.document ?? document;
	const root = options.root ?? doc.documentElement;
	/** Last focused element per region; weak so a removed region frees its entry. */
	const last = /* @__PURE__ */ new WeakMap();
	const info = (el) => ({
		name: el.getAttribute("data-kb-region") ?? "",
		label: regionLabel(el),
		element: el
	});
	const list = () => [...root.querySelectorAll(`[${REGION_ATTR}]`)].filter((el) => !isHiddenOrInert(el)).map(info);
	const regionOf = (el) => el?.closest(`[data-kb-region]`) ?? null;
	const onFocusIn = (event) => {
		const target = event.target;
		if (!isFocusable(target)) return;
		const region = regionOf(target);
		if (region && target !== region) last.set(region, target);
	};
	doc.addEventListener("focusin", onFocusIn, true);
	const enter = (region) => {
		const remembered = last.get(region);
		if (remembered?.isConnected && region.contains(remembered) && !isHiddenOrInert(remembered)) {
			remembered.focus();
			if (doc.activeElement === remembered) return true;
		}
		const first = firstTabbable(region);
		if (first) {
			first.focus();
			return true;
		}
		return focusElement(region);
	};
	const step = (by) => {
		const all = list();
		if (all.length === 0) return false;
		const here = regionOf(deepActiveElement(doc));
		const at = all.findIndex((r) => r.element === here);
		const target = all[at < 0 ? by === 1 ? 0 : all.length - 1 : (at + by + all.length) % all.length];
		return target ? enter(target.element) : false;
	};
	return {
		regions: list,
		current() {
			const here = regionOf(deepActiveElement(doc));
			return here ? info(here) : null;
		},
		next: () => step(1),
		previous: () => step(-1),
		focus(name) {
			const target = list().find((r) => r.name === name);
			return target ? enter(target.element) : false;
		},
		detach() {
			doc.removeEventListener("focusin", onFocusIn, true);
		}
	};
}
/** The command ids `regionNavigationPlugin` registers, in its namespace. */
const REGION_COMMANDS = {
	next: "regions.next",
	previous: "regions.previous"
};
/** The plugin name; the engine requires its commands to live under `regions.` (K125). */
const REGION_PLUGIN = "regions";
/**
* F6 / Shift+F6 as commands on the engine (K69), so they show in the
* cheatsheet, can be rebound by the user and are shadowed by an open dialog
* (K28). They fire inside fields too (`inputs: "allow"`): F6 types nothing.
*/
function regionNavigationPlugin(nav, options = {}) {
	const commands = {
		[REGION_COMMANDS.next]: {
			title: "Focus next region",
			category: "Navigation",
			run: () => nav.next()
		},
		[REGION_COMMANDS.previous]: {
			title: "Focus previous region",
			category: "Navigation",
			run: () => nav.previous()
		}
	};
	const keybindings = [{
		key: options.next ?? "F6",
		command: REGION_COMMANDS.next,
		inputs: "allow"
	}, {
		key: options.previous ?? "Shift+F6",
		command: REGION_COMMANDS.previous,
		inputs: "allow"
	}];
	return {
		name: REGION_PLUGIN,
		commands,
		keybindings
	};
}
/**
* Skip links generated from the declared regions (K70): a `<nav>` of links,
* first in the page, each moving focus into its region through the navigator
* (so the last focused element is honoured). Framework-free; a React host can
* render its own from `nav.regions()` instead.
*/
function mountSkipLinks(nav, options = {}) {
	const parent = options.parent ?? document.body;
	const doc = parent.ownerDocument;
	const block = doc.createElement("nav");
	block.setAttribute("aria-label", options.label ?? "Skip links");
	block.setAttribute(SKIP_LINKS_ATTR, "");
	if (options.className) block.className = options.className;
	const text = options.text ?? ((region) => `Skip to ${region.label}`);
	const refresh = () => {
		block.replaceChildren(...nav.regions().map((region) => {
			const link = doc.createElement("a");
			link.href = `#${region.element.id || region.name}`;
			link.textContent = text(region);
			link.addEventListener("click", (event) => {
				event.preventDefault();
				nav.focus(region.name);
			});
			return link;
		}));
	};
	refresh();
	parent.prepend(block);
	return {
		element: block,
		refresh,
		detach: () => block.remove()
	};
}
//#endregion
export { REGION_COMMANDS, REGION_LABEL_ATTR, REGION_PLUGIN, SKIP_LINKS_ATTR, createRegionNavigator, mountSkipLinks, regionLabel, regionNavigationPlugin };
