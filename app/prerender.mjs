import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const SITE = 'https://kevinsibimathew.github.io/';
const { render, data } = await import(pathToFileURL(path.resolve('ssr/entry-server.js')).href);
const man = JSON.parse(fs.readFileSync('dist/.vite/manifest.json', 'utf8'))['src/main.jsx'];
const E = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const css = (man.css || []).map(c => `<link rel="stylesheet" href="/${c}">`).join('');
const pages = [
  ['home', 'index.html', 'Kevin Sibi Mathew · Engineering portfolio', 'Mechanical engineering portfolio of Kevin Sibi Mathew: rover sampling hardware, a cycloidal reduction drive, printed PLA gyroid lattices and nine more projects, 2023–2026.', ''],
  ...data.flag.map(id => { const p = data.projects.find(x => x.id === id); return [id, `projects/${id}.html`, `${p.title} · Kevin Sibi Mathew`, p.lede, `projects/${id}.html`]; }),
  ['404', '404.html', 'Page not found · Kevin Sibi Mathew', 'This page does not exist.', '404.html']
];
for (const [page, file, title, desc, url] of pages) {
  const html = `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${E(title)}</title>
<meta name="description" content="${E(desc)}">
<link rel="canonical" href="${SITE}${url}">
<meta name="theme-color" content="#1b1d22">
<meta property="og:type" content="website">
<meta property="og:title" content="${E(title)}">
<meta property="og:description" content="${E(desc)}">
<meta property="og:url" content="${SITE}${url}">
<meta property="og:image" content="${SITE}assets/share.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/plex-sans-400.woff2" as="font" type="font/woff2" crossorigin>
${css}
<script>document.documentElement.classList.add('js');try{var t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}catch(e){}</script>
<script type="module" src="/${man.file}"></script>
</head>
<body>
<div id="root" data-page="${page}">${render(page)}</div>
</body>
</html>
`;
  fs.mkdirSync(path.dirname('dist/' + file), { recursive: true });
  fs.writeFileSync('dist/' + file, html);
  console.log(file, (html.length / 1024).toFixed(0) + ' KB');
}
