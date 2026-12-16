/* =====================================================================
   動畫引擎（一般不需要改）
   ===================================================================== */
const COURT = { W:6.10, L:6.70 };
const VIEW = { x0:-0.6, x1:6.7, y0:-0.95, y1:7.15 };
const cv = document.getElementById("court"), ctx = cv.getContext("2d");
let S = 84, P = null, states = [], cur = 0, t = 0, playing = false, speed = 0.75;
const $ = id => document.getElementById(id);

function resize(){
  const m = document.querySelector("main"), cs = getComputedStyle(m);
  const avail = Math.min(window.innerWidth, document.documentElement.clientWidth) - parseFloat(cs.marginLeft) - parseFloat(cs.marginRight) - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  // 球場與右邊的連續動作格並排時，要扣掉右欄寬度
  const st=$("stage"), sr=document.querySelector(".stageR");
  const sideBySide = st && sr && getComputedStyle(st).flexDirection==="row";
  const maxW = Math.max(260, Math.min(640, avail - (sideBySide ? sr.getBoundingClientRect().width + 12 : 0)));
  S = maxW / (VIEW.x1 - VIEW.x0);
  const w = maxW, h = S * (VIEW.y1 - VIEW.y0), dpr = window.devicePixelRatio || 1;
  cv.style.width = w+"px"; cv.style.height = h+"px"; cv.width = w*dpr; cv.height = h*dpr;
  ctx.setTransform(dpr,0,0,dpr,0,0);
}
const X = x => (x - VIEW.x0) * S, Y = y => (y - VIEW.y0) * S;
const lerp = (a,b,u) => a + (b-a)*u, clamp = u => Math.max(0, Math.min(1, u));
const ease = u => u<.5 ? 2*u*u : 1 - Math.pow(-2*u+2,2)/2;
const rad = d => d*Math.PI/180;
const fwd = f => [Math.sin(rad(f)), -Math.cos(rad(f))], right = f => [Math.cos(rad(f)), Math.sin(rad(f))];

function buildStates(){
  states = [{ L:[...P.start.L], R:[...P.start.R], face:P.start.face }];
  P.steps.forEach(s => { const p = states[states.length-1];
    states.push({ L: s.L ? [...s.L] : [...p.L], R: s.R ? [...s.R] : [...p.R], face: s.face ?? p.face }); });
}
function labelIndex(i){ for(let k=i;k>=0;k--) if(P.steps[k].label) return k; return 0; }
function stepDur(s){ return (s.dur || 1) / speed; }
const HOLD = () => 0.45 / speed;

