# Browsing and classification revision / 网页与分类修订 · 2026-11-26

[English index](../README.md) · [中文目录](../README.zh-CN.md)

The revision keeps the library's practical axes—alignment requirement, color sensitivity and output type—visible on every applicable entry in both compact and reading modes. The new functions share the behavior of the Neural ISP library while retaining Color Metrics' implementation/toolbox filters, label definitions, standards, source titles and SVG identity.

本次保留颜色指标库的核心轴：配准要求、颜色敏感性、输出形式。在紧凑和阅读模式中，这些适用性标签都直接可见。新功能与 Neural ISP 文献库保持一致体验，同时保留实现／工具箱筛选、标签定义、标准条目、正式英文标题及原 SVG 标识。

## Implemented decisions / 已实施的调整

- **Separate contribution type from research area.** `data/catalog.yaml` explicitly annotates publication types using the bilingual vocabulary in `data/taxonomy.yaml`: metrics, color spaces, standards, protocols, studies, surveys, datasets and benchmarks. Types may overlap; they do not create duplicate publications. All **167 entries** have reviewed broad type annotations based on their existing source descriptions; **122** have more specific subtopics. Classification evidence and source URLs are required.
- **Preserve metric applicability.** Alignment/color/output coverage is computed from actual annotations; missing fields on studies are not silently interpreted as alignment-free or color-insensitive. Coverage for types, subtopics and citations is shown too. A dedicated color metric, semantic attribute similarity, signed regional bias, color realism and tone-style similarity remain distinct.
- **Use documented chronology.** **93 entries** have complete source dates, and unknown month/day values remain absent. First-document dates, recent additions and recorded implementation updates use different fields. The WACV 2027 RSPD entry sorts by its November 2026 preprint date rather than jumping ahead purely because of its proceedings year.
- **Replace name guessing with explicit dataset associations.** **16 paper–dataset links** are stored with evidence/source URLs. Dataset pages list linked publications and open a dataset filter over the complete library. Zero associations means none are recorded, not proof that the dataset has never been used.
- **Support reading and reuse.** Compact summaries expand to full available descriptions, resources, practical caveats and source dates. Reading mode opens details. Browser-local saved papers work across language editions; **139 source-backed BibTeX entries** can be copied or exported. Export includes the entire filtered result, not just the displayed page, and reports citation coverage. Missing citations are not fabricated.
- **Keep links robust.** Share URLs isolate a single stable paper ID and remove incompatible filters. Old `paper=<entry name>` and repeated `venue=` URLs remain accepted. Clipboard failure opens a manual-copy dialog; storage failure leaves a temporary in-memory list and reports the limitation.

- **区分贡献类型与研究方向。** `data/catalog.yaml` 使用 `data/taxonomy.yaml` 的双语词表，明确记录指标、色彩空间、标准、协议、研究、综述、数据及基准。类型可交叉，不重复计数。基于既有来源说明，**167 个条目**均有宽泛文献类型，**122 个**有更具体的子方向；标注必须保留依据与来源。
- **保留适用性判断。** 从实际记录计算配准、颜色与输出标签覆盖率，研究类缺字段不默认为“无需配准”或“颜色不敏感”；同时显示类型、子方向及引文覆盖率。专用色差、语义属性相似度、有符号区域偏差、颜色真实感与色调风格相似度继续区分。
- **使用有来源的时间。** **93 个条目**有完整日期，缺少月日时保持未知。原始文献日期、近期收录及已记录实现更新分别存储。WACV 2027 的 RSPD 按 2026 年 11 月预印本日期排序，不因会议年份直接排到最前。
- **用明确关联替代名称猜测。** 保存 **16 项论文—数据集关联**及来源依据；数据集页面可反查完整目录。关联为零表示尚无记录，不代表数据集从未被使用。
- **支持阅读与复用。** 紧凑摘要可展开已有完整介绍、资源、适用性备注与日期；阅读模式展开详情。收藏在同一浏览器的双语页面共用；**139 条有来源 BibTeX** 可复制或导出。导出覆盖完整筛选结果，报告引文覆盖情况，不补造缺失引文。
- **兼容与降级。** 单篇分享采用稳定编号并移除不兼容筛选；兼容旧的名称式单篇链接与重复 `venue=` 参数。剪贴板失败时可手动复制，存储不可用时支持本次访问的临时收藏并说明。

