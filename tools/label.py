"""在 img/ 的 GPT 底圖上疊繁中標題與步驟說明，輸出到 illustrations/。用法：python tools/label.py 1 2 3 4"""
import sys, os
from PIL import Image, ImageDraw, ImageFont

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # 專案根目錄
FONT = r"C:\Windows\Fonts\msjh.ttc"
FONTB = r"C:\Windows\Fonts\msjhbd.ttc"
IMG = {1: "forehand_rear", 2: "backhand_rear", 3: "forehand_net", 4: "six_points"}

SPECS = {
    1: ("01_正手後場五步", "正手後場五步", "右手持拍・移向正手後場（右後角）", [
        ("① 啟動步", "中心小跳啟動\n雙膝微彎"),
        ("② 右腳後撤", "轉身側對球網\n左肩朝網"),
        ("③ 左腳併步", "左腳向右腳靠攏\n持拍手引拍"),
        ("④ 右腳再退", "右腳後退蹬地\n準備起跳"),
        ("⑤ 起跳擊球", "空中換腳擊球\n左腳先落地"),
    ]),
    2: ("02_反手後場五步", "反手後場五步", "右手持拍・移向反手後場（左後角）", [
        ("① 啟動步", "中心小跳啟動\n雙膝微彎"),
        ("② 左腳後撤", "左腳向左後退\n身體轉向反手側"),
        ("③ 右腳交叉", "右腳交叉步\n背部漸轉向網"),
        ("④ 左腳再退", "左腳繼續後退\n深入左後角"),
        ("⑤ 右腳跨步擊球", "右腳跨向左後角\n背對球網反手擊球"),
    ]),
    3: ("03_正手前場上網四步", "正手前場上網四步", "右手持拍・上網至正手網前", [
        ("① 啟動步", "中心小跳啟動\n雙膝微彎"),
        ("② 右腳小步", "右腳向前\n踏出一小步"),
        ("③ 左腳併步", "左腳跟上併步\n重心放低"),
        ("④ 右腳大跨步", "弓箭步擊球\n右腳腳跟先著地"),
    ]),
    4: ("04_單打半場六點跑位", "單打半場六點跑位總圖", "從中心點出發 → 跑到各點擊球 → 立即回到中心點", None),
}
LEGEND4 = [
    ("#E8711A", "前場", "① 反手網前（左前）　② 正手網前（右前）"),
    ("#2E9B3A", "中場", "③ 反手側中場（左）　④ 正手側中場（右）"),
    ("#7B3FA6", "後場", "⑤ 反手後場（左後角）　⑥ 正手後場（右後角）"),
    ("#D62828", "中心", "每跑完一點都回到中心點，再出發下一點"),
]

def centered(d, cx, y, text, font, fill):
    for line in text.split("\n"):
        w = d.textlength(line, font=font)
        d.text((cx - w / 2, y), line, font=font, fill=fill)
        y += font.size * 1.3
    return y

def content_bbox(img):
    g = img.convert("L").point(lambda v: 255 if v < 235 else 0)
    return g.getbbox()

def run(i):
    fname, title, sub, steps = SPECS[i]
    src = os.path.join(BASE, "img", IMG[i] + ".png")
    im = Image.open(src).convert("RGB")
    l, t, r, b = content_bbox(im)
    pad = 16
    im = im.crop((max(0, l - pad), max(0, t - pad), min(im.width, r + pad), min(im.height, b + pad)))
    W, H = im.size
    head = 150
    foot = 190 if steps else 230
    out = Image.new("RGB", (W, head + H + foot), "white")
    out.paste(im, (0, head))
    d = ImageDraw.Draw(out)
    d.rectangle((0, 0, W, 108), fill="#1F3A68")
    ft = ImageFont.truetype(FONTB, 60)
    fs = ImageFont.truetype(FONT, 30)
    d.text((40, 20), title, font=ft, fill="white")
    tw = d.textlength(title, font=ft)
    d.text((40 + tw + 30, 46), sub, font=fs, fill="#CFE0FF")
    y0 = head + H + 10
    if steps:
        n = len(steps)
        fh = ImageFont.truetype(FONTB, 34)
        fb = ImageFont.truetype(FONT, 27)
        colw = W / n
        for k, (h, body) in enumerate(steps):
            cx = colw * k + colw / 2
            d.rounded_rectangle((colw * k + 10, y0, colw * (k + 1) - 10, y0 + 170), 14, fill="#EEF3FA")
            y = centered(d, cx, y0 + 14, h, fh, "#1F3A68")
            centered(d, cx, y + 8, body, fb, "#333333")
    else:
        fl = ImageFont.truetype(FONT, 30)
        flb = ImageFont.truetype(FONTB, 30)
        y = y0
        for col, tag, txt in LEGEND4:
            d.ellipse((50, y + 6, 76, y + 32), fill=col)
            d.text((92, y), tag, font=flb, fill=col)
            d.text((172, y), txt, font=fl, fill="#333333")
            y += 52
    fk = ImageFont.truetype(FONT, 24)
    key = "腳印：橘色＝右腳　青綠色＝左腳　｜球網在左側" if steps else "俯視圖・球網在上方，球員背對鏡頭面向球網"
    d.text((W - d.textlength(key, font=fk) - 30, 116), key, font=fk, fill="#666666")
    dst = os.path.join(BASE, "illustrations", fname + ".png")
    out.save(dst)
    print("saved", dst, out.size)

for a in sys.argv[1:]:
    run(int(a))
