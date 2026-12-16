"use client";
import { audioPeaks } from "../dom/audio.js";
import { useUploadFormatters } from "../react/format-context.js";
import { useMediaElement } from "../react/use-media-element.js";
import { CARD_SURFACE } from "./surfaces.js";
import { useEffect, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Loader2, Maximize, Minimize, Pause, PictureInPicture2, Play, Volume1, Volume2, VolumeX } from "lucide-react";
import { cn } from "@kitora/ui/utils";
import { Button } from "@kitora/ui/button";
import { TruncatedText } from "@kitora/ui/truncate";
import { IconName } from "@kitora/ui/icon-name";
import { Slider } from "@kitora/ui/slider";
//#region src/ui/media-player.tsx
/** Playback speeds the speed button cycles through. */
const PLAYBACK_RATES = [
	.5,
	.75,
	1,
	1.25,
	1.5,
	2
];
/** Seconds the arrow keys skip (j/l skip twice this). */
const SKIP = 5;
/** Volume step for ↑/↓. */
const VOLUME_STEP = .1;
/** Idle ms before video controls hide while playing. */
const CONTROLS_IDLE_MS = 2200;
/** The shared keyboard map; returns true when it handled the key. */
function handleMediaKey(media, event, extra) {
	if (event.metaKey || event.ctrlKey || event.altKey) return false;
	const key = event.key;
	if (key === " " || key === "k") media.toggle();
	else if (key === "ArrowLeft") media.seekBy(-5);
	else if (key === "ArrowRight") media.seekBy(SKIP);
	else if (key === "j") media.seekBy(-10);
	else if (key === "l") media.seekBy(10);
	else if (key === "ArrowUp") media.setVolume(media.volume + VOLUME_STEP);
	else if (key === "ArrowDown") media.setVolume(media.volume - VOLUME_STEP);
	else if (key === "m") media.toggleMute();
	else if (key === "f" && extra?.fullscreen) extra.fullscreen();
	else if (/^[0-9]$/.test(key) && Number.isFinite(media.duration)) media.seek(Number(key) / 10 * media.duration);
	else return false;
	event.preventDefault();
	return true;
}
/** A seek bar: buffered and played ranges, a hover time, pointer drag, and slider semantics for assistive tech. */
function SeekBar({ media, className, tone = "default" }) {
	const format = useUploadFormatters();
	const [hover, setHover] = useState();
	const [scrub, setScrub] = useState();
	const duration = Number.isFinite(media.duration) ? media.duration : 0;
	const fraction = (clientX, el) => {
		const rect = el.getBoundingClientRect();
		return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
	};
	const shown = scrub ?? (duration > 0 ? media.currentTime / duration : 0);
	const onPointerDown = (e) => {
		if (duration === 0) return;
		e.currentTarget.setPointerCapture(e.pointerId);
		setScrub(fraction(e.clientX, e.currentTarget));
	};
	const onPointerMove = (e) => {
		const f = fraction(e.clientX, e.currentTarget);
		setHover(f);
		if (scrub !== void 0) setScrub(f);
	};
	const onPointerUp = () => {
		if (scrub !== void 0) media.seek(scrub * duration);
		setScrub(void 0);
	};
	const light = tone === "light";
	return /* @__PURE__ */ jsxs("div", {
		role: "slider",
		tabIndex: 0,
		"aria-label": "Seek",
		"aria-valuemin": 0,
		"aria-valuemax": Math.round(duration),
		"aria-valuenow": Math.round(media.currentTime),
		"aria-valuetext": `${format.duration(media.currentTime)} of ${format.duration(duration)}`,
		onKeyDown: (e) => {
			if (e.key === "Home") media.seek(0);
			else if (e.key === "End") media.seek(duration);
			else if (e.key === "ArrowLeft" || e.key === "ArrowRight") media.seekBy(e.key === "ArrowLeft" ? -5 : SKIP);
			else return;
			e.preventDefault();
			e.stopPropagation();
		},
		onPointerDown,
		onPointerMove,
		onPointerUp,
		onPointerCancel: () => setScrub(void 0),
		onPointerLeave: () => setHover(void 0),
		className: cn("group/seek relative flex h-4 cursor-pointer touch-none items-center outline-none", className),
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: cn("relative h-1 w-full overflow-hidden rounded-full transition-[height] group-hover/seek:h-1.5 group-focus-visible/seek:h-1.5", light ? "bg-white/25" : "bg-muted"),
				children: [/* @__PURE__ */ jsx("div", {
					className: cn("absolute inset-y-0 left-0", light ? "bg-white/35" : "bg-foreground/15"),
					style: { width: `${duration > 0 ? media.buffered / duration * 100 : 0}%` }
				}), /* @__PURE__ */ jsx("div", {
					className: "absolute inset-y-0 left-0 bg-primary",
					style: { width: `${shown * 100}%` }
				})]
			}),
			/* @__PURE__ */ jsx("div", {
				className: "absolute size-3 -translate-x-1/2 scale-0 rounded-full bg-primary shadow ring-2 ring-white transition-transform group-hover/seek:scale-100 group-focus-visible/seek:scale-100",
				style: { left: `${shown * 100}%` }
			}),
			hover !== void 0 && duration > 0 ? /* @__PURE__ */ jsx("div", {
				className: "pointer-events-none absolute bottom-4 -translate-x-1/2 rounded bg-black/80 px-1.5 py-0.5 text-[11px] text-white tabular-nums",
				style: { left: `${hover * 100}%` },
				children: format.duration(hover * duration)
			}) : null
		]
	});
}
function VolumeControl({ media, tone }) {
	const Icon = media.muted || media.volume === 0 ? VolumeX : media.volume < .5 ? Volume1 : Volume2;
	return /* @__PURE__ */ jsxs("div", {
		className: "group/vol flex items-center",
		children: [/* @__PURE__ */ jsx(Button, {
			type: "button",
			size: "icon-xs",
			variant: "ghost",
			"aria-label": media.muted ? "Unmute (M)" : "Mute (M)",
			onClick: media.toggleMute,
			className: tone === "light" ? "text-white hover:bg-white/15 hover:text-white" : void 0,
			children: /* @__PURE__ */ jsx(Icon, {})
		}), /* @__PURE__ */ jsxs("label", {
			className: "flex w-0 items-center opacity-0 transition-all group-focus-within/vol:w-16 group-focus-within/vol:opacity-100 group-hover/vol:w-16 group-hover/vol:opacity-100",
			children: [/* @__PURE__ */ jsx("span", {
				className: "sr-only",
				children: "Volume"
			}), /* @__PURE__ */ jsx(Slider, {
				min: 0,
				max: 1,
				step: .05,
				value: [media.muted ? 0 : media.volume],
				onValueChange: (next) => media.setVolume(typeof next === "number" ? next : next[0] ?? 0)
			})]
		})]
	});
}
function RateButton({ media, tone }) {
	const next = () => {
		const i = PLAYBACK_RATES.findIndex((r) => r === media.rate);
		media.setRate(PLAYBACK_RATES[(i + 1) % PLAYBACK_RATES.length] ?? 1);
	};
	return /* @__PURE__ */ jsx(IconName, {
		label: "Playback speed",
		hint: true,
		children: /* @__PURE__ */ jsxs(Button, {
			type: "button",
			size: "xs",
			variant: "ghost",
			onClick: next,
			"aria-label": `Playback speed ${media.rate}×`,
			className: cn("min-w-9 px-1 text-[12px] tabular-nums", tone === "light" ? "text-white hover:bg-white/15 hover:text-white" : "text-muted-foreground"),
			children: [media.rate, "×"]
		})
	});
}
/** A video with custom controls that hide while playing. */
function VideoPlayer({ src, poster, title = "Video", className, autoPlay, loop, tracks, children }) {
	const format = useUploadFormatters();
	const ref = useRef(null);
	const root = useRef(null);
	const media = useMediaElement(ref);
	const [fullscreen, setFullscreen] = useState(false);
	const [active, setActive] = useState(true);
	const idle = useRef(void 0);
	useEffect(() => {
		const onChange = () => setFullscreen(document.fullscreenElement === root.current);
		document.addEventListener("fullscreenchange", onChange);
		return () => document.removeEventListener("fullscreenchange", onChange);
	}, []);
	useEffect(() => () => clearTimeout(idle.current), []);
	const poke = () => {
		setActive(true);
		clearTimeout(idle.current);
		idle.current = setTimeout(() => setActive(false), CONTROLS_IDLE_MS);
	};
	const toggleFullscreen = () => {
		if (document.fullscreenElement) document.exitFullscreen();
		else root.current?.requestFullscreen?.();
	};
	const pip = () => {
		const v = ref.current;
		if (!v) return;
		if (document.pictureInPictureElement) document.exitPictureInPicture();
		else v.requestPictureInPicture?.().catch(() => void 0);
	};
	const showControls = !media.playing || active;
	return /* @__PURE__ */ jsxs("div", {
		ref: root,
		role: "group",
		"aria-label": title,
		tabIndex: 0,
		onKeyDown: (e) => {
			if (handleMediaKey(media, e, { fullscreen: toggleFullscreen })) poke();
		},
		onPointerMove: poke,
		onPointerLeave: () => setActive(false),
		className: cn("group/video relative overflow-hidden rounded-lg bg-black outline-none focus-visible:ring-3 focus-visible:ring-ring/50", !showControls && "cursor-none", className),
		children: [
			/* @__PURE__ */ jsxs("video", {
				ref,
				src,
				poster,
				autoPlay,
				loop,
				playsInline: true,
				preload: "metadata",
				onClick: media.toggle,
				onDoubleClick: toggleFullscreen,
				className: "block size-full object-contain",
				children: [tracks?.map((t) => /* @__PURE__ */ jsx("track", {
					src: t.src,
					kind: t.kind,
					srcLang: t.srcLang,
					label: t.label,
					default: t.default
				}, `${t.kind}:${t.srcLang}:${t.src}`)), children]
			}),
			!media.playing && !media.waiting ? /* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: media.toggle,
				"aria-label": "Play",
				className: "absolute top-1/2 left-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/55 text-white backdrop-blur transition-transform hover:scale-105",
				children: /* @__PURE__ */ jsx(Play, { className: "size-5 translate-x-px fill-current" })
			}) : null,
			media.waiting ? /* @__PURE__ */ jsx(Loader2, {
				className: "absolute top-1/2 left-1/2 size-7 -translate-x-1/2 -translate-y-1/2 animate-spin text-white/80",
				"aria-hidden": true
			}) : null,
			media.error ? /* @__PURE__ */ jsxs("div", {
				className: "absolute inset-0 grid place-items-center text-[13px] text-white/80",
				children: [
					"Could not play this video (",
					media.error,
					")"
				]
			}) : null,
			/* @__PURE__ */ jsxs("div", {
				className: cn("absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-2.5 pt-6 pb-1.5 text-white transition-opacity", showControls ? "opacity-100" : "pointer-events-none opacity-0"),
				children: [/* @__PURE__ */ jsx(SeekBar, {
					media,
					tone: "light"
				}), /* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-1",
					children: [
						/* @__PURE__ */ jsx(Button, {
							type: "button",
							size: "icon-xs",
							variant: "ghost",
							"aria-label": media.playing ? "Pause (K)" : "Play (K)",
							onClick: media.toggle,
							className: "text-white hover:bg-white/15 hover:text-white",
							children: media.playing ? /* @__PURE__ */ jsx(Pause, { className: "fill-current" }) : /* @__PURE__ */ jsx(Play, { className: "fill-current" })
						}),
						/* @__PURE__ */ jsx(VolumeControl, {
							media,
							tone: "light"
						}),
						/* @__PURE__ */ jsxs("span", {
							className: "text-[12px] text-white/85 tabular-nums",
							children: [
								format.duration(media.currentTime),
								" / ",
								format.duration(media.duration)
							]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "ms-auto flex items-center gap-0.5",
							children: [
								/* @__PURE__ */ jsx(RateButton, {
									media,
									tone: "light"
								}),
								typeof document !== "undefined" && document.pictureInPictureEnabled ? /* @__PURE__ */ jsx(Button, {
									type: "button",
									size: "icon-xs",
									variant: "ghost",
									"aria-label": "Picture in picture",
									onClick: pip,
									className: "text-white hover:bg-white/15 hover:text-white",
									children: /* @__PURE__ */ jsx(PictureInPicture2, {})
								}) : null,
								/* @__PURE__ */ jsx(Button, {
									type: "button",
									size: "icon-xs",
									variant: "ghost",
									"aria-label": fullscreen ? "Exit fullscreen (F)" : "Fullscreen (F)",
									onClick: toggleFullscreen,
									className: "text-white hover:bg-white/15 hover:text-white",
									children: fullscreen ? /* @__PURE__ */ jsx(Minimize, {}) : /* @__PURE__ */ jsx(Maximize, {})
								})
							]
						})
					]
				})]
			})
		]
	});
}
function Waveform({ peaks, media }) {
	const duration = Number.isFinite(media.duration) ? media.duration : 0;
	const played = duration > 0 ? media.currentTime / duration : 0;
	return /* @__PURE__ */ jsx("div", {
		"aria-hidden": true,
		onPointerDown: (e) => {
			const rect = e.currentTarget.getBoundingClientRect();
			if (duration > 0) media.seek((e.clientX - rect.left) / rect.width * duration);
		},
		className: "flex h-9 cursor-pointer items-center gap-px",
		children: peaks.map((p, i) => /* @__PURE__ */ jsx("div", {
			className: cn("flex-1 rounded-full transition-colors", i / peaks.length < played ? "bg-primary" : "bg-muted-foreground/30"),
			style: { height: `${Math.max(8, p * 100)}%` }
		}, i))
	});
}
/** Marks the transcript control so the player's keyboard map leaves its keys alone (Space opens the disclosure). */
const TRANSCRIPT_ATTR = "data-audio-transcript";
function Transcript({ transcript }) {
	const marker = { [TRANSCRIPT_ATTR]: "" };
	if (typeof transcript === "string") return /* @__PURE__ */ jsx("a", {
		...marker,
		href: transcript,
		target: "_blank",
		rel: "noreferrer",
		className: "text-[12px] text-muted-foreground underline underline-offset-2 hover:text-foreground",
		children: "Transcript"
	});
	return /* @__PURE__ */ jsxs("details", {
		...marker,
		className: "text-[12px]",
		children: [/* @__PURE__ */ jsx("summary", {
			className: "cursor-pointer text-muted-foreground hover:text-foreground",
			children: "Transcript"
		}), /* @__PURE__ */ jsx("div", {
			className: "mt-1 max-h-40 overflow-auto whitespace-pre-line text-foreground",
			children: transcript
		})]
	});
}
/** A compact audio player card. */
function AudioPlayer({ src, title, subtitle, artwork, waveform = true, transcript, className }) {
	const format = useUploadFormatters();
	const ref = useRef(null);
	const media = useMediaElement(ref);
	const [peaks, setPeaks] = useState();
	useEffect(() => {
		if (!waveform) return;
		const controller = new AbortController();
		audioPeaks(src, 96, controller.signal).then((p) => setPeaks({
			src,
			peaks: p
		})).catch(() => void 0);
		return () => controller.abort();
	}, [src, waveform]);
	const bars = peaks?.src === src ? peaks.peaks : void 0;
	return /* @__PURE__ */ jsxs("div", {
		role: "group",
		"aria-label": `Audio: ${title}`,
		tabIndex: 0,
		onKeyDown: (e) => {
			if (e.target instanceof Element && e.target.closest(`[${TRANSCRIPT_ATTR}]`)) return;
			handleMediaKey(media, e);
		},
		className: cn("flex items-center gap-3 p-2.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/40", CARD_SURFACE, className),
		children: [
			/* @__PURE__ */ jsx("audio", {
				ref,
				src,
				preload: "metadata"
			}),
			artwork ? /* @__PURE__ */ jsx("img", {
				src: artwork,
				alt: "",
				className: "size-12 shrink-0 rounded-md object-cover"
			}) : null,
			/* @__PURE__ */ jsx(Button, {
				type: "button",
				size: "icon",
				className: "size-9 shrink-0 rounded-full",
				"aria-label": media.playing ? "Pause" : "Play",
				onClick: media.toggle,
				children: media.playing ? /* @__PURE__ */ jsx(Pause, { className: "fill-current" }) : /* @__PURE__ */ jsx(Play, { className: "translate-x-px fill-current" })
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "min-w-0 flex-1",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-baseline gap-2 text-[13px]",
						children: [
							/* @__PURE__ */ jsx(TruncatedText, {
								className: "font-medium",
								children: title
							}),
							subtitle ? /* @__PURE__ */ jsx(TruncatedText, {
								className: "text-[12px] text-muted-foreground",
								children: subtitle
							}) : null,
							/* @__PURE__ */ jsxs("span", {
								className: "ms-auto shrink-0 text-[12px] text-muted-foreground tabular-nums",
								children: [
									format.duration(media.currentTime),
									" / ",
									format.duration(media.duration)
								]
							})
						]
					}),
					bars ? /* @__PURE__ */ jsx(Waveform, {
						peaks: bars,
						media
					}) : null,
					/* @__PURE__ */ jsx(SeekBar, {
						media,
						className: bars ? "sr-only" : void 0
					}),
					transcript !== void 0 && transcript !== null ? /* @__PURE__ */ jsx(Transcript, { transcript }) : null
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex shrink-0 items-center",
				children: [/* @__PURE__ */ jsx(RateButton, {
					media,
					tone: "default"
				}), /* @__PURE__ */ jsx(VolumeControl, {
					media,
					tone: "default"
				})]
			}),
			media.error ? /* @__PURE__ */ jsx("span", {
				className: "text-[12px] text-destructive",
				children: media.error
			}) : null
		]
	});
}
//#endregion
export { AudioPlayer, PLAYBACK_RATES, SeekBar, VideoPlayer };
