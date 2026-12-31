# 作品集访客与招聘方监控指南

核心实现在 `src/components/Analytics.jsx`，由 `src/App.jsx` 里的 `<AnalyticsTracker />` 全局挂载。

## 1. 屏蔽自己的访问（必做一次）

- **本地开发**（`localhost` / `127.0.0.1` / `vite dev`）默认**不会**发送任何统计。
- **线上站自屏蔽**：在自己常用电脑和手机的浏览器里，打开一次：
  - `https://portfolio.qingyucao.com/?me=1`
  - 网站会自动把屏蔽标记存入 `localStorage` 并清掉地址栏里的 `?me=1`，以后这台设备再访问都不会污染数据。
- 需要恢复统计时访问 `https://portfolio.qingyucao.com/?me=0`；本地想在 GA4 DebugView 调试时加 `?analytics_debug=1`。

## 2. 区分招聘方来源（隐形链接参数）

给不同渠道放带参数的链接，访客点进来后代码会自动记住来源（写入 `sessionStorage` 并在本次会话所有事件中透传），同时**立刻把地址栏里的参数清干净**，招聘方看到的还是干净的 `https://portfolio.qingyucao.com/`。

| 场景 | 建议链接 |
| --- | --- |
| 通用英文/中文简历 | `https://portfolio.qingyucao.com/?src=resume` |
| 简历里直达某个案例 | `https://portfolio.qingyucao.com/project/kogna?src=resume` |
| 投给某家重点公司的定制简历 | `https://portfolio.qingyucao.com/?src=resume&company=stripe` |
| LinkedIn 主页 / 简介 | `https://portfolio.qingyucao.com/?src=linkedin` |
| 给招聘官/HM 的私信或邮件 | `https://portfolio.qingyucao.com/?src=dm&company=linear` |

后台会自动把 `src` 和 `company` 同步映射为 GA4 原生的 `utm_source` / `utm_campaign`，所以无需额外建维度，直接在 GA4 **「报告 → 流量获取 → 流量获取」**就能按来源看到人数、互动时长和关键事件。

## 3. 已接入的 GA4 事件（测量 ID：`G-83V8ECKPL8`）

| 事件名 | 触发时机 | 关键参数 |
| --- | --- | --- |
| `page_view` | 每次 SPA 路由切换（首页、`/project/:id`、`/about`） | `page_path`、`project_id`、`content_type`、`visitor_source` |
| `attributed_visit` | 带 `?src=` / `?company=` / `utm_*` 进站首屏 | `source`、`company`、`landing_path` |
| `project_click` | 点击 **Selected Work**（GBK / Kbaso / HexaEdge / Elaris）、**More Projects** 或底部 **Next Project** | `project_id`、`project_title`、`section`、`click_target` |
| `scroll_depth` | 任意页面滚动到达 `25%`、`50%`、`75%`、`90%` | `percent_scrolled`、`page_path`、`project_id` |
| `page_engagement` | 离开页面或切走标签页时（仅计真实前台可见秒数） | `engagement_seconds`、`max_scroll_percent`、`page_path`、`project_id` |
| `resume_open` | 顶部导航或页面内点击简历 PDF | `file_name`、`location` |
| `contact_action` | 复制邮箱、点发邮件、点 GitHub / LinkedIn | `contact_action`、`contact_label` |
| `image_zoom` | 案例页点击大图/画廊放大查看 | `project_id`、`image_label` |
| `demo_interact` | 操作 GBK 案例页的互动审批演示 | `demo_name`、`demo_step`、`demo_choice` |
| `outbound_click` | 点击任意外链（如 Live site） | `link_url`、`link_domain`、`project_id` |
| `button_click` | 切换作品分类筛选或中英文语言 | `button_text`、`location` |

## 4. Microsoft Clarity（录屏 + 热力图，已接入）

- 项目名：`Serena Portfolio`，Project ID：`101gy7wfvk0`（已写入 `src/components/Analytics.jsx`，也支持用 Cloudflare 环境变量 `VITE_CLARITY_ID` 覆盖）。
- 后台地址：[clarity.microsoft.com/projects/view/101gy7wfvk0](https://clarity.microsoft.com/projects/view/101gy7wfvk0/dashboard)
- 访客带 `?src=` / `?company=` 进站时，Clarity 会自动打上 `source`、`company` 标签，可直接在 Recordings 里按来源筛招聘官录屏。

## 5. Cloudflare Web Analytics（免费防广告拦截对照）

- 网站由 Cloudflare Pages 托管，可在 Cloudflare 后台 → **Analytics & Logs → Web Analytics** 一键开启，用来和 GA4 对照，补齐被 uBlock / Brave 拦截掉的访问量。
