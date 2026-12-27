# 数据来源、许可协议与全量核验报告（v1.1）

## 一、数据来源与许可协议

| 资源 | 真实开放来源 | 拉取/快照时间 | 许可协议 |
| :--- | :--- | :--- | :--- |
| 行政边界、湖泊、盘龙江、地标、地铁 1～6 号线 GeoJSON | OpenStreetMap（经 Overpass API 镜像 `overpass.private.coffee` 与 `overpass.openstreetmap.fr` 提取） | 2026-12-26 | **ODbL 1.0**（https://www.openstreetmap.org/copyright） |
| 离线矢量底图 `tiles/kunming.pmtiles` | Protomaps 每日构建 `https://build.protomaps.com/20261226.pmtiles`（Protomaps Basemap v4.15.2，OSM 快照 `2026-12-26T04:00:00Z`）经官方 `go-pmtiles v1.31.2` 按昆明范围裁剪 | 2026-12-26 | 数据遵循 **ODbL 1.0**（OSM）+ Natural Earth（Public Domain）；Protomaps 切片规范与工具为 **BSD-3-Clause** |
| 离线字体切片与浅色精灵图 `tiles/assets/` | Protomaps 官方 `protomaps/basemaps-assets`（https://github.com/protomaps/basemaps-assets） | 2026-12-26 | 开源免费（Noto Fonts 为 **SIL OFL 1.1**，Sprites 为 **BSD-3 / CC0**） |
| 探索主题清单与打卡模板 JSON | 基于上述已核验 OSM 地标 ID 组织的结构化元数据 | 2026-12-26 | 自由自用（引用地标仍保留 OSM ODbL 署名） |

- **必需署名**：在地图角落显示 `© OpenStreetMap contributors`（建议附带 ODbL 链接或说明）。
- **坐标系**：全部 GeoJSON 与 PMTiles 均为标准 **`EPSG:4326` / WGS-84**（PMTiles 内部采用标准 Web Mercator 矢量瓦片投影）。

---

## 二、全量自动化核验结果（0 报错）

1. **离线矢量底图（`tiles/kunming.pmtiles` + `tiles/style-kunming-light.json`）**
   - 文件体积：**24.96 MB**（PMTiles v3，Gzip 压缩，共 **10,577 个 MVT 矢量瓦片**，Zoom **0～14**）。
   - 覆盖范围：`[102.15, 24.35, 103.68, 26.55]`，完整覆盖昆明全部 14 个县级区县、主城街道建筑、滇池、长水机场、石林、九乡与轿子山。
   - 样式核验：`style-kunming-light.json` 共 23 个图层，引用的全部 `source-layer` 均 100% 存在于 `kunming.pmtiles` 元数据中；引用的精灵图与 Latin 字体 `.pbf` 全部本地到位。

2. **行政区边界（`geo/kunming-city.geojson`、`geo/kunming-districts.geojson`）**
   - 昆明市（`relation/2723597`）及全部 **14 个县级行政区**（7区1市6县）完整闭合（0 坏点、0 未闭合环），面积合计约 21,165 km²（与官方 21,012.54 km² 误差 < 0.8%）。

3. **湖泊与水系（`geo/kunming-lakes.geojson`、`geo/kunming-panlong-river.geojson`）**
   - 湖泊水库 **28 处**全部闭合：含滇池（含草海，~298.3 km²）、阳宗海（~30.7 km²，跨昆明/玉溪交界已标注）、松华坝水库（OSM 主 name 误作“松花坝水库”，已按其 `name:zh` 与官方名规范为“松华坝水库”）、云龙水库、柴石滩水库、清水海、长湖、野鸭湖、翠湖（~0.139 km²）等；已剔除玉溪抚仙湖、红河弥勒雨补水库及金沙江跨省水库。
   - 盘龙江水系 **2 要素**（主河道 + 老盘龙江）连续拼接无坏点。

4. **精选核验地标（`geo/kunming-landmarks.geojson`）**
   - 共 **90 处**真实 OSM 地标，100% 落在昆明市行政边界内，无重复 ID：
     - 公园湿地 20 处 | 历史文化 20 处 | 街区夜市 17 处 | 高校校园 10 处 | 文博书店 7 处 | 自然山岳 7 处 | 商圈休闲 6 处 | 交通枢纽 3 处。
   - 每处地标均基于已核验的 103 座运营地铁站自动测算出最近地铁站与直线距离。

5. **昆明地铁 1～6 号线（`metro/line-1.geojson` ~ `line-6.geojson`、`stations-all.geojson`）**
   - 仅收录截至 2026 年底已开通运营的 6 条线路（已彻底排除在建的 1 号线西北延与 2 号线二期）。
   - 逐站顺序核验：**1号线 22 站（主线 18 + 支线 4）、2号线 14 站、3号线 20 站、4号线 29 站、5号线 22 站、6号线 8 站，去重共 103 座车站、11 座跨线换乘站**，与官方站表 **100% 精确匹配**，全部站点距轨道偏移 **0.0 米**。

6. **主题探索清单与个人数据模板（`curated/`、`templates/`）**
   - `themes-and-routes.json` 含 7 条主题路线、47 个节点，100% 通过 `landmark_id` 关联校验。
   - `personal-places.template.json` 中 2 条示例记录均关联真实核验地标 ID 与坐标。

---

## 三、透明说明：已知未收录项与局限（绝不编造数据）

1. **王官湿地公园**：OSM 原始库中仅有同名公交站节点，缺少独立公园面/主节点要素，未强行以公交站充当公园坐标。
2. **圆西路（小吃街）与同德昆明广场**：本轮检索关键词未命中其精确 OSM 要素（且未编造坐标），后续如需要可在离线自用录入时手动点击地图定位补录，或补做一次单点查询。
3. **小型公园内塘**：如五华区莲花池公园内水池、大观楼内塘在 OSM 中未以独立命名湖泊存在，但莲花池公园本身已完整收录在 `kunming-landmarks.geojson` 中（且 `kunming.pmtiles` 矢量底图内自带小水体图形）。
4. **大型面状地标取几何中心**：如昆明长水国际机场、世博园等在点位图层中取自 OSM 园区范围中心点，与地铁出口/大门存在 0.5～1.7 km 正常园区半径差。
5. **地铁出入口与实时时刻表**：不含 A/B/C/D 出入口及实时发车时刻表（昆明无官方公开 GTFS）；真实出行导航建议按卡片按钮免费唤起手机高德 URI API。
