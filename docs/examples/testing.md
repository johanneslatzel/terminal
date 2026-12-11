# Testing

Drive a terminal with in-memory streams instead of a TTY. This example uses
Vitest and a small output helper; the same pattern works with any test runner.

```typescript
import { afterEach, describe, expect, it } from 'vitest';
import { PassThrough } from 'node:stream';
import { Terminal, command } from '@johannes.latzel/terminal';

function waitForOutput(
    chunks: string[],
    predicate: (output: string) => boolean,
    timeout = 2000
): Promise<void> {
    const start = Date.now();
    return new Promise((resolve, reject) => {
        const check = (): void => {
            if (predicate(chunks.join(''))) {
                resolve();
                return;
            }
            if (Date.now() - start > timeout) {
                reject(new Error(`Timeout. Got: "${chunks.join('')}"`));
                return;
            }
            setTimeout(check, 10);
        };
        check();
    });
}

describe('greet command', () => {
    let term: Terminal | undefined;

    afterEach(async () => {
        await term?.stop();
        term = undefined;
    });

    it('writes a greeting', async () => {
        const stdin = new PassThrough();
        const stdout = new PassThrough();
        const chunks: string[] = [];
        stdout.on('data', (chunk: Buffer) => chunks.push(chunk.toString()));

        term = new Terminal({
            prompt: '',
            stdin: stdin as unknown as NodeJS.ReadStream,
            stdout: stdout as unknown as NodeJS.WriteStream
        });
        term.register(
            command('greet', (ctx) => {
                ctx.stdout.write('Hello!\n');
            })
        );

        await term.start();
        stdin.write('greet\n');

        await waitForOutput(chunks, (output) => output.includes('Hello!'));
        expect(chunks.join('')).toContain('Hello!');
    });
});
```

## Why streams

`Terminal` accepts `stdin` and `stdout` in `TerminalOptions`. Passing
`PassThrough` instances keeps the loop deterministic and avoids a real TTY. The
casts are test-only: `PassThrough` implements the stream methods the terminal
uses, but its TypeScript type is not `NodeJS.ReadStream` / `WriteStream`.

## See also

- [Terminal options](../terminal/index.md#options)
- [Arguments](../arguments/index.md)
- [Hooks](../hooks/index.md)
