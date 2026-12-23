# thirthpatel2-web.github.io

My portfolio: **[thirthpatel2-web.github.io](https://thirthpatel2-web.github.io)**

The first thing you see is my ID badge, a real 3D object on a strap. Grab it and throw it at BREAK IT. and the letters scatter. Press FIX IT. and they go back. Below it are eleven projects, three times I was wrong, and where I have worked.

| Where | What it is |
|---|---|
| `badge/` | The main page. Edit `page.html`, `style.css` or `main.js`, then run `python build.py`, which writes `badge/index.html` and the `index.html` in this folder |
| `lab-src/content.py` | The project facts every design shares |
| `chrome/` | The earlier main page: my name in liquid chrome, melting into twelve services. Its scene is `src/scene.js`, bundled into `scene.js` |
| `stage/`, `race/`, `series/`, `title/`, `drive/`, `fire/`, `cursors/`, `hire/` | Other designs of the same portfolio |
| `src/resume.py` | Builds both versions of my résumé as Word files |
| `samples/cafe/` | A sample one-page website for a cafe I made up |

To run it, start `python -m http.server` in this folder. To rebuild the 3D badge: `npm i three esbuild`, then in `badge/` run `npx esbuild main.js --bundle --format=esm --minify --outfile=app.js`.

There is a flat badge for devices without 3D and a still version for people who prefer less motion. Everything works from a keyboard.

Built with [three.js](https://threejs.org) (MIT). Fonts: Archivo and Bodoni Moda (SIL Open Font License). Project pictures made with Gemini.
