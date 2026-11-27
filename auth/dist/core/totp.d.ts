import { RandomSource } from "./random.js";
//#region src/core/totp.d.ts
/** RFC 4648 base32 alphabet, the one authenticator apps expect. */
export declare const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
/** 160 bits, the RFC 4226 recommendation, as 32 base32 characters. */
export declare const TOTP_SECRET_LENGTH = 32;
/** The HMAC hash an authenticator app uses for codes. */
export type TotpAlgorithm = "SHA1" | "SHA256" | "SHA512";
/** What goes into the `otpauth://` key URI an authenticator app scans. */
export interface TotpUriOptions {
  /** Base32 secret. */
  readonly secret: string;
  /** Who issues it, shown as the account's heading in the app ("Acme"). */
  readonly issuer: string;
  /** The account name, usually the email. */
  readonly account: string;
  /**
   * Digits per code.
   * @default 6
   */
  readonly digits?: 6 | 8;
  /**
   * Seconds per code.
   * @default 30
   */
  readonly period?: number;
  /**
   * Hash algorithm; SHA1 is the only one every app supports.
   * @default "SHA1"
   */
  readonly algorithm?: TotpAlgorithm;
}
/** A fresh base32 secret. */
export declare function generateTotpSecret(random: RandomSource, length?: number): string;
/** The secret in groups of four for manual entry ("ABCD EFGH …"). */
export declare function groupSecret(secret: string, size?: number): string;
/** The key URI. Defaults are left out, as Google Authenticator's own exports do. */
export declare function totpUri(options: TotpUriOptions): string;
/** Seconds left in the current TOTP window, for a countdown ring. */
export declare function totpSecondsLeft(nowMs: number, period?: number): number;
//#endregion