"use client";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/direction.tsx
const DirectionContext = /* @__PURE__ */ React.createContext(void 0);
if (process.env.NODE_ENV !== "production") DirectionContext.displayName = "DirectionContext";
/** Tell the parts below which way text reads, so their arrow keys, placement and sliders follow it. */
function DirectionProvider({ direction = "ltr", children }) {
	const contextValue = React.useMemo(() => ({ direction }), [direction]);
	return /* @__PURE__ */ jsx(DirectionContext.Provider, {
		value: contextValue,
		children
	});
}
if (process.env.NODE_ENV !== "production") DirectionProvider.displayName = "DirectionProvider";
/** The nearest provider's direction; `"ltr"` outside one. */
function useDirection() {
	return React.useContext(DirectionContext)?.direction ?? "ltr";
}
//#endregion
export { DirectionProvider, useDirection };
