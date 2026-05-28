---
name: zhengfa-zfjd
description: |
  国家生态环境保护综合行政执法监管平台操作技能。
  当用户提到「执法监管」「生态环境执法」「政务平台」「sthjzf」「大气监督帮扶」
  或需要登录/操作以下任一子系统时触发：
  (1) 规范涉企生态环境行政检查系统 (2) 行政处罚系统
  (3) 水环境非现场执法监管平台 (4) 新化学物质监管。
  也用于：登录政务平台、查看执法数据、线索排查、综合分析、地方动态等操作。
---

# 执法监管平台 Skill

## 平台信息

| 项目 | 值 |
|------|-----|
| 平台名称 | 国家生态环境保护综合行政执法监管平台 |
| 入口地址 | `https://sthjzf.lem.org.cn:8090/yzm/allApplication` |
| CAS登录 | `https://sthjzf.lem.org.cn:8090/cas/login` |
| 浏览器 | `cft`（必须，保持CAS登录态）|
| 解析IP | 114.251.10.24（必须用域名访问，IP直接访问会证书报错）|

## 凭据

读取 `{workspace_root_dir}/memory/credentials.md` 获取账号密码。
⚠️ 密码含 `!@#` 特殊字符，PowerShell 会吞掉 `!`，**必须通过 Node.js spawn 调用 xb.cjs，禁止通过 PowerShell 传密码**。

## 4个子系统状态

| # | 系统名 | 入口方式 | 真实访问URL（跳转后） | 状态 |
|---|--------|---------|---------------------|------|
| 1 | 规范涉企生态环境行政检查系统 | allApplication 点击 或 直接访问 `/yzm/gfsqzz/` | `sthjzf.lem.org.cn:8090/yzm/gfsqzz/` | ✅ 可用 |
| 2 | 行政处罚系统 | **必须从 allApplication 点击进入** | `https://eap.lem.org.cn/#/penalize/home?isSso=1` | ✅ 可用 |
| 3 | 水环境非现场执法监管平台 | **必须从 allApplication 点击进入** | `https://jkzx.envsc.cn/gf-law/YZTXBSHOUYE/...` | ✅ 可用 |
| 4 | 新化学物质监管 | allApplication 点击进入 | `http://114.251.10.12:8082/api/so/login`（空白页）| ❌ 不可用 |

> ⚠️ **关键**：系统2/3 不能直接用 `/yzm/xxx/` URL 访问！必须从 allApplication 页面点击进入，
> 系统会自动跳转到对应域名（SSO 单点登录）。直接访问 `/yzm/xzcf/` 或 `/yzm/sdhj/` 会返回"系统错误"。

---

## 登录流程

### 方式A：使用辅助脚本（推荐）

```bash
node {skill_dir}/scripts/zfjd_helper.js login
```

脚本会打开CAS登录页并返回快照，手动填写账号/密码/验证码后点击登录。

### 方式B：手动命令

```bash
# 第1步：打开CAS登录页
node "C:\Program Files\QClaw\v0.2.22.518\resources\openclaw\config\skills\xbrowser\scripts\xb.cjs" ^
  run --browser cft open "https://sthjzf.lem.org.cn:8090/cas/login"

node xb.cjs run --browser cft wait --load networkidle
node xb.cjs run --browser cft snapshot -i -c
```

看到快照后，找到账号输入框、密码输入框、验证码图片、登录按钮的 `@ref`，然后：

```bash
# 第2步：填写表单（用 Node.js spawn，密码含!@#特殊字符）
# 参考脚本：C:\Users\Administrator\.agent-browser\tmp\run_login_batch.js

# 第3步：验证登录成功
node xb.cjs run --browser cft wait --url "**/allApplication" --timeout 15000
```

### 登录失败处理

| 错误 | 处理 |
|------|------|
| 用户帐号或者密码错误 | 检查凭据文件，确认密码正确（含!@#） |
| 验证码有误 | 刷新验证码重试，或 `--headed` 模式人工输入 |
| 跳转到 `/yzm/zfpt_zf/redirect.jsp`（404） | 手动导航回 `allApplication` 页面 |

---

## 各系统操作指南

### 系统1：规范涉企生态环境行政检查系统

```bash
# 进入系统1
node xb.cjs run --browser cft open "https://sthjzf.lem.org.cn:8090/yzm/gfsqzz/"
node xb.cjs run --browser cft wait --load networkidle
```

**功能模块**：

