/* =====================================================================
   步法資料（要擴充就改這裡）
   ---------------------------------------------------------------------
   每個 pattern：
     id / name / desc       代號、分頁名稱、說明
     keys / mistakes        「跑位訣竅」卡片：要點、常見錯誤（字串陣列）
     image/box/edges        卡通分格示意圖（可省略）
     start                  起始站位 { L, R, face }
     steps[]                步驟；有 label 的才會列在清單、配音、配照片
       label / desc / tip   標題、動作說明、💡訣竅
       photo                寫實照路徑（img/real/xxx.jpg）
       say                  配音稿（省略則自動用 標題＋說明＋訣竅）
       L / R / face / hop / jump / hit / heel / timing / dur / panel / extra / target
   改完文字後重跑 `python tools/build_audio.py` 產生配音（只會補新的或改過的）。
   ===================================================================== */
const BASE = { L:[2.8,3.5], R:[3.3,3.5], face:0 };
const RECOVER = (desc, tip) => ({ label:"↺ 回中心", desc: desc || "回到中心點，面向球網準備下一拍",
  tip: tip || "擊球後立刻回位，不要停在原地看球", L:BASE.L, R:BASE.R, face:0, extra:true, dur:1.2 });

const PATTERNS = [
  {
    id:"fh_rear", name:"正手後場五步",
    desc:"從中心移動到正手後場（右後角），起跳擊高遠球／殺球，空中換腳左腳落地。",
    keys:[
      "第一步就轉成側身（左肩對網），全程側身移動，不要正面倒退跑",
      "併步時左腳「追」右腳，不交叉，重心起伏小",
      "最後一步要退到球的後方，讓球落在身體前上方",
      "最高點擊球，空中轉體換腳，左腳落地後立刻回位",
    ],
    mistakes:[
      "正面倒退跑：容易後仰、跌倒，也來不及引拍",
      "退位不夠：球跑到頭頂後方，只能勉強挑球",
      "落地後站著看球：下一拍一定慢半拍",
    ],
    image:"img/forehand_rear.png", box:[0.003,0.1647,0.9976,0.8417],
    edges:[0.003,0.202,0.40,0.597,0.795,0.9976],
    start:BASE,
    steps:[
      { label:"① 啟動步", desc:"中心小跳啟動（分腿墊步），雙膝微彎", photo:"img/real/fh_rear_1.jpg",
        tip:"對手擊球的瞬間小跳，前腳掌著地、雙腳略寬於肩，才能第一時間往任何方向爆發",
        hop:true, L:[2.72,3.5], R:[3.38,3.5], panel:0 },
      { label:"② 右腳後撤", desc:"右腳往右後方退，轉身側對球網（左肩朝網）", photo:"img/real/fh_rear_2.jpg",
        tip:"撤步的同時轉髖、轉肩，第一步就把身體轉成側身",
        R:[3.95,4.2], face:70, panel:1 },
      { label:"③ 左腳併步", desc:"左腳向右腳靠攏（併步），持拍手引拍", photo:"img/real/fh_rear_3.jpg",
        tip:"左腳追右腳、不交叉；同時舉拍，左手抬起指向來球",
        L:[3.6,4.15], face:75, panel:2 },
      { label:"④ 右腳再退", desc:"右腳再往後退一大步並蹬地，準備起跳", photo:"img/real/fh_rear_4.jpg",
        tip:"寧可多退半步，右腳踩到球的落點後方，膝蓋彎曲蓄力",
        R:[4.55,5.0], face:80, panel:3 },
      { label:"⑤ 起跳擊球", desc:"起跳於最高點擊球，空中換腳，左腳先落地", photo:"img/real/fh_rear_5.jpg",
        tip:"右腳蹬地起跳，在最高點擊球；空中轉體換腳，左腳往後落地緩衝",
        jump:true, hit:[4.85,5.2], L:[4.45,5.5], R:[4.95,4.95], face:30,
        timing:{L:[0.05,0.78], R:[0.15,1]}, dur:1.4, panel:4 },
      RECOVER("左腳落地後右腳蹬回，用併步回到中心", "落地就是回位的第一步，邊回位邊看對手的拍面")
    ]
  },
  {
    id:"bh_rear", name:"反手後場五步",
    desc:"從中心移動到反手後場（左後角），最後一步右腳跨出、背對球網反手擊球。",
    keys:[
      "判斷是反手後場球，第一時間換成反手握拍",
      "右腳交叉步要大，讓背部轉向球網",
      "最後一步一定是右腳跨入角落",
      "以肘為軸、前臂快速旋轉發力；來不及就改繞頭正手",
    ],
    mistakes:[
      "最後一步用左腳：身體方向錯，擊球沒有力量",
      "轉身不足：側對球網用手臂硬打，容易受傷",
      "握拍沒換：拍面打不正、球出不了後場",
    ],
    image:"img/backhand_rear.png", box:[0,0.1977,1,0.8735],
    edges:[0,0.19,0.393,0.585,0.783,1],
    start:BASE,
    steps:[
      { label:"① 啟動步", desc:"中心小跳啟動，雙膝微彎", photo:"img/real/bh_rear_1.jpg",
        tip:"判斷來球往反手後場時，落地瞬間重心就偏向左後方",
        hop:true, L:[2.72,3.5], R:[3.38,3.5], panel:0 },
      { label:"② 左腳後撤", desc:"左腳往左後方退，身體向反手側轉", photo:"img/real/bh_rear_2.jpg",
        tip:"左腳後撤帶動身體左轉，同時換成反手握拍（大拇指頂住拍柄寬面）",
        L:[2.25,4.2], face:-110, panel:1 },
      { label:"③ 右腳交叉", desc:"右腳從左腳旁交叉跨過，背部漸漸轉向球網", photo:"img/real/bh_rear_3.jpg",
        tip:"交叉步要跨大，轉身幅度跟著加大，移動才夠快",
        R:[2.0,4.75], face:-145, panel:2 },
      { label:"④ 左腳再退", desc:"左腳繼續往左後角退", photo:"img/real/bh_rear_4.jpg",
        tip:"這一步用來調整距離，讓球落在右肩上方、略偏前",
        L:[1.55,5.25], face:-165, panel:3 },
      { label:"⑤ 右腳跨步擊球", desc:"右腳大步跨向左後角，背對球網反手擊球", photo:"img/real/bh_rear_5.jpg",
        tip:"背對球網，手肘抬高領先，前臂快速旋轉把球彈出去",
        R:[1.0,5.95], face:-180, hit:[0.7,6.3], dur:1.3, panel:4 },
      RECOVER("右腳蹬地轉身，面向球網回到中心", "轉身回位要快，回到中心前就要看清楚對手的動作")
    ]
  },
  {
    id:"fh_net", name:"正手前場上網四步",
    desc:"從中心上網到正手網前（右前方），最後右腳弓箭步、腳跟先著地。",
    keys:[
      "先伸拍再跨步：拍子永遠比腳先到網前",
      "最後一步腳跟先著地，再滾到全腳掌煞車",
      "膝蓋對準腳尖方向，不超過腳尖、不內扣",
      "左腳在後方拖地穩住身體，擊球後右腳蹬回",
    ],
    mistakes:[
      "腳尖先著地：煞不住車，膝蓋和腳踝容易受傷",
      "膝蓋內扣或超過腳尖：膝蓋負擔過大",
      "只伸手不跨步：擊球點太低，只能挑球",
    ],
    image:"img/forehand_net.png", box:[0.003,0.22,0.9922,0.8087],
    edges:[0.003,0.226,0.4545,0.679,0.9922],
    start:BASE,
    steps:[
      { label:"① 啟動步", desc:"中心小跳啟動，雙膝微彎", photo:"img/real/fh_net_1.jpg",
        tip:"看到對手輕吊、放網的動作，重心前傾，前腳掌準備向前蹬",
        hop:true, L:[2.72,3.5], R:[3.38,3.5], panel:0 },
      { label:"② 右腳小步", desc:"右腳朝右前方踏出一小步", photo:"img/real/fh_net_2.jpg",
        tip:"步子小而快，先調整方向，持拍手同時往前伸",
        R:[3.75,3.05], face:35, panel:1 },
      { label:"③ 左腳併步", desc:"左腳跟上靠近右腳（併步），重心放低", photo:"img/real/fh_net_3.jpg",
        tip:"左腳快速跟到右腳後方，提供往前蹬的推力，身體壓低",
        L:[3.45,3.2], face:40, panel:2 },
      { label:"④ 右腳大跨步", desc:"右腳弓箭步大跨步擊網前球，腳跟先著地，左腳順勢拖地", photo:"img/real/fh_net_4.jpg",
        tip:"腳跟先著地再過渡到全腳掌，膝蓋對準腳尖；拍面提早舉到網前，越高點擊球越好",
        R:[4.6,1.6], face:40, L:[3.7,2.95], timing:{R:[0,0.8], L:[0.45,1]},
        hit:[4.95,1.05], heel:"R", dur:1.3, panel:3 },
      RECOVER("右腳蹬回，退回中心點", "右腳腳跟用力往後推，用小碎步或併步退回中心")
    ]
  },
  {
    id:"bh_net", name:"反手網前四步",
    desc:"從中心上網到反手網前（左前方），右腳交叉起步，最後右腳弓箭步反手擊網前球。",
    keys:[
      "一判斷是反手網前，立刻換反手握拍、拍頭朝上",
      "第一步右腳從左腳前方交叉跨出，方向對準左前角",
      "最後一步一定是右腳，腳跟先著地、膝蓋對準腳尖",
      "用手指與手腕的細膩動作搓、推球，不要大揮拍",
    ],
    mistakes:[
      "用正手握拍去打反手網前：拍面角度不對，球容易掛網",
      "最後一步用左腳跨：身體被拉開，擊完回不來",
      "拍子放太低才伸出去：只能被動挑球，失去主動",
    ],
    start:BASE,
    steps:[
      { label:"① 啟動步", desc:"中心小跳啟動，雙膝微彎", photo:"img/real/fh_net_1.jpg",
        tip:"看到對手放網或輕吊到反手側，落地瞬間重心就偏向左前方",
        hop:true, L:[2.72,3.5], R:[3.38,3.5] },
      { label:"② 右腳交叉", desc:"右腳從左腳前方交叉，朝左前方踏一小步", photo:"img/real/bh_net_2.jpg",
        tip:"交叉步同時換成反手握拍，持拍手橫在胸前、拍頭朝上",
        R:[2.45,3.0], face:-35 },
      { label:"③ 左腳併步", desc:"左腳跟到右腳後方（併步），重心放低", photo:"img/real/bh_net_3.jpg",
        tip:"左腳提供往前蹬的推力，身體壓低，拍子先往網前伸",
        L:[2.7,3.2], face:-40 },
      { label:"④ 右腳大跨步", desc:"右腳弓箭步跨到左前角，反手擊網前球，左腳順勢拖地", photo:"img/real/bh_net_4.jpg",
        tip:"腳跟先著地再過渡到全腳掌；拍面在網帶下方輕搓或推，越高點擊球越好",
        R:[1.45,1.55], face:-40, L:[2.35,2.95], timing:{R:[0,0.8], L:[0.45,1]},
        hit:[1.05,1.05], heel:"R", dur:1.3 },
      RECOVER("右腳蹬回，退回中心點", "右腳腳跟往後推，轉回面向球網，用併步退回中心")
    ]
  },
  {
    id:"fh_mid", name:"正手中場四步",
    desc:"從中心橫向移動到正手側中場（右邊線），右腳側跨步平抽或接殺。",
    keys:[
      "中場球速快，拍子全程放在身體前方、高度約在胸前",
      "移動以側向併步為主，身體保持面向球網，不用大轉身",
      "最後一步右腳向右側大跨，腳尖朝右、膝蓋對準腳尖",
      "短而快的揮拍平抽，擊球後右腳立刻蹬回中心",
    ],
    mistakes:[
      "拍子垂在身側：快球來時根本來不及舉拍",
      "整個人轉身跑過去：回位距離變長，下一球接不到",
      "跨步時膝蓋內扣、腳尖朝前：膝蓋扭傷的高風險動作",
    ],
    start:BASE,
    steps:[
      { label:"① 啟動步", desc:"中心小跳啟動，雙膝微彎", photo:"img/real/fh_rear_1.jpg",
        tip:"中場球很快，啟動時拍子就要舉在胸前",
        hop:true, L:[2.72,3.5], R:[3.38,3.5] },
      { label:"② 右腳小步", desc:"右腳向右踏出一小步，身體微微右轉", photo:"img/real/fh_mid_2.jpg",
        tip:"第一步小而快，先把方向對準右邊線",
        R:[3.8,3.5], face:25 },
      { label:"③ 左腳併步", desc:"左腳向右腳靠攏（側併步），重心放低", photo:"img/real/fh_mid_3.jpg",
        tip:"左腳追右腳、不交叉，身體保持面向球網",
        L:[3.45,3.5], face:30 },
      { label:"④ 右腳側跨步", desc:"右腳向右大跨步，正手平抽或接殺", photo:"img/real/fh_mid_4.jpg",
        tip:"腳跟先著地、腳尖朝右；短而快地揮拍，擊球點在身體前方",
        R:[4.8,3.45], face:35, L:[3.75,3.5], timing:{R:[0,0.8], L:[0.45,1]},
        hit:[5.35,3.2], heel:"R", dur:1.2 },
      RECOVER("右腳蹬地，側併步回到中心", "回位也用側併步，眼睛一直盯著對手的拍面")
    ]
  }
];

