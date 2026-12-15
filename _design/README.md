# Design sources

The Home, case study and resume pages are built from the frames on the
"Portfolio design canvas" (Workbench Blue). `_design` is not deployed
(see `.assetsignore`).

- `frames/*.dc.html`: copies of the canvas frames.
- `build.py`: turns each frame into `<page>/index.html` for `/js/dc-lite.js`,
  maps canvas links to site URLs, and fills "Screen needed" spots with
  screenshots already on the site (see `SHOTS`).
- `prerender.py`: bakes the first render into each page (needs google-chrome).

To update a page: copy the new frame into `frames/`, then run

    python3 _design/build.py && python3 _design/prerender.py

Home (`/`) and Work (`/work/`) are hand-written in `index.html` and `work/index.html` (plain HTML, CSS and a little JS;
images in `img/home/`, exported at 2x from the Figma "Home · Final" frames).

Pages built this way: `/autolog/`, `/design-system/`, `/side-navigation/`,
`/spi/`, `/hanomi/`, `/resume/`. The other pages (`/about/`,
`/delivery-board/`, `/powerplay/`, `/boq/`, `/dpr/`) are still the previous design.
