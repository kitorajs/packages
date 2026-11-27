import { ORIGIN } from "./geometry.js";
//#region src/core/scripted-sensor.ts
/** Thrown when a script asks for something the engine cannot do; a test failing loudly beats a drag silently not happening. */
var ScriptedDragError = class extends Error {
	name = "ScriptedDragError";
};
/** A new scripted sensor; pass it in `sensors` (or attach it to `engine.context`). */
function scriptedSensor() {
	let context = null;
	const ctx = () => {
		if (!context) throw new ScriptedDragError("scriptedSensor: not attached to an engine");
		return context;
	};
	return {
		attach(next) {
			context = next;
			return () => {
				if (context === next) context = null;
			};
		},
		drag(id, options = {}) {
			const c = ctx();
			const start = options.from ?? c.pointFor(id) ?? ORIGIN;
			if (!c.press({
				id,
				ids: options.ids,
				pointer: start,
				kind: "script",
				keys: options.keys
			})) throw new ScriptedDragError(`scriptedSensor: the engine refused a drag of "${id}" (busy, unknown or disabled)`);
			let pointer = start;
			const handle = {
				to(targetId, position) {
					const point = c.pointFor(targetId, position);
					if (!point) throw new ScriptedDragError(`scriptedSensor: target "${targetId}" has no rect`);
					pointer = point;
					c.move(point);
					return handle;
				},
				moveTo(point) {
					pointer = point;
					c.move(point);
					return handle;
				},
				moveBy(dx, dy) {
					pointer = {
						x: pointer.x + dx,
						y: pointer.y + dy
					};
					c.move(pointer);
					return handle;
				},
				keys(keys) {
					c.setKeys(keys);
					return handle;
				},
				tick() {
					c.tick();
					return handle;
				},
				drop: () => c.release(),
				cancel: () => c.cancel("escape")
			};
			return handle;
		}
	};
}
//#endregion
export { ScriptedDragError, scriptedSensor };
