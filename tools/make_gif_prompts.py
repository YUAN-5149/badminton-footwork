"""產生「連續動作分格圖」的 gpt 提示詞 → prompts/gif/<id>.txt
每張圖 = 一個步法的所有步驟（含回中心），同一位球員、鏡頭固定，像從影片抽出的影格。
格數 ≤5 排一列；6 格以上排 2 列。make_gif.py 再切格做成 GIF。
"""
import pathlib

OUT = pathlib.Path(__file__).resolve().parent.parent / "prompts" / "gif"
OUT.mkdir(parents=True, exist_ok=True)

PLAYER = ("The same player in every panel: one adult East Asian man about 25, short black hair, royal-blue short-sleeve "
          "T-shirt, black shorts, white socks and white badminton shoes. He is RIGHT-HANDED: the racket is ALWAYS in his "
          "RIGHT hand. Full body always visible, feet clearly visible on the floor.")

SIDE_L = ("Camera at the sideline, side view, the net is on the LEFT edge of every panel; the player faces the net (left) "
          "with his chest opened slightly toward the camera, so his racket arm (right arm) is on the net side of his body.")
BACK = ("Camera directly BEHIND the player at the back of the court, the net in the background of every panel. "
        "Seen from behind, his RIGHT arm and racket are on the RIGHT side of the image.")
BH_SIDE = ("Camera at the LEFT sideline near the net, side view, the net is on the LEFT edge of every panel. "
           "Backhand shots: the racket is in his RIGHT hand and the right arm reaches ACROSS his body toward the net in a backhand grip.")


def header(n, cam):
    if n <= 5:
        layout = (f"A single horizontal strip of EXACTLY {n} equal-width vertical panels in one row, "
                  "separated by thin pure-white vertical gaps.")
    else:
        c = (n + 1) // 2
        layout = (f"A grid of EXACTLY 2 rows x {c} columns = {n} equal panels, separated by thin pure-white gaps "
                  "(horizontal and vertical). Read left-to-right, top row first.")
    return (f"Photorealistic sports photography contact sheet. {layout} NO text, NO numbers, NO arrows, NO labels anywhere.\n\n"
            f"The {n} panels are consecutive frames of ONE continuous movement, like frames pulled from a video: the camera "
            "is LOCKED and identical in every panel (same position, same zoom, same background), only the player moves. "
            f"{cam} Indoor badminton hall, green court mat, white lines, soft even arena lighting.\n\n{PLAYER}\n\n")


SPLIT = "ready position, split-step landing, feet shoulder-width apart, knees bent, racket held up in front of the chest."

