# 厦门大学丨呼吸基础-临床交流

网站包含主页、研究、团队、成果、事件、学术交流、联系合作七个栏目。成果独立展示，临床项目归入「研究」。默认显示英文，页眉可一键切换中英文。各栏目在 pages 目录中有独立 HTML，栏目数据在 data 目录中分别维护。机构、PI 和项目资料确认后再填写。

## 填写资料

| 文件 | 填写内容 |
| --- | --- |
| `data/teams.json` | 用正式科室名、方向简介和成员资料替换七个团队占位。保留各团队的唯一 `id`，首页会链接至对应团队。 |
| `data/research.json` | 在 `basic` 和 `clinical` 中维护研究方向，条目包含 `title` 和 `description`。首页的两句研究概览可在 `index.html` 修改。 |
| `data/news.json` | 团队新闻，支持标题、日期、类别、摘要和原文链接。 |
| `data/events.json` | 学术活动，支持标题、日期、类别、摘要、报告人、地点及报名或详情链接。 |
| `data/publications.json` | 学术成果，填写标题、日期、类别、摘要、引用信息（`citation`）及 DOI、PubMed 或成果详情链接（`url`）。首页显示最近三条。可选填 `teamIds`，值为 `data/teams.json` 中的团队 ID 数组，例如 `["medical-school","department-1"]`，多个团队可共同署名。成果页按这些团队筛选。 |
| `data/clinical-projects.json` | 已确认的临床项目，可填写标题、摘要、日期和公开链接。 |
| `data/datasets.json` | 来自公开来源、经确认可列出的数据集，可填写标题、摘要、类型、关键词及来源链接。公共数据资源页支持在已收录目录内筛选。 |
| `data/contacts.json` | 对外合作方向、联系人与公开邮箱。 |

在对应团队的 `members` 数组中加入成员对象。以下姓名仅演示格式。用 `lead: true` 标为负责人，首页会自动展示。成员按 `sortName` 排序，没填时按姓名的普通话拼音排序。多音姓、复姓及外文姓名建议显式填排序用全拼，姓在前。

```json
{"name":"张某","sortName":"zhang mou","lead":true,"role":"课题组负责人","bio":"填写研究方向和个人简介"}
```

新闻和活动填写 `title`、`description`、`date`、`type` 和可选的 `url`。活动可加 `speaker` 和 `venue`。日期采用 `YYYY-MM-DD`，首页各显示日期最近的三条。联系人填写 `title`、`description`、`email`。原有 `title_zh`、`description_zh` 字段仍可读取。

中英文内容可在同一条数据内并排填写，例如 `title` 和 `title_en`、`description` 和 `description_en`、`name` 和 `name_en`。其他展示字段也可填写相应英文，比如 `type_en`、`citation_en`、`speaker_en`、`venue_en`、`role_en` 和 `bio_en`。

## 科研成果与公共数据接入

默认使用各栏目的本地 JSON。若有已审核的自动成果来源，将 `data/integrations.json` 中的 `publicationFeed` 指向同源 JSON 文件或支持跨域读取的 HTTPS JSON 地址。该地址应返回与 `data/publications.json` 同结构的数组。站点加载时合并数据，重复标识以手动维护条目为准，数据源不可用时继续显示本地条目。当前未配置外部来源。

预留的公共数据检索可对已收入 `data/datasets.json` 的条目执行本地关键词筛选，全文包括双语标题、摘要和关键词字段。当前发布版保留数据和检索代码，预留将来接入研究页。

## 本地预览与发布

在项目目录运行 `python -m http.server 8000`，打开 [本地首页](http://localhost:8000/) 。通过 HTTP 预览以加载 JSON 数据。

部署到 GitHub Pages 时，将当前网站文件放在发布分支根目录，保留 `.nojekyll` 和现有 `CNAME`。目录里的原始 ZIP 是改版前的备份。公开发布前填写经确认的团队资料和公开联系方式。
