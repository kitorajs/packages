import { DockApi } from "../react/panels.js";
import "../react/index.js";
import { KeybindingRule, KeyboardPlugin } from "@kitora/keyboard";
//#region src/keyboard/plugin.d.ts
/** The plugin's namespace: every command id starts with `dock.` (K125). */
export declare const DOCK_PLUGIN = "dock";
/** How many numbered group and tool-panel commands exist (Mod+K 1…9, Alt+1…9). */
export declare const DOCK_NUMBERED_COMMANDS = 9;
/** Share of its split one grow / shrink step moves (DK97's keyboard sash, as a command). */
export declare const DOCK_RESIZE_STEP = 0.05;
/** Every command id, by name, so hosts bind or run them without string typos. */
export declare const DOCK_COMMANDS: {
  readonly closeTab: "dock.closeTab";
  readonly closeAll: "dock.closeAll";
  readonly splitRight: "dock.splitRight";
  readonly splitDown: "dock.splitDown";
  readonly moveTabLeft: "dock.moveTabLeft";
  readonly moveTabRight: "dock.moveTabRight";
  readonly moveTabTo: "dock.moveTabTo";
  readonly maximizeGroup: "dock.maximizeGroup";
  readonly float: "dock.float";
  readonly popout: "dock.popout";
  readonly dockBack: "dock.dockBack";
  readonly toggleSidebar: "dock.toggleSidebar";
  readonly togglePanel: "dock.togglePanel";
  readonly resetLayout: "dock.resetLayout";
  readonly growGroup: "dock.growGroup";
  readonly shrinkGroup: "dock.shrinkGroup";
  readonly nextGroup: "dock.nextGroup";
  readonly previousGroup: "dock.previousGroup";
};
/** A dock command id: one of `DOCK_COMMANDS`, or a numbered focus-group or toggle-tool-panel command. */
export type DockCommandId = (typeof DOCK_COMMANDS)[keyof typeof DOCK_COMMANDS] | `dock.focusGroup.${number}` | `dock.toggleToolPanel.${number}`;
/** `dock.focusGroup.<n>`, 1-based. */
export declare const focusGroupCommand: (n: number) => `dock.focusGroup.${number}`;
/** `dock.toggleToolPanel.<n>`, 1-based over the borders' views (left, bottom, right, top). */
export declare const toggleToolPanelCommand: (n: number) => `dock.toggleToolPanel.${number}`;
/** The context keys the plugin provides (K30), read on demand from focus and the layout. */
export declare const DOCK_CONTEXT_KEYS: {
  /** Focus is inside the dock. */
  readonly focus: "dockFocus";
  /** Focus is inside a tab group. */
  readonly groupFocus: "dockGroupFocus";
  /** Focus is on a tab. */
  readonly tabFocus: "dockTabFocus";
  /** A group is maximised. */
  readonly maximized: "dockMaximized";
  /** The layout is locked (edit mode off, DK80). */
  readonly editMode: "dockEditMode";
  /** Focus is inside a floating window. */
  readonly floating: "dockFloating";
};
/** The default keybindings (plugin layer, K37, K127); the user layer overrides any of them. */
export declare const DEFAULT_DOCK_KEYBINDINGS: readonly KeybindingRule<DockCommandId>[];
/** Command titles (palette, cheatsheet); replace any to translate. */
export interface DockKeyboardMessages {
  readonly category: string;
  focusGroup(n: number): string;
  toggleToolPanel(n: number): string;
  readonly closeTab: string;
  readonly closeAll: string;
  readonly splitRight: string;
  readonly splitDown: string;
  readonly moveTabLeft: string;
  readonly moveTabRight: string;
  readonly moveTabTo: string;
  readonly maximizeGroup: string;
  readonly float: string;
  readonly popout: string;
  readonly dockBack: string;
  readonly toggleSidebar: string;
  readonly togglePanel: string;
  readonly resetLayout: string;
  readonly growGroup: string;
  readonly shrinkGroup: string;
  readonly nextGroup: string;
  readonly previousGroup: string;
}
/** The English titles of the dock commands; override any of them through `messages`. */
export declare const DEFAULT_DOCK_KEYBOARD_MESSAGES: DockKeyboardMessages;
/** Options for `dockKeyboardPlugin`: keybindings, command titles and weight. */
export interface DockKeyboardOptions {
  /** Replaces the default keybindings (K127); `[]` registers commands only. */
  readonly keybindings?: readonly KeybindingRule<DockCommandId>[];
  /** Command titles that replace the defaults in `DEFAULT_DOCK_KEYBOARD_MESSAGES`. */
  readonly messages?: Partial<DockKeyboardMessages>;
  /** Keybinding weight among plugins (K127). */
  readonly weight?: number;
}
/**
 * The dock plugin for one dock (`api` from `<Dock ref>` or `useDock()`), or for
 * whichever dock a function returns (nested docks: return the focused one).
 * Install with `keyboard.plugin(dockKeyboardPlugin(api))`, or `useDockKeyboard`.
 */
export declare function dockKeyboardPlugin(dock: DockApi | (() => DockApi | null), options?: DockKeyboardOptions): KeyboardPlugin;
//#endregion