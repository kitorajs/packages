import { BaseFieldProps } from "./fields.js";
//#region src/fields/inline-edit.d.ts
/** Keys on the shown value that start editing (Enter, and F2 as in spreadsheets); the pickers kit's list. */
export declare const INLINE_EDIT_KEYS: readonly string[];
/** Shows the value as text and swaps in an input on click or `INLINE_EDIT_KEYS`; Enter commits, Escape cancels. */
export declare function InlineEditField({ name, ...rest }: BaseFieldProps): import("react/jsx-runtime").JSX.Element;
//#endregion