"use client";
import { useEffect, useState } from "react";
//#region src/react/use-object-url.ts
/** `URL.createObjectURL(blob)` for the life of the component; `undefined` without a blob. */
function useObjectUrl(blob) {
	const [url, setUrl] = useState();
	useEffect(() => {
		if (!blob) {
			setUrl(void 0);
			return;
		}
		const next = URL.createObjectURL(blob);
		setUrl(next);
		return () => URL.revokeObjectURL(next);
	}, [blob]);
	return url;
}
//#endregion
export { useObjectUrl };
