import { Button } from "./button.js";
import * as React from "react";
//#region src/api-key-card.d.ts
/** The copy button's state: nothing yet, the last copy worked, or the clipboard refused it. */
export type ApiKeyCardCopyState = 'idle' | 'copied' | 'failed';
/** Every string the card shows or announces. Pass any subset through `labels`; the rest stay English. */
export interface ApiKeyCardLabels {
  /** The meta text for `createdAt`: "created 14 days ago". */
  created: (when: string) => string;
  /** The meta text for `lastUsed`: "used 2 hours ago". */
  used: (when: string) => string;
  /** The reveal button's accessible name while the key is masked. */
  reveal: string;
  /** The reveal button's accessible name while the key is shown. */
  hide: string;
  /** The copy button's accessible name. */
  copy: string;
  /** Announced after a successful copy. */
  copied: string;
  /** Announced when the clipboard refused the copy. */
  copyFailed: string;
  /** The rotate button's accessible name. */
  rotate: string;
  /** Announced while `rotating` is true. */
  rotating: string;
}
/** The card's English strings, the defaults `labels` overrides. */
export declare const API_KEY_CARD_LABELS: ApiKeyCardLabels;
/**
 * The masked form of a key: `showChars` characters kept on each side and dots between. A key too short to keep both ends is all dots.
 * With `maskLength` the dots are always that many (a short key becomes exactly `maskLength` dots), so the mask says nothing about the length.
 */
export declare function maskApiKey(value: string, showChars: number, maskLength?: number): string;
interface ApiKeyCardContextValue {
  value: string;
  shown: string;
  revealed: boolean;
  setRevealed: (next: boolean) => void;
  canReveal: boolean;
  copyable: boolean;
  copyState: ApiKeyCardCopyState;
  copy: () => Promise<void>;
  rotating: boolean;
  onRotate: (() => void) | undefined;
  labels: ApiKeyCardLabels;
}
/** The state of the enclosing `ApiKeyCardRoot`, for a caller's own part (a custom copy button, a "copied" toast). */
export declare function useApiKeyCard(): ApiKeyCardContextValue;
export interface ApiKeyCardRootProps extends Omit<React.ComponentProps<'div'>, 'onCopy'> {
  /** The full plain key. */
  value: string;
  /** Number of characters to show on each side when masked. @default 4 */
  showChars?: number;
  /** Draw exactly this many dots in the mask, whatever the key's length (the default mask has one dot per hidden character). */
  maskLength?: number;
  /** Controlled: whether the key is shown in full. */
  revealed?: boolean;
  /** Uncontrolled: whether the key starts shown. @default false */
  defaultRevealed?: boolean;
  /** Called with the next reveal state when the reveal button is pressed (in both modes). */
  onRevealedChange?: (revealed: boolean) => void;
  /** `false` for a key that must never be shown again (a write-once secret): no reveal button, always masked. @default true */
  canReveal?: boolean;
  /** `false` hides the copy button. @default true */
  copyable?: boolean;
  /** Called with the key after it was written to the clipboard. */
  onCopy?: (value: string) => void;
  /** Called when the rotate button is pressed; without it there is no rotate button. */
  onRotate?: () => void;
  /** A rotation is in flight: the rotate button is busy (blocked, spinner, focus kept) and the live region says so. @default false */
  rotating?: boolean;
  /** Override any of the card's strings (see `ApiKeyCardLabels`). */
  labels?: Partial<ApiKeyCardLabels>;
}
/** The `ApiKeyCard` props an app sets once (`UIDefaultsProvider apiKeyCard`): how much of a masked key shows, the mask's length and every word (`labels` merges with the use's own). */
export type ApiKeyCardDefaults = Partial<Pick<ApiKeyCardRootProps, 'showChars' | 'maskLength' | 'labels'>>;
/** The card's surface and state. Its parts read the state from context. */
export declare function ApiKeyCardRoot(inProps: ApiKeyCardRootProps): import("react/jsx-runtime").JSX.Element;
export interface ApiKeyCardHeaderProps extends React.ComponentProps<'div'> {
  /** The key's name, on the start side. */
  name: React.ReactNode;
  /** When the key was created, already formatted ("14 days ago"); shown through `labels.created`. */
  createdAt?: string;
  /** When the key was last used, already formatted ("2 hours ago"); shown through `labels.used`. */
  lastUsed?: string;
}
/** The name on the start side; the created / used meta (and any `children`, such as a status badge) on the end side. */
export declare function ApiKeyCardHeader({ name, createdAt, lastUsed, className, children, ...props }: ApiKeyCardHeaderProps): import("react/jsx-runtime").JSX.Element;
/** The row that holds the value and the actions. */
export declare function ApiKeyCardField({ className, ...props }: React.ComponentProps<'div'>): import("react/jsx-runtime").JSX.Element;
/** The key, masked or in full. */
export declare function ApiKeyCardValue({ className, ...props }: React.ComponentProps<'div'>): import("react/jsx-runtime").JSX.Element;
/**
 * The buttons. With no `children` it draws reveal, copy and rotate as the root allows (`canReveal`, `copyable`, `onRotate`); with
 * `children` it draws those instead, so a caller lists the stock buttons it wants next to its own (a revoke button, a status badge).
 */
export declare function ApiKeyCardActions({ className, children, ...props }: React.ComponentProps<'div'>): import("react/jsx-runtime").JSX.Element;
type ActionButtonProps = Omit<React.ComponentProps<typeof Button>, 'children'>;
/** Toggles the reveal state; its name says what a press does next ("Reveal key" / "Hide key"), so it carries no `aria-pressed`. */
export declare function ApiKeyCardRevealButton(props: ActionButtonProps): import("react/jsx-runtime").JSX.Element;
/** Copies the key; the icon shows the result (check, alert) for a moment while the live region announces it. */
export declare function ApiKeyCardCopyButton(props: ActionButtonProps): import("react/jsx-runtime").JSX.Element;
/**
 * Calls `onRotate`. While `rotating` it is the ui Button's `loading` state: activation blocked (`aria-disabled`), `aria-busy`, a spinner
 * over the icon (static under reduced motion), and focus kept, so a keyboard user who pressed it is not dropped.
 */
export declare function ApiKeyCardRotateButton(props: ActionButtonProps): import("react/jsx-runtime").JSX.Element;
export interface APIKeyCardProps extends ApiKeyCardRootProps {
  /** The key's name, in the header. */
  name: string;
  /** When the key was created, already formatted ("14 days ago"); shown through `labels.created`. */
  createdAt?: string;
  /** When the key was last used, already formatted ("2 hours ago"); shown through `labels.used`. */
  lastUsed?: string;
}
/** The preset: header, then the value and the stock buttons in one row. */
export declare function APIKeyCard({ name, createdAt, lastUsed, children, ...props }: APIKeyCardProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};