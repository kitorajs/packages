import { BuilderCanvas } from "./canvas.js";
import { BuilderJsonDialog, BuilderJsonPanel } from "./json-panel.js";
import { BuilderPalette } from "./palette.js";
import { BuilderPreview } from "./preview.js";
import { BuilderProperties } from "./properties.js";
import { BuilderPanes, BuilderRoot, BuilderWorkspace } from "./root.js";
import { BuilderFieldCount, BuilderJsonButton, BuilderModeSwitch, BuilderPreviewLocale, BuilderProblemsButton, BuilderRedoButton, BuilderToolbar, BuilderUndoButton } from "./toolbar.js";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/form-builder.tsx
/** Palette, canvas and properties with a toolbar, preview, undo / redo and JSON export / import. */
function FormBuilderPreset({ classNames, title, actions, ...root }) {
	return /* @__PURE__ */ jsxs(BuilderRoot, {
		...root,
		children: [
			/* @__PURE__ */ jsx(BuilderToolbar, {
				title,
				actions,
				classNames: classNames?.toolbar
			}),
			/* @__PURE__ */ jsx(BuilderWorkspace, { children: /* @__PURE__ */ jsxs(BuilderPanes, { children: [
				/* @__PURE__ */ jsx(BuilderPalette, {
					className: "border-r",
					classNames: classNames?.palette
				}),
				/* @__PURE__ */ jsx(BuilderCanvas, { classNames: classNames?.canvas }),
				/* @__PURE__ */ jsx(BuilderProperties, {
					className: "border-l",
					classNames: classNames?.properties
				})
			] }) }),
			/* @__PURE__ */ jsx(BuilderJsonDialog, {})
		]
	});
}
/** The ready-made builder, with every part as a static member for composing your own. */
const FormBuilder = /* @__PURE__ */ Object.assign(FormBuilderPreset, {
	Root: BuilderRoot,
	Toolbar: BuilderToolbar,
	ModeSwitch: BuilderModeSwitch,
	PreviewLocale: BuilderPreviewLocale,
	UndoButton: BuilderUndoButton,
	RedoButton: BuilderRedoButton,
	FieldCount: BuilderFieldCount,
	ProblemsButton: BuilderProblemsButton,
	JsonButton: BuilderJsonButton,
	Workspace: BuilderWorkspace,
	Panes: BuilderPanes,
	Palette: BuilderPalette,
	Canvas: BuilderCanvas,
	Properties: BuilderProperties,
	Preview: BuilderPreview,
	JsonDialog: BuilderJsonDialog,
	JsonPanel: BuilderJsonPanel
});
//#endregion
export { FormBuilder };
