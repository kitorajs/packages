import * as React from "react";
//#region src/react/csp-provider.d.ts
/** What the provider hands the parts. */
export interface CSPContextValue {
  /** The nonce to put on every inline `<style>` and `<script>` a part renders. */
  nonce?: string | undefined;
  /** Do not render the inline `<style>` elements (a part that needs one then relies on the page's own CSS). @default false */
  disableStyleElements?: boolean | undefined;
}
/** The enclosing provider's configuration, or the defaults. */
export declare function useCSPContext(): CSPContextValue;
export interface CSPProviderProps extends CSPContextValue {
  /** The parts that read the CSP configuration. */
  children?: React.ReactNode;
}
/** Provides the CSP configuration to every part below it. */
export declare function CSPProvider(props: CSPProviderProps): React.ReactElement;
export declare namespace CSPProvider {
  var displayName: string;
}
export declare namespace CSPProvider {
  type Props = CSPProviderProps;
}
//#endregion