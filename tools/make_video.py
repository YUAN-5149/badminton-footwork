"""每種步法輸出一支教學 MP4 到 videos/<id>.mp4（俯視動畫＋寫實照＋訣竅＋字幕＋配音）。
用法：python tools/make_video.py [pattern_id ...]
需要：node、edge-tts、ffmpeg、Microsoft Edge、Pillow；先跑過 tools/build_audio.py
"""
import base64, io, json, pathlib, shutil, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
FONT, FONTB = r"C:\Windows\Fonts\msjh.ttc", r"C:\Windows\Fonts\msjhbd.ttc"
W, H, FPS, SPD = 1280, 720, 15, 0.6
NAVY, ORANGE = (31, 58, 104), (232, 113, 26)
VOICE, RATE = "zh-TW-HsiaoChenNeural", "-5%"
f = lambda size, bold=False: ImageFont.truetype(FONTB if bold else FONT, size)


def run(cmd, **kw):
    return subprocess.run(cmd, check=True, capture_output=True, **kw)


def patterns():
    return json.loads(run(["node", str(ROOT / "tools" / "dump_steps.js")]).stdout.decode("utf-8"))


def capture(pi, n_steps, tmp):
    """用 headless Edge 跑 index.html 的 captureFrames，回傳 {step: [PIL.Image]}"""
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    inj = ("<script>setTimeout(()=>{const r={};for(let k=0;k<%d;k++) r[k]=captureFrames(%d,k,k,%d,%s);"
           "document.body.innerHTML='<pre id=o>'+JSON.stringify(r)+'</pre>';},300);</script></body>") % (n_steps, pi, FPS, SPD)
    page = ROOT / f"_cap_{pi}.html"
    page.write_text(html.replace("</body>", inj), encoding="utf-8")
    try:
        out = run([EDGE, "--headless=new", "--disable-gpu", f"--user-data-dir={tmp / 'prof'}", "--window-size=760,1000",
                   "--virtual-time-budget=20000", "--dump-dom", page.as_uri()]).stdout.decode("utf-8")
    finally:
        page.unlink(missing_ok=True)
    data = json.loads(out[out.index("<pre id=\"o\">") + 12: out.rindex("</pre>")].replace("&amp;", "&"))
    return {int(k): [Image.open(io.BytesIO(base64.b64decode(u.split(",", 1)[1]))).convert("RGB") for u in v]
            for k, v in data.items()}


def wrap(d, text, font, width):
    lines, line = [], ""
    for ch in text:
        if d.textlength(line + ch, font=font) > width:
            lines.append(line); line = ch
        else:
            line += ch
    return lines + ([line] if line else [])


def tts(text, dst):
    if not dst.exists():
        run(["edge-tts", "--voice", VOICE, f"--rate={RATE}", "--text", text, "--write-media", str(dst)])
    return float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(dst)],
                     text=True).stdout.strip())


def card(title, sub, items, head, color):
    im = Image.new("RGB", (W, H), (244, 246, 250)); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, W, 130), fill=NAVY)
    d.text((60, 30), title, font=f(58, True), fill="white")
    d.text((60, 165), sub, font=f(28), fill=(80, 80, 80))
    d.text((60, 240), head, font=f(36, True), fill=color)
    y = 300
    for it in items:
        for k, ln in enumerate(wrap(d, it, f(30), W - 180)):
            d.text((80 if k == 0 else 112, y), ("• " if k == 0 else "") + ln, font=f(30), fill=(40, 40, 40)); y += 44
        y += 10
    return im


