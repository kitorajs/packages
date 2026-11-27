"use client";
import { createContext, useContext, useEffect, useLayoutEffect } from "react";
//#region src/react/context.ts
const WindowsContext = /* @__PURE__ */ createContext(null);
/** The provider's context; throws outside one, since every part needs the manager. */
function useWindowsContext() {
	const value = useContext(WindowsContext);
	if (!value) throw new Error("@kitora/windows: this component must be inside <WindowsProvider>.");
	return value;
}
const WindowFrameContext = /* @__PURE__ */ createContext(null);
/** `useLayoutEffect` in the browser, `useEffect` on the server (no warning, nothing runs there). */
const useIsomorphicLayoutEffect = typeof document === "undefined" ? useEffect : useLayoutEffect;
//#endregion
export { WindowFrameContext, WindowsContext, useIsomorphicLayoutEffect, useWindowsContext };
