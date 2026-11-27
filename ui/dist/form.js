import { cn } from "./utils.js";
import { Form as Form$1 } from "@kitora/primitives/react";
import { jsx } from "react/jsx-runtime";
//#region src/form.tsx
/**
* A native form with consolidated error handling: it blocks a submit while a `Field` is invalid and focuses the first
* invalid control, hands the values of every named field to `onFormSubmit`, and shows `errors` (for example from a
* server) under the matching field. `validationMode` is the fields' default.
*/
function Form({ className, ...props }) {
	return /* @__PURE__ */ jsx(Form$1, {
		"data-slot": "form",
		className: cn("flex w-full flex-col gap-4", className),
		...props
	});
}
//#endregion
export { Form };
