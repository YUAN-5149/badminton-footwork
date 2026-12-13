// 把 js/patterns.js 的資料輸出成 JSON（給 build_audio.py / make_video.py 用）
const fs = require("fs"), path = require("path"), vm = require("vm");
const code = fs.readFileSync(path.join(__dirname, "..", "js", "patterns.js"), "utf8");
const ctx = {};
vm.createContext(ctx);
const PATTERNS = vm.runInContext(code + "\n;PATTERNS", ctx);
process.stdout.write(JSON.stringify(PATTERNS));
