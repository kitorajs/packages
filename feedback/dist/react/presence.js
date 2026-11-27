"use client";
import { usePresence } from "@kitora/primitives/react";
//#region src/react/presence.ts
/** Mount state and transition attributes for a part that is shown while `open`: render it while `mounted`, give it `ref` and spread `props`. */
function useExitTransition(open) {
	return usePresence(open);
}
//#endregion
export { useExitTransition };
