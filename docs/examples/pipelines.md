# Pipelines

A pipeline moves structured objects from one command to the next. This example
registers a producer, a custom transform, and uses the built-in pipeline
commands to format the result.

```typescript
import {
    PipelineInputAcceptance,
    Terminal,
    command
} from '@johannes.latzel/terminal';

const term = new Terminal();

term.register(
    command(
        'issues',
        (ctx) => {
            if (!ctx.output) {
                ctx.stdout.write('Use it in a pipeline: issues | table\n');
                return;
            }
            ctx.output.submit([
                { id: 1, title: 'Fix login', status: 'open', priority: 2 },
                { id: 2, title: 'Add CSV export', status: 'closed', priority: 1 },
                { id: 3, title: 'Document hooks', status: 'open', priority: 3 }
            ]);
        },
        { description: 'List issues', providesPipelineOutput: true }
    )
);

term.register(
    command(
        'shout',
        async (ctx, args) => {
            if (!ctx.output) return;
            const items = await args.requirePipelineArray();
            ctx.output.submit(
                items.map((item) => ({
                    ...item,
                    title: String(item.title).toUpperCase()
                }))
            );
        },
        {
            description: 'Uppercase titles',
            acceptsPipelineInput: PipelineInputAcceptance.Array,
            providesPipelineOutput: true
        }
    )
);

await term.start();
```

```
> issues | filter status=open | sort priority -d | select id,title | table
| id | title          |
|----|----------------|
| 3  | Document hooks |
| 1  | Fix login      |

> issues | shout | select id,title | table
| id | title          |
|----|----------------|
| 1  | FIX LOGIN      |
| 2  | ADD CSV EXPORT |
| 3  | DOCUMENT HOOKS |
```

## Segment contract

- Every segment except the last must set `providesPipelineOutput: true` and call
  `ctx.output.submit()`.
- Every segment after the first must accept input: `Single` maps object fields
  to arguments, `Array` exposes `args.requirePipelineArray()`.
- The last segment has no `ctx.output`; it writes to `ctx.stdout`.
- `|` separates stages only when it is whitespace-delimited. `issues|table` is
  not a pipeline.

## Built-in stages

- `filter`: conditions such as `status=open`, `priority>=2`, or `title=~docs`.
- `sort`: one or more comma-separated attributes, `-d` for descending.
- `select`: keep, rename (`new=old`), or set empty values (`new=`).
- `table`, `json`, `csv`: render or serialize the final objects.

## See also

- [Architecture: pipelines](../architecture.md#declaring-pipeline-participation)
- [Built-in commands](../builtins.md)
- [Arguments: requirePipelineArray](../arguments/index.md#requirepipelinearray)
