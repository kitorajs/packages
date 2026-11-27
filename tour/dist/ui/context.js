"use client";
import { createContext, useContext } from "react";
//#region src/ui/context.tsx
/** Carries the tour and its messages from `<Tour.Root>` to the `Tour.*` parts; null outside a root. */
const TourContext = /* @__PURE__ */ createContext(null);
/** Reads the nearest `<Tour.Root>`'s tour and messages; throws outside one. */
function useTourContext() {
	const value = useContext(TourContext);
	if (!value) throw new Error("tour: Tour.* parts must sit inside <Tour.Root>");
	return value;
}
//#endregion
export { TourContext, useTourContext };
