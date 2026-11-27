import { NumberFieldModel } from "./use-number-field.js";
import "react";
//#region src/react/number-field/context.d.ts
/** What the number field parts share: the model (see `useNumberFieldModel`). */
export type NumberFieldRootContextValue = NumberFieldModel;
/** The enclosing `NumberField.Root`'s model; throws outside one. */
export declare function useNumberFieldRootContext(): NumberFieldRootContextValue;
//#endregion