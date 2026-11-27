"use client";
import { encodeQr } from "../core/qr.js";
import { useMemo } from "react";
//#region src/react/use-qr.ts
/** The QR matrix for `text` at error correction `ecc`, encoded again only when either changes. */
function useQrCode(text, ecc = "M") {
	return useMemo(() => encodeQr(text, { ecc }), [text, ecc]);
}
//#endregion
export { useQrCode };
