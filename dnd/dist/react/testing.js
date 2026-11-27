import { scriptedSensor } from "../core/scripted-sensor.js";
import { DRAGGABLE_ATTR, DROPPABLE_ATTR } from "../dom/env.js";
//#region src/react/testing.ts
/** Default box size `stackLayout` gives each element, in px. */
const TEST_ITEM_SIZE = {
	width: 200,
	height: 30
};
/** Gives `el` a fixed viewport box (jsdom lays nothing out). */
function setBox(el, rect) {
	Object.defineProperty(el, "getBoundingClientRect", {
		configurable: true,
		value: () => new DOMRect(rect.left, rect.top, rect.width, rect.height)
	});
}
/**
* jsdom only: lays every registered element under `root` out in document
* order. Leaves (no registered element inside) get consecutive boxes along
* `axis`; an element that contains registered elements (a list, a column) gets
* the box around them, or an empty slot after the last leaf when it holds none.
*/
function stackLayout(root = document, options = {}) {
	const { axis = "y", width = TEST_ITEM_SIZE.width, height = TEST_ITEM_SIZE.height } = options;
	const selector = `[${DRAGGABLE_ATTR}], [${DROPPABLE_ATTR}]`;
	const all = [...root.querySelectorAll(selector)];
	const leaves = all.filter((el) => el.querySelector(selector) === null);
	const step = axis === "y" ? height : width;
	const boxes = /* @__PURE__ */ new Map();
	leaves.forEach((el, i) => boxes.set(el, axis === "y" ? {
		left: 0,
		top: i * step,
		width,
		height
	} : {
		left: i * step,
		top: 0,
		width,
		height
	}));
	let slot = leaves.length;
	for (const el of all) {
		if (boxes.has(el)) continue;
		const inner = [...el.querySelectorAll(selector)].flatMap((child) => boxes.get(child) ?? []);
		if (inner.length === 0) {
			boxes.set(el, axis === "y" ? {
				left: 0,
				top: slot * step,
				width,
				height
			} : {
				left: slot * step,
				top: 0,
				width,
				height
			});
			slot += 1;
			continue;
		}
		const left = Math.min(...inner.map((r) => r.left));
		const top = Math.min(...inner.map((r) => r.top));
		boxes.set(el, {
			left,
			top,
			width: Math.max(...inner.map((r) => r.left + r.width)) - left,
			height: Math.max(...inner.map((r) => r.top + r.height)) - top
		});
	}
	for (const [el, rect] of boxes) setBox(el, rect);
}
/** A scripted sensor plus the provider props and layout a jsdom drag test needs; see the file header. */
function createTestDnd() {
	const sensor = scriptedSensor();
	return {
		sensor,
		providerProps: {
			sensors: [sensor],
			autoScroll: false,
			presentation: false
		},
		layout: (root, options) => stackLayout(root, options),
		drag: (id, options) => sensor.drag(id, options)
	};
}
//#endregion
export { TEST_ITEM_SIZE, createTestDnd, stackLayout };
