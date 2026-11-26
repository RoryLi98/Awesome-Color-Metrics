# Contributing

[English](CONTRIBUTING.md) · [简体中文](CONTRIBUTING.zh-CN.md)

Thanks for helping keep this list complete and its labels honest. Every entry lives in a YAML file under
[`data/`](data/); the English and Chinese README, implementation index and interactive pages are generated from those files, so
please **do not edit the generated files by hand**.

## Quick start

1. Fork the repository and create a branch.
2. Edit the right file under `data/metrics/` (see the table below), and its Chinese overlay under `data/i18n/`.
3. Regenerate and validate:

   ```bash
   pip install -r requirements.txt
   python scripts/build.py
   python scripts/build.py --check
   python scripts/check_site.py
   node --test scripts/check_site_logic.cjs
   ```

4. Commit the YAML change together with all six regenerated English/Chinese files listed below, and open a
   pull request. CI runs `python scripts/build.py --check` and fails if the data is invalid or the generated files are
   out of date.

Not comfortable with a PR? Open an issue with the [Add a metric](https://github.com/RoryLi98/Awesome-Color-Metrics/issues/new?template=add-metric.yml) or
[Report a broken link or wrong label](https://github.com/RoryLi98/Awesome-Color-Metrics/issues/new?template=broken-link.yml) form instead.

## Which file?

| File | Section |
|:--|:--|
| `data/metrics/formula.yaml` | Color-difference formulas & uniform color spaces |
| `data/metrics/spatial.yaml` | Spatial & visibility-based color difference |
| `data/metrics/friqa.yaml` | Color-aware full-reference IQA |
| `data/metrics/contrast.yaml` | Contrast, tone & dynamic range |
| `data/metrics/photo.yaml` | Perceptual color difference of photographs |
| `data/metrics/global.yaml` | Global statistics & color histograms |
| `data/metrics/patch.yaml` | Patch distributions & shift-tolerant structure |
| `data/metrics/deep.yaml` | Deep-feature metrics robust to misalignment |
| `data/metrics/protocol.yaml` | Evaluation protocols for misaligned ground truth |
| `data/metrics/wb.yaml` | White balance & illuminant error |
| `data/metrics/chart.yaml` | Test charts & camera standards |
| `data/metrics/study.yaml` | Benchmarks, psychophysics & surveys |
| `data/datasets.yaml` | Datasets |
| `data/tools.yaml` | Tools & libraries |
| `data/resources.yaml` | Tutorials, books, related lists |
| `data/catalog.yaml` | Source-backed dates, publication types, subtopics, BibTeX and paper–dataset links |
| `data/taxonomy.yaml` | Shared English/Chinese publication-type and subtopic vocabulary |

If an entry fits several sections, put it where its main contribution is. Entry order inside a file does not matter;
the build sorts them.

## Entry format

```yaml
- name: MS-SWD                          # short name shown in bold (metric name or acronym)
  title: Multiscale Sliced Wasserstein Distances as Perceptual Color Difference Measures
  venue: ECCV                           # CVPR, ECCV, IEEE TIP, Color Res Appl, JOSA A, ISO, arXiv, ...
  year: 2024
  paper: https://doi.org/10.1007/978-3-031-73668-1_25   # prefer DOI / CVF / ECVA, else arXiv abs page
  code: https://github.com/real-hjq/MS-SWD              # official repository, if any
  status: code                          # see below
  impl:                                 # other implementations: toolboxes, pip packages
    - label: pyiqa · `msswd`            # "package · `function or metric name`"
      url: https://github.com/chaofengc/IQA-PyTorch
  framework: PyTorch                    # optional
  align: free                           # pixel | shift | free | chart | pair (see below)
  color: dedicated                      # dedicated | chromatic | partial | luminance (see below)
  output: score                         # score | map | components | params | text (optional)
  tldr: One neutral sentence on what the metric computes, ideally 12-28 words.
  note: Optional practical remark (e.g. "fix the random seed").
```

### `align`: what the metric needs from the image pair

| Value | Use when |
|:--|:--|
| `pixel` | it compares values at the same pixel or window (per-pixel ΔE, SSIM, LPIPS, visible-difference predictors) |
| `shift` | the paper designs for or demonstrates tolerance to sub-pixel to few-pixel shifts (anti-aliasing, coarse scales, local search, block means) |
| `free` | it compares global statistics or distributions, or is a per-image measure, so position is discarded |
| `chart` | it is measured on a test chart against known reference values |
| `pair` | it is a formula for two colors or one stimulus |

Label what the method *needs*, not what it was evaluated on. If the paper does not discuss misalignment and the
mechanism compares positions, use `pixel` and say so in `note`.

### `color`: does the metric see color?

| Value | Use when |
|:--|:--|
| `dedicated` | it was built and validated for color difference (on color-difference data) |
| `chromatic` | it has explicit chromatic channels or operates on color values (histograms, FSIMc, FLIP) |
| `partial` | it takes color input but is not validated as a dedicated color-difference measure (most deep metrics, including semantic attribute similarity) |
| `luminance` | it works on luminance only (GMSD, TMQI, CW-SSIM) |

### `status`

| `status` | Use when |
|:--|:--|
| `code` | official code is public (`code` points to it) |
| `toolbox` | no official code, but a maintained toolbox or package implements it (list it under `impl`) |
| `unofficial` | only a third-party implementation exists (`code` points to it) |
| `spec` | the entry is a standard or recommendation that you implement from the document |
| `coming-soon` | the repository is a placeholder or says code will be released |
| `no-code` | no public code was found |

The build refuses entries that break these rules (for example `status: toolbox` without any `impl`, or a `code`
URL on a `no-code` entry).

## Catalog annotations and dates

Use each metric's exact `name` as its key in `data/catalog.yaml`. Add `types` and `subtopics` from
`data/taxonomy.yaml`, with `classification_source` and a short `classification_evidence`. The primary
category identifies the research area; publication types can overlap without duplicating a paper.

Record a complete `first_published` date only when supported by `date_source`; prefer the earliest
documented publication or first arXiv submission, not the latest revision. Leave unknown month/day absent.
`added` / `added_source` and `resources_updated` / `resources_source` describe documented catalog events,
not inferred historical release dates. Do not backfill them from file moves.

Keep BibTeX in `bibtex` with `bibtex_source`, using verified authors/editors and source metadata.
Associate datasets by their exact `data/datasets.yaml` names using `datasets`, `dataset_source` and
`dataset_evidence`; a mention or similar name is not evidence of use. Missing annotations stay unknown,
and measurements/protocols need not have all metric input/output labels.

When changing browsing code, also check both languages, desktop and phone widths, combined filters,
reading lists, single-paper links, citation downloads and dataset reverse links. Node.js 20 or newer
is required for the JavaScript tests. Both pages share a local reading list on the same origin.

## What belongs here

Included:

- formulas and spaces for color difference, including HDR / wide gamut;
- full-reference image metrics with a color or contrast component, or validated on color-difference data;
- metrics designed to tolerate misaligned or geometrically different references, even when color is not their focus
  (label them `partial`);
- white-balance / illuminant error measures, test-chart metrics and camera standards for color and tone;
- evaluation protocols that show how misaligned ground truth is handled in practice;
- psychophysical studies, benchmarks and surveys of these metrics, plus datasets.

Out of scope:

- no-reference quality models without a color component;
- color constancy, colorization or color-transfer methods themselves (cite them in Related Lists instead);
- video-only temporal metrics.

## Style

- English bibliographic source with a complete Chinese overlay; use a neutral tone: no "novel", "state-of-the-art" or "outperforms". Describe what the metric computes.
- Use one or two sentences to connect the problem to the method and its evaluation. Put limits such as
  threshold-only validation, domain-specific judgments or missing training code in `note`.
- Distinguish color difference, style similarity, color realism and preference; a released general-purpose
  embedding is not automatically a calibrated color-difference metric.
- Use the paper's own capitalization for titles and method names.
- One entry per paper; if a paper defines several variants, mention them in `note`.
- Update the matching entry in `data/i18n/metrics.zh-CN.yaml`, including its title, summary and any note.
  Translate categories, datasets, tools, research threads and learning resources in
  `data/i18n/resources.zh-CN.yaml`. The build rejects missing or obsolete translations.
- `data/navigation.yaml` groups every category exactly once. Browser filters, English bibliographic titles and
  resource URLs share one data source across `docs/index.html` and `docs/zh-CN.html`.

## For maintainers

- Suggested GitHub repository settings (the **About** box): description `Color and contrast metrics for comparing images, sorted by whether they need a pixel-aligned reference: ΔE formulas, FLIP, ColorVideoVDP, MS-SWD, CD-Flow, white balance and chart standards.`; topics `awesome-list`, `color-difference`, `color-science`, `image-quality-assessment`, `perceptual-metrics`, `ciede2000`, `camera-isp`, `computational-photography`, `low-level-vision`; website `https://ruilin.li/Awesome-Color-Metrics/`.
- `config.yaml` holds the GitHub owner and repository name used in badges, and `site`, the public URL of the
  interactive page. After changing it, run `python scripts/build.py`.
- Commit all six generated outputs: `README.md`, `README.zh-CN.md`, `CODE.md`, `CODE.zh-CN.md`,
  `docs/index.html` and `docs/zh-CN.html`. Both pages embed styles, scripts and data and need no CDN or server API.
- The interactive page is `docs/index.html`. Enable it once under **Settings → Pages → Build and deployment →
  Deploy from a branch → `main` / `docs`**.
- `.github/workflows/ci.yml` validates every push and pull request. `.github/workflows/links.yml` runs
  [lychee](https://github.com/lycheeverse/lychee) every Monday and opens an issue if links are broken; its settings
  are in `lychee.toml`.
- When you re-check links by hand, update `checked` in `config.yaml`.
- For a scoped literature refresh, update `literature_updated` and add
  `guide/literature-update-YYYY-MM-DD.md` with primary sources, code-release evidence and classification reasons.
  Keep `checked` for a full link audit. Confirm implementation files, not just a repository README, before
  labeling a new entry `code`; use `coming-soon` for a placeholder repository.
