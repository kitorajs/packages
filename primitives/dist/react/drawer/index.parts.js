import { __exportAll } from "../../_virtual/_rolldown/runtime.js";
import { DialogHandle, createDialogHandle } from "../dialog/DialogRoot.js";
import { DialogClose, DialogDescription, DialogPortal, DialogTitle, DialogTrigger } from "../dialog/parts.js";
import { DrawerProvider } from "./provider.js";
import { DrawerRoot } from "./DrawerRoot.js";
import { DrawerBackdrop, DrawerContent, DrawerPopup } from "./DrawerPopup.js";
import { DrawerViewport } from "./DrawerViewport.js";
import { DrawerIndent, DrawerIndentBackground } from "./DrawerIndent.js";
import { DrawerSwipeArea } from "./DrawerSwipeArea.js";
//#region src/react/drawer/index.parts.ts
var index_parts_exports = /* @__PURE__ */ __exportAll({
	Backdrop: () => DrawerBackdrop,
	Close: () => DialogClose,
	Content: () => DrawerContent,
	Description: () => DialogDescription,
	Handle: () => DialogHandle,
	Indent: () => DrawerIndent,
	IndentBackground: () => DrawerIndentBackground,
	Popup: () => DrawerPopup,
	Portal: () => DialogPortal,
	Provider: () => DrawerProvider,
	Root: () => DrawerRoot,
	SwipeArea: () => DrawerSwipeArea,
	Title: () => DialogTitle,
	Trigger: () => DialogTrigger,
	Viewport: () => DrawerViewport,
	createHandle: () => createDialogHandle
});
//#endregion
export { DrawerBackdrop as Backdrop, DialogClose as Close, DrawerContent as Content, DialogDescription as Description, DialogHandle as Handle, DrawerIndent as Indent, DrawerIndentBackground as IndentBackground, DrawerPopup as Popup, DialogPortal as Portal, DrawerProvider as Provider, DrawerRoot as Root, DrawerSwipeArea as SwipeArea, DialogTitle as Title, DialogTrigger as Trigger, DrawerViewport as Viewport, createDialogHandle as createHandle, index_parts_exports };
