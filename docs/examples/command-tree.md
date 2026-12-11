# Command Tree

Containers group commands under a namespace. This example builds a small task
tracker with typed arguments, positional input, aliases, and interactive
prompting.

```typescript
import { z } from 'zod';
import { Terminal, arg, command, container } from '@johannes.latzel/terminal';

type Priority = 'low' | 'medium' | 'high';

interface Task {
    id: number;
    title: string;
    priority: Priority;
}

const term = new Terminal({ prompt: 'task> ' });

term.register(
    container('task', {
        description: 'Manage tasks',
        children: [
            command(
                'add',
                async (ctx, args) => {
                    const title = await args.require<string>('title');
                    const priority = await args.require<Priority>('priority');
                    const tasks = (ctx.state.tasks as Task[] | undefined) ?? [];
                    const task: Task = { id: tasks.length + 1, title, priority };

                    tasks.push(task);
                    ctx.state.tasks = tasks;
                    ctx.stdout.write(`Added #${task.id} ${task.title} (${task.priority})\n`);
                },
                {
                    description: 'Add a task',
                    arguments: [
                        arg('title', z.string().min(1), {
                            description: 'Task title',
                            position: 0
                        }),
                        arg('priority', z.enum(['low', 'medium', 'high']), {
                            description: 'Task priority',
                            aliases: ['p']
                        })
                    ]
                }
            ),
            command(
                'list',
                (ctx) => {
                    const tasks = (ctx.state.tasks as Task[] | undefined) ?? [];
                    if (tasks.length === 0) {
                        ctx.stdout.write('No tasks.\n');
                        return;
                    }
                    for (const task of tasks) {
                        ctx.stdout.write(`#${task.id} [${task.priority}] ${task.title}\n`);
                    }
                },
                { description: 'List tasks' }
            )
        ]
    })
);

await term.start();
```

```
task> task add "Write the release notes" --priority high
Added #1 Write the release notes (high)
task> task add "Publish 0.6.1"
argument [priority]: low
Added #2 Publish 0.6.1 (low)
task> task list
#1 [high] Write the release notes
#2 [low] Publish 0.6.1
```

## What the definitions do

- `container('task', ...)` creates the `task` namespace. The invocation is
  `task add`, not a dot-separated path.
- `position: 0` lets the title be supplied as a bare token:
  `task add "Write the release notes"`.
- `aliases: ['p']` accepts `-p high` as well as `--priority high`.
- `z.enum([...])` adds enum hints: tab completion after `--priority ` cycles
  through `low`, `medium`, and `high`.
- A missing `priority` prompts with `argument [priority]: ` because `require()`
  prompts when a readline is available.

## See also

- [Commands](../commands/index.md)
- [Command classes](../commands/classes.md)
- [Argument definitions](../commands/definitions.md)
- [Arguments](../arguments/index.md)
