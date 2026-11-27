"use client";
import { createContext, useContext } from "react";
//#region src/router/context.ts
const RouteOverlaysContext = /* @__PURE__ */ createContext(null);
function useRouteOverlaysValue() {
	const value = useContext(RouteOverlaysContext);
	if (!value) throw new Error("overlay router: route overlays need a <RouteOverlays> above them");
	return value;
}
//#endregion
export { RouteOverlaysContext, useRouteOverlaysValue };
