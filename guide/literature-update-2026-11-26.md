# Literature update · 2026-11-26

[English](literature-update-2026-11-26.md) · [简体中文](literature-update-2026-11-26.zh-CN.md) · [Previous update](literature-update-2026-11-06.md)

This refresh adds **3 publications and 1 released measurement dataset**: **167 entries**, **93 with runnable implementations**, **58 shift-tolerant or alignment-free**, and **16 datasets**. It also adds source-backed chronology and citations for the browsing revision. The full link-audit date remains **2026-10-11**; this is a scoped update, not a claim that every old link or metric has been tested.

| Publication | Primary category | Sources, release and interpretation |
|:--|:--|:--|
| **RSPD** — Rethinking Perceptual Similarity for Remote Sensing: Multi-Layer Attention Scoring and Human Preference Benchmarking | Color-aware full-reference IQA | [arXiv 2611.21816](https://arxiv.org/abs/2611.21816), [full text](https://arxiv.org/html/2611.21816v1), [author repository](https://github.com/pubgeo/rspd). The authors state WACV 2027 acceptance. The repository contains `src/rspd/metric.py`, calibration, CLI and evaluation code. The method compares corresponding RGB views using seven RemoteCLIP attention-layer distances; a misregistration benchmark measures fidelity, not invariance. Labeled `pixel` and `partial`, without inferring calibrated color difference from RGB input. |
| **Skin-tone cast diagnostic protocol** — Diagnosing and Correcting Skin-Tone Color Casts in Ultra-Lightweight Photo Retouching Networks | Psychophysics / studies (protocol + evaluation types) | [arXiv 2611.22106](https://arxiv.org/abs/2611.22106), [full text](https://arxiv.org/html/2611.22106v1). The arXiv comment states ACCV 2026 acceptance. Included for its ground-truth-anchored, white-balance-free regional color evaluation, rather than as a general retouching algorithm. Signed skin-color bias can reveal a failure missed by whole-frame PSNR/SSIM; reducing green excess can still worsen neutral-input or total color fidelity. No released implementation was verified. |
| **Acousto-optic colorimeter validation** — An acousto-optic colorimeter for color psychophysics | Psychophysics / studies | [arXiv 2611.09144](https://arxiv.org/abs/2611.09144), [full text](https://arxiv.org/html/2611.09144v1), [official code and measurements](https://github.com/createcolor/aoc-color-psychophysics). The source contains the device model, calibration tables, repeated measurements and analysis scripts. This is validation of a stimulus generator and observer-dependent primary selection; it is not a new photographic image-difference score. |

The **AOC colorimeter validation data** entry links to the public repository's [data manifest](https://github.com/createcolor/aoc-color-psychophysics#data). It documents five CIE centers and 14 measurement blocks over 54 hours for the instrument experiment, alongside reference-display and calibration data. File listings were verified; measurements and binaries were not downloaded or executed.

**RSPD benchmark images are not counted as a released dataset.** The official README says the IEEE DataPort link is pending, and the public repository contains frozen labels/calibration and evaluators rather than the benchmark images. Its inference model uses a pinned RemoteCLIP checkpoint; this does not establish public access to the human-preference benchmark.

## Search and metadata

The search covered arXiv submissions from **2026-11-06 through 2026-11-26**, using title and abstract terms for color/colour difference, color fidelity, perceptual similarity/metrics and image differences, supplemented by Crossref title results in the same period. Mathematical graph-coloring results, generic blind IQA without a color component, pure image generation/restoration, and video-only temporal metrics were excluded. GramStatTexNet was examined but not added as an independently validated color-difference metric.

Publication dates and author/title citations were retrieved from arXiv Atom records and publisher-deposited Crossref metadata. Records were matched by title and DOI/arXiv identity before import. Crossref rate limiting was handled with batched DOI queries; metadata that could not be verified was left missing rather than inferred. **93 entries have complete source dates; 139 have source-backed BibTeX.** Older records with only a known year use that year for sorting, without displaying invented month/day values. Dates refer to the linked original document or earliest available submission, not a later revision date.

The update records **3 additions** and **2 implementation releases verified during this refresh**. Their record dates describe this catalog update, not necessarily the authors' original release day. Historical additions/releases have not been backfilled from file-migration dates.

## Issue and validation

Open [issue #3](https://github.com/RoryLi98/Awesome-Color-Metrics/issues/3) reported a timeout for [TID2013](https://www.ponomarenko.info/tid2013.htm). It now returns **HTTP 200**, with the corresponding TID2013 title. The valid URL is retained. The link-check workflow lowers concurrency, increases timeout/retries and checks both languages; unresolved timeouts still fail normally. The issue has not been closed remotely.

The source YAML generates all six English/Chinese outputs. See the [browsing revision](browser-revision-2026-11-26.md) for classification, coverage, reading lists, citation export and dataset associations.
