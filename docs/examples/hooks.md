# Hooks

Hooks transform parsed input, observe execution, suppress errors, and clean up
when the terminal stops.

```typescript
import { Terminal } from '@johannes.latzel/terminal';

const term = new Terminal({ prompt: '> ' });

const bang = term.hook()
    .beforeParse()
    .do((input) => (input.startsWith('!') ? input.slice(1) : input));

term.hook()
    .beforeExecute()
    .do((command) => {
        console.log(`running ${command.name()}`);
    });

term.hook()
    .onError()
    .do((error) => {
        console.error(`[error] ${error.message}`);
        return true;
    });

term.hook()
    .onStop()
    .do(() => {
        console.log('bye');
        bang.dispose();
    });

await term.start();
```

```
> !help
running help
...
> exit
running exit
bye
```

## What each hook sees

| Hook | Callback | Use it for |
|---|---|---|
| `beforeParse` | `(input: string) => string` | Expand aliases, strip prefixes, rewrite text. |
| `afterParse` | `(tokens: string[]) => string[]` | Rewrite tokens before resolution. |
| `beforeExecute` | `(command, ctx, args) => void \| false` | Log, validate, or cancel by returning `false`. |
| `afterExecute` | `(result) => void` | Observe the return value. |
| `onError` | `(error) => void \| boolean` | Return `true` to suppress default error output. |
| `onStart` / `beforeExit` / `onStop` | `() => void \| Promise<void>` | Initialize, flush, or clean up. |

Hooks run in registration order. `.do()` returns a `Hook`; call `.dispose()` to
unregister it. `InterruptedError` from Ctrl+C is handled before `onError`.

## See also

- [Hooks](../hooks/index.md)
- [Architecture: error model](../architecture.md#error-model)
- [API Reference: TerminalHookBuilder](../api-reference.md#terminalhookbuilder)
