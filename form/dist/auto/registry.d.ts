import { FieldHelp, FieldNode, Json, JsonObject } from "../core/model/types.js";
import { ValueKind } from "../core/value-types.js";
import "../core/index.js";
import { ColCount, Responsive, Span } from "../fields/layout-model.js";
import { ChoiceOption } from "../fields/choice.js";
import "../fields/index.js";
import { ComponentType, ReactNode } from "react";
//#region src/auto/registry.d.ts
/** What a widget receives: the bound path, its node, and the node's presentation already resolved. */
export interface WidgetProps {
  /** Absolute concrete path (`items.2.qty`) — bind with `useField(name)`. */
  name: string;
  /** The definition's field node this widget renders. */
  node: FieldNode;
  /** The field's resolved label. */
  label?: ReactNode;
  /** The field's resolved help text, shown under the control. */
  description?: ReactNode;
  /** The node's help data (drawn by the field as a "?" beside the label, or inline, per the form's choice). */
  help?: FieldHelp;
  /** A node for the label's line from the deprecated manifest's presentation (`labelAddon`). */
  labelAddon?: ReactNode;
  /** A node for the far end of the label's line from the deprecated manifest's presentation (`labelEnd`). */
  labelEnd?: ReactNode;
  /** The field's resolved placeholder. */
  placeholder?: string;
  /**
   * Static, computed (from the record) or loaded (resource) options, their texts resolved: value and label, and from a
   * definition's option also `disabled`, `description`, `meta` and `help` (the cards widgets draw them).
   */
  options: ChoiceOption[];
  /** `node.props` (JSON only), e.g. `{ rows: 4 }`. */
  props: JsonObject;
  /** Grid columns the field spans in the form layout. */
  span?: Responsive<Span>;
}
/**
 * Value kind a widget edits (documentation + tooling; composites use it for
 * `empty()`, the server decoder coerces posted text by it). The list is the
 * core's {@link VALUE_KINDS}: the React-free decoder needs the same vocabulary.
 */
export declare const WIDGET_VALUE_TYPES: readonly ["string", "number", "boolean", "date", "object", "array", "unknown"];
/** One of {@link WIDGET_VALUE_TYPES}: the kind of value a widget edits. */
export type WidgetValueType = ValueKind;
/** One widget in a {@link WidgetRegistry}: the field `type` it handles, its component and the kind of value it edits. */
export interface WidgetEntry {
  /** Registry key, e.g. "text", "rating", "acme.signature". */
  type: string;
  /** Component that renders the field. */
  component: ComponentType<WidgetProps>;
  /** Kind of value the widget edits. */
  valueType: WidgetValueType;
  /** The empty value of a composite. */
  empty?: () => unknown;
}
/** Immutable map from field `type` to widget; `extend` returns a new registry with more widgets. */
export interface WidgetRegistry {
  /** The widget registered for `type`, or `undefined`. */
  get(type: string): WidgetEntry | undefined;
  /** Every registered type (pass to `fromJSON({ widgetTypes })`). */
  types(): string[];
  /** A new registry with `entries` added (a later entry replaces an earlier one of the same type). */
  extend(entries: readonly WidgetEntry[]): WidgetRegistry;
}
/** Build a registry from entries. */
export declare function createWidgetRegistry(entries: readonly WidgetEntry[]): WidgetRegistry;
/** Narrow a node's JSON `layout.span` to the grid's typed span; anything malformed is dropped (default span). */
export declare function toSpan(j: Json | undefined): Responsive<Span> | undefined;
/** Narrow a JSON column count (section `cols`) to the grid's typed one. */
export declare function toCols(j: Json | undefined): Responsive<ColCount> | undefined;
//#endregion