import { BuilderCanvas, CanvasClassNames } from "./canvas.js";
import { BuilderJsonDialog, BuilderJsonPanel } from "./json-panel.js";
import { BuilderPalette, PaletteClassNames } from "./palette.js";
import { BuilderPreview } from "./preview.js";
import { BuilderProperties, PropertiesClassNames } from "./properties.js";
import { BuilderPanes, BuilderRoot, BuilderRootProps, BuilderWorkspace } from "./root.js";
import { BuilderFieldCount, BuilderJsonButton, BuilderModeSwitch, BuilderPreviewLocale, BuilderProblemsButton, BuilderRedoButton, BuilderToolbar, BuilderUndoButton, ToolbarClassNames } from "./toolbar.js";
import { ReactNode } from "react";
//#region src/ui/form-builder.d.ts
/** Class names for the preset's parts. */
export interface FormBuilderClassNames {
  readonly toolbar?: ToolbarClassNames;
  readonly palette?: PaletteClassNames;
  readonly canvas?: CanvasClassNames;
  readonly properties?: PropertiesClassNames;
}
export interface FormBuilderProps extends Omit<BuilderRootProps, "children"> {
  /** Class names for the toolbar, palette, canvas and properties parts. */
  readonly classNames?: FormBuilderClassNames;
  /** Shown at the left of the toolbar. */
  readonly title?: ReactNode;
  /** Extra toolbar content at the right (a Save button). */
  readonly actions?: ReactNode;
}
/** Palette, canvas and properties with a toolbar, preview, undo / redo and JSON export / import. */
declare function FormBuilderPreset({ classNames, title, actions, ...root }: FormBuilderProps): import("react/jsx-runtime").JSX.Element;
/** The ready-made builder, with every part as a static member for composing your own. */
export declare const FormBuilder: typeof FormBuilderPreset & {
  Root: typeof BuilderRoot;
  Toolbar: typeof BuilderToolbar;
  ModeSwitch: typeof BuilderModeSwitch;
  PreviewLocale: typeof BuilderPreviewLocale;
  UndoButton: typeof BuilderUndoButton;
  RedoButton: typeof BuilderRedoButton;
  FieldCount: typeof BuilderFieldCount;
  ProblemsButton: typeof BuilderProblemsButton;
  JsonButton: typeof BuilderJsonButton;
  Workspace: typeof BuilderWorkspace;
  Panes: typeof BuilderPanes;
  Palette: typeof BuilderPalette;
  Canvas: typeof BuilderCanvas;
  Properties: typeof BuilderProperties;
  Preview: typeof BuilderPreview;
  JsonDialog: typeof BuilderJsonDialog;
  JsonPanel: typeof BuilderJsonPanel;
};
//#endregion
export {};