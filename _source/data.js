// 新舊資料檔使用相同格式。網頁讀取與離線更新共用驗證，均不執行回應內容。
const string = value => typeof value === 'string';
const strings = values => Array.isArray(values) && values.every(string);
const pairs = list => list == null || Array.isArray(list) && list.every(p => strings(p) && p.length === 2);
function valid(t) {
  return t && strings([t.id,t.video,t.episode,t.episodeTitle,t.title,t.name,t.byline,t.category,t.text]) &&
    /^sb\d+$/.test(t.id) && /^[\w-]{11}$/.test(t.video) &&
    Number.isSafeInteger(t.at) && t.at >= 0 && Number.isSafeInteger(t.no) && t.no > 0 &&
    strings(t.jobs) && pairs(t.links) && pairs(t.places);
}
export async function readTips(response) {
  if (!response.ok) throw Error('Tips');
  const text = await response.text();
  const rows = JSON.parse(text.replace(/^\s*window\.SB_TIPS\s*=\s*/,'').replace(/;\s*$/,''));
  if (!Array.isArray(rows) || !rows.length || !rows.every(valid)) throw Error('Tips');
  return rows;
}
