// Run after npm run build. This is a local overlay for an existing public site.
// node tools/pack-site-update.mjs [--baseline <Git SHA>] [--dry-run | --verify]
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { SITE_ORIGIN, SITE_ROUTES, resolveSiteRoute } from '../site-src/_data/siteRoutes.js';

const { values } = parseArgs({ options: {
  baseline: { type: 'string', default: 'HEAD' }, verify: { type: 'boolean' }, 'dry-run': { type: 'boolean' }
} });
assert(!(values.verify && values['dry-run']), 'Use either --verify or --dry-run');
assert(/^(?:HEAD|[a-f0-9]{7,40})$/iu.test(values.baseline), 'Pass a commit SHA to --baseline');
const root = fs.realpathSync(fileURLToPath(new URL('..', import.meta.url)));
const git = args => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const baseline = git(['rev-parse', '--verify', values.baseline + '^{commit}']).trim();
const sha = data => createHash('sha256').update(data).digest('hex');
const pages = new Map();
for (const [routeId, route] of Object.entries(SITE_ROUTES)) {
  for (const [language, target] of Object.entries(route.locales)) {
    if (target.status !== 'published') continue;
    assert(!pages.has(target.outputPath), 'Duplicate published page: ' + target.outputPath);
    pages.set(target.outputPath, resolveSiteRoute(routeId, language, target.outputPath).canonical);
  }
}

// Never enumerate the repository or package an arbitrary asset tree. Only registered
// pages, referenced assets, and the site's optional legacy bundles are public.
const code = /^(?:css\/[a-z0-9-]+\.css|assets\/(?:js|i18n)\/[a-z0-9-]+\.js)$/iu;
const media = /^(?:(?:assets|products)\/.+\.(?:webp|png|jpe?g|gif|svg|avif|ico|woff2?|ttf|otf|eot|mp4|webm|pdf)|favicon\.ico|apple-touch-icon\.png|og-image\.jpg|robots\.txt)$/iu;
const blocked = /^(?:docs|site-src|tools|ops|node_modules|outputs?|tmp|sources?|originals?|private|backups?|drafts?|internal)$/iu;
const dependencies = new Set();
function include(file) {
  if (dependencies.has(file)) return;
  assert(!/[\\:\x00-\x1f]/u.test(file) && file.split('/').every(part => part && !part.startsWith('.') && !blocked.test(part)), 'Non-public path: ' + file);
  assert((pages.has(file) && file.endsWith('.html')) || file === 'sitemap.xml' || code.test(file) || media.test(file), 'Unregistered file: ' + file);
  const disk = path.resolve(root, file);
  assert(disk.startsWith(root + path.sep) && fs.statSync(disk).isFile() && fs.realpathSync(disk) === disk, 'Missing file or symlink: ' + file);
  dependencies.add(file);
}
for (const file of pages.keys()) include(file);
include('sitemap.xml');
include('robots.txt');
for (const file of [
  'css/alarm-valves.css', 'css/analytics-consent.css', 'css/products.css', 'css/sprinklers.css',
  'assets/js/analytics.js', 'assets/i18n/core-pages.js'
]) {
  if (fs.existsSync(path.join(root, file))) include(file);
}

const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
const locations = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/gu), match => match[1]);
assert.equal(locations.length, pages.size, 'Rebuild the sitemap before packaging');
assert.deepEqual(new Set(locations), new Set(pages.values()), 'Sitemap and route registry differ');

