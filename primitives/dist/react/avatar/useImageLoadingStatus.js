"use client";
import { nextImageLoadingStatus } from "../../core/avatar.js";
import { loadImage } from "../../dom/image-loader.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import * as React from "react";
//#region src/react/avatar/useImageLoadingStatus.ts
/**
* The load status of `src`: `idle` before the first look, then `loading`, `loaded` or `error`; no `src` is
* `error`. A new `src` (or `crossOrigin` / `referrerPolicy`) starts over. The decisions are core's, the
* loading is dom's.
*/
function useImageLoadingStatus(src, { referrerPolicy, crossOrigin }) {
	const [status, setStatus] = React.useState("idle");
	useIsoLayoutEffect(() => {
		setStatus((current) => nextImageLoadingStatus(current, {
			type: "source",
			src
		}));
		if (!src) return void 0;
		return loadImage(src, {
			referrerPolicy,
			crossOrigin
		}, (event) => setStatus((current) => nextImageLoadingStatus(current, event)));
	}, [
		src,
		crossOrigin,
		referrerPolicy
	]);
	return status;
}
//#endregion
export { useImageLoadingStatus };