/* ---------- 繪圖 ---------- */
function drawCourt(){
  ctx.fillStyle="#FAFBFD"; ctx.fillRect(0,0,cv.width,cv.height);
  ctx.fillStyle="#6CC56A"; ctx.fillRect(X(0),Y(0),COURT.W*S,COURT.L*S);
  // 區域淡標
  ctx.fillStyle="rgba(255,255,255,.07)"; ctx.fillRect(X(0),Y(0),COURT.W*S,1.98*S);
  ctx.fillStyle="rgba(0,0,0,.04)"; ctx.fillRect(X(0),Y(4.6),COURT.W*S,2.1*S);
  ctx.fillStyle="rgba(255,255,255,.55)"; ctx.font=`bold ${S*0.28}px Microsoft JhengHei`; ctx.textAlign="right";
  ctx.fillText("前場",X(6.0),Y(0.45)); ctx.fillText("中場",X(6.0),Y(2.4)); ctx.fillText("後場",X(6.0),Y(5.05));
  ctx.strokeStyle="#fff"; ctx.lineWidth=Math.max(2,0.04*S);
  const line=(a,b,c,d)=>{ctx.beginPath();ctx.moveTo(X(a),Y(b));ctx.lineTo(X(c),Y(d));ctx.stroke();};
  ctx.strokeRect(X(0),Y(0),COURT.W*S,COURT.L*S);
  line(0.46,0,0.46,6.7); line(5.64,0,5.64,6.7); line(0,1.98,6.1,1.98); line(0,5.94,6.1,5.94); line(3.05,1.98,3.05,6.7);
  // 球網
  ctx.fillStyle="#2B2B2B"; ctx.fillRect(X(-0.25),Y(-0.08),(COURT.W+0.5)*S,0.16*S);
  ctx.fillStyle="#555"; ctx.beginPath(); ctx.arc(X(-0.25),Y(0),0.1*S,0,7); ctx.arc(X(6.35),Y(0),0.1*S,0,7); ctx.fill();
  ctx.fillStyle="#1F3A68"; ctx.textAlign="center"; ctx.font=`bold ${S*0.22}px Microsoft JhengHei`;
  ctx.fillText("▲ 球網",X(3.05),Y(-0.4));
  ctx.fillStyle="#888"; ctx.font=`${S*0.18}px Microsoft JhengHei`;
  ctx.fillText("底線",X(3.05),Y(6.98)); ctx.textAlign="left"; ctx.fillText("反手側",X(-0.55),Y(7.05)); ctx.textAlign="right"; ctx.fillText("正手側",X(6.65),Y(7.05));
  // 中心點
  const bc=[(BASE.L[0]+BASE.R[0])/2,BASE.L[1]];
  ctx.strokeStyle="#D62828"; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(X(bc[0]),Y(bc[1]),0.28*S,0,7); ctx.stroke();
  ctx.fillStyle="#D62828"; ctx.beginPath(); ctx.arc(X(bc[0]),Y(bc[1]),0.07*S,0,7); ctx.fill();
}
function drawMarkers(activeTarget){
  (P.markers||[]).forEach((m,i) => {
    const on = i===activeTarget, r=0.26*S*(on?1.15+0.08*Math.sin(performance.now()/150):1);
    ctx.fillStyle = on ? "#FFB000" : m.color; ctx.beginPath(); ctx.arc(X(m.x),Y(m.y),r,0,7); ctx.fill();
    ctx.strokeStyle="#fff"; ctx.lineWidth=3; ctx.stroke();
    ctx.fillStyle = on ? "#1F3A68" : "#fff"; ctx.font=`bold ${S*0.3}px Arial`; ctx.textAlign="center"; ctx.textBaseline="middle";
    ctx.fillText(m.text, X(m.x), Y(m.y)+1); ctx.textBaseline="alphabetic";
  });
}
function footShape(x,y,face,color,opts={}){
  const {alpha=1, lift=0, dashed=false, num=null} = opts;
  ctx.save(); ctx.translate(X(x),Y(y)); ctx.rotate(rad(face)); const k = 1.35 + lift*0.45;
  if(lift>0){ ctx.fillStyle="rgba(0,0,0,.18)"; ctx.beginPath(); ctx.ellipse(lift*0.06*S,lift*0.06*S,0.08*S,0.15*S,0,0,7); ctx.fill(); }
  ctx.scale(k,k); ctx.globalAlpha=alpha;
  ctx.beginPath(); ctx.ellipse(0,0.02*S,0.075*S,0.15*S,0,0,7);
  if(dashed){ ctx.setLineDash([4,3]); ctx.strokeStyle=color; ctx.lineWidth=2; ctx.stroke(); ctx.setLineDash([]); }
  else { ctx.fillStyle=color; ctx.fill(); ctx.strokeStyle="rgba(255,255,255,.9)"; ctx.lineWidth=1.5; ctx.stroke();
         ctx.beginPath(); ctx.arc(0,-0.12*S,0.045*S,0,7); ctx.fill(); }
  ctx.restore();
  if(num!=null){ ctx.globalAlpha=alpha; ctx.fillStyle="#fff"; ctx.font=`bold ${S*0.13}px Arial`; ctx.textAlign="center"; ctx.textBaseline="middle";
    ctx.fillText(num,X(x),Y(y)+1); ctx.textBaseline="alphabetic"; ctx.globalAlpha=1; }
}
function arrow(a,b,color,alpha=1,w=2){
  const dx=X(b[0])-X(a[0]), dy=Y(b[1])-Y(a[1]), L=Math.hypot(dx,dy); if(L<6) return;
  ctx.save(); ctx.globalAlpha=alpha; ctx.strokeStyle=color; ctx.fillStyle=color; ctx.lineWidth=w;
  const ux=dx/L, uy=dy/L, sx=X(a[0])+ux*10, sy=Y(a[1])+uy*10, ex=X(b[0])-ux*12, ey=Y(b[1])-uy*12;
  ctx.beginPath(); ctx.moveTo(sx,sy); ctx.lineTo(ex,ey); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ex+ux*8,ey+uy*8); ctx.lineTo(ex-uy*5,ey+ux*5); ctx.lineTo(ex+uy*5,ey-ux*5); ctx.fill(); ctx.restore();
}
function drawPlayer(L,R,face,scale,racketDir,liftL,liftR,over=0,side=-1){
  const cx=(L[0]+R[0])/2, cy=(L[1]+R[1])/2, f=fwd(face), r=right(face);
  footShape(L[0],L[1],face,"#14A098",{lift:liftL}); footShape(R[0],R[1],face,"#E8711A",{lift:liftR});
  const BS=1.45; ctx.save(); ctx.translate(X(cx),Y(cy)); ctx.scale(scale*BS,scale*BS);
  // 影子
  if(scale>1.05){ ctx.restore(); ctx.fillStyle="rgba(0,0,0,.15)"; ctx.beginPath(); ctx.ellipse(X(cx)+8,Y(cy)+8,0.3*S,0.18*S,rad(face),0,7); ctx.fill();
    ctx.save(); ctx.translate(X(cx),Y(cy)); ctx.scale(scale*BS,scale*BS); }
  ctx.rotate(rad(face));
  // 肩膀（身體）
  ctx.fillStyle="#2D5FD3"; ctx.strokeStyle="#173A8A"; ctx.lineWidth=2;
  ctx.beginPath(); ctx.ellipse(0,0,0.27*S,0.13*S,0,0,7); ctx.fill(); ctx.stroke();
  // 頭＋面向
  ctx.fillStyle="#222"; ctx.beginPath(); ctx.arc(0,0.0,0.1*S,0,7); ctx.fill();
  ctx.fillStyle="#F2C9A0"; ctx.beginPath(); ctx.moveTo(-0.05*S,-0.08*S); ctx.lineTo(0.05*S,-0.08*S); ctx.lineTo(0,-0.17*S); ctx.fill();
  // 左手
  ctx.strokeStyle="#F2C9A0"; ctx.lineWidth=0.06*S; ctx.lineCap="round";
  ctx.beginPath(); ctx.moveTo(-0.25*S,0); ctx.lineTo(-0.38*S,-0.15*S); ctx.stroke();
  ctx.restore();
  // 右手＋球拍（世界座標）
  scale = BS*(1+(scale-1)*0.3); const sh=[cx+r[0]*0.26*scale, cy+r[1]*0.26*scale];
  let hand=[sh[0]+(racketDir[0]*0.25)*scale, sh[1]+(racketDir[1]*0.25)*scale], elbow=null;
  if(over>0){ // side=-1 頭頂擊球：右臂繞過頭頂到左肩上方；side=1 正手高手擊球：手舉在右肩上方前側
    const k = side<0 ? -0.3 : 0.12;
    const oh=[cx+r[0]*k*scale+f[0]*0.12*scale, cy+r[1]*k*scale+f[1]*0.12*scale];
    elbow=[lerp((sh[0]+hand[0])/2, cx+f[0]*0.04*scale, over), lerp((sh[1]+hand[1])/2, cy+f[1]*0.04*scale, over)];
    hand=[lerp(hand[0],oh[0],over), lerp(hand[1],oh[1],over)]; }
  const head=[hand[0]+racketDir[0]*0.55*scale, hand[1]+racketDir[1]*0.55*scale];
  ctx.strokeStyle="#F2C9A0"; ctx.lineWidth=0.06*S*scale; ctx.lineCap="round"; ctx.lineJoin="round";
  ctx.beginPath(); ctx.moveTo(X(sh[0]),Y(sh[1])); if(elbow) ctx.lineTo(X(elbow[0]),Y(elbow[1])); ctx.lineTo(X(hand[0]),Y(hand[1])); ctx.stroke();
  ctx.strokeStyle="#333"; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(X(hand[0]),Y(hand[1])); ctx.lineTo(X(head[0]),Y(head[1])); ctx.stroke();
  ctx.save(); ctx.translate(X(head[0]),Y(head[1])); ctx.rotate(Math.atan2(racketDir[1],racketDir[0]));
  ctx.fillStyle="rgba(255,255,255,.75)"; ctx.strokeStyle="#333"; ctx.lineWidth=2.5;
  ctx.beginPath(); ctx.ellipse(0.1*S*scale,0,0.14*S*scale,0.1*S*scale,0,0,7); ctx.fill(); ctx.stroke(); ctx.restore();
}
function shuttle(x,y,dir,alpha=1,k=1){
  // 羽球：球頭（軟木＋紅色束帶）在前、羽毛裙在後；dir＝飛行方向
  const u=S*k; ctx.save(); ctx.globalAlpha=alpha; ctx.translate(X(x),Y(y)); ctx.rotate(dir);
  ctx.fillStyle="#fff"; ctx.strokeStyle="#7A7A7A"; ctx.lineWidth=1.2;
  ctx.beginPath(); ctx.moveTo(-0.05*u,-0.05*u); ctx.lineTo(-0.3*u,-0.14*u); ctx.quadraticCurveTo(-0.33*u,0,-0.3*u,0.14*u); ctx.lineTo(-0.05*u,0.05*u); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); for(const e of [-0.09,-0.03,0.03,0.09]){ ctx.moveTo(-0.06*u,e*0.4*u); ctx.lineTo(-0.3*u,e*u); } ctx.stroke();
  ctx.fillStyle="#F4E9D8"; ctx.beginPath(); ctx.arc(0,0,0.06*u,0,7); ctx.fill(); ctx.stroke();
  ctx.fillStyle="#D62828"; ctx.fillRect(-0.06*u,-0.055*u,0.025*u,0.11*u); ctx.restore();
}
// 擊球點標記：從這一段步法一開始就顯示「要去哪裡擊球」
function hitMarker(h, hitStep, p, pc){
  const x=X(h[0]), y=Y(h[1]), t=performance.now()/1000, pul=0.5+0.5*Math.sin(t*4);
  const done = hitStep===cur && p>=0.62;
  ctx.save();
  ctx.fillStyle = done ? "rgba(255,176,0,.18)" : `rgba(255,210,122,${0.25+0.2*pul})`;
  ctx.beginPath(); ctx.arc(x,y,0.34*S,0,7); ctx.fill();
  ctx.setLineDash([6,5]); ctx.lineDashOffset=-t*20; ctx.strokeStyle="#E8A000"; ctx.lineWidth=2.5;
  ctx.beginPath(); ctx.arc(x,y,(0.3+0.04*pul)*S,0,7); ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle="#E8A000"; ctx.lineWidth=1.5; ctx.beginPath();
  ctx.moveTo(x-0.12*S,y); ctx.lineTo(x+0.12*S,y); ctx.moveTo(x,y-0.12*S); ctx.lineTo(x,y+0.12*S); ctx.stroke();
  if(!(hitStep===cur)) shuttle(h[0], h[1]-0.02, Math.PI/2+0.25, 0.9, 1.1);   // 還沒到擊球步：先把球擺在擊球點
  // 標籤「🏸 擊球點」：放在擊球點離球員較遠的那一側（上或下），避免蓋住人
  const below = pc ? pc[1] < h[1] : h[1] < 0.8;
  let ly = below ? y+0.55*S : y-0.55*S;
  ctx.font=`bold ${Math.max(12,S*0.2)}px Microsoft JhengHei`; ctx.textBaseline="middle"; ctx.textAlign="center";
  const txt = done ? "擊球！" : "🏸 擊球點", w=ctx.measureText(txt).width;
  let lx = Math.min(Math.max(x, X(-0.3)+w/2+8), X(6.4)-w/2-8);
  if(ly < Y(0.2) || ly > Y(6.5)){ // 太靠網或底線：改放在標記的左/右側（朝球場中間）
    ly = y; lx = h[0] > 3.05 ? x-0.4*S-w/2-6 : x+0.4*S+w/2+6; }
  ctx.fillStyle="rgba(255,255,255,.92)"; ctx.beginPath(); ctx.roundRect(lx-w/2-6, ly-0.17*S, w+12, 0.34*S, 6); ctx.fill();
  ctx.fillStyle="#B36B00"; ctx.fillText(txt, lx, ly+1); ctx.textBaseline="alphabetic"; ctx.textAlign="left"; ctx.restore();
}
function nextHitStep(i){ for(let k=i;k<P.steps.length;k++) if(P.steps[k].hit) return k; return -1; }
function caption(s){
  const lab = P.steps[labelIndex(cur)];
  const title = lab.label || "", desc = s.label ? (s.desc||"") : (lab.desc||"");
  // 動畫與寫實照共用同一條步驟字幕（在兩者上方），不再各畫一份
  if($("sbTitle").textContent!==title) $("sbTitle").textContent=title;
  if($("sbDesc").textContent!==desc) $("sbDesc").textContent=desc;
}