| 模块 | 进入方式 | 当前数据 |
|------|---------|---------|
| 工作调度 | 主页默认 | 无数据 |
| 综合分析 | 侧边栏 → 综合分析 | 3条（锡矿山闪星锑业等） |
| 地方动态 | 侧边栏 → 地方动态 | 100条新闻 |
| 问题咨询 | 侧边栏 → 问题咨询 | 无数据 |

详细DOM结构见 `references/system1-modules.md`。

---

### 系统2：行政处罚系统

⚠️ **必须从 allApplication 点击进入，不能直接访问 URL！**

```bash
# 方式：从 allApplication 点击进入
node xb.cjs run --browser cft open "https://sthjzf.lem.org.cn:8090/yzm/allApplication"
node xb.cjs run --browser cft wait --load networkidle
node xb.cjs run --browser cft find text "行政处罚系统" click
node xb.cjs run --browser cft wait --load networkidle
node xb.cjs run --browser cft wait 5000
```

跳转后 URL：`https://eap.lem.org.cn/#/penalize/home?isSso=1`

**功能模块**（快照 ref 每次重新生成，以下为示例）：

| 菜单 | 说明 |
|------|------|
| 首页 | 案件统计概览 |
| 案件填报 | 行政处罚案件录入 |
| 统计分析 | 案件数据统计 |
| 法律法规 | 法规库查询 |
| 企业档案 | 企业信息查询 |
| 典型案例库 | 典型案例参考 |
| 常用下载 | 文档下载 |

**数据字段**（首页表格）：区域 / 未办结案件数量 / 已办结案件数量 / 超期案件数量 / 预警案件数量

详细操作见 `references/system2-modules.md`。

---

### 系统3：水环境非现场执法监管平台

⚠️ **必须从 allApplication 点击进入，不能直接访问 URL！**

```bash
# 从 allApplication 点击进入
node xb.cjs run --browser cft open "https://sthjzf.lem.org.cn:8090/yzm/allApplication"
node xb.cjs run --browser cft wait --load networkidle
node xb.cjs run --browser cft find text "水环境非现场执法监管平台" click
node xb.cjs run --browser cft wait --load networkidle
node xb.cjs run --browser cft wait 5000
```

跳转后 URL：`https://jkzx.envsc.cn/gf-law/YZTXBSHOUYE/<token>`

**功能模块**：

| 菜单 | 说明 |
|------|------|
| 首页 | 任务统计概览（行政区/任务总数/待核实/待确认/已完成）|
| 任务办理 | 非现场执法任务处理 |
| 业务专题 | 专项执法业务 |

**冷水江市数据**（首页）：任务总数 2 / 待核实 0 / 待确认 1 / 已完成 1

详细操作见 `references/system3-modules.md`。

---

### 系统4：新化学物质监管

❌ **不可用**。点击进入后跳转到 `http://114.251.10.12:8082/api/so/login`，页面空白无内容，服务端未部署完成或账号未授权。

---

## 辅助脚本

Skill 自带 `scripts/zfjd_helper.js`，提供常用操作：

```bash
# 列出4个子系统状态
node {skill_dir}/scripts/zfjd_helper.js list-systems

# 打开CAS登录页并获取快照
node {skill_dir}/scripts/zfjd_helper.js login

# 进入指定系统（1-3，系统4不可用）
node {skill_dir}/scripts/zfjd_helper.js open-sys 1
node {skill_dir}/scripts/zfjd_helper.js open-sys 2
node {skill_dir}/scripts/zfjd_helper.js open-sys 3

# 检查指定系统是否可访问（尝试多种路径）
node {skill_dir}/scripts/zfjd_helper.js check-sys 2

# 获取当前页面快照
node {skill_dir}/scripts/zfjd_helper.js snapshot

# 截图（自动保存到 tmp 目录）
node {skill_dir}/scripts/zfjd_helper.js screenshot [可选路径]

# 获取当前URL
node {skill_dir}/scripts/zfjd_helper.js url
```

> `{skill_dir}` 替换为实际路径，如 `C:\Users\Administrator\.qclaw\skills\zhengfa-zfjd`

---

## 关键技术要点

### 1. 密码特殊字符（!@#）

PowerShell 历史展开会吞掉 `!`。**必须通过 Node.js `spawnSync()` 调用 xb.cjs**：

