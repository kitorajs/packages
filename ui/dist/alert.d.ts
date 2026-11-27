import * as React from "react";
import { VariantProps } from "class-variance-authority";
//#region src/alert.d.ts
declare const alertVariants: (props?: ({
  variant?: "default" | "destructive" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
/** A callout box for a message, with an optional leading icon, title, description and action; a polite or assertive live region by variant. */
declare function Alert({ className, variant, role, ...props }: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>): import("react/jsx-runtime").JSX.Element;
/** The alert's heading line, beside the icon when there is one. */
declare function AlertTitle({ className, ...props }: React.ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** The alert's body text, under the title. */
declare function AlertDescription({ className, ...props }: React.ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** A control pinned to the alert's top end corner (a dismiss or undo button). */
declare function AlertAction({ className, ...props }: React.ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
//#endregion
export { Alert, AlertAction, AlertDescription, AlertTitle };