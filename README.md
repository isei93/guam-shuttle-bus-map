# Guam Shuttle Bus Map

React、TypeScript、Leaflet 和 OpenStreetMap 构建的关岛接驳查询地图。支持繁体中文、英文、日文、韩文，按关岛日期、出发时间、运营商及线路筛选。点击地图或列表站点，查看所选时刻之后最近的班次，以及本站各线路、方向在所选日期的全部发车时间。最近班次搜索覆盖所选日期及之后 14 天。选择“使用目前时间”可恢复自动跟随关岛时钟。地图上的位置为 OSM 酒店或地标位置，实际候车点可能不同。可选虚线仅连接已知地标，不能用于道路导航。

## 本地运行

需要 Node.js 22.16 或更新版本及 npm。

```bash
npm ci
npm run dev
```

打开终端显示的本地地址。生产构建和测试如下。

```bash
npm test
npm run build
npm run preview
```

构建结果位于 `dist/`。预览命令用于本地检查。

## GitHub Pages

运行 `npm run pages` 可重新生成 `docs/index.html`。将更新后的文件提交到 main 分支，GitHub Pages 从 `/docs` 发布。修改源代码后需要重新生成页面。

## Linux VPS 与宝塔面板

1. 在本地或 VPS 安装 Node.js 22.16 以上版本，在项目目录执行 `npm ci && npm run build`。
2. 在宝塔新建静态站点，将 `dist/` 内的文件上传到站点根目录。保证根目录直接包含 `index.html` 和 `assets/`。
3. 在站点绑定域名，通过面板启用 HTTPS。网站可直接由 Nginx 或 Apache 提供静态文件。项目无后端服务和数据库。
4. 更新班次后重新构建并替换站点文件。地图瓦片由浏览器访问 OSM，需要可用的网络连接。大量流量应选择符合使用政策的瓦片服务。

此配置默认部署在域名根目录。部署在子目录时需设置 Vite 的 `base` 并重新构建。

## 数据来源与限制

- DONKI 时刻来自 [官方访问页](https://www.villageofdonki.com/access/) 的 [202510 图片](https://www.villageofdonki.com/assets/img/access/202510_shuttle_bus.jpg)。按周一至周六、周日分表录入。最后 21:45 为上车后向司机告知酒店的服务。图片仅给出机场服务每日 12:45–14:30 的时间范围，未列每班时间，因此未生成机场班次。
- [Red 官方时刻表](https://guamredshuttle.com/article/timetable_en?lng=en-US) 与 [路线图](https://guamredshuttle.com/article/routemap_en?lng=en-US) 在本次获取的网页 HTML 中未包含时刻内容。Red 班次暂按 [第三方保存的 Red Shuttle 品牌 PDF](https://www.coconuts-shin.com/pg/guam/lamlam/timetable_en.pdf) 录入。PDF 标注 2026-09-01 起生效，涵盖北向、南向、购物中心、查莫洛村夜市、跳蚤市场、恋人岬线路。镜像的现行有效性尚未与运营商独立确认，界面已标示其来源。
- [Red 官方首页](https://guamredshuttle.com/?lng=en-US) 提及 12 月 24–25 日圣诞运营调整，公告未明确年份。根据公告所列星期与 2026 年相符，项目保守地在 2026-12-24 和 2026-12-25 隐藏 Red 常规班次，等待官方确认。隐藏表示资料待核实，不能据此认定停运。其他节假日例外尚未确认。
- 坐标来自 OpenStreetMap 的地点检索结果，代表地标近似位置。未能匹配的站点坐标为 null，仍可从列表查看时刻。相同酒店的不同方向或对街站点保留各自 ID，避免将不同上车点错误合并。两个运营商共用同一地标时可点击地图弹窗选择。
- 数据为静态快照，无实时车辆位置、自动抓取或实时延误。出行前请向运营商核对。OSM 地图及地标数据 © OpenStreetMap contributors，适用 ODbL。参见 [OSM 版权说明](https://www.openstreetmap.org/copyright) 和 [瓦片使用政策](https://operations.osmfoundation.org/policies/tiles/)。

## 数据与维护

- `data/schedule.json` 是应用读取的完整 JSON，包含运营商、站点、线路、日历、例外、班次和来源。时间为关岛本地 HH:mm。
- `data/osm-places.json`、`data/red-osm-places.json` 保存所选 OSM 地标及来源标识。
- `data/red-tables.json` 保存镜像 PDF 第 1–6 页的表格列，空值表示该列未列时间。第 7–9 页录入在 `scripts/red.mjs`。
- 修改 `scripts/generate.mjs` 或 `scripts/red.mjs` 后运行 `npm run generate`，再运行测试和构建。不要直接修改生成的 schedule.json 后重新生成，否则修改会被覆盖。
- `calendars` 使用星期数字 0=周日、6=周六，支持 startDate 和 endDate。`exceptions` 按日期和日历 ID 覆盖启用状态。需要部分停靠调整时，应建立独立日历及对应班次，避免把全部路线误判为停运。
- `calls` 中 departure 为可展示的站点时刻，arrival 为终点到达时刻，后者不参与下一班计算。各站时间以原表为准，原表中未列的停靠不补齐。
- 可选用 Python 和 pdfplumber 从同版镜像 PDF 重建表格。脚本按该版固定页面结构提取，换版必须重新检查页面、行列及时间。

```bash
python3 scripts/extract-red.py path/to/timetable_en.pdf data/red-tables.json
npm run generate
npm test
npm run build
```

## 测试范围

自动测试覆盖关岛时区跨日、周历和例外、未来班次筛选、站点引用及时间格式、抽样班次和镜像生效日期。构建包含 TypeScript 检查。地图位置和镜像时刻仍需人工核对运营商的最新公告。
