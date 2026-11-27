"use client";
import { useCallback, useRef } from "react";
import { useDomDnd, useDroppableRef } from "@kitora/dnd";
import { attachNativeBridge, nativeDragOf, nativeTarget } from "@kitora/dnd/html5";
//#region src/react/use-file-drop.ts
/** Takes OS file drops on one zone; `enabled: false` leaves every drag to the browser. */
function useFileDrop(onFiles, { enabled = true, id = "ai-chat-files" } = {}) {
	const latest = useRef(onFiles);
	latest.current = onFiles;
	const dnd = useDomDnd({ onMove(_op, source) {
		const files = nativeDragOf(source)?.payload()?.files ?? [];
		if (files.length > 0) latest.current(files);
	} });
	return {
		bridgeRef: useCallback((el) => {
			if (!el || !dnd || !enabled) return void 0;
			const bridge = attachNativeBridge(dnd, {
				data: (drag) => drag,
				kinds: ["files"],
				indicator: false
			});
			return () => bridge.destroy();
		}, [dnd, enabled]),
		zoneRef: useDroppableRef(dnd, {
			id,
			kind: "container",
			...nativeTarget({ kinds: ["files"] })
		})
	};
}
//#endregion
export { useFileDrop };
