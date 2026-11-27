import { FieldNode, FormDef } from "../core/model/types.js";
import { CreateFormStoreConfig, FormStore } from "../core/store.js";
import "../core/index.js";
import { ColCount, Responsive } from "../fields/layout-model.js";
import "../fields/index.js";
import { FieldDescriptor } from "./types.js";
import { WidgetRegistry } from "./registry.js";
import { ReactNode } from "react";
//#region src/auto/auto-form.d.ts
/** Labels for the array controls (override per form through `labels`). */
export declare const AUTO_FORM_LABELS: {
  readonly add: "Add";
  readonly remove: "Remove";
};
/** Display formats a `display` node may name in `props.format`. */
export declare const DISPLAY_FORMATS: Readonly<Record<string, (v: unknown) => string>>;
/** Render ONE node of the definition by name inside a hand-written layout ("logic in the definition, layout in JSX"). */
/**
 * Render one top-level field node of the provider's definition with
 * an optional label override (QuestionFlow's piped label, e.g. "Thanks Ada,
 * how old are you?"). Must render inside `<AutoFormProvider>`.
 */
export declare function AutoQuestion({ node, label }: {
  /** The top-level field node to render. */
  node: FieldNode;
  /** Label that replaces the node's own, such as a piped question. */
  label?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Render one field of the enclosing AutoForm's definition by path, so a hand-written layout can place generated fields. A missing path renders an inline alert rather than nothing, so a typo is visible. */
export declare function AutoField({ name }: {
  /** Absolute path of the field in the definition, such as `address.city`. */
  name: string;
}): import("react/jsx-runtime").JSX.Element;
interface StoreProps<T extends object, TOut> extends Omit<CreateFormStoreConfig<T, TOut>, "model"> {
  /** The definition the form's fields come from. */
  def: FormDef<T>;
  /** Called when the form submits and passes validation, with the output values. */
  onSubmit?: (payload: TOut) => void | Promise<void>;
  /**
   * Widget registry that maps each field `type` to its component.
   * @default `defaultWidgets`
   */
  widgets?: WidgetRegistry;
  /** Receives the form store once (tests, external controls). */
  onStore?: (store: FormStore<T, TOut>) => void;
}
/** A definition-backed form whose layout you write yourself with <AutoField>. */
export declare function AutoFormProvider<T extends object, TOut = T>(props: StoreProps<T, TOut> & {
  /** The hand-written layout, with `<AutoField>` where generated fields go. */
  children: ReactNode;
  /** Classes for the form element. */
  className?: string;
}): import("react/jsx-runtime").JSX.Element;
export interface AutoFormProps<T extends object, TOut = T> extends Omit<CreateFormStoreConfig<T, TOut>, "model"> {
  /** The definition to render (from `defineForm`). */
  def?: FormDef<T>;
  /**
   * Field manifest to render when no `def` is given.
   * @deprecated the older field manifest; converted with `fromManifest`. Pass `def` instead.
   */
  fields?: FieldDescriptor[];
  /** Called when the form submits and passes validation, with the output values. */
  onSubmit?: (payload: TOut) => void | Promise<void>;
  /**
   * Widget registry that maps each field `type` to its component.
   * @default `defaultWidgets`
   */
  widgets?: WidgetRegistry;
  /** Receives the form store once (tests, external controls). */
  onStore?: (store: FormStore<T, TOut>) => void;
  /**
   * Grid columns for the top-level layout.
   * @default 1
   */
  cols?: Responsive<ColCount>;
  /**
   * Label of the submit button (and of the wizard's last-step button).
   * @default "Submit"
   */
  submitLabel?: ReactNode;
  /** Hide the built-in submit button (e.g. when an external action bar submits). */
  hideSubmit?: boolean;
  /** Extra content rendered after the generated fields, above the submit button. */
  children?: ReactNode;
}
/** Render a styled, validated form from a definition (or, deprecated, a field manifest). */
export declare function AutoForm<T extends object, TOut = T>({ def, fields, cols, submitLabel, hideSubmit, children, ...rest }: AutoFormProps<T, TOut>): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};