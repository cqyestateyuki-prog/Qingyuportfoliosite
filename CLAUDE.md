# 项目协作规矩(Claude 必读)

## Git 红线

1. **永远不要在 commit message 或 PR 里加 `Co-Authored-By: Claude`、`Generated with Claude Code` 或任何 AI 参与声明。** 一行都不要。
2. **commit / push 到 main 之前必须先征得同意**,改动默认只留在本地。
3. 批量 `git add -A` 前先确认没有把个人文件带进去(`.gitignore` 里列了已知的几个)。
4. 工作区常年挂着她还没提交的改动。**提交只放这次改的东西**:按文件 `git add`;同一个文件里混着她的旧改动时,只暂存自己改的那几行(从 HEAD 取原文、套上这次的修改、`git update-index` 写进暂存区),她的部分原样留在本地。

## 站点信息

- 对外主域名:`https://portfolio.qingyucao.com`,**由 Cloudflare Pages 服务**。push 到 main 会同时触发 Cloudflare Pages 和 Vercel 两个构建,只有 Cloudflare 那份是线上
- Cloudflare Pages 单文件上限 25MB,超了整个构建失败、线上停在旧版且不报错。往 `public/` 放视频前先看大小
- 推完验证:`gh api repos/cqyestateyuki-prog/Qingyuportfoliosite/commits/<sha>/check-runs` 看 Cloudflare Pages 成功,再 `curl` 新资源确认 content-type 不是 `text/html`(SPA 回退 = 文件没上去)
- 所有 SEO 文件(canonical、og:url、sitemap、robots、llms.txt)统一用主域名

## 首页项目

- 项目登记在 `data/projects/index.js`;数组顺序 = 详情页底部"下一个项目"的循环顺序
- `featured: true` 进 Selected Work 大卡(首图必须 16:9);其余进 More Projects,按 `order` 从小到大排,没写 `order` 的排最后。一行三张
- More Projects 按行业筛选,分类在 `src/components/Portfolio.jsx` 的 `filters`:fintech / ai / consumer / media。每个项目在自己的数据文件里写一行 `industry: { key, en, zh }`:`key` 必须是其中一个(只归一类),不然在分类里找不到它;`en` / `zh` 是卡片上年份后面的标签
- 卡片点击:配了 `externalUrl` 的去外站;有本地视频(`theaterVideo` / `hoverVideo` / `heroVideo` 的 mp4)的先进放映厅大屏播放;没视频的一次直达案例页
- 撤下项目:`index.js` 里注释掉 import 和数组项(数据文件留着,方便恢复),同时删 `public/sitemap.xml` 和 `public/llms.txt` 里对应的条目
- 换图后跑 `python3 scripts/build-thumbs.py`;dev 启动后才新加的文件要重启 dev 才认

## 文案

- 对外英文文案要去 AI 味:不用破折号、不用 AI 高频词、不写对仗排比腔
- 案例文案硬规矩见 `WRITING-GUIDE.md`
- 项目数据在 `data/projects/<id>.js`,一文件一项目;`[[文字]]` 是高亮标记语法

## 视觉

- 做任何项目首图或案例配图之前,先读 `VISUAL-GUIDE.md`(构图、配色、比例、截图做法、丑图清单)
- 截图工具:`node scripts/visuals/capture.mjs steps.json`
- GBK Parts 首图可一键重做:`python3 scripts/visuals/gbk-hero/build.py`(网站改版后重跑,加 `--install` 才换到站上)
- 首图大图和版本存档放 `~/Desktop/作品集项目列表/<项目>/首图素材/`,她认可过的版本永远留着

## 审查

- 改完一个案例页、或要看整个站讲得好不好时,按 `REVIEW-GUIDE.md`:几个 agent 各扮一种招聘方(创业公司设计负责人、大厂设计经理、设计工程负责人、招聘专员、消费级设计总监)独立看,合成一张清单给她挑
