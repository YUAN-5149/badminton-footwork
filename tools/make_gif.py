"""把 gpt 生成的「連續動作分格圖」切成影格，疊上繁中步驟標註，做成循環 GIF。

用法：python tools/make_gif.py fh_net [bh_net ...]
輸入：img/gif/_raw/<id>_*.png（一排 N 格，格間白色細縫；取最新一張）
輸出：img/gif/<id>.gif，並更新 js/gifs.js
格數 = 該步法有標籤的步驟數（含回中心）；每格對應一個步驟。
"""
import json, subprocess, sys, pathlib
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW, OUT = ROOT / "img" / "gif" / "_raw", ROOT / "img" / "gif"
FB, FR = "C:/Windows/Fonts/msjhbd.ttc", "C:/Windows/Fonts/msjh.ttc"
W = 420                     # GIF 寬
HOLD, FADE, FADE_N = 1300, 70, 4   # 每格停留 ms、淡入淡出每張 ms、淡入張數


def patterns():
    out = subprocess.run(["node", str(ROOT / "tools" / "dump_steps.js")], capture_output=True, check=True)
    return {p["id"]: p for p in json.loads(out.stdout.decode("utf-8"))}


def labeled_steps(p):
    return [s for s in p["steps"] if s.get("label")]


def grid(n):
    return (1, n) if n <= 5 else (2, (n + 1) // 2)


def split_panels(im, n):
    rows, cols = grid(n)
    if rows == 1:
        return split_row(im, n)
    w, h = im.size
    g = im.convert("L"); px = g.load()
    mid = [y for y in range(int(h * 0.4), int(h * 0.6)) if all(px[x, y] > 225 for x in range(0, w, max(1, w // 80)))]
    cy = (mid[0] + mid[-1]) // 2 if mid else h // 2
    if not mid: print("  ! 找不到上下分隔，改用等分")
    top, bot = im.crop((0, 0, w, cy - 3)), im.crop((0, cy + 3, w, h))
    return (split_row(top, cols) + split_row(bot, cols))[:n]


def split_row(im, n):
    """找白色縫切格；找不到就等分。"""
    g = im.convert("L"); w, h = g.size; px = g.load()
    ys = range(int(h * 0.05), int(h * 0.95), max(1, h // 60))
    white = [all(px[x, y] > 225 for y in ys) for x in range(w)]
    runs, x = [], 0
    while x < w:
        if white[x]:
            s = x
            while x < w and white[x]: x += 1
            runs.append((s, x))
        else:
            x += 1
    cuts = [0] + [ (a + b) // 2 for a, b in runs if 0 < a and b < w ] + [w]
    boxes = [(cuts[i], cuts[i + 1]) for i in range(len(cuts) - 1) if cuts[i + 1] - cuts[i] > w / n * 0.6]
    if len(boxes) != n:
        print(f"  ! 找到 {len(boxes)} 格（要 {n}），改用等分")
        boxes = [(round(w * i / n), round(w * (i + 1) / n)) for i in range(n)]
    pad = 6
    return [im.crop((a + pad, 0, b - pad, h)) for a, b in boxes]


def wrap(d, text, font, maxw):
    lines, cur = [], ""
    for ch in text:
        if d.textlength(cur + ch, font=font) > maxw and cur:
            lines.append(cur); cur = ch
        else:
            cur += ch
    return lines + ([cur] if cur else [])


def frame(panel, crop, step, i, n, title, nl):
    pw, ph = panel.size
    pic = panel.crop((0, int(ph * crop[0]), pw, int(ph * crop[1])))
    pic = pic.resize((W, round(pic.height * W / pic.width)), Image.LANCZOS)
    lab = step["label"].replace("↺", "").strip()
    desc = step.get("desc", "")
    fT, fL, fD = ImageFont.truetype(FB, 20), ImageFont.truetype(FB, 30), ImageFont.truetype(FR, 21)
    tmp = ImageDraw.Draw(Image.new("RGB", (1, 1)))
    dl = wrap(tmp, desc, fD, W - 32)
    capH = 64 + 30 * nl + 34
    img = Image.new("RGB", (W, 40 + pic.height + capH), "#1F3A68")
    img.paste(pic, (0, 40))
    d = ImageDraw.Draw(img)
    d.text((14, 8), title, font=fT, fill="white")
    d.text((W - 14, 8), f"{i + 1} / {n}", font=fT, fill="#FFD27A", anchor="ra")
    y = 40 + pic.height + 12
    d.text((16, y), lab, font=fL, fill="#FFD27A"); y += 44
    for ln in dl:
        d.text((16, y), ln, font=fD, fill="white"); y += 30
    # 進度點
    for k in range(n):
        cx = W // 2 + (k - (n - 1) / 2) * 22
        d.ellipse((cx - 6, img.height - 22, cx + 6, img.height - 10), fill="#FFD27A" if k == i else "#5E7398")
    return img


def build(pid, P):
    raws = sorted(RAW.glob(f"{pid}_*.png"))
    if not raws:
        print(f"  ! 沒有 {pid} 的分格圖"); return None
    steps = labeled_steps(P[pid]); n = len(steps)
    crop = (0.36, 0.80) if grid(n)[0] == 1 else (0.04, 0.97)
    panels = split_panels(Image.open(raws[-1]).convert("RGB"), n)
    tmp = ImageDraw.Draw(Image.new("RGB", (1, 1))); fD = ImageFont.truetype(FR, 21)
    nl = max(len(wrap(tmp, s.get("desc", ""), fD, W - 32)) for s in steps)
    # 每一格另存成單張（無字），網頁放在球場動畫旁邊、跟著目前步驟同步切換
    fdir = OUT / "frames" / pid; fdir.mkdir(parents=True, exist_ok=True)
    for old in fdir.glob("*.jpg"): old.unlink()
    idx = [k for k, s in enumerate(P[pid]["steps"]) if s.get("label")]
    for k, pn in zip(idx, panels):
        pw, ph = pn.size
        pn.crop((0, int(ph * crop[0]), pw, int(ph * crop[1]))).save(fdir / f"{k}.jpg", quality=88)
    frames = [frame(pn, crop, st, i, n, P[pid]["name"], nl) for i, (pn, st) in enumerate(zip(panels, steps))]
    H = max(f.height for f in frames)
    canvas = []
    for f in frames:
        c = Image.new("RGB", (W, H), "#1F3A68"); c.paste(f, (0, 0)); canvas.append(c)
    seq, durs = [], []
    for i, f in enumerate(canvas):
        nxt = canvas[(i + 1) % len(canvas)]
        seq.append(f); durs.append(HOLD + (500 if i == len(canvas) - 1 else 0))
        for k in range(1, FADE_N + 1):
            seq.append(Image.blend(f, nxt, k / (FADE_N + 1))); durs.append(FADE)
    pal = [s.convert("P", palette=Image.ADAPTIVE, colors=144) for s in seq]
    out = OUT / f"{pid}.gif"
    pal[0].save(out, save_all=True, append_images=pal[1:], duration=durs, loop=0, optimize=True, disposal=1)
    print(f"  -> {out} {out.stat().st_size // 1024} KB, {n} 格")
    return out


def write_js():
    gifs = {}
    for p in sorted(OUT.glob("*.gif")):
        fr = {int(f.stem): f"img/gif/frames/{p.stem}/{f.name}" for f in sorted((OUT / "frames" / p.stem).glob("*.jpg"))}
        gifs[p.stem] = {"gif": f"img/gif/{p.name}", "frames": fr}
    (ROOT / "js" / "gifs.js").write_text("const GIFS = " + json.dumps(gifs, ensure_ascii=False) + ";\n", encoding="utf-8")


if __name__ == "__main__":
    P = patterns()
    ids = sys.argv[1:] or list(P)
    for pid in ids:
        print("==", pid, P[pid]["name"])
        build(pid, P)
    write_js()
