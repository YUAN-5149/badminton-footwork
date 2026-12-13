# 專案說明（給 Claude Code）

- 純靜態網頁，無建置步驟、無相依套件；用瀏覽器開 `index.html` 即可。
- 步法資料在 `js/patterns.js`，引擎在 `js/app.js`；兩者以全域變數溝通（`PATTERNS`、`BASE`），patterns.js 必須先載入。
- 球員一律右手持拍男性。座標系：x 0~6.10（左→右）、y 0~6.70（網→底線），左側＝反手。
- 圖中中文字不要交給生圖模型，一律生無字底圖再用 `tools/label.py` 疊字。
- 內建瀏覽器無法操作 file:// 頁面；驗證可用 Edge headless：
  `msedge --headless=new --screenshot=out.png --window-size=1500,1000 file:///D:/repos/badminton-footwork/index.html#1`
  （headless 不會推進動畫時鐘，要看特定瞬間需在測試副本注入 `loadPattern(i);playing=false;cur=k;t=...`）。
- 一律用繁體中文回覆使用者。
