# Has JEPA been solved?

A visual field guide to Junhan Sun’s December announcement and the research that preceded it. Created by [Alexis Plascencia](https://alexisplascencia.com) alongside the [Yang–Mills](https://alexisdpc.github.io/yang-mills/) and [Riemann](https://alexisdpc.github.io/riemann/) guides.

Open the [visual guide](https://alexisdpc.github.io/jepa/) to explore an animated falling glass, representation collapse and robot control. The [technical notes](https://alexisdpc.github.io/jepa/technical.html) work through the equations. The [reference guide](https://alexisdpc.github.io/jepa/sources.html) includes the release timeline, versioned paper links and illustration credits. The guide examines the evidence available on 15 December 2026.

The site works offline with local fonts, diagrams, photographs and KaTeX. Links to papers and other external sources require connectivity. No package installation is needed.

All three pages use the same JEPA counters. Online page loads, including local previews, request Visits from HitsCounter.dev and Hits from Hits.sh. If a provider is unavailable, its badge shows a dash.

| Command with Node.js 18+ | Purpose |
| --- | --- |
| `node scripts/serve.mjs` | Preview at [localhost](http://127.0.0.1:4175/) |
| `node scripts/serve.mjs --project-path` | Test the [project subpath](http://127.0.0.1:4175/jepa/) |
| `node scripts/check.mjs` | Validate local links, anchors, equations and script syntax |
| `node scripts/build.mjs` | Check and copy only the three pages and public site assets into `dist/` |

## Publishing

On pushes to `main`, GitHub Actions checks the site and deploys `dist/` to [GitHub Pages](https://alexisdpc.github.io/jepa/). The public examples use independent illustrations and link to the original papers on arXiv. The build excludes local research files.
