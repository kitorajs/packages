import { DialogRootBase } from "../dialog/DialogRoot.js";
import "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/alert-dialog/AlertDialogRoot.tsx
/** Groups all parts of the alert dialog. Renders no element of its own. */
function AlertDialogRoot(props) {
	return /* @__PURE__ */ jsx(DialogRootBase, {
		...props,
		role: "alertdialog",
		modal: true,
		disablePointerDismissal: true,
		isDrawer: false
	});
}
if (process.env.NODE_ENV !== "production") AlertDialogRoot.displayName = "AlertDialogRoot";
//#endregion
export { AlertDialogRoot };
