import { Side } from "../core/vocabulary.js";
import { DockLayout, GroupNode, PanelId } from "../core/types.js";
import { DockApi, DockCommand } from "./panels.js";
//#region src/react/commands.d.ts
/** A group whose panels cannot change: its own lock or the whole layout's (DK28, DK80). */
export declare const isGroupLocked: (layout: DockLayout, group: GroupNode) => boolean;
/** Human names of the border sides, for menu labels. */
export declare const BORDER_NAMES: { readonly [S in Side]: string; };
/** Context-menu commands for tab `panel` of `group` (DK19, DK26). */
export declare function tabCommands(layout: DockLayout, api: DockApi, group: GroupNode, panel: PanelId, startRename: (id: PanelId) => void): DockCommand[];
/** Header commands for `group` (DK29, DK44): split the active tab right / down, maximise, zen, lock, close the group. */
export declare function groupCommands(layout: DockLayout, api: DockApi, group: GroupNode): DockCommand[];
//#endregion