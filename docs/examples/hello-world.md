# Hello World

The smallest useful terminal registers one command and starts the readline loop.

```typescript
import { Terminal, command } from '@johannes.latzel/terminal';

const term = new Terminal({ prompt: '> ' });

term.register(
    command(
        'greet',
        (ctx) => {
            ctx.stdout.write('Hello, World!\n');
        },
        { description: 'Say hello' }
    )
);

await term.start();
```

Save it as `hello.ts` and run it:

```bash
npx tsx hello.ts
```

```
> help
Commands:
  ...
  greet      Say hello
> greet
Hello, World!
> exit
```

## What happens

1. `new Terminal()` registers the built-in commands.
2. `register()` adds `greet` to the root of the command tree.
3. `start()` loads shortcuts, creates the readline interface, and shows the prompt.
4. The input `greet` is tokenized, resolved to the command, and executed with a
   `CommandContext`.
5. `ctx.stdout.write()` writes the result. Returning from `execute()` brings the
   prompt back.

## See also

- [Quick Start](../quickstart.md)
- [Command tree](command-tree.md)
- [Commands](../commands/index.md)
