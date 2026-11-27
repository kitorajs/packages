import { InspectableForm } from "./model.js";
//#region src/devtools/panel.d.ts
/** The panel's tabs; canonical list. */
export declare const DEVTOOLS_TABS: readonly ["state", "events", "validation", "renders", "model"];
/** One of {@link DEVTOOLS_TABS}: a tab of the devtools panel. */
export type DevtoolsTab = (typeof DEVTOOLS_TABS)[number];
export interface FormDevtoolsProps {
  /** The form store to inspect. */
  form: InspectableForm;
  /**
   * Tab shown first.
   * @default "state"
   */
  initialTab?: DevtoolsTab;
  /** Classes for the panel root. */
  className?: string;
}
//#endregion