# JEPA archive

Personal snapshot, taken 2026-12-15, of public material around Junhan Sun's "completely solved JEPA" claim (Dec 13, 2026).

| Path | What | Source |
|---|---|---|
| `jepasolved.com/` | Offline copy of the tracker site; open `index.html` | https://jepasolved.com |
| `papers/SADL_2611.21596.pdf` | SADL: On the Demand-Supply Geometry of Representation Collapse | https://arxiv.org/abs/2611.21596 |
| `papers/INTACT_2607.26056.pdf` | INTACT: Isomorphic Intent-to-Action Learning for Search-Free World Models | https://arxiv.org/abs/2607.26056 |
| `papers/360-JEPA_2612.22573.pdf` | 360°-JEPA: Latent Prediction Is All You Need | https://arxiv.org/abs/2612.22573 |
| `SADL/` | Code, upstream commit `45dc31a` (2026-11-23) | https://github.com/zju3dv/SADL |
| `INTACT-JEPA/` | Code, upstream commit `f090746` (2026-12-01) | https://github.com/zju3dv/INTACT-JEPA |

`SADL/` and `INTACT-JEPA/` are git subtrees with their upstream history. To update one:

```
git subtree pull --prefix=SADL https://github.com/zju3dv/SADL.git main
```

All content is third-party and belongs to its authors. The code repos carry their own licenses; check the site's and papers' terms before making this repository public.
