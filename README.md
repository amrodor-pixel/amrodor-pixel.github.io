# amrodor-pixel.github.io
AMRODOR — Independent Product Lab. Digital products, AI &amp; automation.

## Publication policy
This public repository contains the portfolio website only. Publish anonymized project summaries, conceptual illustrations and high-level capabilities. Do not publish product source code, binaries (including APKs), executable demos, download or deployment links, real user records, screenshots containing personal information, internal credentials or private implementation details. Keep Russian and English pages aligned. Public business contact links and relevant independent scientific references may remain.

## Portfolio maintenance
The bilingual source of truth is `.github/site/catalog.json`. Run `node .github/site/generate.cjs` from the repository root to regenerate public pages, brand illustrations and sitemap. Run `node .github/site/generate.cjs --check` to detect drift. `python3 .github/site/check.py` validates public links and publication boundaries. No product implementation is included.
