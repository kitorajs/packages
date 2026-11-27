import { RandomSource } from "./random.js";
//#region src/core/backup-codes.d.ts
/** No 0/O, 1/I/L: codes are typed from paper. */
export declare const BACKUP_CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
/** Options for `generateBackupCodes`: how many codes, how long, and how they are grouped. */
export interface BackupCodeOptions {
  /**
   * How many codes.
   * @default 10
   */
  readonly count?: number;
  /**
   * Characters per code, before grouping.
   * @default 10
   */
  readonly length?: number;
  /**
   * Group size for display ("ABCDE-FGHJK").
   * @default 5
   */
  readonly group?: number;
}
/** Fresh codes, formatted for display. */
export declare function generateBackupCodes(random: RandomSource, options?: BackupCodeOptions): string[];
/** `abcdefghjk` → `ABCDE-FGHJK`. */
export declare function formatBackupCode(raw: string, group?: number): string;
/** What a typed code is compared as: upper case, separators and spaces removed. */
export declare function normalizeBackupCode(input: string): string;
/** A plain-text file body for "Download codes". */
export declare function backupCodesText(codes: readonly string[], heading: string): string;
//#endregion