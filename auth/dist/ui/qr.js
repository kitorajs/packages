"use client";
import { qrPath } from "../core/qr.js";
import { useQrCode } from "../react/use-qr.js";
import { jsx } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
//#region src/ui/qr.tsx
/** Quiet zone, in modules (the standard asks for 4). */
const QR_QUIET_ZONE = 4;
/** A QR code drawn as one SVG path in `currentColor` on a white plate, so scanners read it in dark mode too. */
function QrCode({ value, size = 168, ecc = "M", margin = 4, label = "QR code", className }) {
	const qr = useQrCode(value, ecc);
	const extent = qr.size + margin * 2;
	return /* @__PURE__ */ jsx("svg", {
		"data-slot": "qr-code",
		"data-version": qr.version,
		role: "img",
		"aria-label": label,
		viewBox: `0 0 ${extent} ${extent}`,
		width: size,
		height: size,
		shapeRendering: "crispEdges",
		className: cn("rounded-md bg-white text-black", className),
		children: /* @__PURE__ */ jsx("path", {
			d: qrPath(qr, margin),
			fill: "currentColor"
		})
	});
}
//#endregion
export { QR_QUIET_ZONE, QrCode };
