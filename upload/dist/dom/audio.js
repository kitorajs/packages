//#region src/dom/audio.ts
/** Number of bars in the audio waveform when none is given. */
const WAVE_BARS = 96;
/** Peak amplitude per bar (0–1) of an audio file, decoded with Web Audio. */
async function audioPeaks(src, bars = 96, signal) {
	const data = await (await fetch(src, { signal })).arrayBuffer();
	const channel = (await new OfflineAudioContext(1, 1, 44100).decodeAudioData(data)).getChannelData(0);
	const size = Math.max(1, Math.floor(channel.length / bars));
	const peaks = [];
	let max = 0;
	for (let b = 0; b < bars; b += 1) {
		let peak = 0;
		for (let i = b * size; i < Math.min(channel.length, (b + 1) * size); i += 1) peak = Math.max(peak, Math.abs(channel[i] ?? 0));
		peaks.push(peak);
		max = Math.max(max, peak);
	}
	return max > 0 ? peaks.map((p) => p / max) : peaks;
}
//#endregion
export { WAVE_BARS, audioPeaks };
