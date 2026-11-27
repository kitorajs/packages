import { InvokedBy } from "./vocabulary.js";
import { ContextReader } from "./context.js";
import { When } from "./when.js";
//#region src/core/commands.d.ts
/** Text that may be translated at read time (K59): a string, or a function returning the current locale's string. */
export type Message = string | (() => string);
/** The text of a `Message` now. */
export declare function messageText(message: Message): string;
/** What a command's `run` receives besides its args. */
export interface RunContext {
  readonly invokedBy: InvokedBy;
  /** The context keys at the moment of the run. */
  readonly context: ContextReader;
}
/**
 * A command. `A` is its argument type (`undefined` = takes none, K48). `when`
 * decides visibility (palette, cheatsheet, menus) and `enabled` decides whether
 * it can run (K49); a hidden command can still be enabled for code that runs it
 * by id, and a visible one can be disabled with a `disabledReason` shown greyed.
 */
export interface CommandSpec<A = undefined> {
  readonly title: Message;
  readonly category?: Message;
  readonly description?: Message;
  readonly keywords?: readonly string[];
  /** An icon name the host's ui resolves; the core never renders. */
  readonly icon?: string;
  readonly when?: When;
  readonly enabled?: When;
  readonly disabledReason?: Message;
  run(args: A, ctx: RunContext): unknown;
}
/**
 * A static manifest: command id → spec (K58). Ids are namespaced
 * (`datagrid.selectAll`, K125). `run` is declared with method syntax, which
 * TypeScript checks bivariantly, so a spec whose `run` takes `{ route: string }`
 * fits `CommandSpec<unknown>` here while `ArgsOf` still reads the precise type
 * from the manifest's own literal type.
 */
export type CommandManifest = {
  readonly [id: string]: CommandSpec<unknown>;
};
/** The ids of a manifest (K140). */
export type CommandId<M extends CommandManifest> = keyof M & string;
/**
 * The argument type of command `C`, read from its `run` (K142): `undefined` for
 * a `run` with no parameter. In an untyped registry (`CommandManifest` itself)
 * every command takes `unknown`.
 */
export type ArgsOf<C> = C extends {
  run(...params: infer P): unknown;
} ? P extends readonly [] ? undefined : P[0] : never;
/** The rest parameters of `run(id, …)`: none, optional or required, from the command's args. */
export type RunArgs<A> = undefined extends A ? [args?: A] : [args: A];
/**
 * Declares commands as data with their arg types inferred per id (K58, K142):
 * `defineCommands({ "nav.goto": { title: "Go to", run: (args: { route: string }) => … } })`.
 * The returned object is the input, typed for `createKeyboard<typeof manifest>()`.
 */
export declare function defineCommands<const M extends CommandManifest>(manifest: M): M;
/** The result of running a command (K50). */
export type RunResult = {
  readonly status: "ok";
  readonly value: unknown;
} | {
  readonly status: "disabled";
  readonly reason?: string;
} | {
  readonly status: "vetoed";
  readonly by?: string;
} | {
  readonly status: "error";
  readonly error: unknown;
} | {
  readonly status: "unknown";
};
/** One run on its way through the middleware chain (K120, K123). */
export interface Invocation {
  readonly id: string;
  readonly args: unknown;
  readonly invokedBy: InvokedBy;
  readonly context: ContextReader;
  /** The binding that triggered a keyboard run, canonical (`Mod+K Mod+W`). */
  readonly binding?: string;
}
/**
 * Wraps every run (K57, K120): log, time, veto (return `{ status: "vetoed" }`
 * without calling `next`), report errors, record analytics by `invokedBy`
 * (K123). `name` identifies a veto's author in the result.
 */
export interface Middleware {
  readonly name: string;
  run(invocation: Invocation, next: () => Promise<RunResult>): Promise<RunResult>;
}
/** A registered command and who registered it (a plugin name, or `undefined` for the host). */
export interface CommandEntry {
  readonly id: string;
  readonly spec: CommandSpec<unknown>;
  readonly owner?: string;
}
/** The registry inside a keyboard engine. */
export interface CommandRegistry {
  /** The active registration for `id`, if any. */
  get(id: string): CommandEntry | undefined;
  /** Every id with an active registration, in registration order. */
  list(): readonly CommandEntry[];
  /** Registers one command until the returned function is called. A later registration of the same id wins until it is disposed. */
  add(id: string, spec: CommandSpec<unknown>, owner?: string): () => void;
  subscribe(listener: () => void): () => void;
}
/** Creates an empty registry. */
export declare function createCommandRegistry(): CommandRegistry;
//#endregion