import { FormDef } from "../core/model/types.js";
import { ServerIssue } from "../core/types.js";
import { StandardSchemaV1 } from "../core/standard-schema.js";
import { TranslateText, Translator } from "../core/messages.js";
import { ModelRegistry } from "../core/model/registry.js";
import { ModelLoader } from "../core/model/runtime.js";
import { FormState, PostedValues } from "../core/form-state.js";
import "../core/index.js";
import { DecodeOptions } from "./decode.js";
//#region src/server/action.d.ts
/** What a server validates with: a model definition (preferred) or a bare Standard Schema. */
export type FormSource<T = unknown> = FormDef<T> | StandardSchemaV1;
/** Options shared by {@link validateValues} and {@link handleFormAction}. */
export interface ServerFormOptions<TOut = unknown> {
  /** Named operators/validators/effects/codecs the definition references (same registry as the client). */
  registry?: ModelRegistry;
  loaders?: Readonly<Record<string, ModelLoader>>;
  /** A schema validated alongside a definition's field rules. */
  schema?: StandardSchemaV1;
  /** Payload transform, as on the client. */
  toSubmit?: (values: PostedValues) => TOut;
  /**
   * The built-in messages in the request's locale (`createTranslator(MESSAGE_BUNDLES.de)`), for the issues returned
   * (`required`, rule defaults, array limits). Default English.
   */
  messages?: Translator;
  /**
   * The same lookup the client uses for model texts written as `{ t, default }` (a rule's `message`, `requiredMessage`,
   * array limit messages): `(key, defaultText, locale) => string | undefined`, called in the locale of `messages`.
   */
  translate?: TranslateText;
}
/** Result of validating posted values on the server: whether they pass, the issues, and the payload when valid. */
export interface ServerValidation<TOut> {
  /** Whether the values passed every rule. */
  valid: boolean;
  /** One entry per failed rule, keyed by field path; empty when valid. */
  issues: ServerIssue[];
  /** The submit payload (inactive / disabled / local fields dropped, `toSubmit` applied); only when valid. */
  payload?: TOut;
}
/**
 * Validate `values` against a definition (or schema) exactly as the client
 * would, with no React. Use it in a REST handler, tRPC procedure or test:
 * `if (!res.valid) return json({ issues: res.issues }, { status: 422 })`.
 */
export declare function validateValues<TOut = PostedValues>(source: FormSource, values: PostedValues, opts?: ServerFormOptions<TOut>): Promise<ServerValidation<TOut>>;
/** Options of a server form action: the validation options plus how the post is decoded and where crashes are reported. */
export interface HandleFormActionOptions<TOut> extends ServerFormOptions<TOut> {
  /** Limits and hooks for decoding the posted FormData. */
  decode?: DecodeOptions;
  /**
   * Gets every error that is not a SubmitError (a crash). The client only sees
   * a generic message (`code: "unknown"`): server error text can leak secrets,
   * so log it here instead.
   */
  onError?: (error: unknown) => void;
}
/** The handler of a server action: the validated payload in, a result out; throw a SubmitError for a failure. */
export type FormActionHandler<TOut, R> = (payload: TOut) => R | Promise<R>;
/** A `useActionState`-shaped action: previous state + posted FormData → next state. */
export type FormAction<R> = (prev: FormState<R>, formData: FormData) => Promise<FormState<R>>;
/**
 * Build a server action for a form: decodes the post, applies an
 * `$intent` (array add/remove without JS) or validates with the definition,
 * calls `handler` with the typed payload, and returns a serializable
 * {@link FormState} that `useForm({ serverState })` merges on the client.
 *
 * Invariant: the handler runs only for a valid post, never for an intent.
 */
export declare function handleFormAction<T, TOut = T, R = unknown>(source: FormSource<T>, handler: FormActionHandler<TOut, R>, opts?: HandleFormActionOptions<TOut>): FormAction<R>;
//#endregion