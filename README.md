# 羽球單打步法動畫教室

右手持拍男性球員的羽球單打步法教學：俯視球場動畫＋GPT 寫實分解照＋每步跑位訣竅＋中文語音導覽＋教學影片。

線上版：https://yuan-5149.github.io/badminton-footwork/

## 開啟
直接雙擊 `index.html`（Chrome／Edge）。網址加 `#2` 可直接開第 2 個分頁。

## 結構
```
index.html            頁面骨架
css/style.css         樣式
js/patterns.js        ★ 步法資料（新增／修改步法只改這裡）
js/app.js             動畫引擎（繪製球場、球員、腳印、羽球、步驟同步）
img/                  GPT 生成的無字分格底圖（卡通對照用）
img/real/             GPT 寫實分解照（每步一張，1280px JPG）
audio/                每步中文配音（edge-tts，zh-TW-HsiaoChenNeural）
videos/               每種步法的教學 MP4
js/audio.js、js/videos.js  由工具自動產生，不要手改
illustrations/        疊好繁中標註的成品圖（可單獨列印／分享）
prompts/              生成 img/ 底圖用的英文 prompt；prompts/real/ 是寫實照 prompt
tools/label.py        把 img/ 底圖疊字輸出到 illustrations/
tools/make_real_prompts.py + gen_real.ps1   產生寫實照 prompt、用 ChatGPT 月費 Codex 批次生圖
tools/build_audio.py  依 patterns.js 產生／更新配音（有快取）
tools/make_video.py   輸出教學影片（headless Edge 擷取動畫幀＋Pillow 合成＋ffmpeg）
```

## 新增一種步法
在 `js/patterns.js` 的 `PATTERNS` 陣列加一個物件（範本見頁面下方「➕ 如何新增步法」）。

- 座標單位公尺：`x` 左邊線 0 → 右邊線 6.10；`y` 球網 0 → 底線 6.70。球員背對鏡頭面向球網，左＝反手、右＝正手。
- `face`：0 面向球網、90 面向右、-90 面向左、±180 背對球網（往左轉用負數）。
- 每步可給 `L` / `R`（移動的腳）、`hop`、`jump`、`hit`、`heel`、`timing`、`dur`、`panel`、`extra`。
- 在頁面球場上點一下會複製該點座標，可直接貼進資料。

## 新增分格示意圖
1. 照 `prompts/` 的格式寫英文 prompt（圖中不要文字，只留圓圈數字）。
2. 用 ChatGPT 月費的 Codex 生圖（本機 `draw-gpt` 技能），存到 `img/<代號>.png`。
3. 在 pattern 填 `image`、`box`（內容範圍比例）、`edges`（各格左右邊界比例）。
4. 要出有字成品圖：在 `tools/label.py` 的 `SPECS` / `IMG` 補資料後執行 `python tools/label.py <編號>`（需 Pillow）。

## 修改訣竅後的更新流程
1. 改 `js/patterns.js` 的 `tip` / `keys` / `mistakes`
2. `python tools/build_audio.py`（只重配改過的句子）
3. `python tools/make_video.py [id]`（重出影片）
4. commit & push，GitHub Pages 會自動更新

## 連續動作 GIF
每個步法（六點跑位除外）都有一張由 gpt-6.3 產生的寫實連續動作 GIF，含繁中步驟字卡，在右側欄最上方。製作流程見 CLAUDE.md。