function render(){
  drawCourt();
  const s = P.steps[cur], a = states[cur], b = states[cur+1];
  const D = stepDur(s), p = clamp(t / D);
  drawMarkers(s.target);
  { const hk=nextHitStep(cur); if(hk>=0) hitMarker(P.steps[hk].hit, hk, p, [(b.L[0]+b.R[0])/2,(b.L[1]+b.R[1])/2]); }
  // 腳印軌跡
  if($("trail").checked){
    const from = P.trailMax ? Math.max(0, cur - P.trailMax) : 0;
    for(let j=from;j<cur;j++){ const sj=P.steps[j], A=states[j], B=states[j+1], al=P.trailMax?0.25+0.5*(j-from)/P.trailMax:0.55;
      ["L","R"].forEach(f => { if(sj[f]){ const c=f==="L"?"#14A098":"#E8711A";
        arrow(A[f],B[f],c,al*0.8,2); footShape(B[f][0],B[f][1],B.face,c,{alpha:al,num:sj.label&&!sj.extra?(j+1):null}); } }); }
  }
  // 下一步目標（虛線腳印＋箭頭）
  ["L","R"].forEach(f => { if(s[f]){ const c=f==="L"?"#14A098":"#E8711A";
    footShape(b[f][0],b[f][1],b.face,c,{dashed:true}); arrow(a[f],b[f],c,0.9,3); } });
  // 雙腳位置
  const feet={}, lift={L:0,R:0};
  ["L","R"].forEach(f => {
    if(s[f]){ const tm=(s.timing&&s.timing[f])||[0,1], q=clamp((p-tm[0])/(tm[1]-tm[0]));
      feet[f]=[lerp(a[f][0],b[f][0],ease(q)), lerp(a[f][1],b[f][1],ease(q))]; lift[f]= q>0&&q<1 ? Math.sin(Math.PI*q) : 0; }
    else feet[f]=a[f];
  });
  const face = lerp(a.face, b.face, ease(p));
  let scale=1;
  if(s.hop){ const h=clamp(p/0.55); scale=1+0.08*Math.sin(Math.PI*h); lift.L=Math.max(lift.L,0.3*Math.sin(Math.PI*h)); lift.R=Math.max(lift.R,0.3*Math.sin(Math.PI*h)); }
  if(s.jump){ const j=clamp(p/0.85), amt=Math.sin(Math.PI*j); scale=1+0.32*amt; lift.L=Math.max(lift.L,amt); lift.R=Math.max(lift.R,amt); }
  // 球拍方向
  const f=fwd(face), r=right(face); let rd=[f[0]*0.6+r[0]*0.8, f[1]*0.6+r[1]*0.8];
  const HIT=0.62;
  if(s.hit){
    const cx=(feet.L[0]+feet.R[0])/2, cy=(feet.L[1]+feet.R[1])/2;
    const toHit=[s.hit[0]-cx, s.hit[1]-cy], n=Math.hypot(...toHit)||1, th=[toHit[0]/n,toHit[1]/n];
    const back= s.around ? [-f[0]*0.7-r[0]*0.3, -f[1]*0.7-r[1]*0.3]
              : s.overhead ? [-f[0]*0.85+r[0]*0.25, -f[1]*0.85+r[1]*0.25]
              : [-f[0]*0.5+r[0]*0.7, -f[1]*0.5+r[1]*0.7];
    if((s.around||s.overhead) && p>=HIT-0.08){
      // 高手揮拍：用角度內插，從後方經過持拍側（正手經右側、頭頂經左側）轉到擊球方向
      const via = s.around ? [-r[0],-r[1]] : r;
      const a0=Math.atan2(back[1],back[0]), a1=Math.atan2(th[1],th[0]);
      let d=a1-a0; while(d>Math.PI) d-=2*Math.PI; while(d<=-Math.PI) d+=2*Math.PI;
      const alt = d>0 ? d-2*Math.PI : d+2*Math.PI, mid=x=>[Math.cos(a0+x/2),Math.sin(a0+x/2)];
      const dot=v=>v[0]*via[0]+v[1]*via[1]; if(dot(mid(alt))>dot(mid(d))) d=alt;
      const a=a0+d*clamp((p-HIT+0.08)/0.08); rd=[Math.cos(a),Math.sin(a)];
    } else
    rd = p<HIT ? [lerp(rd[0],back[0],clamp(p/0.4)), lerp(rd[1],back[1],clamp(p/0.4))]
               : [lerp(back[0],th[0],clamp((p-HIT)/0.12)), lerp(back[1],th[1],clamp((p-HIT)/0.12))];
    // 羽球
    const src=[s.hit[0]+(3.05-s.hit[0])*0.3, -0.25];   // 從網子另一側飛來（不蓋到「球網」字）
    if(p<HIT){ const u=p/HIT; shuttle(lerp(src[0],s.hit[0],u), lerp(src[1],s.hit[1],u), Math.atan2(s.hit[1]-src[1],s.hit[0]-src[0])); }
    else { const u=clamp((p-HIT)/0.35); shuttle(lerp(s.hit[0],3.05,u), lerp(s.hit[1],-0.2,u), Math.atan2(-0.2-s.hit[1],3.05-s.hit[0]), 1-u);
      if(p<HIT+0.2){ ctx.strokeStyle="#FFB000"; ctx.lineWidth=3; for(let k=0;k<8;k++){ const an=k*Math.PI/4, r1=0.15*S, r2=0.32*S;
        ctx.beginPath(); ctx.moveTo(X(s.hit[0])+Math.cos(an)*r1, Y(s.hit[1])+Math.sin(an)*r1); ctx.lineTo(X(s.hit[0])+Math.cos(an)*r2, Y(s.hit[1])+Math.sin(an)*r2); ctx.stroke(); } } }
  }
  { const n=Math.hypot(...rd)||1; rd=[rd[0]/n, rd[1]/n]; }
  const over = (s.around||s.overhead) ? Math.min(clamp((p-0.2)/0.3), clamp((1-p)/0.2)) : 0;
  drawPlayer(feet.L, feet.R, face, scale, rd, lift.L, lift.R, over, s.around ? -1 : 1);
  // 腳跟先著地提示
  if(s.heel && p>0.65){ const ft=feet[s.heel], ff=fwd(face), hx=ft[0]-ff[0]*0.1, hy=ft[1]-ff[1]*0.1, pul=0.18+0.05*Math.sin(performance.now()/120);
    ctx.strokeStyle="#D62828"; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(X(hx),Y(hy),pul*S,0,7); ctx.stroke();
    ctx.fillStyle="#D62828"; ctx.font=`bold ${S*0.2}px Microsoft JhengHei`; ctx.textAlign="left"; ctx.fillText("腳跟先著地！",X(hx)+0.25*S,Y(hy)+0.3*S); }
  if(s.jump && p>0.2 && p<0.8){ ctx.fillStyle="#D62828"; ctx.font=`bold ${S*0.22}px Microsoft JhengHei`; ctx.textAlign="center";
    ctx.fillText("起跳！", X((feet.L[0]+feet.R[0])/2), Y((feet.L[1]+feet.R[1])/2)-0.75*S); }
  caption(s);
}

