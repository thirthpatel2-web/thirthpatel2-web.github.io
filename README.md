# thirthpatel2-web.github.io

My portfolio: **[thirthpatel2-web.github.io](https://thirthpatel2-web.github.io)**

My name is modelled in liquid chrome. As you scroll, its eleven letters and full stop melt into twelve services. Hit one and the failure spreads as heat, following the same links, weights and rules as [Cascade Failure Env](https://github.com/thirthpatel2-web/cascade-failure-env).

| File | What it does |
|---|---|
| `index.html` | The page, the failure rules, the "did the bot do its job?" game and the command line |
| `src/scene.js` | The 3D scene: chrome, melting, lava, sparks. Bundled into `scene.js` with esbuild |
| `src/letters.py`, `src/icons.py` | Turn flat shapes into the inflated 3D models |
| `src/film.js`, `src/cards.js` | Film the scene for my GitHub profile |
| `src/resume.py` | Builds both versions of my résumé as Word files |
| `samples/cafe/` | A sample one-page website for a cafe I made up |

To run it, start `python -m http.server` in this folder. To rebuild the scene: `npm i three esbuild`, then `npx esbuild src/scene.js --bundle --format=esm --minify --outfile=scene.js`.

There is a plain version for devices without 3D, a still version for people who prefer less motion, and every service is a real button that works from a keyboard.

Built with [three.js](https://threejs.org) (MIT). Fonts: Unbounded and Golos Text (SIL Open Font License).
