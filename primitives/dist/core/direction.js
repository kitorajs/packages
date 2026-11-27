//#region src/core/direction.ts
function resolveLogicalSide(side, direction) {
	if (side === "start") return direction === "rtl" ? "right" : "left";
	if (side === "end") return direction === "rtl" ? "left" : "right";
	return side;
}
//#endregion
export { resolveLogicalSide };
