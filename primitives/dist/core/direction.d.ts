//#region src/core/direction.d.ts
/** The reading direction of a text run: what `dir` holds and what `DirectionProvider` provides. */
export type Direction = "ltr" | "rtl";
/** A side named by the reading direction (`start`, `end`) or by the screen (`left`, `right`, `top`, `bottom`). */
export type LogicalSide = "start" | "end" | PhysicalSide;
/** A side of the screen. */
export type PhysicalSide = "left" | "right" | "top" | "bottom";
/**
 * The screen side a logical side lands on in `direction`: `start` is the left edge in left-to-right text and the right edge in
 * right-to-left text, `end` the other; a physical side is returned as it is. The sheet's side and the drawer's swipe direction read it.
 */
export declare function resolveLogicalSide(side: "start" | "end", direction: Direction): "left" | "right";
export declare function resolveLogicalSide(side: LogicalSide, direction: Direction): PhysicalSide;
//#endregion