# Ahmed Elkhodary — Interactive CV

A single-page interactive CV. No framework, no template, no build dependencies:
plain HTML/CSS/JS, every diagram drawn in Canvas or SVG at runtime.

## Run it

Open `index.html` directly, or serve the folder:

    npx serve .

## Files

    index.html        structure + SEO/OG meta + JSON-LD Person schema
    styles.css        the whole visual system (tokens at the top)
    js/data.js        ALL content — the single source of truth
    js/visuals.js     the six canvas project diagrams + compact SVG motifs
    js/app.js         composition + interaction (cursor, scroll, timeline, map)
    assets/           portrait crops
    build.js          inlines everything into dist/
    dist/index.html   single self-contained file — host it anywhere
    dist/artifact.html the same page, content-only, for Claude Artifacts

## Editing content

Everything factual lives in `js/data.js`. Each résumé bullet carries a `src`
field (`v53` = current résumé, `v36` = earlier one) so any claim on the site
can be traced back to its source. Change the data, re-run `node build.js`.

## Deploy

**GitHub Pages / Netlify / Vercel:** push this folder as-is; `index.html`,
`styles.css`, `js/` and `assets/` are all it needs.

**Anywhere else:** upload `dist/index.html` on its own — images, CSS and JS
are inlined into that one file.

## Notes

- Skills carry no percentage bars by design. Each technology links either to a
  role/project that names it (solid edge) or to the domain of the stack it
  belongs to (dashed edge). Nothing is left dangling, nothing is upgraded into
  a claim the resumes do not make.
- `prefers-reduced-motion` disables the cursor, parallax, and canvas animation
  while keeping every piece of content.
- The experience section shows every role in full - no collapsing.
- The "One-page CV" panel is also the print stylesheet target: Ctrl/Cmd + P
  prints a clean paper résumé.
