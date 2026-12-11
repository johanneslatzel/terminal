# API Reference

Every public export of `@johannes.latzel/terminal`, grouped by kind. Use the linked guides for worked examples.

## Terminal

`new Terminal(options?: TerminalOptions)` creates the shell and registers the [built-in commands](builtins.md). The constructor reads input from `process.stdin` and writes to `process.stdout` unless overridden.

```ts
const term = new Terminal({ prompt: 'λ ', historyPath: './history.json' });
term.register(command('greet', (ctx) => ctx.stdout.write('Hello!\n')));
await term.start();
```

| Member | Signature | Description |
|---|---|---|
| `register` | `(command: Command): void` | Registers a command at the root level. |
| `start` | `(): Promise<void>` | Loads shortcuts, creates the readline interface, runs `onStart` hooks, and prompts. Idempotent. |
| `stop` | `(): Promise<void>` | Runs `beforeExit` hooks, closes readline, removes the TTY input filter, then runs `onStop` hooks. |
| `hook` | `(): TerminalHookBuilder` | Creates a builder for [lifecycle hooks](hooks/index.md). |
| `setPrompt` | `(prompt: string): void` | Changes the prompt immediately and for later `start()` calls. |
| `questionHidden` | `(prompt: string, mask = '*'): Promise<string>` | Reads one line without echo. Returns an empty string on Ctrl+C. Throws when the terminal is not started. |
| `loadHistory` | `(): Promise<string[]>` | Loads, deduplicates, and trims persisted history. Call before `start()`. |
| `saveHistory` | `(): Promise<void>` | Writes the current history as a JSON array. |
| `getRootCommands` | `(): Command[]` | Returns the root-level commands, including builtins and registered shortcuts. |
| `get historyEntries` | `string[]` | Snapshot of the current history, oldest first. |
| `get defaultDelimiter` | `string` | CSV delimiter used by `from` / `to` when `--delimiter` is omitted. |

