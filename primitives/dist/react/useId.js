"use client";
import * as React from "react";
//#region src/react/useId.ts
/** `idOverride` or a generated `dk-…` id. */
function useId$1(idOverride) {
	const reactId = React.useId();
	return idOverride ?? `dk-${reactId}`;
}
//#endregion
export { useId$1 as useId };
