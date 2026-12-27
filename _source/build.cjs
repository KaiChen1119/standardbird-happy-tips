'use strict';
// 只產生根目錄的網站程式。不讀取瀏覽器儲存空間，也不改寫節目資料。
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const esbuild = require('esbuild');
const outdir = path.resolve(__dirname, '..');
const check = process.argv.includes('--check');
const outputs = new Map();
const options = {
  absWorkingDir: __dirname, outdir, write: false,
  charset: 'utf8', legalComments: 'none', target: ['es2020','safari15.4']
};
function compile(config) {
  for (const file of esbuild.buildSync({...options,...config}).outputFiles) {
    const name = path.basename(file.path);
    const text = file.text.replace(/\r\n/g, '\n');
    outputs.set(name, name.endsWith('.css') ? text.trim().replaceAll('}', '}\n') : text);
  }
}
compile({entryPoints: ['app.js','goals.js','sw.js'], bundle: true, minify: true, format: 'iife', lineLimit: 120});
// 保留 Safari 原生日期欄、視窗尺寸等相容規則，只壓縮 CSS 空白。
compile({entryPoints: ['style.css','goals.css'], minifyWhitespace: true});

const read = file => fs.readFileSync(path.join(__dirname,file),'utf8').replace(/\r\n/g,'\n');
const version = read('sw.js').match(/\bversion='(\d+)'/)[1];
let html = read('index.html');
for (const [name, contents] of outputs) {
  if (name === 'sw.js') continue;
  const url = name + '?v=' + version;
  assert(read('sw.js').includes("'"+url+"'"), '離線清單缺少 '+url);
  const ref = '"'+url+'"';
  assert.equal(html.split(ref).length, 2, '請核對入口版本 '+url);
  const sri = crypto.createHash('sha384').update(contents).digest('base64');
  html = html.replace(ref, ref+' integrity="sha384-'+sri+'"');
}
outputs.set('index.html', html);
for (const [name, contents] of outputs) {
  const target = path.join(outdir, name);
  if (check) assert(fs.readFileSync(target).equals(Buffer.from(contents)), name+' 與原始碼不同');
  else fs.writeFileSync(target, contents);
}
console.log(check ? '根目錄六個檔案皆可由原始碼重建。' : '已更新根目錄六個網站檔案。');
