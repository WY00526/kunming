# 昆明城市探索地图：完整离线基础数据包（v1.1，交付 Codex）

本目录是面向「极简 0 元离线昆明城市探索地图」的一站式开放离线数据包（总计约 **27.35 MB**），全部坐标统一标准 GeoJSON **`EPSG:4326`（WGS-84）**，全部数据源自公开开放数据源并经脚本全量核验，**零 API 密钥、零编造坐标**。

## 一、目录结构与文件总览

| 路径 | 内容说明 | 规模 |
| :--- | :--- | :--- |
| `CODEX_HANDOFF.txt` | **一站式给 Codex 的纯文本交接简报**（架构原则 + 数据结构 + 避坑清单） | 纯文本 |
| `manifest.json` | 机器可读全量资源清单（底图、矢量图层、地铁、主题、模板） | 5.3 KB |
| `DATA_SOURCES_AND_LICENSE.md` | 数据来源、ODbL / BSD-3 许可说明、核验结果与透明缺口清单 | 文档 |
| `tiles/kunming.pmtiles` | **昆明全域离线矢量底图包**（Protomaps v4，Zoom 0～14，覆盖 14 区县/滇池/机场/石林/九乡/轿子山） | 24.96 MB |
| `tiles/style-kunming-light.json` | 适配 `kunming.pmtiles` 的离线 MapLibre v8 浅色中文样式（23 图层） | 14.3 KB |
| `tiles/assets/` | 离线浅色精灵图（1x/2x）与轻量 Latin 字体切片（11 文件，汉字交由系统本地渲染） | ~0.6 MB |
| `geo/kunming-city.geojson` | 昆明市行政外轮廓（闭合 MultiPolygon/Polygon） | 1 要素 / 367 KB |
| `geo/kunming-districts.geojson` | 昆明全部 **14 个县级行政区**（7区1市6县） | 14 要素 / 618 KB |
| `geo/kunming-lakes.geojson` | 昆明主要湖泊与水库（滇池含草海、阳宗海、翠湖、松华坝水库等） | 28 要素 / 594 KB |
| `geo/kunming-panlong-river.geojson` | 昆明母亲河：盘龙江主城段水系（含老盘龙江） | 2 要素 / 8.2 KB |
| `geo/kunming-landmarks.geojson` | 昆明 **90 处精选核验地标**（8 大分类，每处附最近地铁站测算） | 90 要素 / 47.5 KB |
| `metro/line-1.geojson` ~ `line-6.geojson` | 现有 1～6 号线独立文件（各含轨道 `route` + 有序站点 `station`，便于单独开关） | 6 文件 / 78 KB |
| `metro/stations-all.geojson` | 全部 **103 座运营车站**去重汇总（含所属线路数组与 11 座换乘站标记） | 103 要素 / 25.6 KB |
| `curated/themes-and-routes.json` | **7 条昆明主题探索/Citywalk 清单**（共 47 站，全部绑定 `landmark_id`） | 7 主题 / 20.1 KB |
| `templates/personal-places.template.json` | 个人打卡/收藏本地 IndexedDB 与 JSON 导出导入合并的数据结构模板 | 2.5 KB |

## 二、给 Codex 的 5 条关键集成提示

1. **100% 离线中文矢量底图渲染**：
   - 使用 **MapLibre GL JS** + `pmtiles` 协议加载 `tiles/kunming.pmtiles` 与 `tiles/style-kunming-light.json`（或使用 `@protomaps/basemaps`）。
   - 初始化 MapLibre 时**必须配置**：
     `localIdeographFontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif'`
     即可完全离线用本机系统字体渲染全部中文街道与地名，无需打包数十 MB 的 CJK 字体切片。
   - **PWA 缓存避坑**：若做离线 PWA，`kunming.pmtiles` 依赖 HTTP Range (`206 Partial Content`) 请求，**不要**用默认 Workbox 全量 Precache，须使用支持 `rangeRequests` 的 `CacheFirst` 策略（或直接以本地静态/Capacitor App 读取）。
2. **地铁分线路显隐与 1 号线支线**：
   - `metro/line-1.geojson` ~ `line-6.geojson` 独立加载即可分别控制每条线显示/隐藏。
   - `line-1.geojson` 已将 1 号线拆为 `branch: "main"`（环城南路→大学城南，18 站）与 `branch: "chenggong_branch"`（春融街→昆明南火车站，4 站），轨道不重叠、站点不重复。
   - 换乘站去重标注建议直接读取 `metro/stations-all.geojson`（`is_transfer: true` 共 11 座）。
3. **坐标系原则**：
   - 本数据包全部为 **WGS-84 (`EPSG:4326`)**，与 `kunming.pmtiles`、浏览器原生 GPS (`navigator.geolocation`)、天地图完全对齐，无需转换。
   - 如未来叠加高德/腾讯底图（GCJ-02）或唤起高德 URI 导航，仅在渲染/外链出口层做 `wgs84ToGcj02` 转换，切勿改动原始数据文件。
4. **地标分类与主题联动**：
   - `geo/kunming-landmarks.geojson` 的 8 个固定分类：`公园湿地`、`历史文化`、`街区夜市`、`文博书店`、`自然山岳`、`商圈休闲`、`高校校园`、`交通枢纽`。
   - `curated/themes-and-routes.json` 中的 `landmark_id` 与 `kunming-landmarks.geojson` 的 `properties.id` 一一对应。
5. **合规署名**：
   - 界面角落请保留：`© OpenStreetMap contributors (ODbL)`。
