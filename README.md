# cc-limit-hud

A minimal status line for [Claude Code](https://claude.com/claude-code)
showing model, `dir/branch`, context-window %, and **5-hour / 7-day rate-limit usage**
with progress bars and reset countdowns. Pure Node.js, zero dependencies.

```
Opus 4.8 | ai-agent-book/main | Ctx ██░░░░░░░░ 15% | 5h ████░░░░░░ 44% ~3h2m | 7d █░░░░░░░░░ 8% ~5d5h
```

Two variants, same layout and data:

| variant | source | look |
|---------|--------|------|
| **plain** | `claude-hud.js` | terminal-default color |
| **colored** | `claude-hud-color.js` | Model = bold cyan, `dir/branch` = orange, Ctx = yellow, 5h = magenta, 7d = blue |

- `5h` reset is precise to the minute (`~3h2m`), `7d` to the hour (`~5d5h`).
- The 5h/7d segments appear only for **Claude.ai Pro/Max** subscribers, after the
  session's first API response. Without that data they're silently omitted.

## Requirements

- **Node.js ≥ 18** on PATH
- **Claude Code ≥ 2.1.x**
- git on PATH (optional — only for the branch name; degrades gracefully)

## Install

### One line (after you host this repo — see below)

Windows 10+ / macOS / Linux, same command. Pick a variant:

```
# plain (terminal-default color)
curl -fsSL https://raw.githubusercontent.com/<YOUR_GH_USER>/cc-limit-hud/main/install.js | node -

# colored
curl -fsSL https://raw.githubusercontent.com/<YOUR_GH_USER>/cc-limit-hud/main/install-color.js | node -
```

### Or download & run

```
node install.js         # plain
node install-color.js   # colored
```

Both write to the same `~/.claude/statusline/claude-hud.js`, so switching variants
is just re-running the other installer.

Either way it writes `~/.claude/statusline/claude-hud.js` and points your
`~/.claude/settings.json` `statusLine` at it (existing settings preserved and
backed up). **Fully restart Claude Code** (quit & reopen, not `--continue`) to see it.

> Honors `CLAUDE_CONFIG_DIR` if you use a non-default config location.

## Hosting the one-liner (for the maintainer)

```
cd cc-limit-hud
git init && git add . && git commit -m "cc-limit-hud statusline"
git branch -M main
git remote add origin https://github.com/<YOUR_GH_USER>/cc-limit-hud.git
git push -u origin main
```

Then share the `curl … | node -` command above (replace `<YOUR_GH_USER>`).

## Customize

Edit `claude-hud.js` (or `claude-hud-color.js`), then regenerate the installers:

```
node build.js
```

Knobs: `BAR_CELLS` (bar length), the `█`/`░` glyphs in `bar()`, `SEP` (separator),
`resetIn(ts, 'minute'|'hour')` granularity. In the colored variant, edit the `C`
color map at the top — it takes any ANSI escape (16-color, 256-color `\x1b[38;5;Nm`,
or truecolor `\x1b[38;2;R;G;Bm`).

## Uninstall

Remove the `"statusLine"` key from `~/.claude/settings.json` and delete
`~/.claude/statusline/`. Restart Claude Code.

## Files

| file | purpose |
|------|---------|
| `claude-hud.js` | the plain status line script (source of truth) |
| `claude-hud-color.js` | the colored status line script (source of truth) |
| `install.js` | self-contained installer with `claude-hud.js` embedded (generated) |
| `install-color.js` | self-contained installer with `claude-hud-color.js` embedded (generated) |
| `build.js` | regenerates both installers from their sources |
