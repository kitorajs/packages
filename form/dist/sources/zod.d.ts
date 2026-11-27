import { SchemaSource, SourceOptions, SourceResult } from "./types.js";
//#region src/sources/zod.d.ts
/**
 * The structural shape of a Zod 4 schema this walk reads. Every real Zod 4
 * schema has it; nothing else of zod is touched.
 */
export interface ZodLike {
  readonly _zod: {
    readonly def: {
      readonly type: string;
    };
  };
  /** Zod 4: `.meta()` with no argument returns the registered metadata. */
  readonly meta?: () => unknown;
}
/** Structural Zod v4 check (`_zod.def.type`), so `fromZod` works without importing zod at runtime. */
export declare function isZodLike(x: unknown): x is ZodLike;
/**
 * Map a Zod 4 object schema to a model definition. The returned `schema` is the
 * Zod schema itself (attach it as the store's `schema`), so refinements and
 * transforms still validate.
 */
export declare function fromZod<T = unknown>(schema: ZodLike, opts?: SourceOptions): SourceResult<T>;
/** The Zod source under the one {@link SchemaSource} contract. */
export declare const zodSource: SchemaSource<ZodLike>;
//#endregion