/* ---- 六點跑位：用資料自動產生步驟 ---- */
const SIX = [
  { n:"①", name:"反手網前", x:0.95, y:0.95, face:-40, photo:"img/real/six_1.jpg",
    tip:"右腳交叉跨向左前方，換反手握拍，拍頭朝上提早迎球" },
  { n:"②", name:"正手網前", x:5.15, y:0.95, face:40, photo:"img/real/six_2.jpg",
    tip:"小步、併步、右腳大跨步，腳跟先著地" },
  { n:"③", name:"反手中場", x:0.75, y:3.5,  face:-90, photo:"img/real/six_3.jpg",
    tip:"右腳向左跨出成側弓步，反手平抽或擋網，重心放低" },
  { n:"④", name:"正手中場", x:5.35, y:3.5,  face:90, photo:"img/real/six_4.jpg",
    tip:"右腳向右跨一大步，正手平抽，擊球後右腳蹬回" },
  { n:"⑤", name:"反手後場", x:1.0,  y:6.05, face:-180, photo:"img/real/six_5.jpg",
    tip:"左腳撤、右腳交叉，右腳跨入角落背對網擊球；來不及就繞頭" },
  { n:"⑥", name:"正手後場", x:5.15, y:6.05, face:80, jump:true, photo:"img/real/six_6.jpg",
    tip:"右腳後撤側身、併步，蹬地起跳殺球，左腳落地" },
];
function buildRoute(points){
  const steps = [];
  const bc = [(BASE.L[0]+BASE.R[0])/2, BASE.L[1]];
  points.forEach((T,i) => {
    const dx=T.x-bc[0], dy=T.y-bc[1], d=Math.hypot(dx,dy), ux=dx/d, uy=dy/d;
    const px=-uy, py=ux;                 // 垂直方向
    const m = Math.max(2, Math.round(d/0.95));
    const order=[]; for(let k=0;k<m;k++) order.unshift(k%2===0?"R":"L");  // 最後一步一定是右腳
    steps.push({ label:`${T.n} 出發 → ${T.name}`, desc:`從中心啟動，移動到${T.name}`, photo:T.photo,
      tip:"每一球都從中心點出發，對手擊球瞬間做啟動步", hop:true, L:[2.72,3.5], R:[3.38,3.5], target:i,
      say:`${T.name}。從中心啟動。` });
    order.forEach((f,k) => {
      const last = k===m-1, frac=(k+1)/m*(last?0.92:0.85);
      const bx=bc[0]+dx*frac, by=bc[1]+dy*frac, side=(f==="R"?1:-1)*0.17;
      const st = { desc:`${f==="R"?"右":"左"}腳移動`, face:T.face*(0.4+0.6*(k+1)/m), target:i, dur:0.7 };
      st[f]=[+(bx+px*side*(T.face<0?-1:1)).toFixed(2), +(by+py*side*(T.face<0?-1:1)).toFixed(2)];
      if(last){ st.label=`${T.n} ${T.name}擊球`; st.desc = T.jump? "右腳蹬地起跳擊球":"右腳跨步到位擊球";
        st.tip=T.tip; st.photo=T.photo; st.say=`${T.name}擊球。${T.tip}。`;
        st.hit=[+(T.x+ux*0.35).toFixed(2), +(T.y+uy*0.35).toFixed(2)]; st.dur=1.1; if(T.jump) st.jump=true; }
      steps.push(st);
    });
    steps.push({ label:`↺ 從${T.name}回中心`, desc:"擊球後立刻回到中心點", L:BASE.L, R:BASE.R, face:0, extra:true, dur:1.1, target:i,
      tip:"回到中心前就要準備下一個啟動步", say:"回中心。" });
  });
  return steps;
}
PATTERNS.push({
  id:"six", name:"單打半場六點跑位",
  desc:"中心點出發 → 前場、中場、後場各兩點 → 每一點打完都回中心。左側＝反手、右側＝正手。",
  keys:[
    "中心點略偏後站：單打後場球多，往前跑比往後退容易",
    "每一球都回中心，回到中心時剛好做下一個啟動步",
    "右手持拍：每個擊球點的最後一步都是右腳",
    "練習時請夥伴隨機喊點，練判斷不要只背順序",
  ],
  mistakes:[
    "打完不回位：下一球的距離一下就變兩倍",
    "回位太慢太死：回到中心要站穩但不能站死",
    "每一點都用同一種步伐：前場跨步、後場側身，步法要分清楚",
  ],
  image:"img/six_points.png", box:[0.0299,0.1594,0.9749,0.8959], edges:null,
  start:BASE, trailMax:6,
  markers: SIX.map((p,i) => ({ x:p.x, y:p.y, text:String(i+1), color:"#1E50C8" })),
  steps: buildRoute(SIX)
});
