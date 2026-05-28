/**
 * zfjd_helper.js — 执法监管平台辅助脚本
 * 通过 Node.js spawn 调用 xb.cjs，绕过 PowerShell 特殊字符问题
 *
 * 用法: node zfjd_helper.js <command> [args...]
 *
 * 命令列表:
 *   login              CAS登录（自动填入凭据）
 *   open-sys <1-4>    进入指定系统（1=规范涉企，2=行政处罚，3=水环境，4=新化学物质）
 *   snapshot           获取当前页面快照
 *   screenshot [path]  截图（可选保存路径）
 *   url                获取当前URL
 *   list-systems      列出4个子系统状态
 *   check-sys <1-4>  检查指定系统是否可访问（尝试多种路径）
 */

const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const XB_PATH = 'C:\\Program Files\\QClaw\\v0.2.22.518\\resources\\openclaw\\config\\skills\\xbrowser\\scripts\\xb.cjs';
const BROWSER = 'cft';
const BASE = 'https://sthjzf.lem.org.cn:8090';
const SCREENSHOT_DIR = 'C:\\Users\\Administrator\\.agent-browser\\tmp';
const CRED_PATH = 'C:\\Users\\Administrator\\.qclaw\\workspace\\memory\\credentials.md';

function runXb(args, timeout = 60000) {
  const r = spawnSync('node', [XB_PATH, ...args], {
    encoding: 'utf-8', shell: false, timeout
  });
  return { stdout: r.stdout || '', stderr: r.stderr || '', status: r.status };
}

function getField(stdout, field) {
  const m = stdout.match(new RegExp(`"${field}"\\s*:\\s*"([^"]*)"`));
  return m ? m[1] : null;
}

function saveScreenshot(stdout, filename) {
  const m = stdout.match(/base64,([\s\S]*)/);
  if (m) {
    fs.writeFileSync(path.join(SCREENSHOT_DIR, filename), Buffer.from(m[1], 'base64'));
    console.log(`截图已保存: ${filename}`);
  }
}

function loadCredentials() {
  try {
    const content = fs.readFileSync(CRED_PATH, 'utf-8');
    const userMatch = content.match(/账号[：:]\s*(\S+)/);
    const passMatch = content.match(/密码[：:]\s*(\S+)/);
    return {
      username: userMatch ? userMatch[1] : '',
      password: passMatch ? passMatch[1] : ''
    };
  } catch (e) {
    console.error('读取凭据失败:', e.message);
    return { username: '', password: '' };
  }
}

// ==================== 命令实现 ====================

function cmdLogin() {
  console.log('=== CAS登录 ===');
  const cred = loadCredentials();
  if (!cred.username || !cred.password) {
    console.error('凭据未找到，请检查:', CRED_PATH);
    process.exit(1);
  }

  let r = runXb(['run', '--browser', BROWSER, 'open', `${BASE}/cas/login`]);
  console.log(r.stdout.substring(0, 300));

  r = runXb(['run', '--browser', BROWSER, 'wait', '--load', 'networkidle']);

  // 获取快照找到输入框 ref
  r = runXb(['run', '--browser', BROWSER, 'snapshot', '-i', '-c']);
  console.log(r.stdout);

  // 尝试用 find 语义定位填入（首选，不依赖 ref）
  console.log('\n尝试自动填写登录表单...');
  r = runXb(['run', '--browser', BROWSER, 'find', 'role', 'textbox', 'fill', cred.username]);
  r = runXb(['run', '--browser', BROWSER, 'find', 'role', 'textbox', 'fill', cred.password]);

  // 截图验证码让用户识别
  r = runXb(['run', '--browser', BROWSER, 'screenshot']);
  saveScreenshot(r.stdout, 'cas_login_captcha.png');
  console.log('\n请查看截图 cas_login_captcha.png 中的验证码，手动输入后点击登录');
  console.log('登录后运行: node zfjd_helper.js url  确认跳转成功');
}

function cmdOpenSys(n) {
  const sysMap = { 1: 'gfsqzz', 2: 'xzcf', 3: 'sdhj', 4: 'xhxh' };
  const sysNames = {
    1: '规范涉企生态环境行政检查系统',
    2: '行政处罚系统',
    3: '水环境非现场执法监管平台',
    4: '新化学物质监管'
  };
  const path = sysMap[n];
  if (!path) { console.error(`未知系统编号: ${n}`); process.exit(1); }

  console.log(`=== 进入系统${n}: ${sysNames[n]} ===`);
  const url = `${BASE}/yzm/${path}/`;

  let r = runXb(['run', '--browser', BROWSER, 'open', url]);
  const title = getField(r.stdout, 'title') || '';
  console.log('页面标题:', title || '(无)');

  r = runXb(['run', '--browser', BROWSER, 'wait', '--load', 'networkidle']);
  r = runXb(['run', '--browser', BROWSER, 'wait', '5000']);

  r = runXb(['run', '--browser', BROWSER, 'get', 'url']);
  const finalUrl = getField(r.stdout, 'url') || '';
  console.log('最终URL:', finalUrl);

  r = runXb(['run', '--browser', BROWSER, 'eval', 'document.title']);
  const finalTitle = getField(r.stdout, 'result') || '';
  console.log('最终标题:', finalTitle);

  r = runXb(['run', '--browser', BROWSER, 'snapshot', '-i', '-c']);
  console.log('快照:', r.stdout.substring(0, 400));

  r = runXb(['run', '--browser', BROWSER, 'screenshot']);
  saveScreenshot(r.stdout, `sys${n}_${path}.png`);

  if (finalTitle === '系统错误') {
    console.log(`\n❌ 系统${n}不可用（服务端返回"系统错误"）`);
    return false;
  }
  console.log(`\n✅ 系统${n}访问成功`);
  return true;
}

