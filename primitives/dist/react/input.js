import { FieldControl } from "./field/control.js";
import "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/input.tsx
/** A native input element that automatically works with Field. Renders an `<input>`. */
function Input(props) {
	return /* @__PURE__ */ jsx(FieldControl, { ...props });
}
if (process.env.NODE_ENV !== "production") Input.displayName = "Input";
//#endregion
export { Input };
