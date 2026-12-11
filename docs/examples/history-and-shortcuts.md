# History and Shortcuts

Persist command history and shortcut definitions across sessions, then restore
them on the next start.

```typescript
import { Terminal, command } from '@johannes.latzel/terminal';

const term = new Terminal({
    prompt: '> ',
    historyPath: './.terminal-history.json',
    shortcutPath: './.terminal-shortcuts.json'
});

term.register(
    command('status', (ctx) => {
        ctx.stdout.write('All systems operational.\n');
    }, { description: 'Show status' })
);

await term.loadHistory();

term.hook()
    .onStop()
    .do(() => term.saveHistory());

await term.start();
```

```
> shortcut add st status
Saved shortcut "st".
> st
All systems operational.
> shortcut list
st → status
> shortcut save last
Saved shortcut "last".
> exit
```

On the next start, the arrow keys navigate the saved history and `st` is
available immediately.

## History

- `historyPath` points at a JSON array of strings.
- `await term.loadHistory()` must run before `start()`.
- `term.saveHistory()` writes the current history, creating parent directories.
- Entries are deduplicated (most recent wins) and trimmed to `historySize`
  (default `100`).

## Shortcuts

- `shortcutPath` defaults to `./shortcuts.json`.
- `shortcut add <name> <command>` creates or updates a shortcut.
- `shortcut save <name>` stores the last executed command.
- `shortcut remove <name>`, `shortcut list`, and `shortcut show <name>` manage
  the store.
- Names must not contain whitespace or shadow registered commands.

## See also

- [History persistence](../terminal/history.md)
- [Command shortcuts](../terminal/shortcuts.md)
- [Terminal options](../terminal/index.md#options)
