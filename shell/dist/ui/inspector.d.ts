import { ReactNode } from "react";
//#region src/ui/inspector.d.ts
interface PartProps {
  /** The part's content. */
  readonly children?: ReactNode;
  /** Extra classes on the part. */
  readonly className?: string;
}
/** The inspector's frame: a full-height column for the header, body and footer; `data-mode` says whether it is a split pane or a sheet. */
declare function InspectorRoot({ children, className }: PartProps): import("react/jsx-runtime").JSX.Element;
/** The title row; renders nothing inside the phone sheet (the sheet has its own). */
declare function InspectorHeader({ children, className }: PartProps): import("react/jsx-runtime").JSX.Element | null;
/** The inspector's heading (an `h2`), inside `Inspector.Header`. */
declare function InspectorTitle({ children, className }: PartProps): import("react/jsx-runtime").JSX.Element;
/** The button that closes the inspector, inside `Inspector.Header`; an X unless `children` replaces it. */
declare function InspectorClose({ className, label, children }: PartProps & {
  /** The button's accessible name. @default "Close details" */
  readonly label?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The inspector's scrolling content. */
declare function InspectorBody({ children, className }: PartProps): import("react/jsx-runtime").JSX.Element;
/** A bar under the body for the inspector's actions. */
declare function InspectorFooter({ children, className }: PartProps): import("react/jsx-runtime").JSX.Element;
/** A label and value row for an inspector's property list (inside a `<dl>`). */
export declare function InspectorField({ label, children, className }: {
  /** The property's name (`<dt>`). */
  readonly label: string;
  /** The property's value (`<dd>`). */
  readonly children: ReactNode;
  /** Extra classes on the row. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The inspector compound parts. */
export declare const Inspector: {
  readonly Root: typeof InspectorRoot;
  readonly Header: typeof InspectorHeader;
  readonly Title: typeof InspectorTitle;
  readonly Close: typeof InspectorClose;
  readonly Body: typeof InspectorBody;
  readonly Footer: typeof InspectorFooter;
  readonly Field: typeof InspectorField;
};
/** The parts of `ShellInspector` that `classNames` can style. */
export type ShellInspectorPart = "root" | "header" | "title" | "close" | "body" | "footer";
export interface ShellInspectorProps {
  /** The inspector's heading; not drawn in the sheet off desktop, which has its own title. */
  readonly title: ReactNode;
  /** Buttons beside the close button. */
  readonly actions?: ReactNode;
  /** The scrolling body. */
  readonly children: ReactNode;
  /** A bar under the body (actions). */
  readonly footer?: ReactNode;
  /** Extra classes on the inspector. */
  readonly className?: string;
  /** Extra classes per part. @default {} */
  readonly classNames?: Partial<Record<ShellInspectorPart, string>>;
}
/** The preset: title row with actions and a close button, a scrolling body, an optional footer. */
export declare function ShellInspector({ title, actions, children, footer, className, classNames }: ShellInspectorProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};