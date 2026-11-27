import { ArrayLayout, FieldArrayAddProps, FieldArrayEmptyProps, FieldArrayProps, RowActionsProps } from "../react/field-array.js";
import "../react/index.js";
import { ReactNode } from "react";
//#region src/fields/field-array.d.ts
/** Container class per layout (the element carrying `data-array`). */
export declare const ARRAY_CONTAINER_CLASS: Readonly<Record<ArrayLayout, string>>;
/** Row class per layout (each row element; `table` rows are styled from the container). */
export declare const ARRAY_ROW_CLASS: Readonly<Record<ArrayLayout, string>>;
/** Every row action / reorder button: a compact ghost icon button; `aria-disabled` ones dim and do not hover. */
export declare const ROW_ACTION_BUTTON_CLASS: string;
/** Styled `FieldArray` props: the headless ones (class names merge after the layout defaults). */
export type StyledFieldArrayProps = FieldArrayProps;
declare function StyledFieldArray({ layout, className, rowClassName, errorClassName, children, handle, drag, ...rest }: StyledFieldArrayProps): import("react/jsx-runtime").JSX.Element;
/**
 * Styled row actions: icon buttons (labels stay contextual for assistive tech and show as the
 * pointer title). Marked as a RowActions slot so the array still records the actions in the model
 * and gives them the table's "Actions" column.
 */
declare function StyledRowActions({ className, buttonClassName, text, ...rest }: RowActionsProps): import("react/jsx-runtime").JSX.Element;
/** Styled Add: an outline h-7 button with a "+" icon; `aria-disabled` at `max` dims it. */
declare function Add({ className, icon, ...rest }: FieldArrayAddProps): import("react/jsx-runtime").JSX.Element;
/** Styled empty state: a dashed, muted box (rendered only while the array has no rows). */
declare function Empty({ className, ...rest }: FieldArrayEmptyProps): import("react/jsx-runtime").JSX.Element;
/** Styled reorder handle: a grip icon button; pressed (grabbed) shows the ring. */
declare function ReorderHandle({ className, children }: {
  className?: string;
  children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/**
 * The styled repeater — import this (from `@kitora/form/fields`) for the catalog look; import
 * react/'s `FieldArray` only for a fully custom design.
 */
export declare const FieldArray: typeof StyledFieldArray & {
  RowActions: typeof StyledRowActions & {
    rowActionsSlot: true;
  };
  Add: typeof Add;
  Empty: typeof Empty;
  ReorderHandle: typeof ReorderHandle;
};
//#endregion
export {};