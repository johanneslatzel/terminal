# Guides

Task-oriented guides for building with `@johannes.latzel/terminal`. Start with the
[Quick Start](../quickstart.md), then follow the relevant area.

## Learning path

1. [Quick Start](../quickstart.md): install the package and register a command.
2. [Command tree](../commands/index.md): group commands under containers.
3. [Arguments](../arguments/index.md): validate values and prompt for missing input.
4. [Pipelines](../architecture.md#declaring-pipeline-participation): move structured objects between commands.
5. [Hooks](../hooks/index.md): transform input, observe execution, and handle errors.
6. [Examples](../examples/index.md): complete programs for each area.

## Terminal

- [Terminal options and lifecycle](../terminal/index.md): streams, prompt, history size, concurrency.
- [History persistence](../terminal/history.md): save commands across sessions.
- [Command shortcuts](../terminal/shortcuts.md): bind names to command strings.

## Commands

- [Commands overview](../commands/index.md): factories, registration, tree structure.
- [Command classes](../commands/classes.md): subclass `Command` and `CommandContainer`.
- [Argument definitions](../commands/definitions.md): schemas, aliases, positions, completion.

## Arguments

- [Arguments](../arguments/index.md): `has()`, `require()`, `requireSecret()`, `flag()`, `requirePipelineArray()`.

## Hooks

- [Hooks](../hooks/index.md): `beforeParse`, `afterParse`, `beforeExecute`, `afterExecute`, `onError`, and lifecycle callbacks.

## Built-ins

- [Built-in commands](../builtins.md): help, exit, clear, select, json, table, csv, sort, from, to, clip, filter, aggregate, shortcut.

## Reference

- [Architecture](../architecture.md): execution flow, input handling, pipelines, and the error model.
- [API Reference](../api-reference.md): every public export.

---

- [Examples](../examples/index.md)
- [API Reference](../api-reference.md)
