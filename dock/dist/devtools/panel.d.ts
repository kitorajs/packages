import { DockAction } from "../core/types.js";
import { ZoneGeometry } from "../core/hit-test.js";
import { DockApi } from "../react/panels.js";
import "../react/index.js";
//#region src/devtools/panel.d.ts
/** How many actions the log keeps. */
export declare const DEVTOOLS_LOG_LIMIT = 50;
/** One row of the devtools action log: the action and the layout outline after it. */
export interface DockLogEntry {
  /** The action's running number since the panel mounted. */
  readonly n: number;
  /** The action the dock dispatched. */
  readonly action: DockAction;
  /** The layout tree as indented text after the action. */
  readonly outline: string;
}
export interface DockDevtoolsProps {
  /** The dock to inspect (`<Dock ref>` or `useDock()`); null renders nothing yet. */
  readonly api: DockApi | null;
  /** The zone geometry the dock uses, when it is not the default. */
  readonly geometry?: Partial<ZoneGeometry>;
  /** Extra class names for the panel's root element. */
  readonly className?: string;
}
/** The inspector panel. Mount it next to the dock; it reads the dock only through `api`. */
export declare function DockDevtools({ api, geometry, className }: DockDevtoolsProps): import("react/jsx-runtime").JSX.Element | null;
//#endregion