#!/usr/bin/env node
/*
 * Custom Claude Code statusline (colored variant)
 * Layout:  Model | dir/branch | Ctx <bar> N% | 5h <bar> N% ~T | 7d <bar> N% ~T
 * Colors:  Model=bold cyan  dir/branch=orange  Ctx=yellow  5h=magenta  7d=blue
 * Data:    JSON piped by Claude Code on stdin (rate_limits needs >=2.1.x + Pro/Max plan)
 * Pure Node stdlib, no third-party dependencies.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const SEP = ' | ';
const BAR_CELLS = 10;

// ANSI colors. Labels + percentages are colored; the bar keeps the terminal
// default color. Tweak these to taste (16-color, 256-color, or truecolor RGB).
const C = {
  model: '\x1b[1;36m',          // bold cyan
  dir:   '\x1b[38;2;255;140;0m', // orange (truecolor RGB)
  ctx:   '\x1b[0;33m',          // yellow
  h5:    '\x1b[0;35m',          // magenta
  d7:    '\x1b[0;34m',          // blue
  reset: '\x1b[0m',
};
const paint = (color, s) => `${color}${s}${C.reset}`;

// mode: 'minute' -> down to minutes (e.g. 3h2m); 'hour' -> down to hours (e.g. 5d5h)
function resetIn(ts, mode) {
  if (!ts) return '';
  let d = ts - Math.floor(Date.now() / 1000);
  if (d <= 0) return 'now';
  const day = Math.floor(d / 86400); d -= day * 86400;
  const hr = Math.floor(d / 3600); d -= hr * 3600;
  const min = Math.floor(d / 60); const sec = d - min * 60;
  if (day > 0) return `${day}d${hr}h`;
  if (mode === 'hour') {
    if (hr > 0) return `${hr}h`;
    if (min > 0) return `${min}m`;
    return `${sec}s`;
  }
  if (hr > 0) return `${hr}h${min}m`;
  if (min > 0) return `${min}m`;
  return `${sec}s`;
}
function bar(pct, n = BAR_CELLS) {
  pct = Math.max(0, Math.min(100, pct || 0));
  const f = Math.round((pct / 100) * n);
  return '█'.repeat(f) + '░'.repeat(n - f);
}
function gitBranch(dir) {
  if (!dir) return null;
  const opt = { cwd: dir, stdio: ['ignore', 'pipe', 'ignore'], timeout: 800 };
  try {
    return execFileSync('git', ['symbolic-ref', '--short', 'HEAD'], opt).toString().trim();
  } catch {
    try { return execFileSync('git', ['rev-parse', '--short', 'HEAD'], opt).toString().trim(); }
    catch { return null; }
  }
}

let raw = '';
try { raw = fs.readFileSync(0, 'utf8'); } catch {}
let d = {};
try { d = JSON.parse(raw); } catch {}

const segs = [];

// model (bold cyan)
segs.push(paint(C.model, (d.model && d.model.display_name) || 'Claude'));

// dir / branch (orange)
const cwd = (d.workspace && d.workspace.current_dir) || d.cwd || '';
const dir = cwd ? path.basename(cwd) : '';
if (dir) {
  const br = gitBranch(cwd);
  segs.push(paint(C.dir, br ? `${dir}/${br}` : dir));
}

// context window (yellow label + percentage, default-color bar)
const cw = d.context_window || {};
if (cw.used_percentage != null) {
  const pct = Math.round(cw.used_percentage);
  segs.push(`${paint(C.ctx, 'Ctx')} ${bar(pct)} ${paint(C.ctx, pct + '%')}`);
}

// rate limits: 5h (magenta) / 7d (blue)
const rl = d.rate_limits || {};
if (rl.five_hour && rl.five_hour.used_percentage != null) {
  const p = Math.round(rl.five_hour.used_percentage);
  const r = resetIn(rl.five_hour.resets_at, 'minute');
  segs.push(`${paint(C.h5, '5h')} ${bar(p)} ${paint(C.h5, p + '%')}${r ? ` ~${r}` : ''}`);
}
if (rl.seven_day && rl.seven_day.used_percentage != null) {
  const p = Math.round(rl.seven_day.used_percentage);
  const r = resetIn(rl.seven_day.resets_at, 'hour');
  segs.push(`${paint(C.d7, '7d')} ${bar(p)} ${paint(C.d7, p + '%')}${r ? ` ~${r}` : ''}`);
}

process.stdout.write(segs.join(SEP));
