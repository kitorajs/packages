import { PanelId } from "../core/types.js";
import { DockApi } from "./panels.js";
import "./parts.js";
//#region src/react/context.d.ts
/** The imperative API of the nearest dock (DK121). */
export declare function useDock(): DockApi;
/** What `usePanel()` returns inside a panel's content. */
export interface PanelHandle {
  readonly id: PanelId;
  /** The current tab of its group or the open view of its border (also while a maximise hides it). */
  readonly isActive: boolean;
  /** Actually on screen: active, and not hidden by a maximise (DK88). */
  readonly isVisible: boolean;
  close(): Promise<boolean>;
  setTitle(title: string): boolean;
}
/** The panel this content renders in. */
export declare function usePanel(): PanelHandle;
//#endregion