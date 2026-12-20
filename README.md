# LoopNotch website

The bilingual website at [loopnotch.github.io](https://loopnotch.github.io/) introduces the [offline application](https://github.com/LoopNotch/loopnotch). GitHub Pages serves the root of `main`.

Open `index.html` to preview the site. No build step or external runtime dependencies are required. The branch example and screenshots use fictional Atlas sessions. A new app release should update the release links, guide and screenshots together.

[Interactive ccusage example](https://loopnotch.github.io/ccusage/) · [Silent branch-switch example](https://loopnotch.github.io/branch-switch/) · [Brand assets](brand/) · [Mozilla Public License 2.0](LICENSE)

## Field study 01

[English](https://loopnotch.github.io/research/agent-checks/) · [Русский](https://loopnotch.github.io/research/agent-checks/ru/) · [Methods and reproducible controls](research/agent-checks/reproduce/)

The article reports aggregate results from 299 sessions. The examples are synthetic. Never include personal logs, per-session rows or internal analysis files in this repository.

## Interactive check demo

[Try the 0.6.0 example](https://loopnotch.github.io/?lang=en#checks). The static bundle in `demo/` runs the MPL-2.0 [LoopNotch 0.6.0 parser and analyzer](https://github.com/LoopNotch/loopnotch/tree/v0.6.0/src) against the release's fictional example 05. Only the two switches modify the fixture. The site has no log upload field and sends no analytics. The feedback draft stays in the browser until a visitor chooses to share it.

To regenerate the bundle, use a checkout of the matching app tag with dependencies installed via `npm ci`. From this repository run `node tools/build-checks.mjs ../app` followed by `node tools/verify-checks.mjs ../app`. The latter checks all four combinations and byte equality of the default log. GitHub Pages serves the committed result directly. Preserve the historical study's version when updating the website.