/* ---------- 介面 ---------- */
let lastLabel=-1, imgNat=null, unlocked=false;
const VO = new Audio();
const hasAudio = () => typeof AUDIO !== "undefined";
const voiceOn = () => $("voice").checked && hasAudio();
const voiceBusy = () => voiceOn() && VO.src && !VO.paused && !VO.ended;

function speak(li){
  VO.pause();
  if(!voiceOn() || !playing) return;
  const a = AUDIO[P.id] && AUDIO[P.id][li]; if(!a) return;
  VO.muted = false; VO.src = a.file; VO.playbackRate = Math.max(0.75, Math.min(1.5, speed/0.75));
  VO.play().then(()=>{ unlocked=true; $("voiceHint").style.display="none"; })
          .catch(()=>{ $("voiceHint").style.display=""; });
}
function photoOf(li){ for(let k=li;k>=0;k--) if(P.steps[k].photo) return P.steps[k].photo; return null; }
function syncSide(){
  const li=labelIndex(cur); if(li===lastLabel) return; lastLabel=li;
  const s=P.steps[li];
  document.querySelectorAll("#steps li").forEach(el => el.classList.toggle("on", +el.dataset.i===li));
  const ph=photoOf(li), img=$("photo");
  if(ph){ if(!img.src.endsWith(ph)){ img.style.opacity=0; img.onload=()=>img.style.opacity=1; img.src=ph; } img.parentElement.style.display=""; }
  else img.parentElement.style.display="none";
  // 連續動作格：跟目前步驟同步，放在球場動畫旁邊
  const G = (typeof GIFS!=="undefined") && GIFS[P.id], mf = G && G.frames && G.frames[li], mv=$("motion");
  if(mf){ if(!mv.src.endsWith(mf)){ mv.style.opacity=0; mv.onload=()=>mv.style.opacity=1; mv.src=mf; }
    const ks=Object.keys(G.frames).map(Number); $("motionBadge").textContent=`🎞 連續動作 ${ks.indexOf(li)+1} / ${ks.length}`; }
  $("tip").textContent = s.tip || ""; $("tipBox").style.display = s.tip ? "" : "none";
  updateFrame(s.panel);
  speak(li);
}
function updateFrame(panel){
  const fr=$("frame"), hl=$("hl");
  if(!P.image || !imgNat){ fr.style.display="none"; hl.style.display="none"; return; }
  fr.style.display=""; const [bx0,by0,bx1,by1]=P.box, W=imgNat.w, H=imgNat.h;
  let x0=bx0, x1=bx1; if(P.edges && panel!=null){ x0=P.edges[panel]; x1=P.edges[panel+1]; }
  let cw = P.edges ? 200 : 320, s = cw/((x1-x0)*W); if((by1-by0)*H*s>320){ s=320/((by1-by0)*H); cw=(x1-x0)*W*s; }
  fr.style.width=cw+"px"; fr.style.height=((by1-by0)*H*s)+"px";
  fr.style.backgroundImage=`url("${P.image}")`; fr.style.backgroundSize=`${W*s}px ${H*s}px`;
  fr.style.backgroundPosition=`${-x0*W*s}px ${-by0*H*s}px`;
  if(P.edges && panel!=null){ hl.style.display=""; Object.assign(hl.style,{left:x0*100+"%", width:(x1-x0)*100+"%", top:by0*100+"%", height:(by1-by0)*100+"%"}); }
  else hl.style.display="none";
}
function fillList(id, arr){ const ul=$(id); ul.innerHTML=""; (arr||[]).forEach(x=>{ const li=document.createElement("li"); li.textContent=x; ul.appendChild(li); }); }
function loadPattern(i){
  P=PATTERNS[i]; buildStates(); cur=0; t=0; lastLabel=-1; VO.pause();
  history.replaceState(null,"","#"+(i+1));
  document.querySelectorAll("#tabs button").forEach((b,k)=>b.classList.toggle("on",k===i));
  $("pname").textContent=P.name; $("pdesc").textContent=P.desc;
  fillList("keys",P.keys); fillList("mistakes",P.mistakes);
  const ol=$("steps"); ol.innerHTML="";
  P.steps.forEach((s,k)=>{ if(!s.label) return; const li=document.createElement("li"); li.dataset.i=k; if(s.extra) li.className="extra";
    li.innerHTML=`<b>${s.label}</b><small>${s.desc||""}</small>`; li.onclick=()=>stepTo(k); ol.appendChild(li); });
  const v = (typeof VIDEOS!=="undefined") && VIDEOS[P.id]; const vl=$("videoLink");
  if(v){ vl.href=v; vl.style.display="inline-block"; } else vl.style.display="none";
  const gf = (typeof GIFS!=="undefined") && GIFS[P.id];
  $("gifBox").style.display = gf ? "" : "none"; if(gf) $("gif").src = gf.gif || gf;
  // 有連續動作格 → 動作格放球場旁、寫實照移到右側欄；沒有（六點跑位）→ 寫實照放球場旁
  const hasFrames = !!(gf && gf.frames && Object.keys(gf.frames).length);
  $("motionCard").style.display = hasFrames ? "" : "none";
  $(hasFrames ? "photoSlotSide" : "photoSlotStage").appendChild(document.querySelector(".photoCard"));
  $("motion").removeAttribute("src");
  imgNat=null; $("cartoon").style.display=P.image?"":"none";
  if(P.image){ const im=$("stripImg"); im.onload=()=>{ imgNat={w:im.naturalWidth,h:im.naturalHeight}; updateFrame(P.steps[labelIndex(cur)].panel); }; im.src=P.image; }
  syncSide();
}
function stepTo(k){ const n=P.steps.length; cur=(k+n)%n; t=0; lastLabel=-1; }
function setPlaying(on){
  playing=on; $("play").textContent=playing?"⏸ 暫停":"▶ 播放";
  if(!on) VO.pause();
  else if(voiceOn()){ if(VO.src && VO.currentTime>0 && !VO.ended) VO.play().catch(()=>{}); else { lastLabel=-1; } }
}
PATTERNS.forEach((p,i)=>{ const b=document.createElement("button"); b.textContent=p.name; b.onclick=()=>loadPattern(i); $("tabs").appendChild(b); });
$("play").onclick=()=>{ if(!playing && cur===P.steps.length-1 && t>=stepDur(P.steps[cur])) stepTo(0); setPlaying(!playing); };
$("prev").onclick=()=>stepTo(labelIndex(cur)===cur && t<0.3 ? labelIndex(Math.max(0,cur-1)) : labelIndex(cur));
$("next").onclick=()=>{ let k=cur+1; while(k<P.steps.length && !P.steps[k].label) k++; stepTo(k<P.steps.length?k:0); };
$("restart").onclick=()=>stepTo(0);
$("speed").oninput=e=>{ speed=+e.target.value; $("spd").textContent=speed+"x"; VO.playbackRate=Math.max(0.75, Math.min(1.5, speed/0.75)); };
$("voice").onchange=()=>{ if(!voiceOn()) VO.pause(); else lastLabel=-1; };
if(!hasAudio()) $("voice").parentElement.style.display="none";
// 手機（iOS Safari / Android Chrome）只允許「在使用者點擊當下」開始播放聲音。
// 觸控時 pointerdown 不算有效手勢，要用 pointerup / touchend / click，而且必須在事件裡直接呼叫 play()。
// 只要成功播過一次，之後同一個 Audio 換音檔自動播放就不會再被擋。
function gestureUnlock(){
  if(unlocked || !voiceOn()) return;
  const li=labelIndex(cur), a=AUDIO[P.id] && AUDIO[P.id][li];
  if(playing && a){ lastLabel=li; speak(li); return; }        // 播放中：直接在這次點擊裡唸目前這一步
  if(!a) return;                                                // 暫停中：靜音播一下把聲音解鎖
  VO.muted=true; VO.src=a.file;
  VO.play().then(()=>{ VO.pause(); VO.currentTime=0; VO.muted=false; unlocked=true; $("voiceHint").style.display="none"; })
          .catch(()=>{ VO.muted=false; });
}
["pointerup","touchend","click","keydown"].forEach(ev => document.addEventListener(ev, gestureUnlock));
document.addEventListener("keydown",e=>{ if(e.code==="Space"){e.preventDefault();$("play").click();} if(e.code==="ArrowRight")$("next").click(); if(e.code==="ArrowLeft")$("prev").click(); });
cv.addEventListener("click",e=>{ const rc=cv.getBoundingClientRect(); const x=(e.clientX-rc.left)/S+VIEW.x0, y=(e.clientY-rc.top)/S+VIEW.y0;
  const txt=`[${x.toFixed(2)},${y.toFixed(2)}]`; $("coord").textContent=`座標 ${txt}（已複製，可貼到 patterns.js 的 L / R / hit）`; navigator.clipboard?.writeText(txt).catch(()=>{}); });