function cmdCheckSys(n) {
  const sysNames = {
    1: '规范涉企生态环境行政检查系统',
    2: '行政处罚系统',
    3: '水环境非现场执法监管平台',
    4: '新化学物质监管'
  };
  const candidates = {
    1: ['/yzm/gfsqzz/', '/gfsqzz/'],
    2: ['/yzm/xzcf/', '/xzcf/', '/yzm/xzcf/index.jsp'],
    3: ['/yzm/sdhj/', '/sdhj/', '/yzm/sdhj/index.jsp'],
    4: ['/yzm/xhxh/', '/xhxh/', '/yzm/xhxh/index.jsp']
  };

  console.log(`=== 检查系统${n}: ${sysNames[n]} ===`);
  const urls = candidates[n] || [];
  let found = false;

  for (const p of urls) {
    const url = `${BASE}${p}`;
    console.log(`\n尝试: ${p}`);
    let r = runXb(['run', '--browser', BROWSER, 'open', url]);
    r = runXb(['run', '--browser', BROWSER, 'wait', '--load', 'networkidle']);
    r = runXb(['run', '--browser', BROWSER, 'wait', '5000']);
    r = runXb(['run', '--browser', BROWSER, 'eval', 'document.title']);
    const title = getField(r.stdout, 'result') || '';
    console.log(`  标题: ${title}`);
    if (title && title !== '系统错误') {
      console.log(`  ✅ 可用: ${p}`);
      found = true;
    }
  }
  if (!found) console.log('\n❌ 所有路径均不可用');
}

function cmdSnapshot() {
  const r = runXb(['run', '--browser', BROWSER, 'snapshot', '-i', '-c']);
  console.log(r.stdout);
}

function cmdScreenshot(outPath) {
  const r = runXb(['run', '--browser', BROWSER, 'screenshot']);
  const base64Match = r.stdout.match(/base64,([\s\S]*)/);
  if (base64Match) {
    const p = outPath || path.join(SCREENSHOT_DIR, `screenshot_${Date.now()}.png`);
    fs.writeFileSync(p, Buffer.from(base64Match[1], 'base64'));
    console.log(`截图已保存: ${p}`);
  } else {
    console.log('截图失败:', r.stdout.substring(0, 200));
  }
}

function cmdListSystems() {
  console.log('\n=== 执法监管平台 — 4子系统状态 ===\n');
  const systems = [
    { n: 1, name: '规范涉企生态环境行政检查系统', path: 'gfsqzz', status: '✅ 可用' },
    { n: 2, name: '行政处罚系统', path: 'xzcf', status: '❌ 系统错误（服务端问题）' },
    { n: 3, name: '水环境非现场执法监管平台', path: 'sdhj', status: '❌ 系统错误（服务端问题）' },
    { n: 4, name: '新化学物质监管', path: 'xhxh', status: '❌ 系统错误（服务端问题）' },
  ];
  for (const s of systems) {
    console.log(`  ${s.status}  系统${s.n}: ${s.name}`);
    console.log(`         URL: ${BASE}/yzm/${s.path}/`);
    console.log('');
  }
}

function cmdUrl() {
  const r = runXb(['run', '--browser', BROWSER, 'get', 'url']);
  console.log(r.stdout);
}

// ==================== 路由 ====================
const cmd = process.argv[2];
const arg = process.argv[3];

const dispatch = {
  'login': cmdLogin,
  'snapshot': cmdSnapshot,
  'screenshot': () => cmdScreenshot(arg),
  'list-systems': cmdListSystems,
  'url': cmdUrl,
};

if (cmd === '--help' || cmd === '-h' || !cmd) {
  console.log(fs.readFileSync(__filename, 'utf-8').split('\n').slice(0, 22).join('\n'));
  process.exit(0);
}

if (cmd === 'open-sys' && arg) {
  cmdOpenSys(parseInt(arg));
} else if (cmd === 'check-sys' && arg) {
  cmdCheckSys(parseInt(arg));
} else if (dispatch[cmd]) {
  dispatch[cmd]();
} else {
  console.error(`未知命令: ${cmd}`);
  console.log('可用: login, open-sys <1-4>, check-sys <1-4>, snapshot, screenshot, list-systems, url');
  process.exit(1);
}
