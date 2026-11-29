import { Json } from "../core/model/types.js";
import "../core/index.js";
import { ModelCompositeSpec } from "../react/composite.js";
import "../react/index.js";
import { LabelSlotProps } from "./field-help.js";
import { ReactNode } from "react";
//#region src/fields/composite-paths.d.ts
/** One write a composite asks for: `value` at the dot `path`. */
export interface CompositeWrite {
  readonly path: string;
  readonly value: unknown;
}
/** The current value of each owned path, keyed by the path as given. */
export type CompositeValues = Readonly<Record<string, unknown>>;
/** How a composite reads its control value from its paths and writes it back. */
export interface CompositeSpec<C> {
  /** Every path the composite reads or writes (its values re-render the control). */
  readonly paths: readonly string[];
  /** The control value the stored values mean (a legacy record with both flags on reads as on). */
  readonly read: (values: CompositeValues) => C;
  /** The writes that store `next`; paths outside `paths` are allowed but do not re-render the control. */
  readonly write: (next: C, values: CompositeValues) => readonly CompositeWrite[];
}
/** Bind a control to several paths (see the module comment). */
export declare function useCompositeValue<C>(spec: CompositeSpec<C>): {
  value: C;
  setValue: (next: C) => void;
};
/** The composite spec (`paths`, `read`, `write`) plus the switch's own chrome. */
export interface CompositeSwitchFieldProps extends CompositeSpec<boolean>, LabelSlotProps {
  /** Label beside the switch. */
  label?: ReactNode;
  /** Help text under the label. */
  description?: ReactNode;
  /** Whether the switch is disabled. */
  disabled?: boolean;
}
/** A switch whose on/off is read from and written to several paths (`CompositeSpec<boolean>`). */
export declare function CompositeSwitchField({ label, labelAddon, labelEnd, help, renderHelp, helpDisplay, description, disabled, ...spec }: CompositeSwitchFieldProps): import("react/jsx-runtime").JSX.Element;
/** Control types a model composite renders out of the box; anything else shows an error placeholder. */
export declare const COMPOSITE_CONTROLS: {
  readonly switch: "switch";
  readonly checkbox: "checkbox";
  readonly select: "select";
};
/** Presentational control of a model composite: value in, `onChange` out, the rule state as flags. */
export interface CompositeControlProps extends LabelSlotProps {
  /** Which control to draw: `"switch"`, `"checkbox"` or `"select"` (`COMPOSITE_CONTROLS`); any other shows an error placeholder. */
  type: string;
  /** Label of the control. */
  label?: ReactNode;
  /** Help text under the label. */
  description?: ReactNode;
  /** The composite's current value as `read` computes it. */
  value: unknown;
  /** Called when the user changes the control, with the new value to pass to `write`. */
  onChange: (next: Json) => void;
  /** Whether the control is disabled. */
  disabled: boolean;
  /** Whether the control shows as read-only text. */
  readOnly: boolean;
  /** The composite key: posted as the control value in a native submit (`server/` applies it through `write`). */
  postName: string;
  /** Extra control settings from the model; a select reads its `options` (`[{ value, label }]`) here. */
  props?: ModelCompositeSpec["props"];
}
/** Renders the control for `type` (switch / checkbox / select) in the field chrome. */
export declare function CompositeControl({ type, label, labelAddon, labelEnd, help, renderHelp, helpDisplay, description, value, onChange, disabled, readOnly, postName, props }: CompositeControlProps): import("react/jsx-runtime").JSX.Element;
/** `<CompositeField>` props: the composite node (JSON) plus the scopes AutoForm resolved (JSX leaves them out). */
export interface CompositeFieldProps extends ModelCompositeSpec, LabelSlotProps {
  /** Scopes override for a renderer that resolves names itself (AutoForm); JSX uses the enclosing `FieldScope` / row. */
  scopes?: readonly string[];
}
/**
 * A MODEL composite (N11): one control over several stored paths whose `read`
 * and `write` are expressions, so it is part of the form's definition (JSON,
 * AutoForm, server) — unlike `CompositeSwitchField`, whose functions are JSX
 * only. Renders nothing while hidden (`visibleIf`) or before the model knows it.
 */
export declare function CompositeField({ scopes, labelAddon, labelEnd, help, renderHelp, helpDisplay, ...spec }: CompositeFieldProps): import("react/jsx-runtime").JSX.Element | null;
//#endregion