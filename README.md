# nikhil-k-u.github.io

Portfolio of Nikhil Kumar, built as a small 3D world.

- **`index.html`** – scroll to walk a robot down a road. It forks into three paths, **AI**, **Security** and **Software**, each with clickable stations for projects, experience and skills, and a beacon at the end with the matching resume and contact.
- **`classic.html`** – a lighter 2D page (`classic.css`, `classic.js`) rendered from the same `world/data.js`. Phones, reduced-motion users, data savers and browsers without WebGL are sent here automatically. Add `?3d=1` to force the 3D world.
- **`stories/`** and **`resumes/`** – a long-form story and a resume for each path.

## Editing content

All text in the 3D world lives in [`world/data.js`](world/data.js). Scene code doesn't need to change to add or edit a stop.

## How it's built

Plain ES modules, no build step, so GitHub Pages serves it as is. [three.js](https://threejs.org) r160 loads from jsDelivr through an import map. Everything 3D (terrain, robot, stations, labels) is built from primitives and canvas textures, so there are no model files to download.

| File | What it does |
| --- | --- |
| `world/main.js` | renderer, scroll-to-position mapping, camera, picking, main loop |
| `world/terrain.js` | road curves, ground, stars, crystals |
| `world/robot.js` | the character and its walk/wave animation |
| `world/stations.js` | stop objects and the signposts at the fork |
| `world/ui.js` | header, path chooser, cards, detail and contact dialogs |

Run locally with any static server, for example `python3 -m http.server`, then open `http://localhost:8000/?3d=1`.

## Extras

- **Dates that update themselves** – [`dates.js`](dates.js) switches the M.Tech dates and resume links when classes start, and keeps the footer year current. Edit both `resumes/` and `resumes/2027/` when a resume changes before 23 Jan 2027, and `resumes/2027/` after it.
- **Guided tour** – the Tour button walks the robot through the highlights in about a minute. Any scroll, key or tap stops it.
- **Day / night** – the sun/moon button switches both pages. The choice is remembered.
- **Analytics** – cookie-free [GoatCounter](https://www.goatcounter.com). Set `GOATCOUNTER_CODE` in `analytics.js` to turn it on.
- **SEO** – Person structured data, canonical URLs, `sitemap.xml` and `robots.txt`.
