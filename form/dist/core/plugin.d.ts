import { ApplyExternalOpts, ChangeOrigin, FieldMeta, FormEvent, Issue, Sensitivity, SubmitStatus, ValidationResult } from "./types.js";
//#region src/core/plugin.d.ts
/** Persistence backend (autosave/draft). Sensitivity-aware persistence is layered on top. */
export interface StorageCapability {
  load(): unknown | null | Promise<unknown | null>;
  save(state: unknown): void | Promise<void>;
  clear(): void | Promise<void>;
}
/** How a submit payload leaves the client (REST/GraphQL/server-action/iframe). */
export interface TransportCapability {
  send(payload: unknown): void | Promise<void>;
}
/** Capability providers a plugin can supply: draft storage and the submit transport. */
export interface Capabilities {
  storage?: StorageCapability;
  transport?: TransportCapability;
}
/**
 * The minimal store surface a plugin's `setup` receives. Defined structurally (not
 * `FormStore<T>`) so a concrete `FormStore<Invoice>` is assignable without generic
 * variance friction.
 */
export interface PluginStore {
  getValues(opts?: {
    omitSensitive?: boolean;
  }): unknown;
  /** `unknown` is assignable from `FormStore<T>`'s typed parameter because method parameters are bivariant. */
  applyExternal(value: unknown, opts?: ApplyExternalOpts): void;
  onEvent(listener: (e: FormEvent) => void): () => void;
  getStatus(): SubmitStatus;
  isDirty(path?: string): boolean;
  getIssues(): Issue[];
  /** The submit payload (inactive / `local` fields left out) — what a live form emits. */
  serialize(): unknown;
  /** The sensitivity classification of a path (exact path, not ancestors) — `tabSync` keeps `no-persist` fields in their own tab. */
  getSensitivity(path: string): Sensitivity | undefined;
  /** The wizard step the form is on (H15): `persist` saves it in the draft and restores it. */
  step(): string | undefined;
  goTo(id: string): void;
}
/** A form plugin: provides capabilities, observes store events and transforms state on its way in or out. */
export interface Plugin {
  name: string;
  /** (A) capability providers. */
  provides?: Partial<Capabilities>;
  /** Wire up; return an optional disposer called on store.destroy(). */
  setup?(store: PluginStore): void | (() => void);
  onRegister?(path: string, meta?: FieldMeta): void;
  onChange?(path: string, value: unknown, origin: ChangeOrigin): void;
  onValidate?(result: ValidationResult): void;
  onEvent?(event: FormEvent): void;
  onStatus?(status: SubmitStatus): void;
  beforeSerialize?(state: unknown): unknown;
  beforeSubmit?(payload: unknown): unknown;
  afterSubmit?(result: {
    ok: boolean;
    payload: unknown;
  }): void;
  teardown?(): void;
}
//#endregion