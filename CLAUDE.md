# 專案說明（給 Claude Code）

- 純靜態網頁，無建置步驟、無相依套件；用瀏覽器開 `index.html` 即可。
- 步法資料在 `js/patterns.js`，引擎在 `js/app.js`；兩者以全域變數溝通（`PATTERNS`、`BASE`），patterns.js 必須先載入。
- 球員一律右手持拍男性。座標系：x 0~6.10（左→右）、y 0~6.70（網→底線），左側＝反手。
- 圖中中文字不要交給生圖模型，一律生無字底圖再用 `tools/label.py` 疊字。
- 內建瀏覽器無法操作 file:// 頁面；驗證可用 Edge headless：
  `msedge --headless=new --screenshot=out.png --window-size=1500,1000 file:///D:/repos/badminton-footwork/index.html#1`
  （headless 不會推進動畫時鐘，要看特定瞬間需在測試副本注入 `loadPattern(i);playing=false;cur=k;t=...`）。
- 一律用繁體中文回覆使用者。

## 快取版本號
改了 js/ 或 css/ 之後，把 index.html 裡 `?v=` 的版本字串改掉（例如日期＋字母），否則看過的人瀏覽器會繼續跑舊程式。

## 高手擊球畫法
步驟加 `overhead:true` = 正手高手擊球（手舉在右肩上方、拍子從腦後經右側揮到前上方）；
`around:true` = 頭頂擊球（右臂繞過頭頂、拍子從左後方經左側揮到左前方，用在反手區）。
hit 座標要放在身體前方（正手放右前、頭頂放左前）。改完要重出該步法影片。
