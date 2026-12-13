"""產生寫實照的 GPT prompt 檔到 prompts/real/<id>.txt。用法：python tools/make_real_prompts.py"""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "prompts" / "real"
OUT.mkdir(parents=True, exist_ok=True)

STYLE = (
    "Photorealistic sports photography, shot on a professional DSLR, 70-200mm lens, indoor badminton hall with "
    "green court mat and white lines, soft even arena lighting, shallow depth of field, natural skin texture, "
    "motion realism, landscape 3:2. The subject: one adult East Asian male badminton player, about 25 years old, "
    "short black hair, plain royal-blue t-shirt, black shorts, white socks, white badminton shoes, "
    "holding the racket in his RIGHT hand (right-handed). Plain clothing with no logos. "
    "NO text, no letters, no watermark, no numbers anywhere in the image. "
)
SIDE = "Camera at the sideline, side view, the net is on the LEFT edge of the frame. "

SHOTS = {
    # 正手後場
    "fh_rear_1": SIDE + "He is in the center of the court doing a split-step: a small hop with both feet just leaving the floor, knees bent, weight on the balls of the feet, racket raised in front of the chest, eyes on the incoming shuttle.",
    "fh_rear_2": SIDE + "Forehand rear-court movement: his right foot steps backward toward the back right corner, his body turns sideways so the LEFT shoulder points to the net, racket arm starts to lift behind the head.",
    "fh_rear_3": SIDE + "Chasse step backward: his left foot slides in toward the right foot (feet close together), body still sideways to the net, racket arm cocked behind his head, left arm pointing up at the shuttle.",
    "fh_rear_4": SIDE + "His right foot plants far back near the back line and pushes hard into the floor, knees deeply loaded, body coiled sideways, about to jump; racket cocked behind the head.",
    "fh_rear_5": SIDE + "Jump smash at the peak: airborne, right arm fully extended hitting the shuttle above and slightly in front of his head, legs doing a scissor kick in the air, left leg swinging back about to land first. Shuttle visible at contact.",
    # 反手後場
    "bh_rear_1": SIDE + "He is in the center of the court doing a split-step: a small hop, knees bent, racket raised in front of the chest, ready.",
    "bh_rear_2": "Camera behind and to the left of the player. Backhand rear-court movement: his LEFT foot steps backward toward the back LEFT corner, his upper body rotates to the left (backhand side), racket held in a backhand grip across the chest.",
    "bh_rear_3": "Camera behind and to the left of the player. Cross step: his RIGHT foot crosses over in front of the left foot moving toward the back left corner, his back is beginning to turn toward the net, racket in backhand grip near the left shoulder.",
    "bh_rear_4": "Camera behind and to the left of the player. His left foot steps back again deep into the back left corner, body almost fully turned with his back facing the net, racket arm bent with the elbow raised, ready to swing.",
    "bh_rear_5": "Camera in the back left corner looking at the player. Overhead backhand clear: his RIGHT foot makes a big lunge step into the back left corner, his BACK faces the net, right elbow high and forearm snapping the racket up to hit the shuttle above his right shoulder. Shuttle visible at contact.",
    # 正手上網
    "fh_net_1": SIDE + "Near the middle of the court, a split-step: small hop, knees bent, racket up in front, leaning slightly forward toward the net.",
    "fh_net_2": SIDE + "His right foot takes a small quick step forward toward the net, body low, racket held forward.",
    "fh_net_3": SIDE + "Chasse step forward: his left foot slides in right behind the right foot, body low and leaning toward the net, racket reaching forward.",
    "fh_net_4": SIDE + "Deep forehand net lunge right at the net: right foot far forward landing HEEL FIRST (toes slightly raised), right knee bent directly above the ankle, left leg extended straight behind with the foot dragging, right arm reaching forward with the racket just under the net tape tapping a net shot, left arm extended back for balance. Shuttle visible near the net tape.",
    # 反手網前（啟動步沿用 fh_net_1）
    "bh_net_2": "Camera at the LEFT sideline near the net, the net is on the LEFT edge of the frame. Moving to the backhand front-left corner: his RIGHT foot takes a small quick step forward-left, crossing in front of his left foot, body low, racket already switched to a backhand grip and raised in front of the chest with the racket head up.",
    "bh_net_3": "Camera at the LEFT sideline near the net, the net is on the LEFT edge of the frame. Chasse step toward the backhand net corner: his LEFT foot slides in right behind the right foot, body low and leaning toward the net, right arm reaching forward across the body in a backhand grip, racket head up.",
    "bh_net_4": "Camera at the LEFT sideline near the net, the net is on the LEFT edge of the frame. Deep backhand net lunge at the front-left corner: RIGHT foot far forward landing HEEL FIRST, right knee bent above the ankle, left leg extended straight behind, right arm reaching across his body in a BACKHAND grip, racket face just below the net tape gently pushing a net shot. Shuttle visible near the tape.",
    # 正手中場（啟動步沿用 fh_rear_1）
    "fh_mid_2": "Camera behind the player from the back of the court, the net is in the background. Forehand mid-court movement to the RIGHT sideline: his RIGHT foot takes a small step to the right, body turning slightly right, racket held in front at chest height, knees bent.",
    "fh_mid_3": "Camera behind the player from the back of the court, the net is in the background. Side chasse to the RIGHT: his LEFT foot slides in toward the right foot, body low and wide, racket in front on the right side ready to drive.",
    "fh_mid_4": "Camera behind the player from the back of the court, the net is in the background. Wide forehand side lunge to the RIGHT sideline: RIGHT foot far out to the right landing heel first with the toes pointing to the right, right knee bent above the ankle, left leg extended straight, right arm reaching out to the right hitting a flat forehand drive at shoulder height. Shuttle visible at contact.",
    # 反手中場（啟動步沿用 fh_rear_1）
    "bh_mid_2": "Camera behind the player from the back of the court, the net is in the background. Backhand mid-court movement to the LEFT sideline: his LEFT foot takes a small step to the left, hips turning left, racket switched to a backhand grip and held in front of the chest, knees bent.",
    "bh_mid_3": "Use the reference photo as the pose guide: SAME player, SAME backhand lunge body pose and SAME arm (racket in his RIGHT hand reaching across his body in a backhand grip), but now in MID-COURT: camera at the LEFT sideline at mid-court, the net is far away in the background on the LEFT, he is lunging wide toward the left sideline, RIGHT foot forward landing heel first, left leg extended straight behind, hitting a flat backhand drive at CHEST height (racket roughly level, not up at the net tape). Shuttle visible at contact.",
    # 正手網前撲球（啟動步沿用 fh_net_1、第二步沿用 fh_net_2）
    "fh_kill_3": SIDE + "Rushing toward the net for a net kill: his left foot quickly closes in behind the right foot (chasse), body leaning forward, racket raised HIGH in front above head height with the racket head up, eyes on a shuttle floating just above the net tape.",
    "fh_kill_4": SIDE + "Forehand net kill: explosive forward lunge-jump with the right foot landing close to the net, racket high above the net tape making a short sharp downward tap, hitting the shuttle steeply down just over the net, the racket NOT touching the net. Shuttle visible just above the tape.",
    # 反手網前撲球（沿用 fh_net_1、bh_net_2）
    "bh_kill_3": "Use the reference photo as the guide for the SAME player, SAME camera (LEFT sideline near the net, net on the LEFT edge of the frame) and SAME backhand arm (racket in his RIGHT hand, arm across his body). Now he is rushing to the net for a backhand net kill: his left foot closes in behind the right foot (chasse), body leaning forward, racket held HIGH above head height in front of his face in a backhand grip, racket head up, eyes on a shuttle floating just above the net tape.",
    "bh_kill_4": "Use the reference photo as the guide for the SAME player, SAME camera (LEFT sideline near the net, net on the LEFT edge of the frame) and SAME backhand arm (racket in his RIGHT hand reaching across his body, backhand grip). Now a backhand NET KILL: explosive forward lunge with the RIGHT foot close to the net, racket HIGH ABOVE the net tape making a short sharp downward tap, shuttle just above the tape being hit steeply down, the racket not touching the net.",
    # 後場殺球上網（沿用 fh_rear_1~3、fh_rear_5、fh_kill_3、fh_kill_4）
    "smash_net_5": "Camera at the RIGHT sideline at mid-court, side view, the net is on the LEFT side of the frame in the distance. Right after landing from a jump smash, the player immediately rushes forward toward the net: his RIGHT foot drives a big step forward toward the net, body leaning forward, racket already raised in front at head height ready for a net kill, left foot pushing off behind. Dynamic, urgent motion.",
    # 反手後場頭頂殺球上網（沿用 fh_rear_1、smash_net_5、bh_kill_3、bh_kill_4）
    "bh_smash_2": "Use the reference photo for the SAME player. Camera in front of the player from across the net (we see his face). He is moving back toward HIS LEFT rear corner (the RIGHT side of the image, going away from camera) to play an around-the-head overhead: body turned sideways, his RIGHT foot stepping back, racket in his RIGHT hand raised up behind his head, his LEFT arm raised pointing up at the incoming shuttle.",
    "bh_smash_4": "Use the reference photo for the SAME player. Camera directly BEHIND the player, the net in the background. A RIGHT-HANDED player doing an AROUND-THE-HEAD jump smash on his backhand side: he is in the air, his RIGHT arm (on the RIGHT side of the image) is bent OVER THE TOP OF HIS HEAD so the racket reaches across to the LEFT side of the image, hitting the shuttle high above his LEFT shoulder. His upper body bends strongly toward the left side of the image. His LEFT arm (left side of the image) is pulled down by his side. Shuttle at contact above the left shoulder.",
    # 六點
    "six_1": "Camera from the front-left corner of the court. Backhand net shot at the front LEFT corner: right foot lunging forward toward the left side of the net, racket in backhand grip reaching across the body, shuttle just below the net tape.",
    "six_2": "Camera from the front-right corner of the court. Forehand net shot at the front RIGHT corner: right foot lunging forward, heel landing first, racket reaching forward on the forehand side near the net tape.",
    "six_3": "Camera at the left sideline. Backhand mid-court defense on the LEFT side: wide side lunge with the right foot stepping across to the left, racket in backhand grip blocking a smash at waist height.",
    "six_4": "Camera at the right sideline. Forehand mid-court defense on the RIGHT side: wide side lunge with the right foot to the right, racket on the forehand side driving the shuttle at waist height.",
    "six_5": "Camera in the back left corner. Overhead backhand in the rear LEFT corner: his back faces the net, right foot lunging into the corner, right elbow high, hitting the shuttle above his right shoulder.",
    "six_6": SIDE + "Jump smash in the rear RIGHT (forehand) corner: airborne, right arm fully extended hitting the shuttle overhead, scissor kick, sideways body.",
}

REF_NOTE = ("Use the attached reference image only for the player's appearance (same face, hair and outfit) "
            "and the photographic style; the pose and camera angle must follow this description. ")

for k, v in SHOTS.items():
    (OUT / f"{k}.txt").write_text(STYLE + REF_NOTE * (k != "fh_rear_1") + v, encoding="utf-8")
print(len(SHOTS), "prompts ->", OUT)
