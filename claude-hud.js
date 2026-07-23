#!/usr/bin/env node
/*
 * Custom Claude Code statusline (纯文本 / 终端默认色)
 * 布局:  Model | dir/branch | Ctx <bar> N% | 5h <bar> N% ~T | 7d <bar> N% ~T
 * 数据来源:Claude Code 通过 stdin 传入的 JSON(rate_limits 需 >=2.1.x + Pro/Max 订阅)
 * 纯 Node stdlib,无第三方依赖。
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const SEP = ' | ';
const BAR_CELLS = 10;

// mode: 'minute' -> 显示到分(如 3h2m);'hour' -> 显示到小时(如 5d5h)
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

// 模型
segs.push((d.model && d.model.display_name) || 'Claude');

// 目录 / 分支
const cwd = (d.workspace && d.workspace.current_dir) || d.cwd || '';
const dir = cwd ? path.basename(cwd) : '';
if (dir) {
  const br = gitBranch(cwd);
  segs.push(br ? `${dir}/${br}` : dir);
}

// 上下文
const cw = d.context_window || {};
if (cw.used_percentage != null) {
  const pct = Math.round(cw.used_percentage);
  segs.push(`Ctx ${bar(pct)} ${pct}%`);
}

// 限额 5h / 7d
const rl = d.rate_limits || {};
if (rl.five_hour && rl.five_hour.used_percentage != null) {
  const p = Math.round(rl.five_hour.used_percentage);
  const r = resetIn(rl.five_hour.resets_at, 'minute');
  segs.push(`5h ${bar(p)} ${p}%${r ? ` ~${r}` : ''}`);
}
if (rl.seven_day && rl.seven_day.used_percentage != null) {
  const p = Math.round(rl.seven_day.used_percentage);
  const r = resetIn(rl.seven_day.resets_at, 'hour');
  segs.push(`7d ${bar(p)} ${p}%${r ? ` ~${r}` : ''}`);
}

process.stdout.write(segs.join(SEP));
