import { UploadAdapter, UploadResult } from "../core/adapter.js";
//#region src/dom/xhr.d.ts
/** Options for {@link createXhrAdapter}. */
export interface XhrAdapterOptions {
  /** Endpoint that receives a `multipart/form-data` POST. */
  readonly url: string;
  /** HTTP method; default `POST`. */
  readonly method?: "POST" | "PUT";
  /** Form field holding the file; default `file`. */
  readonly fieldName?: string;
  /** Extra request headers (an auth token, a CSRF header). */
  readonly headers?: Readonly<Record<string, string>>;
  /** Send cookies cross-origin. */
  readonly withCredentials?: boolean;
  /** Turns the response into a result; default reads JSON `{ url, id }` when the body parses. */
  readonly parse?: (xhr: XMLHttpRequest) => UploadResult;
}
/** A real HTTP adapter: `XMLHttpRequest` because `fetch` still has no upload progress. */
export declare function createXhrAdapter(options: XhrAdapterOptions): UploadAdapter;
//#endregion