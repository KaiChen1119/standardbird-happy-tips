'use strict';
// 在儲存庫根目錄執行 node _source/security-check.cjs。只讀取網站檔案，不下載資料。
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {join} = require('node:path');
const {createHash} = require('node:crypto');
const root = join(__dirname, '..');
const read = file => fs.readFileSync(join(root, file), 'utf8');
const assets = new Set(('index.html app.js style.css goals.js goals.css sw.js tips.js manifest.webmanifest ' +
  'bird-extra.woff2 bird-heavy.woff2 bird-ui.woff2 burst.svg grain.png mascot.svg logo.jpg mark.webp ' +
  'kai.webp kai-sm.webp wei.webp wei-sm.webp OFL.txt').split(' '));

function checkFiles() {
  const source = ('app.js style.css goals.js goals.css index.html sw.js data.js build.cjs security-check.cjs ' +
    'package.json pnpm-lock.yaml README.md .gitignore assets/font.py assets/grain.cjs assets/media.cjs').split(' ');
  const allowed = new Set([...assets, '.gitattributes', ...source.map(name => '_source/' + name)]);
  const seen = new Set();
  // 先擋下非公開目錄、私人檔案與符號連結。GitHub Actions 於安裝套件前執行。
  function visit(prefix) {
    for (const entry of fs.readdirSync(join(root, prefix), {withFileTypes:true})) {
      const name = prefix + entry.name;
      if (name === '.git') continue;
      if (entry.isDirectory()) {
        if (process.env.GITHUB_ACTIONS !== 'true' && /^_source\/(node_modules|(?:assets\/)?__pycache__)$/.test(name)) continue;
        assert(['_source', '_source/assets', '.github', '.github/workflows'].includes(name), '未核准的目錄 '+name);
        visit(name + '/');
      } else {
        assert(entry.isFile() && (allowed.has(name) || name === '.github/workflows/security.yml'), '未核准的檔案 '+name);
        seen.add(name);
      }
    }
  }
  visit('');
  for (const name of allowed) assert(seen.has(name), '缺少 '+name);
}

function httpsOnly(value, location) {
  assert(/^https:\/\/[^\s\\]+$/i.test(value) && URL.canParse(value), location+' 外連格式錯誤');
  const url = new URL(value);
  assert(!url.username && !url.password, location+' 外連含帳密');
}

function checkPage() {
  const html = read('index.html');
  const policy = "default-src 'none'; base-uri 'none'; form-action 'none'; script-src 'self'; style-src 'self'; " +
    "img-src 'self'; font-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'";
  const head = html.split(/<(?:link|script|body)\b/i)[0];
  assert(head.includes('<meta http-equiv="Content-Security-Policy" content="'+policy+'">'), '請核對 CSP 與載入順序');
  assert(head.includes('<meta name="referrer" content="no-referrer">'), '請保留來源隱私設定');
  const version = read('_source/sw.js').match(/\bversion='(\d+)'/)[1];
  const expected = ['style.css', 'goals.css', 'goals.js', 'app.js'].map(name => {
    const hash = createHash('sha384').update(fs.readFileSync(join(root,name))).digest('base64');
    const tag = name.endsWith('.js') ? '<script defer src=' : '<link rel="stylesheet" href=';
    return tag + '"' + name + '?v=' + version + '" integrity="sha384-' + hash + '">';
  });
  const tags = html.match(/<script\b[^>]*>|<link\b[^>]*\bstylesheet\b[^>]*>/gi) ?? [];
  assert(tags.length === expected.length && tags.every((tag,i) => tag === expected[i]),
    '請核對四個本機程式和樣式的版本、順序及完整性，重新建置後再試');
  assert(!/<script\b/i.test(html.replace(/<script\b[^>]*><\/script>/gi, '')), '請移除內嵌程式');
  assert(html.replace(/ integrity="sha384-[\w+/]{64}"/g, '') === read('_source/index.html'), '首頁與原始碼不符');
  for (const file of ['index.html','app.js','goals.js','burst.svg','mascot.svg']) {
    const text = read(file).replace(/\\\r?\n/g, '');
    assert(!/[\s/]on[\w-]+\s*=/i.test(text), file+' 含內嵌事件');
    if (file !== 'index.html') assert(!/<script\b/i.test(text), file+' 含額外程式標籤');
    if (file.endsWith('.js')) {
      for (const [, url] of text.matchAll(/["']((?:https?:)?\/\/[^'"]+)/gi)) httpsOnly(url, file);
    }
  }
  for (const [, , quoted, bare] of html.matchAll(/\b(?:href|src)\s*=\s*(?:(["'])(.*?)\1|([^\s>]+))/gi)) {
    const value = quoted ?? bare;
    if (!value.startsWith('#') && !assets.has(value.split('?')[0])) httpsOnly(value, 'index.html');
  }
}

async function checkTips() {
  // 明確以 ES 模組載入本機驗證器，兼容 Node 22。節目資料僅交給 readTips 解析。
  const {readTips} = await import('data:text/javascript,' + encodeURIComponent(read('_source/data.js')));
  const tips = await readTips(new Response(read('tips.js'))).catch(() => assert.fail('tips.js 資料格式錯誤'));
  const fields = new Set('id no video at episode episodeTitle name byline jobs category title text links places'.split(' '));
  const ids = new Set(), numbers = new Set();
  const filled = value => value.trim().length > 0;
  for (const tip of tips) {
    const {id, no, jobs, category, text} = tip;
    const links = tip.links ?? [], places = tip.places ?? [];
    assert(Object.keys(tip).every(key => fields.has(key)), id+' 含非公開欄位');
    assert(!ids.has(id) && !numbers.has(no) && id === 'sb'+no, id+' 編號重複或不符');
    ids.add(id);
    numbers.add(no);
    assert(jobs.length && [tip.episode, tip.episodeTitle, tip.name, tip.byline, category, tip.title, ...jobs].every(filled), id+' 資料不完整');
    assert(category === '書籍' ? text === '' : filled(text), id+' 請核對摘要');
    assert([...links, ...places].every(pair => pair.every(filled)), id+' 連結或地點不完整');
    for (const [, url] of links) httpsOnly(url, id);
  }
  console.log('公開檔案、CSP、程式與樣式完整性、外連及 '+tips.length+' 則 Tips 格式檢查通過。');
}

async function main() {
  checkFiles();
  checkPage();
  await checkTips();
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