```javascript
// ✅ 正确：用 spawn，shell:false，参数直接传递
const { spawnSync } = require('child_process');
const r = spawnSync('node', [
  'C:\\path\\to\\xb.cjs',
  'run', '--browser', 'cft',
  'fill', '@e2', 'bwzh!@#123'
], { encoding: 'utf-8', shell: false });

// ❌ 错误：通过 PowerShell 传密码
// exec('node xb.cjs run --browser cft fill @e2 "bwzh!@#123"')
// 密码中的 ! 会被 PowerShell 历史展开吞掉
```

参考实现：`C:\Users\Administrator\.agent-browser\tmp\run_login_batch.js`

### 2. @ref 生命周期

每次页面变化（click/open/navigate/reload）后，之前的 `@ref` **全部失效**。
必须重新执行 `snapshot -i` 获取最新 ref 才能继续操作。

```bash
# ❌ 错误：click 后直接用旧 ref
node xb.cjs run --browser cft click @e3
node xb.cjs run --browser cft fill @e5 "text"   # @e5 已失效！

# ✅ 正确：每次页面变化后重新 snapshot
node xb.cjs run --browser cft click @e3
node xb.cjs run --browser cft wait --load networkidle
node xb.cjs run --browser cft snapshot -i -c        # 获取新 ref
node xb.cjs run --browser cft fill @e7 "text"      # 用新 ref
```

### 3. 系统2/3 必须通过 allApplication 点击进入

```bash
# ❌ 错误：直接访问 URL
node xb.cjs run --browser cft open "https://sthjzf.lem.org.cn:8090/yzm/xzcf/"
# → 返回"系统错误"页面

# ✅ 正确：从 allApplication 点击
node xb.cjs run --browser cft open "https://sthjzf.lem.org.cn:8090/yzm/allApplication"
node xb.cjs run --browser cft find text "行政处罚系统" click
# → 正常跳转到 eap.lem.org.cn（SSO 单点登录）
```

### 4. batch 命令

多步原子操作使用 `batch --bail`，任意一步失败即停止：

```bash
node xb.cjs run --browser cft batch --bail ^
  "open https://sthjzf.lem.org.cn:8090/yzm/gfsqzz/" ^
  "wait --load networkidle" ^
  "snapshot -i -c"
```

### 5. 截图路径

截图路径使用正斜杠 `/`，避免 Windows 反斜杠转义问题：

```bash
# ✅ 正确
node xb.cjs run --browser cft screenshot "C:/Users/Administrator/screenshot.png"

# ❌ 错误（反斜杠需要转义，容易出错）
node xb.cjs run --browser cft screenshot "C:\Users\Administrator\screenshot.png"
```

### 6. 域名访问（不要用IP）

```
sthjzf.lem.org.cn  →  114.251.10.24
```

直接用 IP 访问会触发证书错误。必须用域名 `sthjzf.lem.org.cn` 访问。

---

## 错误处理

| 现象 | 原因 | 解决方案 |
|------|------|---------|
| 页面显示「系统错误」 | 直接访问了系统2/3的 `/yzm/xxx/` URL | 改为从 allApplication 点击进入 |
| CAS登录页重新出现 | 会话过期 | 重新执行登录流程 |
| 验证码一直错误 | OCR识别不准 | 刷新验证码重试，或 `--headed` 模式让用户手动输入 |
| `Unknown ref: eN` | 页面已变化，ref失效 | 重新 `snapshot -i` 获取新ref |
| `CDP channel closed` | 浏览器崩溃 | 重新 `open` 页面，或 `xb stop cft --force` 后重开 |
| `浏览器操作失败 / raw_error: Unknown error` | 命令参数格式错误 | 检查截图路径格式（用 `/` 不用 `\`），检查 batch 参数是否用引号包裹 |
| 系统4空白页 | 服务端未部署/账号未授权 | 告知用户系统4不可用 |

---

## 参考文档

- [系统1模块详情](references/system1-modules.md) — 规范涉企检查系统DOM结构、字段说明
- [系统2模块详情](references/system2-modules.md) — 行政处罚系统菜单、数据字段、操作方式
- [系统3模块详情](references/system3-modules.md) — 水环境非现场执法平台任务办理、数据统计
- [登录流程详解](references/login-flow.md) — CAS认证机制、验证码处理、跳转机制、会话保持

## 更新记录

| 日期 | 版本 | 说明 |
|------|------|------|
| 2026-05-28 | v1.0 | 初始版本，误判系统2/3为不可用 |
| 2026-05-28 | v1.1 | 修正：系统2/3实际可用，需从allApplication点击进入（SSO跳转）|
