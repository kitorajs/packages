import { CollisionTrace, DEVTOOLS_CORNERS, DEVTOOLS_EVENTS, DEVTOOLS_TARGET_ATTR, DevtoolsCorner, DevtoolsEvent, InspectableDnd, ModifierTrace, TIMELINE_LIMIT, TimelineEntry, appendTimeline, formatOp, modifierTrace, timelineText, traceCollision } from "./model.js";
import { DndDevtoolsProps } from "./panel.js";
//#region src/devtools/index.d.ts
/** The in-page drag inspector (targets, collisions, sensor state, modifier trace, timeline). Renders nothing in production. */
export declare function DndDevtools(props: DndDevtoolsProps): import("react/jsx-runtime").JSX.Element | null;
/** True when this build includes the inspector (a development build). */
export declare const DND_DEVTOOLS_ENABLED: boolean;
//#endregion
export { type CollisionTrace, DEVTOOLS_CORNERS, DEVTOOLS_EVENTS, DEVTOOLS_TARGET_ATTR, type DevtoolsCorner, type DevtoolsEvent, type DndDevtoolsProps, type InspectableDnd, type ModifierTrace, TIMELINE_LIMIT, type TimelineEntry, appendTimeline, formatOp, modifierTrace, timelineText, traceCollision };