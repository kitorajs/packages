//#region src/core/regression.ts
/** The best-fit line `y = slope·x + intercept` through the points, or null when it is undefined (fewer than two distinct x). */
function linearRegression(points) {
	const n = points.length;
	if (n < 2) return null;
	let sx = 0;
	let sy = 0;
	for (const p of points) {
		sx += p.x;
		sy += p.y;
	}
	const mx = sx / n;
	const my = sy / n;
	let num = 0;
	let den = 0;
	for (const p of points) {
		num += (p.x - mx) * (p.y - my);
		den += (p.x - mx) ** 2;
	}
	if (den === 0) return null;
	const slope = num / den;
	return {
		slope,
		intercept: my - slope * mx
	};
}
//#endregion
export { linearRegression };
