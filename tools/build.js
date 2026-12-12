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

// ---- deployable static site (dist/site): index.html + link-preview card
// SITE_URL=https://your-site.netlify.app node tools/build.js  → absolute og:image for LinkedIn/WhatsApp previews
const SITE = (process.env.SITE_URL || 'https://karimhfahmy.github.io/egypt_tourist_game').replace(/\/$/, '');
const meta = `<meta name="description" content="A retro adventure across Egypt in Egyptian Arabic and English: battle folklore spirits, heal with taameya, rest with shay at the ahwa, and collect the seven seals of Ra.">
<meta property="og:type" content="website">
<meta property="og:title" content="The Seals of Al-Mahrousa | أختام المحروسة">
<meta property="og:description" content="A retro adventure across Egypt. Battle folklore spirits, heal with taameya, and collect the seven seals of Ra.">
${SITE ? `<meta property="og:url" content="${SITE}/">\n<meta property="og:image" content="${SITE}/og.jpg">` : '<meta property="og:image" content="og.jpg">'}
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0d0a1a">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" sizes="192x192" href="icons/icon-192.png">
<link rel="apple-touch-icon" href="icons/icon-180.png">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="المحروسة">`;
// installable app: register the offline service worker (site build only, so local dev never caches stale files)
const swReg = `<script>if ('serviceWorker' in navigator && location.protocol.startsWith('http')) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));</script>`;
fs.mkdirSync(path.join(root, 'dist/site'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist/site/index.html'), standalone.replace('<title>أختام المحروسة</title>', '<title>أختام المحروسة | The Seals of Al-Mahrousa</title>\n' + meta).replace('</body>', swReg + '\n</body>'));
fs.copyFileSync(path.join(root, 'media/og.jpg'), path.join(root, 'dist/site/og.jpg'));
fs.copyFileSync(path.join(root, 'manifest.webmanifest'), path.join(root, 'dist/site/manifest.webmanifest'));
fs.copyFileSync(path.join(root, 'sw.js'), path.join(root, 'dist/site/sw.js'));
fs.mkdirSync(path.join(root, 'dist/site/icons'), { recursive: true });
for (const f of fs.readdirSync(path.join(root, 'icons'))) fs.copyFileSync(path.join(root, 'icons', f), path.join(root, 'dist/site/icons', f));

// ---- docs/: the live GitHub Pages site (served from main → /docs)
for (const f of ['index.html', 'og.jpg', 'manifest.webmanifest', 'sw.js']) fs.copyFileSync(path.join(root, 'dist/site', f), path.join(root, 'docs', f));
fs.mkdirSync(path.join(root, 'docs/icons'), { recursive: true });
for (const f of fs.readdirSync(path.join(root, 'icons'))) fs.copyFileSync(path.join(root, 'icons', f), path.join(root, 'docs/icons', f));
fs.writeFileSync(path.join(root, 'docs/.nojekyll'), '');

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
