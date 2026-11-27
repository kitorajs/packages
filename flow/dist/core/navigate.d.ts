import { FlowNode, SizeMap } from "./model.js";
//#region src/core/navigate.d.ts
/** Directions the arrow keys move focus between nodes. */
export declare const NAV_DIRECTIONS: readonly ["left", "right", "up", "down"];
/** One of `NAV_DIRECTIONS`. */
export type NavDirection = (typeof NAV_DIRECTIONS)[number];
/** The id of the nearest node from `fromId` in `direction`, or undefined when none lies that way; the first node when `fromId` is not found. */
export declare function nearestNode(fromId: string, direction: NavDirection, nodes: readonly FlowNode<unknown>[], sizes: SizeMap): string | undefined;
//#endregion