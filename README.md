# Guam Shuttle Bus Map

关岛接驳巴士地图与班次管理。使用 React、TypeScript、Leaflet 和 OpenStreetMap，支持简体中文、繁体中文、英语、日语、韩语。

## 查询

点击站点查看各线路、方向及所选日期的发车时间。可以选择关岛当地日期和时间，查询所选日期及之后 14 天的最近班次。简体中文直达地址为网站首页加 `?lang=zh-CN`。地图上的地标位置可能与实际上车点不同。

DONKI 至关岛国际机场为单程服务。官方访问页图片标示每日 12:45–14:30、成人 5 美元、5 岁及以下免费，可在 DONKI 信息中心刷卡。图片没有公布逐班时间，页面只显示服务时段，不推算具体班次。机场上车或下车点的精确坐标待核实。

## 运行与管理

需要 Node.js 22.16 或更新版本。

```bash
npm ci
npm run build
npm start
```

浏览器打开终端显示的本地地址，选择页面底部的“时刻与站点管理”。管理页可编辑五种语言站名、坐标、班次各站时间、运营日历、特殊日期与服务时段，也可添加或删除记录。保存到本地服务会更新 `data/schedule.json`，并将旧版写入 `backups/`。刷新地图即可读取新数据。服务默认仅在本机地址运行，端口默认 3000，可通过 PORT 指定。

管理页可下载或导入 JSON，也可暂存在浏览器草稿。修改站点 ID 前需先处理班次引用。坐标留空表示尚未核实。到达时间不会计入本站的发车查询。

## GitHub Pages

GitHub Pages 是静态网站。管理页面可以编辑草稿和下载 JSON，无法直接写入 GitHub。将下载的数据替换项目中的 `data/schedule.json`，运行 `npm run pages`，然后提交更新后的文件和 `docs/`。发布完成后地图读取 `docs/schedule.json`。不要在修改后运行 `npm run generate`，该命令会根据原始表格重建数据并覆盖手工修改。

## Linux VPS 与宝塔

静态发布可运行 `npm ci && npm run pages`，将 `docs/` 内文件放入站点根目录。站点包含地图、管理页和 JSON。需要直接保存到项目文件时，在安装 Node.js 的服务器上运行上述管理服务。服务仅监听本机地址，适合本地维护；静态站点无法直接使用保存到服务功能。也可在本机编辑并下载 JSON 后更新静态站点。

## 数据来源

- [DONKI 官方访问页](https://www.villageofdonki.com/access/)及其 [接驳图片](https://www.villageofdonki.com/assets/img/access/202510_shuttle_bus.jpg)。节假日例外尚未确认。
- [Red 官方时刻表](https://guamredshuttle.com/article/timetable_en?lng=en-US)、[路线图](https://guamredshuttle.com/article/routemap_en?lng=en-US)。
- 用户提供的 [日语 PDF](https://coconuts-shin.com/pg/guam/lamlam/timetable_jp.pdf) 和 [英语 PDF](https://coconuts-shin.com/pg/guam/lamlam/timetable_en.pdf) 位于第三方网站。提供的韩语、繁体中文链接均指向英语 PDF。现有 Red 数据为第三方品牌 PDF 转录，现行有效性须向运营商确认。不同版本日期可能不同。2026 年 12 月 24–25 日常规时刻暂不显示，等待圣诞运营公告核实。
- 坐标为 OSM 地标近似位置，无法核实者留空。地图数据 © OpenStreetMap contributors，参见 [版权说明](https://www.openstreetmap.org/copyright)。

## 数据与测试

`data/schedule.json` 包含运营商、线路、站点、班次、日历、特殊日期、服务时段与来源。时间使用关岛当地 HH:mm，日历星期以 0 表示周日。服务时段与具体班次分开记录。手工编辑后可执行 `npm test` 和 `npm run pages`。

`npm run generate` 会从旧版转录表重建整个数据文件，仅供重新转录时使用。原始 Red 表保存在 `data/red-tables.json`，提取脚本按旧版 PDF 的固定结构编写，换版需重新核对。地图不提供实时车辆位置或延误信息。
