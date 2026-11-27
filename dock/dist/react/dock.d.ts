import { DockAction, DockLayout, DropTarget, PanelInit, PanelState } from "../core/types.js";
import { ZoneGeometry } from "../core/hit-test.js";
import { DockMigrator, RestoreResult } from "../core/persist.js";
import { DockStorageAdapter } from "../core/storage.js";
import { LayoutSpec } from "../core/build.js";
import { DockAcceptRule } from "./drop.js";
import { PanelRegistry, TypedDockApi } from "./panels.js";
import { DockParts } from "./parts.js";
import { PanelEvent } from "./lifecycle.js";
import { DockMessages } from "./messages.js";
import { PopoutHost } from "./popout-host.js";
import { CSSProperties, ReactNode, Ref } from "react";
//#region src/react/dock.d.ts
/** Default delay before a change is written to `storage`, ms: one write per burst of changes (a sash drag commits once anyway). */
export declare const DOCK_SAVE_DELAY_MS = 300;
export interface DockProps<R extends PanelRegistry> {
  /** Every component this dock can show, from `defineDockPanels` (DK123). */
  readonly panels: R;
  /** Controlled layout (DK120); pair with `onLayoutChange`. */
  readonly layout?: DockLayout;
  /** Uncontrolled starting layout; wins over JSX children. Also what `reset()` returns to (DK71). */
  readonly defaultLayout?: DockLayout | LayoutSpec;
  /** Every applied change, with the action that caused it (DK78). */
  readonly onLayoutChange?: (next: DockLayout, action: DockAction) => void;
  /** Sees every action before it applies, with the layout it would produce; return false to veto (DK122). */
  readonly onAction?: (action: DockAction, next: DockLayout) => boolean | void;
  /** Asked before a panel closes, e.g. "save changes?" (DK22); false or a promise of false keeps it open. */
  readonly beforeClose?: (panel: PanelState) => boolean | Promise<boolean>;
  /**
   * Drop acceptance (DK39); the default keeps documents out of borders (DK91).
   * @default `defaultAccept`
   */
  readonly accept?: DockAcceptRule;
  /** Drop-zone sizes (DK40). */
  readonly geometry?: Partial<ZoneGeometry>;
  /**
   * Whether drops and maximise animate with View Transitions (DK37); always off under reduced motion.
   * @default true
   */
  readonly animate?: boolean;
  /** Turns a native drop from outside the dock (files, links) into a panel, or null to refuse (DK38). Payloads from `dockDragSourceProps` need no handler. */
  readonly onExternalDrop?: (data: DataTransfer, target: DropTarget) => PanelInit | null;
  /** Where the layout is saved and restored from (DK76). Restored once on mount; saved after each change. */
  readonly storage?: DockStorageAdapter;
  /**
   * Lift older saved layouts; used by `storage`, `load()` and the persistence helpers.
   * @default []
   */
  readonly migrators?: readonly DockMigrator[];
  /** The outcome of the mount-time restore from `storage` (also called when nothing was saved, with `rejected`). */
  readonly onRestore?: (result: RestoreResult) => void;
  /** Every panel event (DK88): shown, hidden, active, inactive, resized, moved. */
  readonly onPanelEvent?: (event: PanelEvent) => void;
  /** Presentation parts; the ui layer's `DOCK_UI` gives the styled set. */
  readonly parts?: Partial<DockParts>;
  /**
   * Accessible name, used in group region labels.
   * @default "Dock"
   */
  readonly label?: string;
  /** Opens real windows for `popout` (DK59, DK60); `browserPopoutHost()` from `@kitora/dock/popout`. Without one, pop-outs float in the page. */
  readonly popoutHost?: PopoutHost;
  /** The browser blocked a popout (or there is no host), so the panel floats in the page instead (DK67); the dock also announces it. */
  readonly onPopoutBlocked?: (panel: PanelState) => void;
  /** Replaces announcement texts (DK102). */
  readonly messages?: Partial<DockMessages>;
  /** Where announcements go; default the dock's own polite live region (DK102). */
  readonly announce?: (message: string) => void;
  /** The imperative API (DK121). */
  readonly ref?: Ref<TypedDockApi<R>>;
  /** Declarative default layout (DK118). */
  readonly children?: ReactNode;
  /** Extra class names for the dock's root element. */
  readonly className?: string;
  /** Inline styles for the dock's root element. */
  readonly style?: CSSProperties;
}
/**
 * A docking layout of tab groups, splits, borders and floating windows, driven by one reducer.
 * Controlled with `layout` + `onLayoutChange`, or uncontrolled from `defaultLayout` or `<DockSplit>` / `<DockGroup>` / `<DockPanel>` children.
 */
export declare function Dock<R extends PanelRegistry>({ panels, layout: controlledLayout, defaultLayout, onLayoutChange, onAction, beforeClose, accept, geometry: geometryOverrides, animate, onExternalDrop, storage, migrators, onRestore, onPanelEvent, parts: partOverrides, label, popoutHost, onPopoutBlocked, messages: messageOverrides, announce: announceProp, ref, children, className, style }: DockProps<R>): import("react/jsx-runtime").JSX.Element;
//#endregion