"use client";
import { createContext, useContext } from "react";
//#region src/react/context.tsx
/** The shell's React context; `AppShell` provides it, read it with {@link useShell} or {@link useOptionalShell}. */
const ShellContext = /* @__PURE__ */ createContext(null);
/** The enclosing shell; throws outside `AppShell`, where a header part has nothing to drive. */
function useShell() {
	const value = useContext(ShellContext);
	if (!value) throw new Error("useShell: render this inside <AppShell>");
	return value;
}
/** The enclosing shell or null, for parts that also work standalone (breadcrumbs, the page header). */
function useOptionalShell() {
	return useContext(ShellContext);
}
//#endregion
export { ShellContext, useOptionalShell, useShell };
