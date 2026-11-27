import { Json } from "./types.js";
import { Translator } from "../messages.js";
//#region src/core/model/registry.d.ts
/** A named expression operator. `fn` receives the evaluated arguments. */
export interface OperatorDef {
  fn: (...args: unknown[]) => unknown;
  /** Documentation only: expected argument count. */
  arity?: number;
  /** Documentation only: the value kind it returns. */
  returns?: "boolean" | "number" | "string" | "array" | "object" | "unknown";
}
/** Context handed to a named validator. */
export interface ValidatorContext {
  /** Canonical path of the value being validated. */
  path: string;
  /** The whole value tree. */
  values: unknown;
  /** Aborted when a newer run for the same field starts. */
  signal: AbortSignal;
  /** The form's message catalog: a validator's built-in message speaks the form's locale (`messages.t("catalog.luhn")`). */
  messages: Translator;
}
/** A named validator: returns a message when invalid, `undefined` when valid. */
export interface ValidatorDef {
  fn: (value: unknown, args: Json | undefined, ctx: ValidatorContext) => string | undefined | Promise<string | undefined>;
}
/** A named effect step (`{ op, args }`). Writes go through `set`, the same pipeline as declarative steps. */
export interface EffectDef {
  fn: (args: Json | undefined, ctx: {
    values: unknown;
    set(path: string, value: unknown): void;
  }) => void;
}
/** A named display ⇄ canonical codec (the field catalog ships them; the model only resolves names). */
export interface CodecDef {
  format: (canonical: unknown) => string;
  parse: (display: string) => unknown;
}
/**
 * The registry. Read with `get*`/`has*`; extend with the builder methods, each
 * returning a new registry that also holds every earlier registration.
 */
export interface ModelRegistry {
  operator(name: string, def: OperatorDef): ModelRegistry;
  validator(name: string, def: ValidatorDef): ModelRegistry;
  effect(name: string, def: EffectDef): ModelRegistry;
  codec(name: string, def: CodecDef): ModelRegistry;
  getOperator(name: string): OperatorDef | undefined;
  getValidator(name: string): ValidatorDef | undefined;
  getEffect(name: string): EffectDef | undefined;
  getCodec(name: string): CodecDef | undefined;
}
/** An empty registry. Every store without an explicit `registry` uses a fresh one. */
export declare function createRegistry(): ModelRegistry;
//#endregion