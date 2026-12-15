import { lstatSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext, Script } from 'node:vm';

export const root = realpathSync(fileURLToPath(new URL('..', import.meta.url)));
const read = file => readFileSync(join(root, file), 'utf8');
const pages = ['index.html', 'technical.html', 'sources.html'];
const failures = [];
const ids = new Map();
const links = [];
let equations = 0;

// The same case-sensitive file list drives both validation and the local build.
function list(folder) {
  if (!lstatSync(join(root, folder)).isDirectory()) throw new Error('Expected site directory: ' + folder);
  return readdirSync(join(root, folder), { withFileTypes: true }).flatMap(entry => {
    const file = folder + '/' + entry.name;
    if (entry.isSymbolicLink()) throw new Error('Unexpected link in site assets: ' + file);
    if (entry.name.startsWith('.') || file === 'assets/figures') return [];
    if (file.toLowerCase().endsWith('.pdf')) throw new Error('Link to a versioned paper on arXiv instead of bundling ' + file);
    return entry.isDirectory() ? list(file) : [file];
  });
}
export const files = new Set([...pages, ...list('assets')]);
const preview = readFileSync(join(root, 'assets/jepa-preview.png'));
if (preview.readUInt32BE(16) !== 1200 || preview.readUInt32BE(20) !== 630) {
  failures.push('Expected a 1200 × 630 preview image.');
}
const versions = new Set([
  '2105.04906v3', '2301.08243v3', '2404.08471v1', '2506.09985v1', '2511.08544v3',
  '2603.19312v3', '2607.26056v2', '2611.21596v1', '2612.22573v1',
]);
const katex = { exports: {} };
runInNewContext(read('assets/vendor/katex/katex.min.js'), { module: katex, exports: katex.exports });

for (const file of pages) {
  if (!lstatSync(join(root, file)).isFile()) throw new Error('Expected HTML file: ' + file);
  const html = read(file).replace(/<!--[\s\S]*?-->/g, '');
  for (const tag of ['og:title','og:description','og:image','twitter:card','twitter:image']) {
    const value = html.match(new RegExp('<meta (?:property|name)="' + tag + '" content="([^"]+)"'))?.[1];
    if (!value) failures.push(file + ': missing ' + tag);
    if (tag.endsWith(':image') && value !== 'https://alexisdpc.github.io/jepa/assets/jepa-preview.png') {
      failures.push(file + ': unexpected preview URL for ' + tag);
    }
  }
  const anchors = new Set();
  ids.set(file, anchors);
  for (const [, , id] of html.matchAll(/\sid\s*=\s*(["'])(.*?)\1/gi)) {
    if (anchors.has(id)) failures.push(file + ': duplicate ID ' + id);
    anchors.add(id);
  }
  for (const [, , url] of html.matchAll(/\s(?:href|src|poster)\s*=\s*(["'])(.*?)\1/gi)) {
    links.push([file, url]);
  }
  for (const [, , refs] of html.matchAll(/\s(?:aria-labelledby|aria-describedby|aria-controls|for)\s*=\s*(["'])(.*?)\1/gi)) {
    for (const ref of refs.trim().split(/\s+/)) {
      if (!anchors.has(ref)) failures.push(file + ': missing element ' + ref);
    }
  }
  for (const [, block, inline] of html.matchAll(/\\\[([\s\S]*?)\\\]|\\\(([\s\S]*?)\\\)/g)) {
    const tex = (block ?? inline).replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
    try {
      katex.exports.renderToString(tex, { displayMode: block !== undefined, strict: 'ignore' });
      equations++;
    } catch (error) {
      failures.push(file + ': ' + error.message);
    }
  }
}

for (const file of files) {
  if (file.endsWith('.js')) new Script(read(file), { filename: file });
  if (file.endsWith('.css')) {
    for (const [, , url] of read(file).matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)/gi)) links.push([file, url]);
  }
}

for (const [file, url] of links) {
  const paper = url.match(/^https:\/\/arxiv\.org\/(?:pdf|abs)\/([^#?]+)/);
  if (paper && !versions.has(paper[1])) failures.push(file + ': check cited paper version ' + url);
  if (/^(?:https?:|mailto:|data:|\/\/)/i.test(url)) continue;
  try {
    // A path prefix catches references that would fail under project hosting.
    const target = new URL(url, 'https://example.invalid/jepa/' + file);
    const path = decodeURIComponent(target.pathname).replace(/^\/jepa\//, '');
    if (!url || /^[/\\]/.test(url) || !files.has(path)) failures.push(file + ': missing or non-relative URL ' + url);
    else if (target.hash && ids.has(path) && !ids.get(path).has(decodeURIComponent(target.hash.slice(1)))) {
      failures.push(file + ': missing anchor ' + url);
    }
  } catch {
    failures.push(file + ': invalid URL ' + url);
  }
}
if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log('Checked %d pages, %d references, %d equations and JavaScript syntax.', pages.length, links.length, equations);
