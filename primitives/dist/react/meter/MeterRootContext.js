"use client";
import * as React from "react";
//#region src/react/meter/MeterRootContext.ts
const MeterRootContext = /* @__PURE__ */ React.createContext(void 0);
if (process.env.NODE_ENV !== "production") MeterRootContext.displayName = "MeterRootContext";
/** Inside `Meter.Root`: the value, its bounds and formatting, for a part of your own. */
function useMeterRootContext() {
	const context = React.useContext(MeterRootContext);
	if (context === void 0) throw new Error("kitora: MeterRootContext is missing. Meter parts must be placed within <Meter.Root>.");
	return context;
}
//#endregion
export { MeterRootContext, useMeterRootContext };
