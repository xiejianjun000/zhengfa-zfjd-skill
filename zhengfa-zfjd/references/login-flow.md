# 登录流程详解

## CAS 认证流程

```
打开 CAS 登录页 → 填写账号/密码/验证码 → CAS 认证 → 跳转 allApplication → 选择子系统
```

## 关键技术点

### 1. 域名与证书
- **域名**：`sthjzf.lem.org.cn`
- **解析 IP**：114.251.10.24
- **端口**：8090（HTTPS）
- ⚠️ **不能用 IP 直接访问**，会触发证书错误。必须用域名访问。

### 2. 密码特殊字符（!@#）
密码包含 `!@#` 等特殊字符，PowerShell 的 `!` 会被历史展开机制吞掉。

**解决方案**：使用 Node.js `spawnSync()` 方式调用 xb.cjs，完全绕过 shell 解析：

```javascript
// ✅ 正确：spawn 直接传参，shell 不介入
const { spawnSync } = require('child_process');
const r = spawnSync('node', [
  'C:\\path\\to\\xb.cjs',
  'run', '--browser', 'cft',
  'fill', '@e2', 'bwzh!@#123'
], { encoding: 'utf-8', shell: false });

// ❌ 错误：通过 PowerShell 传参
// exec('node xb.cjs run --browser cft fill @e2 "bwzh!@#123"')
// 密码中的 ! 会被 PowerShell 历史展开吞掉
```

参考脚本：`C:\Users\Administrator\.agent-browser\tmp\run_login_batch.js`

### 3. 验证码处理
- 验证码不区分大小写
- 可通过截图 + OCR 识别（见 `references/captcha-ocr.md`）
- 如多次失败，切换 `--headed` 模式让用户手动输入

```bash
# 截图验证码
node xb.cjs run --browser cft screenshot "C:/Users/Administrator/captcha.png"

# 使用 --headed 模式手动输入
node xb.cjs run --browser cft --headed open "https://sthjzf.lem.org.cn:8090/cas/login"
```

### 4. 登录后跳转
- CAS 成功后 URL 会跳转到 `allApplication`
- 如果跳转到 `/yzm/zfpt_zf/redirect.jsp`（多出 `yzm` 前缀）导致 404，
  手动导航回 `https://sthjzf.lem.org.cn:8090/yzm/allApplication`

```bash
node xb.cjs run --browser cft open "https://sthjzf.lem.org.cn:8090/yzm/allApplication"
node xb.cjs run --browser cft wait --url "**/allApplication" --timeout 15000
```

### 5. 会话保持
- 使用 `cft` 浏览器可保持 CAS 登录态
- 避免使用 `edge`（验证码问题）或 `default`（可能丢失会话）
- 会话过期时 CAS 登录页会重新出现，需重新执行登录流程

## 备用登录入口（大气监督帮扶系统）

> ⚠️ 此为独立系统，与上述 CAS 平台不同

| 项目 | 值 |
|------|-----|
| 地址 | `http://114.251.10.199:8080/zfpt_zf/redirect.jsp` |
| 账号 | 430000 |
| 密码 | hndc@12345 |
| 验证码 | 不区分大小写 |

## 常见登录错误

| 错误信息 | 原因 | 解决方案 |
|---------|------|---------|
| 用户帐号或者密码错误 | 密码错误（注意特殊字符） | 检查凭据文件，确认密码完整 |
| 验证码有误 | OCR 识别不准或验证码过期 | 刷新验证码重试，或 `--headed` 模式手动输入 |
| 系统错误 | CAS 服务端异常 | 等待几分钟后重试 |
| 跳转到 404 页面 | URL 重定向异常（多出 yzm 前缀） | 手动导航回 allApplication 页面 |
