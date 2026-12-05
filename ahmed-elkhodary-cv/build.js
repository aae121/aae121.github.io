/* Inlines CSS, JS and images into two single-file builds:
     dist/index.html   - a complete standalone page (host it anywhere)
     dist/artifact.html - content-only, for publishing as an Artifact
   Run: node build.js
*/
const fs = require('fs');
const path = require('path');

const root = __dirname;
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const dataUri = p => 'data:image/jpeg;base64,' + fs.readFileSync(path.join(root, p)).toString('base64');

let html = read('index.html');
const css = read('styles.css');
const js = ['js/data.js', 'js/visuals.js', 'js/app.js'].map(read).join('\n');

// images -> data URIs
['assets/portrait-hero.jpg', 'assets/portrait-plate.jpg', 'assets/portrait-face.jpg'].forEach(p => {
  if (!fs.existsSync(path.join(root, p))) return;
  html = html.split('"' + p + '"').join('"' + dataUri(p) + '"');
});

// css + js inline
html = html.replace('<link rel="stylesheet" href="styles.css">', '<style>\n' + css + '\n</style>');
html = html.replace(/\n *<script src="js\/[a-z]+\.js"><\/script>/g, '');
html = html.replace('</body>', '<script>\n(function(){\n' + js + '\n})();\n</script>\n</body>');

fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist/index.html'), html);

/* ---- artifact build: no doctype/html/head/body wrapper ---- */
const fonts = html.match(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis[^>]*>/)[0];
const style = html.match(/<style>[\s\S]*?<\/style>/)[0];
const body = html.match(/<body>([\s\S]*)<\/body>/)[1];

const artifact =
  '<title>Ahmed Elkhodary</title>\n' +
  '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
  fonts + '\n' +
  style + '\n' +
  body.trim() + '\n';

fs.writeFileSync(path.join(root, 'dist/artifact.html'), artifact);

const kb = f => (fs.statSync(path.join(root, f)).size / 1024).toFixed(0) + ' KB';
console.log('dist/index.html    ' + kb('dist/index.html'));
console.log('dist/artifact.html ' + kb('dist/artifact.html'));
