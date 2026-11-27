//#region src/core/snap.ts
/** Rounds a point to the nearest multiple of `grid`; returns it unchanged when `grid` is 0 or less. */
function snapToGrid(p, grid) {
	if (grid <= 0) return p;
	return {
		x: Math.round(p.x / grid) * grid,
		y: Math.round(p.y / grid) * grid
	};
}
/** The three alignment lines of a box along one axis: start, centre, end. */
function stops(start, size) {
	return [
		start,
		start + size / 2,
		start + size
	];
}
/**
* Pulls `moving` onto the nearest edge or centre of any `other` box within `threshold`
* (flow units), independently on each axis, and reports the guide lines to draw.
*/
function alignGuides(moving, others, threshold) {
	let bestX;
	let bestY;
	for (const o of others) {
		for (const ms of stops(moving.x, moving.width)) for (const os of stops(o.x, o.width)) {
			const delta = os - ms;
			if (Math.abs(delta) <= threshold && (!bestX || Math.abs(delta) < Math.abs(bestX.delta))) bestX = {
				delta,
				line: os
			};
		}
		for (const ms of stops(moving.y, moving.height)) for (const os of stops(o.y, o.height)) {
			const delta = os - ms;
			if (Math.abs(delta) <= threshold && (!bestY || Math.abs(delta) < Math.abs(bestY.delta))) bestY = {
				delta,
				line: os
			};
		}
	}
	const dx = bestX?.delta ?? 0;
	const dy = bestY?.delta ?? 0;
	const placed = {
		...moving,
		x: moving.x + dx,
		y: moving.y + dy
	};
	const guides = [];
	if (bestX) {
		const line = bestX.line;
		const hits = others.filter((o) => stops(o.x, o.width).some((s) => Math.abs(s - line) < .5));
		const ys = [
			placed.y,
			placed.y + placed.height,
			...hits.flatMap((o) => [o.y, o.y + o.height])
		];
		guides.push({
			axis: "x",
			x: line,
			from: Math.min(...ys),
			to: Math.max(...ys)
		});
	}
	if (bestY) {
		const line = bestY.line;
		const hits = others.filter((o) => stops(o.y, o.height).some((s) => Math.abs(s - line) < .5));
		const xs = [
			placed.x,
			placed.x + placed.width,
			...hits.flatMap((o) => [o.x, o.x + o.width])
		];
		guides.push({
			axis: "y",
			y: line,
			from: Math.min(...xs),
			to: Math.max(...xs)
		});
	}
	return {
		dx,
		dy,
		guides
	};
}
//#endregion
export { alignGuides, snapToGrid };
