import { FieldHelp } from "../core/model/types.js";
import "../core/index.js";
import { ColCount, Responsive, Span } from "../fields/layout-model.js";
import { SelectOption } from "../fields/fields.js";
import "../fields/index.js";
import { ReactNode } from "react";
//#region src/auto/types.d.ts
/** Members every entry of the deprecated AutoForm field manifest shares, whatever its `type`. */
export interface CommonFieldDescriptor {
  name: string;
  label?: ReactNode;
  description?: ReactNode;
  /** The field's help as data (a "?" beside the label). */
  help?: FieldHelp;
  /** Any node on the label's line, after the label (outside the `<label>`). */
  labelAddon?: ReactNode;
  /** Any node at the far end of the label's line. */
  labelEnd?: ReactNode;
  required?: boolean;
  span?: Responsive<Span>;
  /** Render this field only when another field's value matches (wraps in <When>). */
  when?: {
    path: string;
    is: unknown;
  };
}
/** One entry of the deprecated AutoForm field manifest (pass a definition as `def` instead); `type` picks the control. */
export type FieldDescriptor = (CommonFieldDescriptor & {
  type: "text" | "email" | "tel" | "password" | "number" | "textarea";
  placeholder?: string;
  rows?: number;
}) | (CommonFieldDescriptor & {
  type: "select";
  options: SelectOption[];
  placeholder?: string;
}) | (CommonFieldDescriptor & {
  type: "checkbox" | "switch";
}) | (CommonFieldDescriptor & {
  type: "money" | "phone" | "address";
}) | {
  type: "section";
  title?: ReactNode;
  description?: ReactNode;
  cols?: Responsive<ColCount>;
  fields: FieldDescriptor[];
};
//#endregion