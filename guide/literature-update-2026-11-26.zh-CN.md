# 文献更新 · 2026-11-26

[English](literature-update-2026-11-26.md) · [简体中文](literature-update-2026-11-26.zh-CN.md) · [上次更新](literature-update-2026-11-06.zh-CN.md)

本次新增 **3 篇文献、1 组已公开测量数据**，目录现有 **167 个条目、93 项可用实现、58 项容忍错位或无需像素配准的条目，以及 16 个数据集**。同时补充网页浏览所需的有来源日期和引文。全库链接核验日期仍为 **2026-10-11**，本次不宣称重新检查了所有旧链接或复现了指标。

| 文献 | 主分类 | 来源、发布状态与理解边界 |
|:--|:--|:--|
| **RSPD**：Rethinking Perceptual Similarity for Remote Sensing: Multi-Layer Attention Scoring and Human Preference Benchmarking | 颜色感知全参考 IQA | [arXiv 2611.21816](https://arxiv.org/abs/2611.21816)、[全文](https://arxiv.org/html/2611.21816v1)、[作者仓库](https://github.com/pubgeo/rspd)。作者注明获 WACV 2027 接收；仓库包含 `src/rspd/metric.py`、校准、命令行及评测代码。指标以七层 RemoteCLIP 注意力距离比较对应 RGB 视图，错位基准评测保真度，不据此推断对错位不变。标注为 `pixel` 与 `partial`，不把 RGB 输入当作专用色差验证。 |
| **肤色偏色诊断协议**：Diagnosing and Correcting Skin-Tone Color Casts in Ultra-Lightweight Photo Retouching Networks | 基准与综述（协议＋评测研究类型） | [arXiv 2611.22106](https://arxiv.org/abs/2611.22106)、[全文](https://arxiv.org/html/2611.22106v1)。摘要页注明 ACCV 2026 接收。收录重点是真值锚定、排除白平衡操作的区域颜色评测，而非通用修图算法。有符号肤色偏差可发现整图 PSNR／SSIM 掩盖的问题；减少绿色过量仍可能损害中性输入或总体色彩保真。未核实到公开实现。 |
| **声光色度仪验证**：An acousto-optic colorimeter for color psychophysics | 心理物理与评测研究 | [arXiv 2611.09144](https://arxiv.org/abs/2611.09144)、[全文](https://arxiv.org/html/2611.09144v1)、[官方代码和测量](https://github.com/createcolor/aoc-color-psychophysics)。源码包含设备模型、标定表、重复测量与分析脚本。工作验证刺激发生器及观察者相关基色选择，不是新的摄影图像色差分数。 |

新增的 **AOC colorimeter validation data** 链接到公开仓库的[数据说明](https://github.com/createcolor/aoc-color-psychophysics#data)，包括五个 CIE 颜色中心、跨 54 小时的 14 个仪器测量块，以及参考显示器、标定和光谱资源。已核对文件列表，未下载或执行测量数据和二进制模型。

**RSPD 基准图像不作为已发布数据集新增。** 官方 README 明确说明 IEEE DataPort 下载入口待发布；公开仓库提供固定标签、校准与评测器，并未包含基准图像。推理依赖的 RemoteCLIP 检查点公开，不代表人类偏好基准也可下载。

## 检索及元数据

检索范围为 **2026-11-06 至 2026-11-26** 的 arXiv 新投稿，使用颜色／色差、颜色保真、感知相似度／指标及图像差异等标题和摘要关键词，并补充同期 Crossref 标题查询。排除数学图着色、无颜色组成的通用无参考 IQA、纯图像生成／复原和仅关注视频时序的指标。查阅了 GramStatTexNet，但没有将其作为独立验证的色差指标收录。

从 arXiv Atom 与出版方存入 Crossref 的元数据获取日期和作者／标题引文，并按标题及 DOI／arXiv 身份匹配。遇到限流后使用 DOI 批量查询，未核实的信息留空。当前 **93 个条目有完整来源日期，139 个有来源 BibTeX**；仅有年份的旧条目按年份排序，不展示补造的月日。日期对应链接所指原始文献或已知最早投稿，不是最近修订日期。

本次记录 **3 项新增、2 项已核实的实现发布**；记录日期表示目录更新日期，不一定是作者首次发布日。未根据文件迁移日期反推历史收录或发布事件。

## Issue 与验证

未关闭的 [issue #3](https://github.com/RoryLi98/Awesome-Color-Metrics/issues/3) 报告了 [TID2013](https://www.ponomarenko.info/tid2013.htm) 超时。当前返回 **HTTP 200**，页面标题对应 TID2013，因此保留有效链接。检查器降低并发、增加超时与重试，并检查中英文文档；仍存在的超时继续作为失败。未远程关闭 issue。

全部六个中英文输出均由 YAML 源数据生成。分类、覆盖率、收藏、引文导出及数据集关联见[网页浏览修订](browser-revision-2026-11-26.md)。
