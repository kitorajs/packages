//#region src/core/random.ts
/** The platform CSPRNG (`crypto.getRandomValues`, present in browsers, Node 19+, Deno, Bun and workers). */
const cryptoRandom = (count) => {
	const bytes = new Uint8Array(count);
	crypto.getRandomValues(bytes);
	return Array.from(bytes);
};
/** A deterministic source for tests and demos (mulberry32). Never use it for real secrets. */
function seededRandom(seed) {
	let state = seed >>> 0;
	const next = () => {
		state = state + 1831565813 >>> 0;
		let t = state;
		t = Math.imul(t ^ t >>> 15, t | 1);
		t ^= t + Math.imul(t ^ t >>> 7, t | 61);
		return (t ^ t >>> 14) >>> 0 & 255;
	};
	return (count) => Array.from({ length: count }, next);
}
/** An unbiased pick of `count` characters from `alphabet` (rejection sampling, no modulo bias). */
function randomChars(alphabet, count, random) {
	const limit = 256 - 256 % alphabet.length;
	let out = "";
	while (out.length < count) for (const b of random(count * 2)) if (b < limit && out.length < count) out += alphabet[b % alphabet.length];
	return out;
}
//#endregion
export { cryptoRandom, randomChars, seededRandom };
