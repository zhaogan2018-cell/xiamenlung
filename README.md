# XIAMEN LUNG

部署：将压缩包内所有文件（包括 .nojekyll）复制到仓库根目录，保留 CNAME，提交并推送 main。GitHub Pages 使用 main / (root)。

维护：pages 中各栏目独立 HTML；首页 index.html；样式 assets/css/site.css；语言切换 assets/js/site.js；图片 assets/images。海岸插图为原创抽象 SVG，并非厦大实景。

数据：data 下 JSON 文件初始为空数组。添加条目示例：
```json
[{"title_en":"Confirmed title","title_zh":"已确认标题","description_en":"Description","description_zh":"简介","url":"https://pubmed.ncbi.nlm.nih.gov/"}]
```
请用真实链接替换示例。所有内容均为公开信息；不要上传患者数据。PubMed 自动更新、站内搜索尚未实现。正式机构授权、联系人、团队及成果待确认。

本地预览：在网站目录执行 python -m http.server 8000，访问 http://localhost:8000/ 。不要直接双击 HTML（根路径资源和 JSON 请求需要 HTTP）。
