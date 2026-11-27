import { BaseFieldProps } from "./fields.js";
import { SignatureFormat } from "./signature-model.js";
//#region src/fields/signature.d.ts
export interface SignatureFieldProps extends Omit<BaseFieldProps, "pattern" | "prefix" | "suffix" | "counter" | "inputMode" | "minLength" | "maxLength" | "autoComplete" | "placeholder"> {
  /**
   * Stored shape: `png` (data URL) or `strokes` (vector points).
   * @default "png"
   */
  format?: SignatureFormat;
}
/** A canvas signature pad storing a PNG data URL (`format="png"`) or vector strokes (`format="strokes"`). */
export declare function SignatureField({ name, format, ...rest }: SignatureFieldProps): import("react/jsx-runtime").JSX.Element;
//#endregion