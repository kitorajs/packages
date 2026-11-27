import { labelOf } from "./a11y.js";
//#region src/dom/keyboard-moves.ts
/** The kinds of move a menu offers. */
const MOVE_CHOICES = [
	"top",
	"up",
	"down",
	"bottom",
	"list"
];
/**
* The moves item `id` can make right now: up, down, to the top and bottom of
* its own list (only those that change something), then the end of every
* other list registered on `dnd` that is not disabled. Lists are found from
* the registered item targets (their `container`) and container targets.
* The item's own list is never offered as "Move to": its home is its item
* target's list, else the list its draggable registered in (a kanban card that
* is a draggable only, with the column as its one target, is home in that column).
*/
function moveChoices(dnd, id, labels) {
	const targets = dnd.droppables();
	const self = targets.find((t) => t.id === id);
	const home = self?.spec.kind === "item" ? self.spec.container : dnd.draggables().find((d) => d.id === id)?.container;
	const containers = [];
	for (const t of targets) {
		const c = t.spec.kind === "item" ? t.spec.container : t.id;
		if (!containers.includes(c)) containers.push(c);
	}
	const itemsOf = (container) => targets.filter((t) => t.spec.kind === "item" && t.spec.container === container && !t.spec.disabled);
	const out = [];
	const ctx = dnd.engine.context;
	const virtual = ctx.virtualAt(id);
	if (virtual) {
		const { container, index: at, count } = virtual;
		const idAt = (i) => ctx.virtualIdAt(container, i);
		const first = idAt(0);
		const last = idAt(count - 1);
		const prev = idAt(at - 1);
		const next = idAt(at + 1);
		if (at > 1 && first !== void 0) out.push({
			kind: "top",
			key: "top",
			label: labels.top,
			target: first,
			position: "before"
		});
		if (at > 0 && prev !== void 0) out.push({
			kind: "up",
			key: "up",
			label: labels.up,
			target: prev,
			position: "before"
		});
		if (next !== void 0) out.push({
			kind: "down",
			key: "down",
			label: labels.down,
			target: next,
			position: "after"
		});
		if (at < count - 2 && last !== void 0) out.push({
			kind: "bottom",
			key: "bottom",
			label: labels.bottom,
			target: last,
			position: "after"
		});
	} else if (home !== void 0) {
		const list = dnd.itemsIn(home).map((x) => x.id).filter((x) => targets.some((t) => t.id === x));
		const at = list.indexOf(id);
		const first = list[0];
		const last = list.at(-1);
		const prev = list[at - 1];
		const next = list[at + 1];
		if (at > 1 && first !== void 0) out.push({
			kind: "top",
			key: "top",
			label: labels.top,
			target: first,
			position: "before"
		});
		if (at > 0 && prev !== void 0) out.push({
			kind: "up",
			key: "up",
			label: labels.up,
			target: prev,
			position: "before"
		});
		if (at >= 0 && next !== void 0) out.push({
			kind: "down",
			key: "down",
			label: labels.down,
			target: next,
			position: "after"
		});
		if (at >= 0 && at < list.length - 2 && last !== void 0) out.push({
			kind: "bottom",
			key: "bottom",
			label: labels.bottom,
			target: last,
			position: "after"
		});
	}
	const homeList = virtual?.container ?? home;
	for (const c of containers) {
		if (c === homeList) continue;
		const own = dnd.targetOf(c);
		if (own?.spec.disabled) continue;
		const last = itemsOf(c).at(-1);
		const name = own ? labelOf(own.el, c) : last?.el.parentElement?.closest("[aria-label]")?.getAttribute("aria-label") ?? c;
		if (last) out.push({
			kind: "list",
			key: `list:${c}`,
			label: labels.toList(name),
			target: last.id,
			position: "after"
		});
		else if (own) out.push({
			kind: "list",
			key: `list:${c}`,
			label: labels.toList(name),
			target: c,
			position: "inside"
		});
	}
	return out;
}
function centerOf(el) {
	const r = el?.getBoundingClientRect();
	return r ? {
		x: r.left + r.width / 2,
		y: r.top + r.height / 2
	} : {
		x: 0,
		y: 0
	};
}
/**
* Runs `choice` for item `id` as a keyboard drag; resolves with the end event,
* or null when the drag could not start (busy, disabled, unknown) or the
* target is not measurable (it is cancelled then).
*/
function runMoveChoice(dnd, id, choice) {
	const ctx = dnd.engine.context;
	if (!ctx.press({
		id,
		pointer: ctx.pointFor(id) ?? centerOf(dnd.elementOf(id)),
		kind: "keyboard"
	})) return Promise.resolve(null);
	const virtual = ctx.virtualAt(choice.target);
	if (virtual && ctx.revealVirtual(virtual.container, virtual.index) !== null) ctx.remeasure();
	const point = ctx.pointFor(choice.target, choice.position);
	if (!point) {
		ctx.cancel("programmatic");
		return Promise.resolve(null);
	}
	ctx.move(point);
	return ctx.release();
}
//#endregion
export { MOVE_CHOICES, moveChoices, runMoveChoice };
