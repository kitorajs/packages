import { MessageCatalog, TranslateText, Translator } from "../core/messages.js";
import "../core/index.js";
import { ReactNode } from "react";
//#region src/react/messages.d.ts
export interface MessagesProviderProps {
  /** A locale for everything below (`createTranslator(MESSAGE_BUNDLES.de)`); inherits the parent's when omitted. */
  translator?: Translator;
  /** Replace single keys (a product's wording); merged over the parent provider's overrides. */
  messages?: Partial<MessageCatalog>;
  /**
   * The app's lookup for model texts written as `{ t, default }`, `(key, defaultText, locale) => string | undefined`, for
   * every form below that has none of its own; inherits the parent's when omitted.
   */
  translate?: TranslateText;
  /** The subtree whose forms and fields use these messages. */
  children: ReactNode;
}
/** Set the locale and/or override single catalog keys for every form and field below. */
export declare function MessagesProvider({ translator, messages: given, translate, children }: MessagesProviderProps): import("react/jsx-runtime").JSX.Element;
/**
 * The translator the provider tree hands a new store (`useForm` uses it when its
 * config has no `messages`), overrides included, so the store's validation
 * issues use the same wording as the chrome. Undefined with no provider.
 */
export declare function useProvidedTranslator(): Translator | undefined;
/** The nearest provider's lookup for model texts (`MessagesProvider` / `FieldConfigProvider` `translate`), if any. */
export declare function useProvidedTranslate(): TranslateText | undefined;
/** What {@link useMessages} reads from a form: its translator and, to follow `setMessages`, its subscription. */
export interface MessagesSource {
  messages(): Translator;
  subscribeMessages?(listener: () => void): () => void;
}
/**
 * The translator for built-in texts and model texts here (`store`: a form this component created, read instead of the
 * surrounding one): the form's locale (or the provider's, or the shared catalog's, or English) with the provider
 * overrides on top. Follows the form's `setMessages`: a component that calls it re-renders when the language changes,
 * and only then (a keystroke never reaches it through here).
 */
export declare function useMessages(store?: MessagesSource): Translator;
//#endregion