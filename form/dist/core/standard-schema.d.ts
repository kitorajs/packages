//#region src/core/standard-schema.d.ts
/** A validator that implements Standard Schema v1 (Zod, Valibot, ArkType…), the only validation contract the core speaks. */
export interface StandardSchemaV1<Input = unknown, Output = Input> {
  readonly "~standard": StandardSchemaProps<Input, Output>;
}
export interface StandardSchemaProps<Input, Output> {
  readonly version: 1;
  readonly vendor: string;
  /** `options.libraryOptions` carries vendor-specific settings (Standard Schema v1); a vendor that takes none ignores it. */
  readonly validate: (value: unknown, options?: StandardOptions) => StandardResult<Output> | Promise<StandardResult<Output>>;
  readonly types?: {
    readonly input: Input;
    readonly output: Output;
  };
}
/** The per-call options of Standard Schema v1: vendor-specific settings under `libraryOptions`. */
export interface StandardOptions {
  readonly libraryOptions?: Readonly<Record<string, unknown>>;
}
export type StandardResult<Output> = {
  readonly value: Output;
  readonly issues?: undefined;
} | {
  readonly value?: undefined;
  readonly issues: ReadonlyArray<StandardIssue>;
};
/** One validation issue: its message and the path it is on. */
export interface StandardIssue {
  readonly message: string;
  readonly path?: ReadonlyArray<PropertyKey | StandardPathSegment>;
}
export interface StandardPathSegment {
  readonly key: PropertyKey;
}
/** The input type of a Standard Schema. */
export type InferInput<S> = S extends StandardSchemaV1<infer I, unknown> ? I : never;
/** The output type of a Standard Schema. */
export type InferOutput<S> = S extends StandardSchemaV1<unknown, infer O> ? O : never;
//#endregion