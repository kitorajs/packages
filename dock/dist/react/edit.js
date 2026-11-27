"use client";
import { useRef, useState } from "react";
//#region src/react/edit.ts
/** Edit-mode controls for a dock's API (`null` until the dock's ref is set). */
function useDockEditSession(api) {
	const [editing, setEditing] = useState(false);
	const snapshot = useRef(null);
	return {
		editing,
		begin() {
			if (!api || editing) return;
			snapshot.current = {
				...api.save(),
				locked: true
			};
			api.setLayoutLocked(false);
			setEditing(true);
		},
		save() {
			if (!api || !editing) return;
			api.setLayoutLocked(true);
			snapshot.current = null;
			setEditing(false);
		},
		discard() {
			if (!api || !editing) return;
			if (snapshot.current) api.load(snapshot.current);
			snapshot.current = null;
			setEditing(false);
		}
	};
}
//#endregion
export { useDockEditSession };
