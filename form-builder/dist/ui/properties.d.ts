import { ReactNode } from "react";
//#region src/ui/properties.d.ts
/** Class names for the properties panel's parts. */
export interface PropertiesClassNames {
  readonly root?: string;
  readonly body?: string;
}
export interface BuilderPropertiesProps {
  /** Extra classes on the root element. */
  readonly className?: string;
  /** Classes for each part of the panel. */
  readonly classNames?: PropertiesClassNames;
  /** What shows with nothing selected; default the form overview (field count and problems). */
  readonly empty?: ReactNode;
}
/** The panel; follows the selection. `data-selection` names what it edits (`none`, `field`, `section`, `step`, `raw`). */
export declare function BuilderProperties({ className, classNames, empty }: BuilderPropertiesProps): import("react/jsx-runtime").JSX.Element;
//#endregion