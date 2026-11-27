//#region src/core/paths.d.ts
/** Leaf types we never descend into. */
export type Primitive = string | number | boolean | bigint | symbol | null | undefined | Date | File | Blob;
type Prev = [never, 0, 1, 2, 3, 4, 5, 6, 7];
/** Every valid dotted path of `T` (depth-limited). */
export type FieldPath<T, D extends number = 7> = [D] extends [never] ? never : T extends Primitive ? never : T extends ReadonlyArray<infer E> ? `${number}` | (FieldPath<E, Prev[D]> extends (infer R extends string) ? `${number}.${R}` : never) : T extends object ? { [K in Extract<keyof T, string>]: K | (FieldPath<NonNullable<T[K]>, Prev[D]> extends (infer R extends string) ? `${K}.${R}` : never); }[Extract<keyof T, string>] : never;
/** The value type at path `P` of `T` (preserves |undefined / |null exactly). */
export type FieldValue<T, P extends string> = T extends ReadonlyArray<infer E> ? P extends `${number}.${infer R}` ? FieldValue<E, R> : P extends `${number}` ? E : never : P extends `${infer H}.${infer R}` ? H extends keyof T ? FieldValue<NonNullable<T[H]>, R> : never : P extends keyof T ? T[P] : never;
/**
 * Escape hatch for dynamic or beyond-ceiling paths: asserts a runtime string is
 * a valid `FieldPath<T>` so it can pass the typed store API. Use sparingly — it
 * bypasses static path checking. The supported fully-typed array path is the
 * `<FieldArray.Row>` scoped API (form-react), not interpolated strings.
 */
export declare function path<T>(p: string): FieldPath<T>;
//#endregion
export {};