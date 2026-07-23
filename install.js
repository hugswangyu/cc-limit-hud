#!/usr/bin/env node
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

const SCRIPT_B64 = 'IyEvdXNyL2Jpbi9lbnYgbm9kZQovKgogKiBDdXN0b20gQ2xhdWRlIENvZGUgc3RhdHVzbGluZSAo57qv5paH5pysIC8g57uI56uv6buY6K6k6ImyKQogKiDluIPlsYA6ICBNb2RlbCB8IGRpci9icmFuY2ggfCBDdHggPGJhcj4gTiUgfCA1aCA8YmFyPiBOJSB+VCB8IDdkIDxiYXI+IE4lIH5UCiAqIOaVsOaNruadpea6kDpDbGF1ZGUgQ29kZSDpgJrov4cgc3RkaW4g5Lyg5YWl55qEIEpTT04ocmF0ZV9saW1pdHMg6ZyAID49Mi4xLnggKyBQcm8vTWF4IOiuoumYhSkKICog57qvIE5vZGUgc3RkbGliLOaXoOesrOS4ieaWueS+nei1luOAggogKi8KJ3VzZSBzdHJpY3QnOwpjb25zdCBmcyA9IHJlcXVpcmUoJ2ZzJyk7CmNvbnN0IHBhdGggPSByZXF1aXJlKCdwYXRoJyk7CmNvbnN0IHsgZXhlY0ZpbGVTeW5jIH0gPSByZXF1aXJlKCdjaGlsZF9wcm9jZXNzJyk7Cgpjb25zdCBTRVAgPSAnIHwgJzsKY29uc3QgQkFSX0NFTExTID0gMTA7CgovLyBtb2RlOiAnbWludXRlJyAtPiDmmL7npLrliLDliIYo5aaCIDNoMm0pOydob3VyJyAtPiDmmL7npLrliLDlsI/ml7Yo5aaCIDVkNWgpCmZ1bmN0aW9uIHJlc2V0SW4odHMsIG1vZGUpIHsKICBpZiAoIXRzKSByZXR1cm4gJyc7CiAgbGV0IGQgPSB0cyAtIE1hdGguZmxvb3IoRGF0ZS5ub3coKSAvIDEwMDApOwogIGlmIChkIDw9IDApIHJldHVybiAnbm93JzsKICBjb25zdCBkYXkgPSBNYXRoLmZsb29yKGQgLyA4NjQwMCk7IGQgLT0gZGF5ICogODY0MDA7CiAgY29uc3QgaHIgPSBNYXRoLmZsb29yKGQgLyAzNjAwKTsgZCAtPSBociAqIDM2MDA7CiAgY29uc3QgbWluID0gTWF0aC5mbG9vcihkIC8gNjApOyBjb25zdCBzZWMgPSBkIC0gbWluICogNjA7CiAgaWYgKGRheSA+IDApIHJldHVybiBgJHtkYXl9ZCR7aHJ9aGA7CiAgaWYgKG1vZGUgPT09ICdob3VyJykgewogICAgaWYgKGhyID4gMCkgcmV0dXJuIGAke2hyfWhgOwogICAgaWYgKG1pbiA+IDApIHJldHVybiBgJHttaW59bWA7CiAgICByZXR1cm4gYCR7c2VjfXNgOwogIH0KICBpZiAoaHIgPiAwKSByZXR1cm4gYCR7aHJ9aCR7bWlufW1gOwogIGlmIChtaW4gPiAwKSByZXR1cm4gYCR7bWlufW1gOwogIHJldHVybiBgJHtzZWN9c2A7Cn0KZnVuY3Rpb24gYmFyKHBjdCwgbiA9IEJBUl9DRUxMUykgewogIHBjdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgcGN0IHx8IDApKTsKICBjb25zdCBmID0gTWF0aC5yb3VuZCgocGN0IC8gMTAwKSAqIG4pOwogIHJldHVybiAn4paIJy5yZXBlYXQoZikgKyAn4paRJy5yZXBlYXQobiAtIGYpOwp9CmZ1bmN0aW9uIGdpdEJyYW5jaChkaXIpIHsKICBpZiAoIWRpcikgcmV0dXJuIG51bGw7CiAgY29uc3Qgb3B0ID0geyBjd2Q6IGRpciwgc3RkaW86IFsnaWdub3JlJywgJ3BpcGUnLCAnaWdub3JlJ10sIHRpbWVvdXQ6IDgwMCB9OwogIHRyeSB7CiAgICByZXR1cm4gZXhlY0ZpbGVTeW5jKCdnaXQnLCBbJ3N5bWJvbGljLXJlZicsICctLXNob3J0JywgJ0hFQUQnXSwgb3B0KS50b1N0cmluZygpLnRyaW0oKTsKICB9IGNhdGNoIHsKICAgIHRyeSB7IHJldHVybiBleGVjRmlsZVN5bmMoJ2dpdCcsIFsncmV2LXBhcnNlJywgJy0tc2hvcnQnLCAnSEVBRCddLCBvcHQpLnRvU3RyaW5nKCkudHJpbSgpOyB9CiAgICBjYXRjaCB7IHJldHVybiBudWxsOyB9CiAgfQp9CgpsZXQgcmF3ID0gJyc7CnRyeSB7IHJhdyA9IGZzLnJlYWRGaWxlU3luYygwLCAndXRmOCcpOyB9IGNhdGNoIHt9CmxldCBkID0ge307CnRyeSB7IGQgPSBKU09OLnBhcnNlKHJhdyk7IH0gY2F0Y2gge30KCmNvbnN0IHNlZ3MgPSBbXTsKCi8vIOaooeWeiwpzZWdzLnB1c2goKGQubW9kZWwgJiYgZC5tb2RlbC5kaXNwbGF5X25hbWUpIHx8ICdDbGF1ZGUnKTsKCi8vIOebruW9lSAvIOWIhuaUrwpjb25zdCBjd2QgPSAoZC53b3Jrc3BhY2UgJiYgZC53b3Jrc3BhY2UuY3VycmVudF9kaXIpIHx8IGQuY3dkIHx8ICcnOwpjb25zdCBkaXIgPSBjd2QgPyBwYXRoLmJhc2VuYW1lKGN3ZCkgOiAnJzsKaWYgKGRpcikgewogIGNvbnN0IGJyID0gZ2l0QnJhbmNoKGN3ZCk7CiAgc2Vncy5wdXNoKGJyID8gYCR7ZGlyfS8ke2JyfWAgOiBkaXIpOwp9CgovLyDkuIrkuIvmlocKY29uc3QgY3cgPSBkLmNvbnRleHRfd2luZG93IHx8IHt9OwppZiAoY3cudXNlZF9wZXJjZW50YWdlICE9IG51bGwpIHsKICBjb25zdCBwY3QgPSBNYXRoLnJvdW5kKGN3LnVzZWRfcGVyY2VudGFnZSk7CiAgc2Vncy5wdXNoKGBDdHggJHtiYXIocGN0KX0gJHtwY3R9JWApOwp9CgovLyDpmZDpop0gNWggLyA3ZApjb25zdCBybCA9IGQucmF0ZV9saW1pdHMgfHwge307CmlmIChybC5maXZlX2hvdXIgJiYgcmwuZml2ZV9ob3VyLnVzZWRfcGVyY2VudGFnZSAhPSBudWxsKSB7CiAgY29uc3QgcCA9IE1hdGgucm91bmQocmwuZml2ZV9ob3VyLnVzZWRfcGVyY2VudGFnZSk7CiAgY29uc3QgciA9IHJlc2V0SW4ocmwuZml2ZV9ob3VyLnJlc2V0c19hdCwgJ21pbnV0ZScpOwogIHNlZ3MucHVzaChgNWggJHtiYXIocCl9ICR7cH0lJHtyID8gYCB+JHtyfWAgOiAnJ31gKTsKfQppZiAocmwuc2V2ZW5fZGF5ICYmIHJsLnNldmVuX2RheS51c2VkX3BlcmNlbnRhZ2UgIT0gbnVsbCkgewogIGNvbnN0IHAgPSBNYXRoLnJvdW5kKHJsLnNldmVuX2RheS51c2VkX3BlcmNlbnRhZ2UpOwogIGNvbnN0IHIgPSByZXNldEluKHJsLnNldmVuX2RheS5yZXNldHNfYXQsICdob3VyJyk7CiAgc2Vncy5wdXNoKGA3ZCAke2JhcihwKX0gJHtwfSUke3IgPyBgIH4ke3J9YCA6ICcnfWApOwp9Cgpwcm9jZXNzLnN0ZG91dC53cml0ZShzZWdzLmpvaW4oU0VQKSk7Cg==';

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
    catch (e) { console.error('  \u26a0 settings.json 解析失败,将新建(原文件已备份)。'); settings = {}; }
    try { fs.copyFileSync(settingsPath, settingsPath + '.bak-' + Date.now()); } catch {}
  }

  const nodeExe = process.execPath.replace(/\\/g, '/');
  const scriptFwd = scriptPath.replace(/\\/g, '/');
  settings.statusLine = {
    type: 'command',
    command: '"' + nodeExe + '" "' + scriptFwd + '"',
    padding: 0,
  };

  fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2) + '\n');

  console.log('');
  console.log('  \u2705 claude-hud statusline 已安装');
  console.log('     脚本:  ' + scriptPath);
  console.log('     配置:  ' + settingsPath);
  console.log('');
  console.log('  \u2192 完全重启 Claude Code(退出重开,别用 --continue)即可看到状态栏。');
  console.log('');
}

try { main(); }
catch (e) { console.error('  \u2717 安装失败: ' + (e && e.message)); process.exit(1); }
