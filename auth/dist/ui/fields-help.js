import { Fragment, jsx } from "react/jsx-runtime";
import { FormHelpProvider } from "@kitora/form/react";
//#region src/ui/fields-help.tsx
/** Sets how every `AuthField` below draws its help; passes through when both are unset. */
function AuthFieldsHelp({ renderHelp, helpDisplay, children }) {
	if (renderHelp === void 0 && helpDisplay === void 0) return /* @__PURE__ */ jsx(Fragment, { children });
	return /* @__PURE__ */ jsx(FormHelpProvider, {
		renderHelp,
		helpDisplay,
		children
	});
}
//#endregion
export { AuthFieldsHelp };
