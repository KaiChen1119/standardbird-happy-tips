# 標準鳥生活｜快樂 Tips

[開啟網站](https://kaichen1119.github.io/standardbird-happy-tips/) · Standard Goblin Mode

這個目錄放可編輯的原始碼。GitHub Pages 從儲存庫根目錄提供建置好的靜態網站。收藏、目標和日誌只存在瀏覽器，不會隨程式提交。

## 檔案分工

| 檔案 | 用途 |
| --- | --- |
| index.html、style.css | 首頁、海報、行動版捲動區與底部導覽 |
| app.js | 抽卡、翻找、收藏、原檔及地圖連結 |
| goals.js、goals.css | 目標、日期欄、日誌、行事曆提醒與備份 |
| data.js | 網頁和離線更新共用的節目資料檢查 |
| sw.js | 離線資源、更新與圖片備援 |
| build.cjs | 產出網站程式和樣式，自動填入四個 SHA-384 完整性校驗值 |

## 建置

在本目錄使用 Node.js 和 pnpm 執行。平常修改程式只需要 esbuild，版本已鎖定。開發工具不會隨網頁下載。

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm run build
pnpm run check
```

check 會在記憶體重新建置，逐一比對根目錄的六個檔案。預覽時從根目錄開本機 HTTP 伺服器。發行新程式時，同步遞增 sw.js 的 version 及原始碼內對應的 ?v= 版本，確認快取清單涵蓋所有新版資源，再建置並提交來源和產物。

只改節目內容時，更新根目錄的 tips.js 即可。檔案格式沿用 window.SB_TIPS = [...]，實際上只解析 JSON。服務工作程式先使用上次有效的資料，在背景驗證並更新，下一次開啟時使用新資料。

## 視覺素材

網站根目錄已含所有成品。以下工具只供需要重新製作素材時使用。最後一個參數可指定獨立的輸出資料夾。

- `node assets/media.cjs ./preview` 使用 sharp 0.35.5，從根目錄兩張完整角色圖和 logo.jpg 製作手機圖及小標誌。
- `node assets/grain.cjs ./preview` 使用 Node.js 重建紙張顆粒。
- `python assets/font.py ./preview` 使用 Python、fontTools 4.69.1、Node.js 和 Git。保留 3dab71b 這版的歷史，程式會讀取當時的字型及公開卡片，再將 2,020 個字元分成三檔並檢查沒有遺漏或重複。字型授權見 [OFL.txt](../OFL.txt)。

發行前檢查抽卡往返、瀏覽器上一頁、頂底回彈、日期欄、分類、收藏、提醒與日誌。也要確認舊版升級和離線開啟後資料仍然可讀。
