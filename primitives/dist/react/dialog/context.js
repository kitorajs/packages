"use client";
import { createContext, useContext } from "react";
//#region src/react/dialog/context.ts
const DialogRootContext = /* @__PURE__ */ createContext(null);
/** The root context, or throws with the part's name when used outside a root. */
function useDialogRootContext(part) {
	const ctx = useContext(DialogRootContext);
	if (!ctx) throw new Error(`kitora: <${part}> must be used within its Root (Dialog.Root, AlertDialog.Root or Drawer.Root).`);
	return ctx;
}
/** `keepMounted` of the portal above, so the popup and viewport render while closed. */
const DialogPortalContext = /* @__PURE__ */ createContext(null);
function useDialogPortalContext(part) {
	const ctx = useContext(DialogPortalContext);
	if (ctx === null) throw new Error(`kitora: <${part}> must be used within its Portal.`);
	return ctx;
}
//#endregion
export { DialogPortalContext, DialogRootContext, useDialogPortalContext, useDialogRootContext };