## Maintenance and verification / 维护与验证

Metric records and bilingual summaries remain under `data/metrics/` and `data/i18n/`. Catalog annotations are independent of source publication identity and keep dates, BibTeX and dataset names language-neutral. The validator rejects invalid/future dates, missing sources, unknown types/subtopics, unknown dataset identities and citations without source authors/editors. A versioned arXiv URL or case-variant DOI cannot create a second publication.

指标及双语摘要仍在原有数据文件中维护。目录标注不改变文献身份，日期、BibTeX 与数据集名称在双语间一致。校验器拒绝无效／未来日期、缺失来源、未知类型／子方向、未知数据集及缺少来源作者的引文；带版本号的 arXiv 和大小写不同的 DOI 不能重复建档。

Run `python scripts/build.py --check`, `python scripts/check_site.py`, and `node --test scripts/check_site_logic.cjs`. Browser checks should cover desktop/phone layouts, core applicability filters, toolbox combinations, standards, unknown annotations, recent views, English/Chinese state, old links, saved lists, actual citation downloads and dataset reverse links. Both pages remain self-contained without client-side dependencies or APIs.

Verified for this revision: the generated-file check, **6 Python tests and 7 JavaScript tests**, JavaScript syntax and whitespace checks passed. The browser showed the expected 3 recent additions, 2 implementation updates, 17 `colour` implementations, 9 standards and 5 SPCD-linked papers. Publication type/subtopic filters combined with CVPR/ECCV venues returned the expected 3 publications. Saved-list state survived a language change; the test favorite was removed. The downloaded BibTeX contained **139 records**, including records beyond the first page. The share control exposed its manual-copy fallback when clipboard access was unavailable; its URL opened one paper with expanded details. Legacy name-based links and an HTML-like search string behaved correctly. Desktop, **390 px and 320 px** layouts had no horizontal overflow; the phone menu opened and closed correctly. No browser console errors were recorded. The strict lychee recheck of issue #3 passed; offline checks across the 11 maintained index, contribution, guide and revision documents reported zero errors. This does not replace a full online link audit.

本次已通过生成文件检查、**6 项 Python 与 7 项 JavaScript 测试**、脚本语法及空白检查。浏览器核验了近期新增 3 项、实现更新 2 项、`colour` 实现 17 项、标准 9 项和 SPCD 关联文献 5 篇；文献类型、子方向与 CVPR／ECCV 组合返回预期的 3 篇。收藏可跨语言保留，测试收藏已移除。实际下载的 BibTeX 含 **139 条**，覆盖首屏以外的记录。剪贴板不可用时，分享提供手动复制窗口，所得链接可打开唯一文献并展开详情；旧名称链接与类似 HTML 的搜索文本均正常。桌面、**390 与 320 像素**窄屏没有横向溢出，手机菜单开关正常，未记录浏览器控制台错误。issue #3 的原链接通过严格 lychee 重查，11 份目录、贡献说明及指南／修订文档的离线检查无错误；这不替代全库在线审计。

## Further editorial work / 后续编辑建议

Prioritize source-backed dataset associations and missing citation/date records over adding more top-level categories. For future metric comparisons, keep a real color-change condition and a shift-only control under the same preprocessing; separate signed skin bias from total regional color difference, and preserve display/observer conditions for threshold models. These are evidence and evaluation tasks, not claims that the directory has benchmarked every method.

后续优先补齐有依据的数据集关联、引文与日期，不急于增加更多顶层分类。未来若做指标对比，应在相同预处理下同时设置真实颜色变化与仅位移对照，分别报告肤色有符号偏差和总体区域色差，并保留阈值模型的显示及观察者条件。这些属于后续证据整理与评测工作，不代表目录已复现全部方法。
