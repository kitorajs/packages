"use client";
import { messageText } from "../core/chunks.js";
import { useEffect, useRef, useState } from "react";
//#region src/react/use-reply-announcer.ts
/** How much of a finished reply the live region reads out. */
const ANNOUNCE_CHARS = 160;
/** The text a polite live region should read out: the start of each reply once it finishes streaming. */
function useReplyAnnouncement(state) {
	const [announcement, setAnnouncement] = useState("");
	const lastStreaming = useRef(null);
	useEffect(() => {
		if (state.streamingId) lastStreaming.current = state.streamingId;
		else if (lastStreaming.current) {
			const done = state.thread.messages[lastStreaming.current];
			lastStreaming.current = null;
			if (done) setAnnouncement(done.status === "error" ? `Reply failed: ${done.error ?? ""}` : `Assistant replied: ${messageText(done).slice(0, 160)}`);
		}
	}, [state.streamingId, state.thread]);
	return announcement;
}
//#endregion
export { ANNOUNCE_CHARS, useReplyAnnouncement };
