import { AuthError, AuthResult } from "../core/errors.js";
import "../core/index.js";
//#region src/react/use-action.d.ts
export interface AuthActionState<T> {
  /** Whether the call is running. */
  readonly pending: boolean;
  /** The last call's coded error, or null. */
  readonly error: AuthError | null;
  /** The error as text (provider messages, then defaults). */
  readonly message: string | null;
  /** The last successful call's value; undefined before one and after a failure. */
  readonly value: T | undefined;
}
/** One adapter call's state plus `run`, `reset` and `setError`, from {@link useAuthAction}. */
export interface AuthAction<I, T> extends AuthActionState<T> {
  /** Runs the call; resolves with its result. Ignored (resolves null) while one is pending. */
  readonly run: (input: I) => Promise<AuthResult<T> | null>;
  readonly reset: () => void;
  /** Show an error that did not come from the call (client-side validation). */
  readonly setError: (error: AuthError | null) => void;
}
/** Wraps an adapter call with pending, error and value state; ignores a second run while one is pending and catches thrown errors as `network`. */
export declare function useAuthAction<I, T>(fn: (input: I) => Promise<AuthResult<T>>): AuthAction<I, T>;
//#endregion