#!/usr/bin/env node
/*
 * 构建脚本:读取 claude-hud.js,把它 base64 内嵌进 install.js。
 * 每次修改 claude-hud.js 后,运行一次:  node build.js
 */
'use strict';
const fs = require('fs');
const path = require('path');

const dir = __dirname;
const src = fs.readFileSync(path.join(dir, 'claude-hud.js'));
const b64 = src.toString('base64');

const installer = `#!/usr/bin/env node
'use strict';
/*
 * claude-hud statusline —— 一键安装器(自包含,内嵌状态栏脚本)
 * 用法(任意系统,需 Node >= 18):
 *     node install.js
 *   或托管后的一行命令(Windows 10+/macOS/Linux 通用):
 *     curl -fsSL <RAW_URL>/install.js | node -
 *
 * 作用:把状态栏脚本写到 <config>/statusline/claude-hud.js,
 *       并让 Claude Code 的 settings.json 指向它。原有配置会保留并备份。
 * 此文件由 build.js 自动生成,请勿手改;改样式请改 claude-hud.js 后重跑 build.js。
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const SCRIPT_B64 = '${b64}';

function main() {
  const cfgDir = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude');
  const slDir = path.join(cfgDir, 'statusline');
  const scriptPath = path.join(slDir, 'claude-hud.js');
  const settingsPath = path.join(cfgDir, 'settings.json');

  fs.mkdirSync(slDir, { recursive: true });
  fs.writeFileSync(scriptPath, Buffer.from(SCRIPT_B64, 'base64'));

  let settings = {};
  if (fs.existsSync(settingsPath)) {
    try { settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8')); }
    catch (e) { console.error('  \\u26a0 settings.json 解析失败,将新建(原文件已备份)。'); settings = {}; }
    try { fs.copyFileSync(settingsPath, settingsPath + '.bak-' + Date.now()); } catch {}
  }

  const nodeExe = process.execPath.replace(/\\\\/g, '/');
  const scriptFwd = scriptPath.replace(/\\\\/g, '/');
  settings.statusLine = {
    type: 'command',
    command: '"' + nodeExe + '" "' + scriptFwd + '"',
    padding: 0,
  };

  fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2) + '\\n');

  console.log('');
  console.log('  \\u2705 claude-hud statusline 已安装');
  console.log('     脚本:  ' + scriptPath);
  console.log('     配置:  ' + settingsPath);
  console.log('');
  console.log('  \\u2192 完全重启 Claude Code(退出重开,别用 --continue)即可看到状态栏。');
  console.log('');
}

try { main(); }
catch (e) { console.error('  \\u2717 安装失败: ' + (e && e.message)); process.exit(1); }
`;

fs.writeFileSync(path.join(dir, 'install.js'), installer);
console.log('已生成 install.js (' + installer.length + ' bytes, 内嵌脚本 ' + src.length + ' bytes)');
