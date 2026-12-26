# sathishudhaya.com

Sathish Udhayakumar's portfolio. Plain HTML, no framework and no build step. Cloudflare serves the files as they are.

- `index.html` is Home. Each case study has its own folder, for example `autolog/` (write-up) and `autolog/screens/` (screens).
- `js/site.*.js` is the one script for every page: theme, sounds, card videos, clock, email copy, tabs and picture zoom.
- `media/` has pictures and videos, `fonts/` has the fonts. File names carry a short code from their content, so browsers can keep them for a year. Give a changed file a new name.
- `_redirects` forwards links from the old site. SPI Service forwards to Home until its case study is ready.
- Light or dark is saved in the visitor's browser. A picture or video with a dark version names it in `data-dark`.