def compose(court, photo, zoom, s, sub, pname):
    im = Image.new("RGB", (W, H), (244, 246, 250)); d = ImageDraw.Draw(im)
    c = court.copy(); c.thumbnail((620, H - 104)); im.paste(c, (14 + (620 - c.width) // 2, 6))
    x0 = 650; pw, ph = W - x0 - 14, 400
    d.rectangle((x0, 0, W, 64), fill=NAVY)
    d.text((x0 + 18, 12), pname, font=f(30, True), fill="white")
    if photo is not None:
        sw, sh = photo.size; cw, ch = sw / zoom, sh / zoom
        cr = photo.crop(((sw - cw) / 2, (sh - ch) / 2, (sw + cw) / 2, (sh + ch) / 2))
        r = max(pw / cr.width, ph / cr.height); cr = cr.resize((int(cr.width * r) + 1, int(cr.height * r) + 1))
        cr = cr.crop(((cr.width - pw) // 2, (cr.height - ph) // 2, (cr.width - pw) // 2 + pw, (cr.height - ph) // 2 + ph))
        im.paste(cr, (x0, 72))
    d.text((x0 + 4, 482), s["label"].replace("↺", "").strip(), font=f(32, True), fill=NAVY)
    y = 530
    if s.get("tip"):
        lines = wrap(d, "訣竅：" + s["tip"], f(24), pw - 30)
        d.rounded_rectangle((x0, y, W - 14, y + 16 + 34 * len(lines)), 10, fill=(255, 246, 216))
        for ln in lines:
            d.text((x0 + 14, y + 8), ln, font=f(24), fill=(70, 50, 0)); y += 34
    # 字幕
    lines = wrap(d, sub, f(26), W - 120)[:2]
    if lines:
        bh = 18 + 38 * len(lines); d.rectangle((0, H - bh, W, H), fill=(0, 0, 0))
        for k, ln in enumerate(lines):
            d.text(((W - d.textlength(ln, font=f(26))) / 2, H - bh + 8 + 38 * k), ln, font=f(26), fill="white")
    return im


def segment(frames, audio, dur, out, tmp):
    """frames(i, n) -> 第 i 幀（共 n 幀）的畫面"""
    fd = tmp / "f"; shutil.rmtree(fd, ignore_errors=True); fd.mkdir()
    n = int(dur * FPS) + 1
    for i in range(n):
        frames(i, n).save(fd / f"{i:05d}.jpg", quality=88)
    a = ["-i", str(audio)] if audio else ["-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono"]
    run(["ffmpeg", "-y", "-framerate", str(FPS), "-i", str(fd / "%05d.jpg"), *a, "-t", f"{n / FPS:.2f}",
         "-af", "apad", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "24", "-r", str(FPS),
         "-c:a", "aac", "-ar", "24000", "-ac", "1", "-b:a", "64k", str(out)])


def build(pi, P, audio_man, tmp):
    print("==", P["id"], P["name"])
    steps = P["steps"]; caps = capture(pi, len(steps), tmp)
    labels = [i for i, s in enumerate(steps) if s.get("label")]
    segs = []
    # 片頭
    intro = card(P["name"], P["desc"], P.get("keys", []), "跑位訣竅", (31, 107, 53))
    a = tmp / f"{P['id']}_intro.mp3"; d = tts(f"{P['name']}。{P['desc']}。跑位訣竅：" + "。".join(P.get("keys", [])) + "。", a)
    segs.append((lambda i, n, im=intro: im, a, d + 0.8))
    for gi, li in enumerate(labels):
        end = labels[gi + 1] if gi + 1 < len(labels) else len(steps)
        anim = [fr for k in range(li, end) for fr in caps[k]]
        s = steps[li]; photo = None
        for k in range(li, -1, -1):
            if steps[k].get("photo"):
                photo = Image.open(ROOT / steps[k]["photo"]).convert("RGB"); break
        am = audio_man.get(P["id"], {}).get(str(li))
        apath, adur = (ROOT / am["file"], am["dur"]) if am else (None, 0)
        sub = am["text"] if am else s.get("desc", "")
        total = max(len(anim) / FPS, adur + 0.6)
        fr = (lambda i, n, anim=anim, s=s, sub=sub, photo=photo:
              compose(anim[min(i, len(anim) - 1)], photo, 1.0 + 0.06 * i / max(1, n - 1), s, sub, P["name"]))
        segs.append((fr, apath, total))
    # 片尾
    outro = card(P["name"], "練習時先慢後快，動作正確再加速", P.get("mistakes", []), "常見錯誤", (179, 38, 30))
    a = tmp / f"{P['id']}_outro.mp3"; d = tts("常見錯誤：" + "。".join(P.get("mistakes", [])) + "。", a)
    segs.append((lambda i, n, im=outro: im, a, d + 1.0))
    parts = []
    for k, (fr, ap, dur) in enumerate(segs):
        o = tmp / f"seg_{k:02d}.mp4"; segment(fr, ap, dur, o, tmp); parts.append(o)
        print("  seg", k, f"{dur:.1f}s")
    lst = tmp / "list.txt"; lst.write_text("".join(f"file '{p.as_posix()}'\n" for p in parts), encoding="utf-8")
    (ROOT / "videos").mkdir(exist_ok=True)
    dst = ROOT / "videos" / f"{P['id']}.mp4"
    run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", "-movflags", "+faststart", str(dst)])
    for p in parts: p.unlink()
    print("  ->", dst, dst.stat().st_size // 1024, "KB")
    return dst


def main():
    pats = patterns(); man = json.loads((ROOT / "audio" / "manifest.json").read_text(encoding="utf-8"))
    want = sys.argv[1:] or [p["id"] for p in pats]
    tmp = pathlib.Path(tempfile.mkdtemp(prefix="bfvid_"))
    for pi, P in enumerate(pats):
        if P["id"] in want:
            build(pi, P, man, tmp)
    vids = {p["id"]: f"videos/{p['id']}.mp4" for p in pats if (ROOT / "videos" / f"{p['id']}.mp4").exists()}
    (ROOT / "js" / "videos.js").write_text("// 自動產生：python tools/make_video.py\nconst VIDEOS = " +
                                          json.dumps(vids, ensure_ascii=False) + ";\n", encoding="utf-8")
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    main()
