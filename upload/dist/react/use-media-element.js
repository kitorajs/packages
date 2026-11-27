"use client";
import { useCallback, useEffect, useState } from "react";
//#region src/react/use-media-element.ts
const INITIAL = {
	playing: false,
	currentTime: 0,
	duration: NaN,
	buffered: 0,
	volume: 1,
	muted: false,
	rate: 1,
	waiting: false,
	ended: false,
	error: void 0
};
const EVENTS = [
	"play",
	"pause",
	"timeupdate",
	"durationchange",
	"loadedmetadata",
	"progress",
	"volumechange",
	"ratechange",
	"waiting",
	"playing",
	"canplay",
	"ended",
	"error",
	"seeked"
];
function read(el) {
	const ranges = el.buffered;
	const buffered = ranges.length > 0 ? ranges.end(ranges.length - 1) : 0;
	return {
		playing: !el.paused,
		currentTime: el.currentTime,
		duration: el.duration,
		buffered,
		volume: el.volume,
		muted: el.muted,
		rate: el.playbackRate,
		waiting: el.readyState < 3 && !el.paused,
		ended: el.ended,
		error: el.error ? el.error.message || `Media error ${el.error.code}` : void 0
	};
}
/** Subscribes to `ref`'s element and returns its state and commands. */
function useMediaElement(ref) {
	const [state, setState] = useState(INITIAL);
	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		const sync = () => setState(read(el));
		let probing = false;
		const probe = () => {
			if (el.duration !== Number.POSITIVE_INFINITY) return;
			probing = true;
			el.currentTime = Number.MAX_SAFE_INTEGER;
		};
		const settle = () => {
			if (!probing || !Number.isFinite(el.duration)) return;
			probing = false;
			el.currentTime = 0;
		};
		el.addEventListener("loadedmetadata", probe);
		el.addEventListener("durationchange", settle);
		for (const name of EVENTS) el.addEventListener(name, sync);
		sync();
		return () => {
			el.removeEventListener("loadedmetadata", probe);
			el.removeEventListener("durationchange", settle);
			for (const name of EVENTS) el.removeEventListener(name, sync);
		};
	}, [ref]);
	const withEl = useCallback((fn) => {
		const el = ref.current;
		if (el) fn(el);
	}, [ref]);
	const toggle = useCallback(() => withEl((el) => {
		if (el.paused) el.play().catch(() => void 0);
		else el.pause();
	}), [withEl]);
	const seek = useCallback((t) => withEl((el) => {
		el.currentTime = Math.max(0, Math.min(Number.isFinite(el.duration) ? el.duration : t, t));
	}), [withEl]);
	const seekBy = useCallback((d) => withEl((el) => {
		el.currentTime = Math.max(0, Math.min(Number.isFinite(el.duration) ? el.duration : el.currentTime + d, el.currentTime + d));
	}), [withEl]);
	const setVolume = useCallback((v) => withEl((el) => {
		el.volume = Math.max(0, Math.min(1, v));
		el.muted = v === 0;
	}), [withEl]);
	const toggleMute = useCallback(() => withEl((el) => {
		el.muted = !el.muted;
		if (!el.muted && el.volume === 0) el.volume = .5;
	}), [withEl]);
	const setRate = useCallback((r) => withEl((el) => {
		el.playbackRate = r;
	}), [withEl]);
	return {
		...state,
		toggle,
		seek,
		seekBy,
		setVolume,
		toggleMute,
		setRate
	};
}
//#endregion
export { useMediaElement };
