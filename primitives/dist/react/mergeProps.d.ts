import { BaseUIEvent, WithBaseUIEvent } from "./types.js";
import * as React from "react";
//#region src/react/mergeProps.d.ts
type ElementType = React.ElementType;
type PropsOf<T extends React.ElementType> = WithBaseUIEvent<React.ComponentPropsWithRef<T>>;
type InputProps<T extends React.ElementType> = PropsOf<T> | ((otherProps: PropsOf<T>) => PropsOf<T>) | undefined;
/**
 * Merge up to five sets of props (see the file comment for the rules).
 * @param a Props to merge; later arguments overwrite conflicting keys.
 * @returns The merged props, a fresh object.
 */
export declare function mergeProps<T extends ElementType>(a: InputProps<T>, b: InputProps<T>, c: InputProps<T>, d: InputProps<T>, e: InputProps<T>): PropsOf<T>;
export declare function mergeProps<T extends ElementType>(a: InputProps<T>, b: InputProps<T>, c: InputProps<T>, d: InputProps<T>): PropsOf<T>;
export declare function mergeProps<T extends ElementType>(a: InputProps<T>, b: InputProps<T>, c: InputProps<T>): PropsOf<T>;
export declare function mergeProps<T extends ElementType>(a: InputProps<T>, b: InputProps<T>): PropsOf<T>;
/**
 * Merge any number of props with the same rules as {@link mergeProps}; prefer `mergeProps` for five or fewer.
 */
export declare function mergePropsN<T extends ElementType>(props: InputProps<T>[]): PropsOf<T>;
/** Give a synthetic event `preventBaseUIHandler()`, which marks it so the handlers further left are skipped. */
export declare function makeEventPreventable<T extends React.SyntheticEvent>(event: BaseUIEvent<T>): BaseUIEvent<T>;
/** Join two class strings, `theirs` first: `mergeClassNames("ours", "theirs")` is `"theirs ours"`. */
export declare function mergeClassNames(ourClassName: string | undefined, theirClassName: string | undefined): string | undefined;
/**
 * Shallow-merge two objects, `b` winning; returns the same object when only one is set, `undefined` when
 * neither is. Internal to props merging (`useRender` shares it).
 */
export declare function mergeObjects<A extends object, B extends object>(a: A | undefined, b: B | undefined): (A & B) | A | B | undefined;
//#endregion
export {};