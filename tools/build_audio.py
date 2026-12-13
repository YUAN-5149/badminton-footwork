"""為每個有 label 的步驟產生中文配音 audio/<pattern>/<step>.mp3，並寫 js/audio.js。
用法：python tools/build_audio.py      （文字沒變的會沿用快取）
需要：node、edge-tts（pip install -U edge-tts）
"""
import hashlib, json, pathlib, re, subprocess, sys, time

ROOT = pathlib.Path(__file__).resolve().parent.parent
VOICE = "zh-TW-HsiaoChenNeural"
RATE = "-5%"
GAP = 1.5  # 每次請求間隔，避免免費端點限流
NUM = dict(zip("①②③④⑤⑥⑦⑧⑨", "一二三四五六七八九"))


def steps_json():
    out = subprocess.run(["node", str(ROOT / "tools" / "dump_steps.js")], capture_output=True, check=True)
    return json.loads(out.stdout.decode("utf-8"))


def narration(s):
    if s.get("say"):
        return s["say"]
    label = s["label"].replace("↺", "").strip()
    label = re.sub("[①②③④⑤⑥⑦⑧⑨]", lambda m: f"第{NUM[m.group()]}步，", label)
    text = f"{label}。{s.get('desc', '')}。"
    if s.get("tip"):
        text += f"訣竅：{s['tip']}。"
    text = text.replace("（", "，").replace("）", "，").replace("／", "或").replace(" ", "")
    text = re.sub("，+", "，", text)
    return text.replace("，。", "。").replace("。，", "。")


def tts(text, dst):
    for wait in (0, 5, 15, 30):
        time.sleep(wait)
        r = subprocess.run(["edge-tts", "--voice", VOICE, f"--rate={RATE}", "--text", text, "--write-media", str(dst)],
                           capture_output=True)
        if r.returncode == 0 and dst.exists() and dst.stat().st_size > 2000:
            return True
    return False


def duration(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
                       capture_output=True, text=True)
    return round(float(r.stdout.strip()), 2)


def main():
    man_path = ROOT / "audio" / "manifest.json"
    old = json.loads(man_path.read_text(encoding="utf-8")) if man_path.exists() else {}
    man, fails = {}, []
    for P in steps_json():
        d = ROOT / "audio" / P["id"]
        d.mkdir(parents=True, exist_ok=True)
        for i, s in enumerate(P["steps"]):
            if not s.get("label"):
                continue
            text = narration(s)
            h = hashlib.md5((VOICE + RATE + text).encode()).hexdigest()[:10]
            rel = f"audio/{P['id']}/{i}.mp3"
            dst = ROOT / rel
            prev = old.get(P["id"], {}).get(str(i))
            if not (prev and prev["hash"] == h and dst.exists()):
                ok = tts(text, dst)
                time.sleep(GAP)
                print(("OK  " if ok else "FAIL"), rel, text[:30])
                if not ok:
                    fails.append(rel)
                    continue
            man.setdefault(P["id"], {})[str(i)] = {"file": rel, "text": text, "hash": h, "dur": duration(dst)}
    man_path.write_text(json.dumps(man, ensure_ascii=False, indent=1), encoding="utf-8")
    (ROOT / "js" / "audio.js").write_text("// 自動產生：python tools/build_audio.py\nconst AUDIO = " +
                                         json.dumps(man, ensure_ascii=False) + ";\n", encoding="utf-8")
    print("done", sum(len(v) for v in man.values()), "clips;", "FAILED:" if fails else "", *fails)
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
