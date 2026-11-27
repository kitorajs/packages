//#region src/core/random.d.ts
/** Fills `count` bytes, each 0–255. Must be cryptographically strong for secrets and codes. */
export type RandomSource = (count: number) => readonly number[];
/** The platform CSPRNG (`crypto.getRandomValues`, present in browsers, Node 19+, Deno, Bun and workers). */
export declare const cryptoRandom: RandomSource;
/** A deterministic source for tests and demos (mulberry32). Never use it for real secrets. */
export declare function seededRandom(seed: number): RandomSource;
/** An unbiased pick of `count` characters from `alphabet` (rejection sampling, no modulo bias). */
export declare function randomChars(alphabet: string, count: number, random: RandomSource): string;
//#endregion