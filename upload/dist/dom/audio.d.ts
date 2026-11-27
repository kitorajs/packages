//#region src/dom/audio.d.ts
/** Number of bars in the audio waveform when none is given. */
export declare const WAVE_BARS = 96;
/** Peak amplitude per bar (0–1) of an audio file, decoded with Web Audio. */
export declare function audioPeaks(src: string, bars?: number, signal?: AbortSignal): Promise<readonly number[]>;
//#endregion