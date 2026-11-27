import * as React from "react";
//#region src/react/useIsoLayoutEffect.ts
/** An effect that runs before paint where there is a paint. */
const useIsoLayoutEffect = typeof document === "undefined" ? React.useEffect : React.useLayoutEffect;
//#endregion
export { useIsoLayoutEffect };