See [Terminal options](terminal/index.md#options) and [History persistence](terminal/history.md).

## CommandArguments

Wraps parsed `--name value` pairs. Every accessor that needs a schema looks up a matching [`CommandArgumentDefinition`](#commandargumentdefinition); a missing definition throws `InvalidArgumentsError`.

| Member | Signature | Description |
|---|---|---|
| `has` | `(name: string): boolean` | Whether the argument was supplied on the command line. |
| `require` | `<T = unknown>(name: string): Promise<T>` | Validates the value against its Zod schema, prompting when missing and a readline is available. |
| `requireSecret` | `(name: string): Promise<string>` | Like `require`, but always prompts with hidden input when missing. |
| `flag` | `(name: string): Promise<boolean>` | CLI flag semantics: absent → `false`, `--flag` → `true`, `--flag false` → `false`. |
| `requirePipelineArray` | `(): Promise<Record<string, unknown>[]>` | All pipeline input items in `Array` mode. |

See [Arguments](arguments/index.md).

## Command

Abstract base class for leaf commands. Subclass it when a command needs state or helper methods, or use the [`command()` factory](#command-factory).

| Parameter | Type | Default | Description |
|---|---|---|---|
| `name` | `string` | required | Command name used for matching. |
| `description` | `string` | unset | Text shown in `help`. |
| `argDefs` | `CommandArgumentDefinition[]` | `[]` | Argument definitions. |
| `aliases` | `string[]` | `[]` | Alternate command names. |
| `acceptsPipelineInput` | `PipelineInputAcceptance` | `None` | How piped input is consumed. |
| `providesPipelineOutput` | `boolean` | `false` | Whether the command emits pipeline output. |

| Member | Signature | Description |
|---|---|---|
| `name` | `(): string` | Command name used for matching. |
| `aliases` | `(): string[]` | Copy of the alternate names. |
| `matches` | `(token: string): boolean` | Whether a token matches the name or an alias. |
| `description` | `(): string \| undefined` | Text shown in `help`. |
| `definitions` | `(): CommandArgumentDefinition[]` | Copy of the argument definitions. |
| `acceptsPipelineInput` | `(): PipelineInputAcceptance` | How piped input is consumed. |
| `providesPipelineOutput` | `(): boolean` | Whether the command emits pipeline output. |
| `execute` | `(ctx: CommandContext, args: CommandArguments): void \| Promise<void>` | Abstract handler invoked by the terminal. |

See [Command classes](commands/classes.md).

## CommandContainer

A namespace node with child commands. Its default `execute` renders detailed help.

| Member | Signature | Description |
|---|---|---|
| `add` | `(command: Command): void` | Adds a child and rejects duplicate names or aliases. |
| `commands` | `(): Command[]` | Returns the registered children. |
| `remove` | `(name: string): boolean` | Removes a child by command name (aliases are ignored). |
| `execute` | `(ctx: CommandContext, args: CommandArguments): Promise<void>` | Prints container help unless overridden. |

Inherits the `Command` constructor; pipeline participation is normally `None`.

## PipelineInputAcceptance

Enum describing the right-hand side of `|`.

| Value | Behavior |
|---|---|
| `None` | Does not accept piped input. |
| `Single` | Invoked once per item; object fields are auto-mapped to command arguments, with CLI values taking precedence. |
| `Array` | Receives all items at once through `args.requirePipelineArray()`. |

## Factories

### `command()` {#command-factory}

```ts
command(
    name: string,
    execute: (ctx: CommandContext, args: CommandArguments) => void | Promise<void>,
    options?: CommandOptions
): Command
```

`CommandOptions`:

| Field | Type | Description |
|---|---|---|
| `description` | `string` | Text shown in `help`. |
| `arguments` | `CommandArgumentDefinition[]` | Typed `--name value` definitions. |
| `aliases` | `string[]` | Alternate command names. |
| `acceptsPipelineInput` | `PipelineInputAcceptance` | Pipeline input mode (default `None`). |
| `providesPipelineOutput` | `boolean` | Whether the command can emit pipeline output (default `false`). |

### `container()`

```ts
container(name: string, options?: ContainerOptions): CommandContainer
```

`ContainerOptions`:

| Field | Type | Description |
|---|---|---|
| `description` | `string` | Text shown in `help`. |
| `children` | `Command[]` | Commands added under the namespace. |
| `aliases` | `string[]` | Alternate container names. |

### `arg()`

```ts
arg(name: string, schema: z.ZodType, options?: ArgOptions): CommandArgumentDefinition
```

`ArgOptions`:

| Field | Type | Description |
|---|---|---|
| `description` | `string` | Text shown in `help`. |
| `position` | `number` | 0-based index for bare-token arguments; positions must be contiguous from 0. |
| `aliases` | `string[]` | Single-character aliases use `-x`; longer aliases use `--name`. |
| `secret` | `boolean` | `require()` prompts with hidden input when the value is missing. |
| `required` | `boolean` | Adds ` (required)` to `help` output; it does not trigger prompting. |

See [Argument definitions](commands/definitions.md).

## Hooks

### TerminalHookBuilder

Returned by `terminal.hook()`. Each selector returns a builder whose `do(callback)` registers the callback and returns a [`Hook`](#hook).

| Selector | Callback |
|---|---|
| `beforeParse()` | `(input: string) => string \| Promise<string>` |
| `afterParse()` | `(tokens: string[]) => string[] \| Promise<string[]>` |
| `beforeExecute()` | `(command, ctx, args) => void \| false \| Promise<void \| false>` |
| `afterExecute()` | `(result: unknown) => void \| Promise<void>` |
| `beforeExit()` | `() => void \| Promise<void>` |
| `onStart()` | `() => void \| Promise<void>` |
| `onStop()` | `() => void \| Promise<void>` |
| `onError()` | `(error: Error) => void \| boolean \| Promise<void \| boolean>` |

`do(callback)` returns a `Hook`. See [Hooks](hooks/index.md).

### Hook

Base class for registered hooks.

| Member | Signature | Description |
|---|---|---|
| `dispose` | `(): void` | Unregisters the hook. Safe to call more than once. |
| `isDisposed` | `protected (): boolean` | Whether the hook has been disposed; available to subclasses. |

## Errors

| Class | Thrown when | Notes |
|---|---|---|
| `InvalidArgumentsError` | An argument is missing, unknown, duplicated, or fails schema validation. | Also used for invalid definitions and namespace pipeline segments. |
| `CommandNotFoundError` | No command matches the input tokens. | Carries `suggestions: string[]` with prefix-matched command names. |
| `ParseError` | Input cannot be tokenized, for example due to an unclosed quote. | |
| `InterruptedError` | Ctrl+C interrupts an interactive prompt. | Handled silently by the terminal; `onError` hooks do not run. |

## Types

### CommandArgumentDefinition

| Field | Type | Description |
|---|---|---|
| `name` | `string` | Argument name without the `--` prefix. |
| `aliases` | `string[]` | Alternate flag names. |
| `schema` | `z.ZodType` | Validation and coercion schema. |
| `description` | `string` | Text shown in `help`. |
| `required` | `boolean` | Adds ` (required)` to `help` output. |
| `position` | `number` | 0-based positional index. |
| `secret` | `boolean` | `require()` prompts with hidden input when missing. |

### CommandContext

Passed to every `execute(ctx, args)`.

| Field | Type | Description |
|---|---|---|
| `terminal` | `Terminal` | The running terminal. |
| `stdout` | `NodeJS.WriteStream` | Write command output here. |
| `stdin` | `NodeJS.ReadStream` | Input stream. |
| `state` | `Record<string, unknown>` | Shared mutable state across commands. |
| `logger` | `Logger` | Console-compatible logger. |
| `exit` | `() => void` | Shorthand for `terminal.stop()`. |
| `output` | `PipelineOutput \| undefined` | Present when the command produces pipeline output. |

### PipelineOutput

| Member | Signature | Description |
|---|---|---|
| `submit` | `(object: Record<string, unknown>): void` | Emits one object to the next pipeline segment. |
| `submit` | `(objects: Record<string, unknown>[]): void` | Emits several objects at once. |

### Logger

Console-compatible subset: `info(...args)`, `warn(...args)`, `error(...args)`.

### TerminalOptions

| Option | Type | Default | Description |
|---|---|---|---|
| `prompt` | `string` | `"> "` | Prompt string. |
| `stdin` | `NodeJS.ReadStream` | `process.stdin` | Input stream. |
| `stdout` | `NodeJS.WriteStream` | `process.stdout` | Output stream. |
| `historySize` | `number` | `100` | Readline history size. |
| `historyPath` | `string` | unset | JSON file for history persistence. |
| `shortcutPath` | `string` | `./shortcuts.json` | JSON file for persistent shortcuts. |
| `dropInflightKeystrokes` | `boolean` | `false` | Discard keystrokes that arrive during command execution (TTY only). |
| `silentSigint` | `boolean` | `false` | Suppress the `^C` indicator. |
| `defaultDelimiter` | `string` | `";"` | Default CSV delimiter for `from` / `to`. |

---

- [Terminal](terminal/index.md)
- [Commands](commands/index.md)
- [Arguments](arguments/index.md)
- [Hooks](hooks/index.md)
