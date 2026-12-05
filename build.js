const fs = require('fs');
const path = require('path');
const cp = require('child_process');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');
const assets = name => path.join(ROOT, 'assets', name);

const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const dataUri = (mime, file) => `data:${mime};base64,${fs.readFileSync(path.join(ROOT, file)).toString('base64')}`;
const write = (p, s) => fs.writeFileSync(path.join(ROOT, p), s, 'utf8');

function ensureDir(p) { fs.mkdirSync(p, { recursive: true }); }

function normalizedLatexSource(source) {
  let s = source;

  // The supplied master source is kept byte-for-byte in main.tex.
  // These are build-only compatibility repairs for its currently malformed
  // macro/list closures; the original file is never rewritten.
  s = s.replace('\\usepackage{fancyhdr}\n', '\\usepackage{fancyhdr}\n\\usepackage{xparse}\n');

  const originalResumeItem = [
    '\\newcommand{\\resumeItem}[2]{',
    '  \\item\\small{',
    '    \\textbf{#1}{: #2 \\vspace{-2pt}}',
    '  }',
    '}'
  ].join('\n');
  const flexibleResumeItem = [
    '\\RenewDocumentCommand{\\resumeItem}{m g}{',
    '  \\item\\small{',
    '    #1\\IfValueT{#2}{: #2}\\vspace{-2pt}',
    '  }',
    '}'
  ].join('\n');
  s = s.replace(originalResumeItem, `${originalResumeItem}\n${flexibleResumeItem}`);

  s = s.replace('\\resumeSubHeadingListEnd\n\\resumeSubHeadingListEnd\n  % \\resumeItemListStart', '\\resumeSubHeadingListEnd\n  % \\resumeItemListStart');
  s = s.replace('% \\resumeItemListEnd\n\\resumeSubHeadingListEnd\n\n\\section{\\textbf{Technical Skills}}', '% \\resumeItemListEnd\n\n\\section{\\textbf{Technical Skills}}');
  s = s.replace('\\resumeItemListEnd\n%-----------PROJECTS-----------', '\\resumeItemListEnd\n\\resumeSubHeadingListEnd\n%-----------PROJECTS-----------');
  s = s.replace('\\resumeItem{\\textbf{\\href{https://www.coursera.org/account/accomplishments/verify/EXJ943U9LVQY}{Google UX Design Professional Certificate}} \\hfill \\textit{May 2022}\n', '\\resumeItem{\\textbf{\\href{https://www.coursera.org/account/accomplishments/verify/EXJ943U9LVQY}{Google UX Design Professional Certificate}} \\hfill \\textit{May 2022}}\n');
  return s;
}

function compileResume() {
  const sourcePath = path.join(ROOT, 'main.tex');
  const outputPath = path.join(ROOT, 'assets', 'Ahmed-Elkhodary-Resume.pdf');
  const buildDir = path.join(ROOT, '.resume-build');
  ensureDir(buildDir);
  if (!fs.existsSync(sourcePath)) return { ok: false, message: 'main.tex missing' };

  const compatSource = normalizedLatexSource(fs.readFileSync(sourcePath, 'utf8'));
  fs.writeFileSync(path.join(buildDir, 'main.tex'), compatSource, 'utf8');
  try {
    cp.execFileSync('pdflatex', ['-interaction=nonstopmode', '-halt-on-error', '-file-line-error', 'main.tex'], {
      cwd: buildDir,
      stdio: 'pipe'
    });
    const built = path.join(buildDir, 'main.pdf');
    if (!fs.existsSync(built)) throw new Error('pdflatex completed without producing main.pdf');
    fs.copyFileSync(built, outputPath);
    return { ok: true, message: 'Compiled main.tex → assets/Ahmed-Elkhodary-Resume.pdf' };
  } catch (err) {
    // Keep the last known-good PDF so the website remains usable even when a
    // user is editing an intermediate / invalid LaTeX source.
    return { ok: false, message: 'pdflatex failed; kept existing PDF artifact' };
  }
}

ensureDir(DIST);
ensureDir(path.join(ROOT, 'assets', 'certificates'));
ensureDir(path.join(ROOT, 'assets', 'experience'));

const resumeBuild = compileResume();
if (resumeBuild.ok) console.log(resumeBuild.message);
else console.warn(resumeBuild.message);

const tex = read('main.tex');
const css = read('styles.css') + '\n\n' + read('enhancements.css') + '\n\n' + read('narrator.css');
const js = [
  'js/data.js',
  'js/visuals.js',
  'js/app.js',
  'js/enhancements.js',
  'js/narrator.js'
].map(read).join('\n\n');

const pdf = dataUri('application/pdf', 'assets/Ahmed-Elkhodary-Resume.pdf');

/* ---- inline every asset so the shareable artifact is self-contained ---- */
function walk(dir, base, out) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, entry.name);
    const rel = base + '/' + entry.name;
    if (entry.isDirectory()) walk(abs, rel, out);
    else out.push(rel);
  }
}
const mime = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const assetMap = {};
const files = [];
walk(path.join(ROOT, 'assets'), 'assets', files);
let mapBytes = 0;
for (const rel of files) {
  const ext = path.extname(rel).toLowerCase();
  if (!mime[ext]) continue;
  if (rel.indexOf('Ahmed-Elkhodary-Resume') !== -1) continue; // pdf handled separately
  const uri = dataUri(mime[ext], rel);
  assetMap[rel] = uri;
  // lowercase-filename alias (code sometimes references the lowercase form)
  const lower = rel.slice(0, rel.lastIndexOf('/') + 1) + path.basename(rel).toLowerCase();
  if (lower !== rel) assetMap[lower] = uri;
  mapBytes += uri.length;
}

const globals =
  'window.__CV_PDF_EMBED__=' + JSON.stringify(pdf) + ';' +
  'window.__CV_TEX_SOURCE__=' + JSON.stringify(tex) + ';' +
  'window.__ASSET_MAP__=' + JSON.stringify(assetMap) + ';';

let html = read('index.html');
// inline every static asset reference in the HTML through the map
html = html.replace(/(src|href)="(assets\/[^"]+)"/g, (m, attr, p) => assetMap[p] ? `${attr}="${assetMap[p]}"` : m);
// Function replacements: a string replacement would expand `$$`, `$&` etc. inside the CSS/JS
// (e.g. app.js's `const $$` collapsed into a duplicate `const $` and broke the whole bundle).
html = html.replace(/<link rel="stylesheet" href="styles\.css">/i, () => '<style data-built="styles.css">' + css + '</style>');
html = html.replace(/\s*<link rel="stylesheet" href="enhancements\.css">/i, '');
html = html.replace(/\s*<link rel="stylesheet" href="narrator\.css">/i, '');
html = html.replace(/\s*<script src="js\/[a-z]+\.js"><\/script>/gi, '');
html = html.replace('</body>', () => '<script data-built="cv-globals">' + globals + '</script>\n<script data-built="cv-bundle">' + js + '</script>\n</body>');

write(path.join('dist', 'index.html'), html);
write(path.join('dist', 'artifact.html'), html);

const kb = Math.round(Buffer.byteLength(html, 'utf8') / 1024);
console.log('Inlined ' + Object.keys(assetMap).length + ' asset refs (~' + Math.round(mapBytes / 1024) + ' KB base64)');
console.log('Built standalone dist/index.html + dist/artifact.html (' + kb + ' KB)');
