import { FieldNode } from "@kitora/form/core";
import { WidgetRegistry } from "@kitora/form/auto";
//#region src/ui/field-preview.d.ts
declare function FieldPreviewImpl({ node, widgets }: {
  /** The field to draw. */
  readonly node: FieldNode;
  /** The widgets to draw it with. */
  readonly widgets: WidgetRegistry;
}): import("react/jsx-runtime").JSX.Element;
/** The real, inert widget for one field, as drawn on its canvas card; the default `fieldPreview` slot. */
export declare const FieldPreview: import("react").MemoExoticComponent<typeof FieldPreviewImpl>;
//#endregion
export {};