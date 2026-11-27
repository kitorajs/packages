import { createIdGenerator } from "@kitora/primitives/core";
//#region src/core/ids.ts
/** The default factory: a per-stack counter, so two stacks on one page never share ids by accident of order. */
function counterIds(prefix = "") {
	const next = createIdGenerator(`overlay-${prefix}`);
	return () => next();
}
//#endregion
export { counterIds };
