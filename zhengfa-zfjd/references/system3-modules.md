# 系统3：水环境非现场执法监管平台 — 模块详情

## 访问方式

⚠️ **必须从 allApplication 点击进入，不能直接访问 URL！**

```bash
node xb.cjs run --browser cft open "https://sthjzf.lem.org.cn:8090/yzm/allApplication"
node xb.cjs run --browser cft wait --load networkidle
node xb.cjs run --browser cft find text "水环境非现场执法监管平台" click
node xb.cjs run --browser cft wait --load networkidle
node xb.cjs run --browser cft wait 5000
```

跳转后 URL：`https://jkzx.envsc.cn/gf-law/YZTXBSHOUYE/<token>`

---

## 功能模块（导航菜单）

| 菜单 | 功能说明 |
|------|---------|
| 首页 | 任务统计概览（行政区/任务总数/待核实/待确认/已完成）|
| 任务办理 | 非现场执法任务处理（核实/确认/完成）|
| 业务专题 | 专项执法业务模块 |

---

## 首页数据字段

| 字段 | 说明 |
|------|------|
| 行政区 | 行政区划（如：冷水江）|
| 任务总数 | 该行政区总任务数 |
| 待核实 | 需要核实的任务数 |
| 待确认 | 已核实待确认的任务数 |
| 已完成 | 已完成的任务数 |

**冷水江市当前数据**（2026-05-28）：
- 任务总数：2
- 待核实：0
- 待确认：1
- 已完成：1

---

## 首页筛选器

- 开始日期（`2023-05-28`，默认一年前）
- 结束日期（`2026-05-28`，当前日期）
- 显示方式切换：列表 / 图表（radio，默认：列表）
- 行政区下拉（默认：冷水江市）
- `+` / `–` 按钮（展开/折叠行政区树）

---

## 页面内嵌 Iframe

首页主体内容在 `Iframe [ref=e14]` 内，具体操作需先切换到 iframe 上下文（功能待进一步探索）。

---

## 侧边栏配置面板

页面左侧有配置面板（可能默认折叠），包含：
- 主题切换：浅色 / 深色 / 自动（radio）
- 布局切换：灵动 / 卡片 / 谷歌（radio）
- 各种功能开关（switch）

---

## 常用操作

```bash
# 获取当前页面快照（每次页面变化后必须重新执行）
node xb.cjs run --browser cft snapshot -i -c

# 切换导航菜单（示例：点击"任务办理"）
node xb.cjs run --browser cft find text "任务办理" click
node xb.cjs run --browser cft wait --load networkidle

# 日期筛选（先 snapshot 获取 ref）
node xb.cjs run --browser cft fill @e49 "2026-01-01"   # 开始日期
node xb.cjs run --browser cft fill @e50 "2026-05-28"   # 结束日期

# 切换列表/图表视图
node xb.cjs run --browser cft click @e52   # 切换到图表视图

# 展开/折叠行政区树
node xb.cjs run --browser cft click @e55   # +
node xb.cjs run --browser cft click @e56   # –
```
