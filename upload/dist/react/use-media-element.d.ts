import { RefObject } from "react";
//#region src/react/use-media-element.d.ts
/** Snapshot of a media element. */
export interface MediaState {
  /** Whether the media is playing (not paused). */
  readonly playing: boolean;
  /** Playback position, in seconds. */
  readonly currentTime: number;
  /** Length in seconds; `NaN` until the metadata loads. */
  readonly duration: number;
  /** End of the furthest buffered range, in seconds. */
  readonly buffered: number;
  /** Volume from 0 to 1. */
  readonly volume: number;
  /** Whether the sound is muted. */
  readonly muted: boolean;
  /** Playback speed; 1 is normal. */
  readonly rate: number;
  /** Whether playback is stalled waiting for data. */
  readonly waiting: boolean;
  /** Whether playback reached the end. */
  readonly ended: boolean;
  /** The element's error message, or `undefined` when it plays fine. */
  readonly error: string | undefined;
}
/** Commands the controls call. */
export interface MediaCommands {
  toggle(): void;
  seek(seconds: number): void;
  seekBy(delta: number): void;
  setVolume(volume: number): void;
  toggleMute(): void;
  setRate(rate: number): void;
}
/** Subscribes to `ref`'s element and returns its state and commands. */
export declare function useMediaElement(ref: RefObject<HTMLMediaElement | null>): MediaState & MediaCommands;
//#endregion