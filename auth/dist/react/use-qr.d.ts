import { QrEcc, QrMatrix } from "../core/qr.js";
import "../core/index.js";
//#region src/react/use-qr.d.ts
/** The QR matrix for `text` at error correction `ecc`, encoded again only when either changes. */
export declare function useQrCode(text: string, ecc?: QrEcc): QrMatrix;
//#endregion