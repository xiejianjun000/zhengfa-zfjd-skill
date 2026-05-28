# 系统2：行政处罚系统 — 模块详情

## 访问方式

⚠️ **必须从 allApplication 点击进入，不能直接访问 URL！**

```bash
node xb.cjs run --browser cft open "https://sthjzf.lem.org.cn:8090/yzm/allApplication"
node xb.cjs run --browser cft wait --load networkidle
node xb.cjs run --browser cft find text "行政处罚系统" click
node xb.cjs run --browser cft wait --load networkidle
node xb.cjs run --browser cft wait 5000
```

跳转后 URL：`https://eap.lem.org.cn/#/penalize/home?isSso=1`

---

## 功能模块（导航菜单）

| 菜单 | 功能说明 |
|------|---------|
| 首页 | 案件统计概览（区域/未办结/已办结/超期/预警）|
| 案件填报 | 行政处罚案件录入与编辑 |
| 统计分析 | 案件数据统计与图表分析 |
| 法律法规 | 环保法规库查询 |
| 企业档案 | 被处罚企业信息查询 |
| 典型案例库 | 行政处罚典型案例参考 |
| 常用下载 | 相关文档/表格下载 |

---

## 首页数据字段

| 字段 | 说明 |
|------|------|
| 区域 | 行政区划（如：冷水江市）|
| 未办结案件数量 | 当前待处理案件数 |
| 已办结案件数量 | 已完成处理案件数 |
| 超期案件数量 | 超过法定期限未办结案件数 |
| 预警案件数量 | 即将超期预警案件数 |

**冷水江市当前数据**（2026-05-28）：全部为 0(0%)

---

## 筛选器

首页有多个筛选区块，每个区块含：
- 区域下拉框（`请选择`，默认：冷水江市）
- 开始日期（`2026-01-01`）
- 结束日期（`2026-05-28`）
- 查询/重置/导出按钮

---

## 统计分析 — 时间维度切换

统计分析页面支持按「年」或「月」维度切换：
- radio `年`（默认选中）
- radio `月`
- 年份下拉框（`请选择年份`，默认：2026）

---

## 常用操作

```bash
# 获取当前页面快照（每次页面变化后必须重新执行）
node xb.cjs run --browser cft snapshot -i -c

# 切换导航菜单（示例：点击"案件填报"）
node xb.cjs run --browser cft find text "案件填报" click
node xb.cjs run --browser cft wait --load networkidle

# 日期筛选（先 snapshot 获取 ref）
node xb.cjs run --browser cft fill @e31 "2026-01-01"   # 开始日期
node xb.cjs run --browser cft fill @e32 "2026-05-28"   # 结束日期
node xb.cjs run --browser cft click @e10                  # 查询按钮

# 切换年/月维度（统计分析页）
node xb.cjs run --browser cft click @e45   # 切换为"月"
```
