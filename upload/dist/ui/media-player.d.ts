import { MediaCommands, MediaState } from "../react/use-media-element.js";
import "../react/index.js";
import { ReactNode } from "react";
//#region src/ui/media-player.d.ts
/** Playback speeds the speed button cycles through. */
export declare const PLAYBACK_RATES: readonly [0.5, 0.75, 1, 1.25, 1.5, 2];
type Media = MediaState & MediaCommands;
/** A seek bar: buffered and played ranges, a hover time, pointer drag, and slider semantics for assistive tech. */
export declare function SeekBar({ media, className, tone }: {
  /** The player's state and commands, from `useMediaElement`. */
  readonly media: Media;
  /** Extra classes for the bar. */
  readonly className?: string;
  /** Colour scheme: `light` draws white on dark, for controls over a video. @default "default" */
  readonly tone?: "default" | "light";
}): import("react/jsx-runtime").JSX.Element;
/** The `kind` values of an HTML `<track>` element (HTML §4.8.11.1). */
export type MediaTrackKind = "captions" | "subtitles" | "descriptions" | "chapters" | "metadata";
/** One text track (a WebVTT file) for {@link VideoPlayer}; rendered as a `<track>` inside the `<video>`. */
export interface MediaTrack {
  /** The WebVTT file URL. */
  readonly src: string;
  readonly kind: MediaTrackKind;
  /** BCP 47 language of the track, e.g. "en". */
  readonly srcLang: string;
  /** Name shown in the browser's track menu, e.g. "English". */
  readonly label: string;
  /** Show this track from the start (the browser shows at most one default track per kind group). */
  readonly default?: boolean;
}
/** Props for {@link VideoPlayer}. */
export interface VideoPlayerProps {
  /** URL of the video. */
  readonly src: string;
  /** Image shown before playback starts. */
  readonly poster?: string;
  /** Accessible name. @default "Video" */
  readonly title?: string;
  /** Extra classes for the root element. */
  readonly className?: string;
  /** Whether playback starts as soon as it can. */
  readonly autoPlay?: boolean;
  /** Whether playback starts over at the end. */
  readonly loop?: boolean;
  /**
   * Text tracks (captions, subtitles, descriptions, chapters) rendered as `<track>` elements before `children`.
   * Give a `captions` track whenever the video has speech, so deaf and hard-of-hearing viewers can follow it (WCAG 1.2.2).
   */
  readonly tracks?: readonly MediaTrack[];
  /** Extra `<track>` children, rendered after `tracks`. */
  readonly children?: ReactNode;
}
/** A video with custom controls that hide while playing. */
export declare function VideoPlayer({ src, poster, title, className, autoPlay, loop, tracks, children }: VideoPlayerProps): import("react/jsx-runtime").JSX.Element;
/** Props for {@link AudioPlayer}. */
export interface AudioPlayerProps {
  /** URL of the audio. */
  readonly src: string;
  /** First line of the card, and the player's accessible name. */
  readonly title: string;
  /** Second line (artist, album, file size). */
  readonly subtitle?: string;
  /** Square artwork URL. */
  readonly artwork?: string;
  /** Whether to draw the decoded waveform; it falls back to a plain seek bar when decoding fails. @default true */
  readonly waveform?: boolean;
  /**
   * A text transcript of the audio (WCAG 1.2.1 asks for one for prerecorded audio; captions are a video thing).
   * A string is a URL, shown as a "Transcript" link; a node is the transcript itself, shown in a "Transcript"
   * disclosure under the title. Omitted: no transcript control.
   */
  readonly transcript?: string | ReactNode;
  /** Extra classes for the card. */
  readonly className?: string;
}
/** A compact audio player card. */
export declare function AudioPlayer({ src, title, subtitle, artwork, waveform, transcript, className }: AudioPlayerProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};