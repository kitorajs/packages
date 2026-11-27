//#region src/react/useControlled.d.ts
/** What {@link useControlled} takes. */
export interface UseControlledParameters<T> {
  /** The controlled prop; `undefined` means the component owns the value. */
  controlled: T | undefined;
  /** The starting value when uncontrolled (read once). */
  default: T | undefined;
  /** The part's name, for the development warning. */
  name: string;
  /** The prop's name, for the development warning. @default "value" */
  state?: string;
}
/** The current value and a setter that is a no-op while controlled (the parent decides). */
export declare function useControlled<T>({ controlled, default: defaultValue, name, state }: UseControlledParameters<T>): [T, (next: T | ((previous: T) => T)) => void];
//#endregion