window.addEventListener("resize",resize);

let last=performance.now();
function loop(now){
  const dt=Math.min(0.05,(now-last)/1000); last=now;
  if(playing){ t+=dt; const D=stepDur(P.steps[cur]);
    // 語音還沒唸完：停在這一步的最後畫面等它
    const nextIsNewLabel = cur+1>=P.steps.length || !!P.steps[cur+1].label;
    if(t>D+HOLD() && !(nextIsNewLabel && voiceBusy())){
      if(cur<P.steps.length-1){ cur++; t=0; } else if($("loop").checked){ cur=0; t=0; lastLabel=-1; } else { t=D; setPlaying(false); } } }
  syncSide(); render(); requestAnimationFrame(loop);
}

/* ---------- 影片擷取用（tools/make_video.py 呼叫） ---------- */
window.captureFrames = function(pi, stepFrom, stepTo_, fps, spd, tileW){
  P=PATTERNS[pi]; buildStates(); speed=spd; playing=false;
  const tiles=[];
  for(let k=stepFrom;k<=stepTo_;k++){
    const D=stepDur(P.steps[k]), n=Math.max(1,Math.round(D*fps));
    for(let f=0;f<=n;f++){ cur=k; t=D*f/n; render(); tiles.push(cv.toDataURL("image/jpeg",0.9)); }
  }
  return tiles;
};

resize();
loadPattern(Math.min(PATTERNS.length-1, Math.max(0, (parseInt(location.hash.slice(1))||1)-1)));
playing=true; $("play").textContent="⏸ 暫停";
requestAnimationFrame(loop);