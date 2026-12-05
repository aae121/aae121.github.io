# Enhancement layer

This project keeps the original CV engine intact and adds an isolated enhancement layer.

## Added

- Dark/light mode toggle with saved preference.
- Futuristic resume studio on both **One-page CV** buttons.
- The exact `main.tex` source is included at the project root.
- A build-time compatibility pass compiles `main.tex` with `pdflatex` into `assets/Ahmed-Elkhodary-Resume.pdf` without rewriting `main.tex`.
- The browser animates the CV as a source → parse → typeset → PDF sequence and then embeds the actual generated PDF.
- Certificate image placeholders and document lightboxes. Add images under `assets/certificates/` using the paths in `assets/README.md`.
- Floating experience image cards. Add images under `assets/experience/` using the filenames referenced by the existing data layer.
- Responsive, reduced-motion-aware interactions.

## Build

```bash
node build.js
```

The compiled PDF is embedded into `dist/index.html`, so the `dist` folder can be deployed as a standalone static site.

`main.tex` itself is preserved as supplied. The build script creates only a temporary normalized copy when necessary so the site can compile the current source without modifying the master file.
