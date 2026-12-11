# Examples

Complete TypeScript programs for common terminal use cases. They use ESM and
top-level await.

## Setup

Install the package once:

```bash
npm install @johannes.latzel/terminal
```

The examples are TypeScript modules that import from the package. Run one with
a TypeScript runner such as `tsx`:

```bash
npx tsx hello.ts
```

Every program calls `await term.start()`, so run it in an interactive terminal.
The built-in `help` and `exit` commands are registered automatically.

## Basics

- [Hello world](hello-world.md): a terminal with one command.
- [Command tree](command-tree.md): containers, typed arguments, aliases, and prompting.
- [Pipelines](pipelines.md): produce, transform, filter, sort, select, and render objects.
- [History and shortcuts](history-and-shortcuts.md): persist commands and bind shortcut names.
- [Hooks](hooks.md): transform input, log execution, suppress errors, and clean up.
- [Testing](testing.md): drive a terminal deterministically with streams.

## Guides

- [Guides overview](../guides/index.md)
- [Commands](../commands/index.md)
- [Arguments](../arguments/index.md)
- [Hooks](../hooks/index.md)
- [Built-in commands](../builtins.md)
- [Architecture](../architecture.md)
- [API Reference](../api-reference.md)
