import { HANDLE_ATTR, HANDLE_FOR_ATTR, hasDom, isRtl } from "./env.js";
import { keyboardModeOf, policyOf } from "./keyboard-sensor.js";
import { animationFrame } from "./pointer-sensor.js";
//#region src/dom/a11y.ts
/** Marks the kit's live region. */
const LIVE_REGION_ATTR = "data-dnd-live";
/** Marks a hidden instructions element; its value is the instruction key (policy, mode, direction). */
const INSTRUCTIONS_ATTR = "data-dnd-instructions";
/** Frames the focus restore waits for a moved item to (re)mount before giving up (a commit that remounts it in another list). */
const FOCUS_RESTORE_FRAMES = 10;
/** Longest label read from an element's text, in characters; longer text is cut (a card's whole body is not a name). */
const MAX_LABEL_LENGTH = 60;
/** Visually hidden, still read: the usual "sr-only" rules. */
const SR_ONLY = "position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0";
const itemName = (c) => c.count > 1 ? `${c.item} and ${c.count - 1} more` : c.item;
const spot = (c) => {
	if (c.tree || c.index === null) return c.target === null ? "" : c.position === "inside" ? `inside ${c.target}` : `${c.position ?? "at"} ${c.target}`;
	return `position ${c.index} of ${c.total ?? c.index}${c.list ? ` in ${c.list}` : ""}`;
};
const OPERATION_WORDS = {
	move: "moved",
	copy: "copied",
	link: "linked"
};
const END_WORDS = {
	drop: "dropped",
	escape: "Cancelled",
	outside: "Dropped outside any list",
	invalid: "That drop was refused",
	"source-removed": "The item was removed while it was moving",
	"pointer-lost": "The drag was interrupted",
	programmatic: "The drag was stopped"
};
/** The English catalog; see {@link DndMessages}. */
const DEFAULT_DND_MESSAGES = {
	roleDescription: "draggable item",
	instructions({ policy, mode, dir }) {
		if (policy === "menu") return "Open the Move menu next to the item to move it.";
		if (policy === "clipboard") return "Press Space or Ctrl X to pick up. Tab and Shift Tab choose where it goes. Press Space or Ctrl V to drop, Escape to cancel.";
		if (mode === "free") return "Press Space to pick up. Arrow keys move it, with Shift for bigger steps. Press Space to drop, Escape to cancel.";
		const back = dir === "rtl" ? "Up or Right" : "Up or Left";
		const ahead = dir === "rtl" ? "Down or Left" : "Down or Right";
		if (mode === "depth") return `Press Space to pick up. Up and Down arrows move it, ${dir === "rtl" ? "Left" : "Right"} arrow nests it deeper, ${dir === "rtl" ? "Right" : "Left"} arrow moves it out. Press Space to drop, Escape to cancel.`;
		return `Press Space or Enter to pick up. Arrow ${back} moves it back, Arrow ${ahead} moves it forward, Tab moves it to the next list. Press Space or Enter to drop, Escape to cancel.`;
	},
	pickedUp: (c) => `Picked up ${itemName(c)}${c.index !== null && !c.tree ? `, ${spot(c)}` : ""}.`,
	over: (c) => `${itemName(c)}${c.otherList ? " in another list" : ""}: ${spot(c)}.`,
	overNothing: (c) => `${itemName(c)} is not over a list. Dropping now sends it back.`,
	dropped: (c) => `${itemName(c)} ${OPERATION_WORDS[c.operation]}${c.target === null && c.index === null ? "" : `, ${spot(c)}`}.`,
	ended: (c) => `${END_WORDS[c.reason ?? "programmatic"]}. ${itemName(c)} went back${c.index !== null && !c.tree ? ` to ${spot(c)}` : ""}.`,
	menu: {
		trigger: (item) => `Move ${item}`,
		top: "Move to top",
		up: "Move up",
		down: "Move down",
		bottom: "Move to bottom",
		toList: (list) => `Move to ${list}`
	}
};
/** `base` with `overrides` on top, key by key (D106). */
function defineDndMessages(overrides = {}, base = DEFAULT_DND_MESSAGES) {
	return {
		...base,
		...overrides,
		menu: {
			...base.menu,
			...overrides.menu
		}
	};
}
const regions = /* @__PURE__ */ new WeakMap();
/** Joins (or creates) `doc`'s polite live region; see {@link LiveRegion}. */
function createLiveRegion(doc = document) {
	let shared = regions.get(doc);
	if (!shared || !shared.el.isConnected) {
		const el = doc.createElement("div");
		el.setAttribute(LIVE_REGION_ATTR, "");
		el.setAttribute("role", "status");
		el.setAttribute("aria-live", "polite");
		el.setAttribute("aria-atomic", "true");
		el.style.cssText = SR_ONLY;
		doc.body.append(el);
		shared = {
			el,
			users: 0,
			last: ""
		};
		regions.set(doc, shared);
	}
	const region = shared;
	region.users += 1;
	let released = false;
	return {
		element: region.el,
		announce(text) {
			const next = text === region.last ? `${text} ` : text;
			region.last = next;
			region.el.textContent = next;
		},
		release() {
			if (released) return;
			released = true;
			region.users -= 1;
			if (region.users > 0) return;
			region.el.remove();
			regions.delete(doc);
		}
	};
}
/** The spoken name of a draggable or target element (see {@link LABEL_ATTR}). */
function labelOf(el, fallback) {
	if (!el) return fallback;
	const own = el.getAttribute("data-dnd-label") ?? el.getAttribute("aria-label");
	if (own) return own;
	const by = el.getAttribute("aria-labelledby");
	const labelled = by ? by.split(/\s+/).map((id) => el.ownerDocument.getElementById(id)?.textContent ?? "").join(" ").trim() : "";
	if (labelled) return labelled;
	const text = (el.textContent ?? "").replace(/\s+/g, " ").trim();
	if (!text) return fallback;
	return text.length > 60 ? `${text.slice(0, 59)}…` : text;
}
/** Roles whose element may carry `aria-roledescription` without hiding what it is: a button-like handle or a list item. */
const DESCRIBABLE_ROLES = ["button", "listitem"];
const IMPLICIT_ROLES = {
	BUTTON: "button",
	LI: "listitem"
};
function roleOf(el) {
	return el.getAttribute("role") ?? IMPLICIT_ROLES[el.tagName] ?? null;
}
const HANDLE_FOR_SELECTOR = `[${HANDLE_FOR_ATTR}]`;
const handleIndexes = /* @__PURE__ */ new WeakMap();
function isElementNode(node) {
	return node.nodeType === 1;
}
/** `node` and its descendants that are external handles. */
function handlesIn(node) {
	if (!isElementNode(node)) return [];
	const inside = [...node.querySelectorAll(HANDLE_FOR_SELECTOR)];
	return node.hasAttribute("data-dnd-handle-for") ? [node, ...inside] : inside;
}
function indexHandle(byId, forId, el) {
	const list = byId.get(forId);
	if (!list) {
		byId.set(forId, [el]);
		return;
	}
	if (list.includes(el)) return;
	list.push(el);
	list.sort((a, b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
}
function unindexHandle(byId, forId, el) {
	if (forId === null) return;
	const list = byId.get(forId);
	const at = list ? list.indexOf(el) : -1;
	if (!list || at < 0) return;
	list.splice(at, 1);
	if (list.length === 0) byId.delete(forId);
}
/** Applies recorded DOM changes to the index, in the order they happened. */
function applyHandleRecords(byId, records) {
	for (const record of records) {
		if (record.type === "attributes") {
			const el = record.target;
			if (!isElementNode(el)) continue;
			unindexHandle(byId, record.oldValue, el);
			const forId = el.getAttribute(HANDLE_FOR_ATTR);
			if (forId !== null && el.isConnected) indexHandle(byId, forId, el);
			continue;
		}
		for (const node of record.removedNodes) for (const h of handlesIn(node)) unindexHandle(byId, h.getAttribute(HANDLE_FOR_ATTR), h);
		for (const node of record.addedNodes) for (const h of handlesIn(node)) indexHandle(byId, h.getAttribute("data-dnd-handle-for") ?? "", h);
	}
}
function dropHandleIndex(doc, index) {
	index.watch.disconnect();
	if (handleIndexes.get(doc) === index) handleIndexes.delete(doc);
}
/** Every element of `doc` that is an external handle for draggable `id`, in document order. */
function externalHandlesOf(doc, id) {
	const scan = () => {
		const byId = /* @__PURE__ */ new Map();
		for (const h of doc.querySelectorAll(HANDLE_FOR_SELECTOR)) {
			const forId = h.getAttribute("data-dnd-handle-for") ?? "";
			const list = byId.get(forId);
			if (list) list.push(h);
			else byId.set(forId, [h]);
		}
		return byId;
	};
	if (typeof MutationObserver === "undefined") return scan().get(id) ?? [];
	const cached = handleIndexes.get(doc);
	if (cached) {
		applyHandleRecords(cached.byId, cached.watch.takeRecords());
		return cached.byId.get(id) ?? [];
	}
	const index = {
		byId: scan(),
		watch: new MutationObserver(() => dropHandleIndex(doc, index))
	};
	index.watch.observe(doc, {
		childList: true,
		subtree: true,
		attributes: true,
		attributeOldValue: true,
		attributeFilter: [HANDLE_FOR_ATTR]
	});
	handleIndexes.set(doc, index);
	queueMicrotask(() => dropHandleIndex(doc, index));
	return index.byId.get(id) ?? [];
}
/** Where keyboard focus lands for draggable `el` (`id`): its handles, else itself (D113). */
function focusTargetsOf(el, id) {
	const handles = [...[...el.querySelectorAll(`[${HANDLE_ATTR}]`)], ...externalHandlesOf(el.ownerDocument, id)];
	return handles.length > 0 ? handles : [el];
}
/** Adds `token` to the space-separated attribute `name`; returns the undo. */
function addToken(el, name, token) {
	const current = (el.getAttribute(name) ?? "").split(/\s+/).filter(Boolean);
	if (current.includes(token)) return () => {};
	el.setAttribute(name, [...current, token].join(" "));
	return () => {
		const rest = (el.getAttribute(name) ?? "").split(/\s+/).filter((t) => t && t !== token);
		if (rest.length > 0) el.setAttribute(name, rest.join(" "));
		else el.removeAttribute(name);
	};
}
/**
* Announcements, instructions, handle semantics and focus restore for one
* dom instance; see the file header. A no-op on a server.
*/
function attachA11y(dnd, options = {}) {
	const messages = defineDndMessages(options.messages);
	if (!hasDom()) return {
		messages,
		announce: () => {},
		destroy: () => {}
	};
	const doc = document;
	const schedule = options.schedule ?? animationFrame;
	const region = options.announce === false ? null : createLiveRegion(doc);
	const say = (text) => {
		region?.announce(text);
		options.onAnnounce?.(text);
	};
	const name = (id, el) => options.label?.(id, el) ?? labelOf(el, id);
	const uid = Math.random().toString(36).slice(2, 8);
	const instructions = /* @__PURE__ */ new Map();
	const instructionsFor = (c) => {
		const key = `${c.policy}-${c.mode}-${c.dir}`;
		const existing = instructions.get(key);
		if (existing?.isConnected) return existing.id;
		const el = doc.createElement("div");
		el.id = `dnd-instructions-${uid}-${key}`;
		el.hidden = true;
		el.setAttribute(INSTRUCTIONS_ATTR, key);
		el.textContent = messages.instructions(c);
		doc.body.append(el);
		instructions.set(key, el);
		return el.id;
	};
	const undecorate = dnd.onDraggable((id, el) => {
		const c = {
			policy: policyOf(el, options.policy),
			mode: keyboardModeOf(el).mode,
			dir: isRtl(el) ? "rtl" : "ltr"
		};
		if (c.policy === "none") return;
		const describedBy = instructionsFor(c);
		const undo = [];
		for (const target of focusTargetsOf(el, id)) {
			undo.push(addToken(target, "aria-describedby", describedBy));
			const role = roleOf(target);
			if (messages.roleDescription && role && DESCRIBABLE_ROLES.includes(role) && !target.hasAttribute("aria-roledescription")) {
				target.setAttribute("aria-roledescription", messages.roleDescription);
				undo.push(() => target.removeAttribute("aria-roledescription"));
			}
		}
		return () => {
			for (const u of undo) u();
		};
	});
	/**
	* The context for a moment of the drag: `op` is the projection (or the
	* dropped op); without one, `atHome` describes the item where it started
	* (pickup, a cancel), else it is over nothing.
	*/
	const contextFor = (source, op, operation, reason, atHome) => {
		const sourceEl = dnd.elementOf(source.id);
		const base = {
			item: name(source.id, sourceEl),
			count: source.ids.length,
			operation,
			policy: sourceEl ? policyOf(sourceEl, options.policy) : options.policy ?? "grab-arrow",
			dir: sourceEl && isRtl(sourceEl) ? "rtl" : "ltr",
			tree: sourceEl?.getAttribute("role") === "treeitem",
			reason
		};
		const to = op ? op.to : atHome ? {
			container: source.container,
			target: null,
			position: null
		} : null;
		if (!to) return {
			...base,
			target: null,
			position: null,
			index: null,
			total: null,
			list: null,
			otherList: false
		};
		const others = dnd.itemsIn(to.container).filter((x) => !source.ids.includes(x.id));
		const moving = source.ids.length;
		const total = others.length + moving;
		let index;
		if (!op || to.target !== null && source.ids.includes(to.target) && to.container === source.container) index = source.index + 1;
		else if (to.target === null) index = others.length + 1;
		else if (to.position === "inside") index = null;
		else {
			const at = others.findIndex((x) => x.id === to.target);
			index = at < 0 ? null : at + (to.position === "after" ? 1 : 0) + 1;
		}
		const targetEl = to.target === null ? void 0 : dnd.targetOf(to.target)?.el ?? dnd.elementOf(to.target);
		return {
			...base,
			target: to.target === null ? null : name(to.target, targetEl),
			position: to.position,
			index,
			total,
			list: listName(to.container),
			otherList: to.container !== source.container
		};
	};
	const listName = (container) => {
		const own = dnd.targetOf(container)?.el;
		if (own) return name(container, own);
		const labelled = (dnd.itemsIn(container)[0]?.el)?.parentElement?.closest("[aria-label]");
		return labelled ? labelled.getAttribute("aria-label") : null;
	};
	let lastOver = "";
	let focusMemo = null;
	let cancelRestore = null;
	const restoreFocus = (memo) => {
		cancelRestore?.();
		let frames = 0;
		const attempt = () => {
			cancelRestore = null;
			const el = dnd.elementOf(memo.id);
			if (el?.isConnected) {
				const targets = focusTargetsOf(el, memo.id);
				const target = targets[memo.target] ?? targets[0];
				if (target instanceof HTMLElement || target instanceof SVGElement) {
					if (doc.activeElement !== target) target.focus({ preventScroll: true });
					if (typeof target.scrollIntoView === "function") target.scrollIntoView({
						block: "nearest",
						inline: "nearest"
					});
				}
				return;
			}
			frames += 1;
			if (frames < 10) cancelRestore = schedule(attempt);
		};
		cancelRestore = schedule(attempt);
	};
	/** What a move would say, keyed cheaply: a pointer move that changes none of it says nothing (and builds no context). */
	let lastKey = "";
	/**
	* Set at pickup: the first target the drag reports (the item's own slot) is
	* the position "picked up" just gave, so it is not spoken. Cleared by that
	* first target, or at the end of the pickup task if none came.
	*/
	let pickingUp = false;
	const announceOver = (state) => {
		if (!state.source || state.phase !== "dragging") return;
		const to = state.projection?.to;
		const key = `${state.over?.id}|${state.over?.position}|${to?.container}|${to?.target}|${to?.position}|${state.operation}`;
		if (key === lastKey) return;
		lastKey = key;
		const c = contextFor(state.source, state.projection, state.operation, null, state.over !== null && state.projection === null);
		const text = state.over ? messages.over(c) : messages.overNothing(c);
		if (text === lastOver) return;
		lastOver = text;
		if (pickingUp) {
			if (state.over) pickingUp = false;
			return;
		}
		say(text);
	};
	const unmonitor = dnd.engine.monitor({
		onDragStart(state) {
			if (!state.source) return;
			lastOver = "";
			const el = dnd.elementOf(state.source.id);
			const active = doc.activeElement;
			const targets = el ? focusTargetsOf(el, state.source.id) : [];
			const at = active ? targets.findIndex((t) => t === active || t.contains(active)) : -1;
			focusMemo = at >= 0 || el && active && el.contains(active) ? {
				id: state.source.id,
				target: Math.max(0, at)
			} : null;
			say(messages.pickedUp(contextFor(state.source, null, state.operation, null, true)));
			lastKey = "";
			pickingUp = true;
			queueMicrotask(() => {
				pickingUp = false;
			});
			announceOver(state);
		},
		onDragOver: announceOver,
		onDragMove: announceOver,
		onDragEnd(event) {
			const c = contextFor(event.source, event.op, event.op?.operation ?? "move", event.reason, event.op === null);
			say(event.reason === "drop" ? messages.dropped(c) : messages.ended(c));
			lastOver = "";
			const memo = focusMemo;
			focusMemo = null;
			if (memo && options.restoreFocus !== false) restoreFocus(memo);
		}
	});
	return {
		messages,
		announce: say,
		destroy() {
			unmonitor();
			undecorate();
			cancelRestore?.();
			region?.release();
			for (const el of instructions.values()) el.remove();
			instructions.clear();
		}
	};
}
//#endregion
export { DEFAULT_DND_MESSAGES, FOCUS_RESTORE_FRAMES, INSTRUCTIONS_ATTR, LIVE_REGION_ATTR, MAX_LABEL_LENGTH, attachA11y, createLiveRegion, defineDndMessages, focusTargetsOf, labelOf };
