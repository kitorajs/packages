import { __exportAll } from "../../_virtual/_rolldown/runtime.js";
import { DialogHandle, createDialogHandle } from "../dialog/DialogRoot.js";
import { DialogBackdrop, DialogClose, DialogDescription, DialogPopup, DialogPortal, DialogTitle, DialogTrigger, DialogViewport } from "../dialog/parts.js";
import { AlertDialogRoot } from "./AlertDialogRoot.js";
//#region src/react/alert-dialog/index.parts.ts
var index_parts_exports = /* @__PURE__ */ __exportAll({
	Backdrop: () => DialogBackdrop,
	Close: () => DialogClose,
	Description: () => DialogDescription,
	Handle: () => DialogHandle,
	Popup: () => DialogPopup,
	Portal: () => DialogPortal,
	Root: () => AlertDialogRoot,
	Title: () => DialogTitle,
	Trigger: () => DialogTrigger,
	Viewport: () => DialogViewport,
	createHandle: () => createDialogHandle
});
//#endregion
export { DialogBackdrop as Backdrop, DialogClose as Close, DialogDescription as Description, DialogHandle as Handle, DialogPopup as Popup, DialogPortal as Portal, AlertDialogRoot as Root, DialogTitle as Title, DialogTrigger as Trigger, DialogViewport as Viewport, createDialogHandle as createHandle, index_parts_exports };