G = {
  "fh_rear": (SIDE_L, [
    SPLIT + " He stands at mid-court.",
    "his RIGHT foot steps back and to the right (away from the net), body turning sideways with the LEFT shoulder toward the net.",
    "his LEFT foot slides back next to the right foot (chasse), racket raised behind the head, left arm pointing up at the shuttle.",
    "his RIGHT foot takes another big step back, knees bent, loading to jump, racket cocked behind the head.",
    "jumping in the air at the highest point, hitting an overhead forehand ABOVE his right shoulder, scissor kick, shuttle at contact.",
    "landing on the LEFT foot, then pushing off to move forward back toward mid-court, racket up in front.",
  ]),
  "bh_rear": ("Camera behind the BACK LINE of the court looking toward the net, the net in the background. The player starts in "
              "the middle with his back to the camera and moves back toward HIS LEFT rear corner, which is on the LEFT side "
              "of the image, coming closer to the camera.", [
    SPLIT + " He stands in the middle of the court, back to the camera, racket in his RIGHT hand on the RIGHT side of the image.",
    "his LEFT foot steps back toward the left rear corner (left side of the image), body starting to turn to his left, racket switched to a backhand grip in front of his chest.",
    "his RIGHT foot crosses behind, body turned so he now faces the LEFT side of the image, closer to the camera.",
    "his LEFT foot steps back again, now almost FACING THE CAMERA (back to the net), right arm drawn in across his chest with the elbow pointing up.",
    "his RIGHT foot lands far back in the left rear corner, he FACES THE CAMERA with his back to the net. Because he faces the camera, "
    "the racket in his RIGHT hand is on the LEFT side of the image: his right arm swings UP high above his right shoulder with the "
    "back of the hand leading (backhand clear), shuttle at contact above the racket. His empty LEFT hand is on the RIGHT side of the image, low.",
    "pushing off the right foot and turning around to face the net again (back to the camera), moving back toward the middle.",
  ]),
  "fh_mid": (BACK, [
    SPLIT + " He stands in the middle of the court.",
    "his RIGHT foot takes a small step to the right (right side of the image), racket in front at chest height.",
    "his LEFT foot slides toward the right foot (side chasse), body low and wide, racket ready on the right.",
    "wide side lunge to the RIGHT: right foot far out to the right, heel first, left leg straight, right arm reaching right hitting a flat forehand drive at shoulder height, shuttle at contact.",
    "pushing off the right foot, side-stepping back toward the middle, racket in front.",
  ]),
  "bh_mid": (BH_SIDE.replace("near the net", "at mid-court").replace("the net is on the LEFT edge of every panel", "the net is far in the background on the LEFT"), [
    SPLIT + " He stands in the middle of the court.",
    "his LEFT foot steps toward his left, hips turning, racket switched to a backhand grip across his chest.",
    "his RIGHT foot crosses over and lunges wide to his left, heel first, left leg straight, right arm reaching across his body hitting a flat BACKHAND drive at chest height, shuttle at contact.",
    "pushing off the right foot back toward the middle, racket in front.",
  ]),
  "bh_net": (BH_SIDE, [
    SPLIT + " He stands at mid-court, a few meters from the net.",
    "his RIGHT foot takes a small step forward crossing in front of his left foot, racket switched to a backhand grip, racket head up.",
    "his LEFT foot slides in behind the right foot (chasse), body low, leaning toward the net.",
    "deep backhand net lunge: RIGHT foot far forward landing heel first, left leg straight behind, right arm reaching across his body, racket face just below the net tape playing a gentle net shot.",
    "pushing back off the right heel, moving back toward mid-court, racket up in front.",
  ]),
  "fh_kill": (SIDE_L, [
    SPLIT + " He stands at mid-court.",
    "his RIGHT foot takes a quick step toward the net, racket raised HIGH above head height.",
    "his LEFT foot closes in behind the right foot, body leaning forward, racket still high, eyes on a shuttle just above the net tape.",
    "explosive lunge with the right foot close to the net, racket HIGH ABOVE the net tape tapping the shuttle steeply down (net kill), racket not touching the net.",
    "pulling the racket back and pushing off to move back toward mid-court.",
  ]),
  "bh_kill": (BH_SIDE, [
    SPLIT + " He stands at mid-court, a few meters from the net.",
    "his RIGHT foot crosses forward, racket switched to backhand grip and raised HIGH in front of his face.",
    "his LEFT foot closes in behind, body leaning forward, racket held high, eyes on a shuttle just above the net tape.",
    "explosive lunge with the RIGHT foot close to the net, backhand net kill: racket HIGH ABOVE the net tape tapping the shuttle steeply down.",
    "pulling the racket back and pushing off to move back toward mid-court.",
  ]),
  "smash_net": (SIDE_L, [
    SPLIT + " He stands at mid-court.",
    "his RIGHT foot steps back, body turning sideways, left shoulder toward the net.",
    "his LEFT foot slides back next to the right foot, racket cocked behind the head, left arm pointing up.",
    "jump smash in the air, hitting steeply DOWN from above his right shoulder, body driving forward toward the net.",
    "landed on the left foot, his RIGHT foot immediately drives a big step FORWARD toward the net, racket raised in front.",
    "his LEFT foot closes in behind, body leaning forward, racket held high near the net.",
    "explosive lunge with the right foot close to the net, net kill above the tape, racket not touching the net.",
    "pulling the racket back and moving back toward mid-court.",
  ]),
  "bh_smash_net": (BACK, [
    SPLIT + " He stands in the middle of the court.",
    "his RIGHT foot steps back toward his LEFT rear corner (left side of the image, toward the camera), body turning sideways, racket raised behind the head.",
    "his LEFT foot slides back next to the right foot. The racket is STILL in his RIGHT hand on the RIGHT side of the image, cocked behind his head; his empty LEFT arm (on the LEFT side of the image) points up at the shuttle.",
    "AROUND-THE-HEAD jump smash: in the air, his RIGHT arm bent OVER THE TOP OF HIS HEAD reaching to the LEFT side of the image, hitting the shuttle above his LEFT shoulder, upper body bending to the left.",
    "landed, his RIGHT foot drives a big step forward toward the LEFT front corner (toward the net, left side), racket switched to backhand grip and raised.",
    "his LEFT foot closes in behind, body leaning forward toward the left front corner, racket held high.",
    "lunging with the RIGHT foot to the LEFT front corner close to the net (he is on the LEFT side of the image), backhand net kill above the tape: "
    "his RIGHT arm crosses in front of his body and the racket reaches toward the LEFT side of the image; his empty left hand trails back to the right.",
    "pulling back and moving back toward the middle of the court.",
  ]),
}

for pid, (cam, frames) in G.items():
    body = header(len(frames), cam) + "\n".join(f"Panel {i + 1}: {t}" for i, t in enumerate(frames)) + "\n"
    (OUT / f"{pid}.txt").write_text(body, encoding="utf-8")
print(len(G), "prompts ->", OUT)