function scanReferences(file, source, add) {
  const base = new URL(file, SITE_ORIGIN + '/');
  function reference(raw) {
    const value = raw.trim().replaceAll('&amp;', '&');
    if (!value || /^(?:#|data:|mailto:|tel:|javascript:|blob:)/iu.test(value)) return;
    const url = new URL(value, base);
    if (url.origin !== SITE_ORIGIN) return;
    let local = decodeURIComponent(url.pathname.slice(1));
    if (!local || local.endsWith('/')) local += 'index.html';
    add(local);
  }
  if (file.endsWith('.html')) {
    for (const [tag] of source.matchAll(/<[a-z][^>]*>/giu)) {
      for (const [, , value] of tag.matchAll(/\s(?:href|src|poster|data-src|data-lightbox|data-full|data-zoom|data-model-image|data-product-url)\s*=\s*(["'])(.*?)\1/giu)) reference(value);
      for (const [, , set] of tag.matchAll(/\s(?:srcset|imagesrcset)\s*=\s*(["'])(.*?)\1/giu)) {
        if (!set.startsWith('data:')) for (const item of set.split(',')) reference(item.trim().split(/\s+/u)[0]);
      }
      if (/^<meta\b[^>]*\b(?:name|property)=["'](?:og:image(?::(?:url|secure_url))?|twitter:image(?::src)?)["']/iu.test(tag)) {
        const image = tag.match(/\bcontent=(["'])(.*?)\1/iu)?.[2];
        if (image) reference(image);
      }
    }
  }
  const styles = file.endsWith('.html') ? source.replace(/<script\b[^>]*>[\s\S]*?<\/script>/giu, '') : source;
  for (const [, , value] of styles.matchAll(/url\(\s*(["']?)(.*?)\1\s*\)/giu)) reference(value);
  for (const [, value] of styles.matchAll(/@import\s+["']([^"']+)["']/giu)) reference(value);
}

// Follow CSS files added by HTML and @import. Fail closed if a link leaves the allowlist.
const files = [];
const required = [];
const baseMedia = new Map();
for (const entry of git(['ls-tree', '-rz', baseline, '--', 'assets', 'products', 'robots.txt', 'favicon.ico', 'apple-touch-icon.png', 'og-image.jpg']).split('\0')) {
  const [meta, file] = entry.split('\t');
  if (file && media.test(file) && meta.startsWith('100')) baseMedia.set(file, meta.split(' ')[2]);
}
for (const file of dependencies) {
  const bytes = fs.readFileSync(path.join(root, file));
  assert(bytes.length > 0, 'Empty public file: ' + file);
  if (/\.(?:html|css)$/u.test(file)) scanReferences(file, bytes.toString('utf8'), include);
  const record = { path: file, bytes: bytes.length, sha256: sha(bytes) };
  // Compare actual bytes with the local baseline tree, including staged and untracked changes.
  const original = baseMedia.get(file);
  const unchanged = original && createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex') === original;
  (unchanged ? required : files).push(record);
}
const sort = (a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0;
files.sort(sort);
required.sort(sort);
const manifest = { baseline, pages: pages.size, mode: 'public-overlay', files, requiredExistingFiles: required };
const summary = { baseline, pages: pages.size, files: files.length, scriptsAndStyles: files.filter(item => code.test(item.path)).length,
  unchangedDependencies: required.length, changedMedia: files.filter(item => media.test(item.path)).length };
if (values['dry-run']) {
  console.log(JSON.stringify(summary, null, 2));
  process.exit(0);
}

const id = 'site-update-' + sha(JSON.stringify(manifest)).slice(0, 12);
const directory = path.join(root, 'outputs', id);
const archive = path.join(directory, id + '.zip');
const report = path.join(directory, 'manifest.json');
if (!values.verify) fs.mkdirSync(directory, { recursive: true });
assert.equal(fs.realpathSync(directory), directory, 'Release directory must stay inside the workspace');
const verify = values.verify || fs.existsSync(archive);
if (verify) {
  assert.equal(fs.realpathSync(archive), archive, 'Expected a regular ZIP under outputs');
  const previous = JSON.parse(fs.readFileSync(report, 'utf8'));
  assert.equal(previous.archiveSha256, sha(fs.readFileSync(archive)), 'Archive digest mismatch');
  assert.deepEqual(previous.manifest, manifest, 'Current public files differ from the packaged files');
}

// Match the established release format. Inspect real bytes after compression and
// keep internal reports outside the ZIP. No network access, upload, or deletion.
const zip = String.raw`
import hashlib, json, os, sys, tempfile, time, zipfile
from pathlib import Path
root, target = map(Path, sys.argv[1:3])
records = json.load(sys.stdin)
def check(value, name):
    if not value: raise ValueError(name)
def validate(data, item):
    check(len(data) == item['bytes'] and hashlib.sha256(data).hexdigest() == item['sha256'], item['path'])
def verify(file):
    with zipfile.ZipFile(file, 'r') as z:
        check(z.namelist() == [item['path'] for item in records], 'ZIP path mismatch')
        for entry, item in zip(z.infolist(), records):
            check(entry.create_system == 3 and entry.external_attr >> 16 == 0o100644, 'Unexpected file permissions')
            validate(z.read(entry), item)  # full read verifies the entry CRC too
if sys.argv[3] == 'verify':
    verify(target)
else:
    check(not target.exists(), 'Refusing to replace an existing archive')
    with tempfile.TemporaryDirectory(dir=target.parent) as tmp:
        staged = Path(tmp) / target.name
        with zipfile.ZipFile(staged, 'x', compression=zipfile.ZIP_DEFLATED, compresslevel=6) as z:
            for item in records:
                source = root / item['path']
                check(source.resolve() == source and source.is_relative_to(root), 'Unsafe path: ' + item['path'])
                data = source.read_bytes()
                validate(data, item)
                entry = zipfile.ZipInfo(item['path'], date_time=time.localtime(source.stat().st_mtime)[:6])
                entry.create_system = 3
                entry.external_attr = 0o100644 << 16
                z.writestr(entry, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=6)
        verify(staged)
        os.rename(staged, target)
`;
execFileSync('python', ['-X', 'utf8', '-I', '-c', zip, root, archive, verify ? 'verify' : 'pack'], {
  cwd: root, input: JSON.stringify(files), encoding: 'utf8'
});
const archiveSha256 = sha(fs.readFileSync(archive));
if (!verify) {
  fs.writeFileSync(report, JSON.stringify({ archiveSha256, manifest }, null, 2) + '\n', { flag: 'wx' });
  fs.writeFileSync(path.join(directory, 'README.md'), [
    '# 官网静态更新包', '',
    '本地校验已通过，尚未部署。压缩包根目录对应网站根目录。',
    '包含 ' + pages.size + ' 个公开页面、站点地图、公开脚本、样式和变动的静态资源。',
    '此包依赖基准版本 ' + baseline + ' 中的 ' + required.length + ' 个未变资源。请核对 manifest.json 中的 requiredExistingFiles，缺失或版本不符时请先补齐。',
    '请在现有公开站点的备份副本上解压 ZIP，保留原有图片和文件，预览核对后再切换。此包不能单独部署到空目录。',
    '仅发布 ZIP 内文件。清单和说明保留在本地。此包不删除旧文件，也不更改服务器配置。',
    '', 'SHA-256 ' + archiveSha256, ''
  ].join('\n'), { flag: 'wx' });
}
console.log(JSON.stringify({ ...summary, archive, archiveSha256, archiveBytes: fs.statSync(archive).size,
  verified: 'exact paths, CRC, SHA-256, regular files with Unix mode 0644' }, null, 2));
