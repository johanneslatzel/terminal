import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { PassThrough } from 'node:stream';
import { Terminal } from '../../../src/terminal.js';
import { command, container } from '../../../src/command-factory.js';
import { PipelineInputAcceptance } from '../../../src/types.js';
import { waitForOutput } from '../../helpers/wait-for-output.js';
describe('Pipeline validation errors', () => {
    let stdin: PassThrough;
    let stdout: PassThrough;
    let chunks: string[];
    let term: Terminal;

    beforeEach(() => {
        stdin = new PassThrough();
        stdout = new PassThrough();
        chunks = [];
        stdout.on('data', (chunk: Buffer) => chunks.push(chunk.toString()));
        term = new Terminal({
            prompt: '',
            stdin: stdin as unknown as NodeJS.ReadStream,
            stdout: stdout as unknown as NodeJS.WriteStream
        });
    });

    afterEach(async () => {
        await term.stop();
    });

    it('Errors when left command does not provide pipeline output', async () => {
        const noOutput = command('nooutput', async () => {});
        const consumer = command('consumer', async () => {},
            { acceptsPipelineInput: PipelineInputAcceptance.Array });

        term.register(noOutput);
        term.register(consumer);
        await term.start();

        stdin.write('nooutput | consumer\n');
        await waitForOutput(chunks, (s) => s.includes('Error:'));
        expect(chunks.join('')).toContain('does not provide pipeline output');
    });

    it('Errors when right command does not accept pipeline input', async () => {
        const producer = command('producer', async (ctx) => {
            ctx.output!.submit({ x: 1 });
        }, { providesPipelineOutput: true });

        const noInput = command('noinput', async () => {});

        term.register(producer);
        term.register(noInput);
        await term.start();

        stdin.write('producer | noinput\n');
        await waitForOutput(chunks, (s) => s.includes('Error:'));
        expect(chunks.join('')).toContain('does not accept pipeline input');
    });

    it('Errors on empty pipeline segment (leading pipe)', async () => {
        await term.start();

        stdin.write('| cmd\n');
        await waitForOutput(chunks, (s) => s.includes('Error:'));
        expect(chunks.join('')).toContain('Empty pipeline segment');
    });

    it('Errors on trailing pipe', async () => {
        await term.start();

        stdin.write('cmd |\n');
        await waitForOutput(chunks, (s) => s.includes('Error:'));
        expect(chunks.join('')).toContain('Pipeline cannot end with');
    });

    it('Errors with a namespace diagnostic when a pipeline segment resolves to a container', async () => {
        const task = container('task', {
            children: [
                command('list', async (ctx) => {
                    ctx.output!.submit({ id: 1 });
                }, { providesPipelineOutput: true })
            ]
        });
        const consumer = command('consumer', async () => {},
            { acceptsPipelineInput: PipelineInputAcceptance.Array });

        term.register(task);
        term.register(consumer);
        await term.start();

        stdin.write('task | consumer\n');
        await waitForOutput(chunks, (s) => s.includes('Error:'));
        const output = chunks.join('');
        expect(output).toContain('Command "task" is a namespace, not a command');
        expect(output).toContain('help task');
    });

    it('Suggests the spaced subcommand when a pipe is glued to it', async () => {
        const task = container('task', {
            children: [
                command('list', async (ctx) => {
                    ctx.output!.submit({ id: 1 });
                }, { providesPipelineOutput: true })
            ]
        });
        const consumer = command('consumer', async () => {},
            { acceptsPipelineInput: PipelineInputAcceptance.Array });

        term.register(task);
        term.register(consumer);
        await term.start();

        stdin.write('task list| consumer | consumer\n');
        await waitForOutput(chunks, (s) => s.includes('Error:'));
        const output = chunks.join('');
        expect(output).toContain('Command "task" is a namespace, not a command');
        expect(output).toContain('Did you mean "task list"?');
        expect(output).toContain('separated from the previous word by whitespace');
    });

    it('Does not suggest a subcommand when the glued token does not match a child', async () => {
        const task = container('task', {
            children: [command('list', async () => {})]
        });
        const consumer = command('consumer', async () => {},
            { acceptsPipelineInput: PipelineInputAcceptance.Array });

        term.register(task);
        term.register(consumer);
        await term.start();

        stdin.write('task nope| consumer | consumer\n');
        await waitForOutput(chunks, (s) => s.includes('Error:'));
        const output = chunks.join('');
        expect(output).toContain('Command "task" is a namespace, not a command');
        expect(output).toContain('help task');
        expect(output).not.toContain('Did you mean');
    });

    it('Errors with a namespace diagnostic for an unknown non-glued subcommand', async () => {
        const task = container('task', {
            children: [command('list', async () => {})]
        });
        const consumer = command('consumer', async () => {},
            { acceptsPipelineInput: PipelineInputAcceptance.Array });

        term.register(task);
        term.register(consumer);
        await term.start();

        stdin.write('task nope | consumer\n');
        await waitForOutput(chunks, (s) => s.includes('Error:'));
        const output = chunks.join('');
        expect(output).toContain('Command "task" is a namespace, not a command');
        expect(output).toContain('help task');
        expect(output).not.toContain('Did you mean');
    });

    it('Runs a correctly spaced namespace subcommand in a pipeline', async () => {
        let received: Record<string, unknown>[] = [];
        const task = container('task', {
            children: [
                command('list', async (ctx) => {
                    ctx.output!.submit({ id: 1 });
                }, { providesPipelineOutput: true })
            ]
        });
        const consumer = command('consumer', async (_ctx, args) => {
            received = await args.requirePipelineArray();
        }, { acceptsPipelineInput: PipelineInputAcceptance.Array });

        term.register(task);
        term.register(consumer);
        await term.start();

        stdin.write('task list | consumer\n');
        await new Promise((r) => setTimeout(r, 100));
        expect(chunks.join('')).not.toContain('Error:');
        expect(received).toEqual([{ id: 1 }]);
    });

    it('Errors with a namespace diagnostic when a later segment resolves to a container', async () => {
        const producer = command('producer', async (ctx) => {
            ctx.output!.submit({ id: 1 });
        }, { providesPipelineOutput: true });
        const task = container('task', {
            children: [command('list', async () => {})]
        });
        const consumer = command('consumer', async () => {},
            { acceptsPipelineInput: PipelineInputAcceptance.Array });

        term.register(producer);
        term.register(task);
        term.register(consumer);
        await term.start();

        stdin.write('producer | task list| consumer | consumer\n');
        await waitForOutput(chunks, (s) => s.includes('Error:'));
        const output = chunks.join('');
        expect(output).toContain('Command "task" is a namespace, not a command');
        expect(output).toContain('Did you mean "task list"?');
    });
});
