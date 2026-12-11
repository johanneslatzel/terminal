# Overview

Tree-structured TypeScript terminal shell with automatic help, tab completion, `--flag` parsing, and lifecycle hooks.

```ts
import { Terminal } from '@johannes.latzel/terminal';
const term = new Terminal();
term.start();
```

## Guides

- [Guides](guides/index.md): task-oriented guides and a learning path
- [Quick Start](quickstart.md): install the package and add a first command
- [Terminal](terminal/index.md): options, lifecycle, and concurrency
- [Commands](commands/index.md): factories and command-tree structure
- [Arguments](arguments/index.md): typed accessors and interactive prompting
- [Hooks](hooks/index.md): intercept parsed input, execution, and errors
- [Built-ins](builtins.md): the commands every terminal registers
- [Terminal History](terminal/history.md): persist commands across sessions
- [Command Shortcuts](terminal/shortcuts.md): bind names to command strings

## Examples

- [Examples](examples/index.md): complete programs for common use cases
- [Hello World](examples/hello-world.md): a terminal with one command
- [Command Tree](examples/command-tree.md): containers, typed arguments, and prompting
- [Pipelines](examples/pipelines.md): produce, transform, and render objects
- [History and Shortcuts](examples/history-and-shortcuts.md): persist commands and shortcuts
- [Hooks](examples/hooks.md): transform input, observe execution, and handle errors
- [Testing](examples/testing.md): drive a terminal with in-memory streams

## Reference

- [Architecture](architecture.md): execution flow, pipelines, and input handling
- [API Reference](api-reference.md): every public export

## License

MIT
