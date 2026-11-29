#!/usr/bin/env node
// Bundles index.html + css + js into single-file builds:
//   dist/mahrousa.html  — standalone page you can double-click
//   dist/artifact.html  — same game without the <html>/<head>/<body> skeleton (for hosted embeds)
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'css/style.css'), 'utf8');
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
const js = scripts.map(s => `// ---- ${s}\n` + fs.readFileSync(path.join(root, s), 'utf8')).join('\n');
const markup = html.slice(html.indexOf('<!--GAME-MARKUP-START-->'), html.indexOf('<!--GAME-MARKUP-END-->'));
const fonts = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@400;700&family=Cairo:wght@400;600;800&family=Lalezar&display=swap">';
const safeJs = js.replace(/<\/script/gi, '<\\/script');

fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
const standalone = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no">
<title>أختام المحروسة</title>
${fonts}
<style>${css}</style>
</head>
<body>
${markup}
<script>${safeJs}</script>
</body>
</html>
`;
fs.writeFileSync(path.join(root, 'dist/mahrousa.html'), standalone);

const artifact = `<title>أختام المحروسة</title>
${fonts}
<style>${css}
html { direction: rtl; }
</style>
${markup}
<script>${safeJs}</script>
`;
fs.writeFileSync(path.join(root, 'dist/artifact.html'), artifact);
console.log('built dist/mahrousa.html (' + (standalone.length / 1024).toFixed(0) + ' KB) and dist/artifact.html');
