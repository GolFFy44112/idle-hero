// ================= CHIBI HEROES =================
// Big-head chibi sprites built from hand-placed char maps, coloured from each hero's palette.
// Side view (facing the monsters) for battle with idle / 4-frame walk / wind-up / lunge,
// front view for cards and portraits. Weapons come from pxWeapon (pixel.js) and rotate around the hand.
var CBT=3,CBW=30,CBH=34+CBT,CB_FOOT=33+CBT; // CBT: headroom above the head for tall hats

// ---- palette codes ----
// h hair, H hair light, j hair dark | S skin, s skin shade, P blush, M mouth | E eye line, I iris, i glint
// 1 cloth light, 2 cloth, 3 cloth dark, 4 trousers | c accent, C accent dark | m/n metal | Y/y gold | K/k boots
// B/b horn | w/W/V wings
function cbPal(hd){
  var p=hd.pal,wg=hd.wings||'#ffffff';
  return {h:p.h,H:pxShade(p.h,.3),j:pxShade(p.h,-.3),S:p.s,s:pxShade(p.s,-.15),P:'#f29a9a',M:'#b0505a',
    E:'#22223a',I:p.c==='#ffffff'?'#c43a4f':p.c,i:'#ffffff',
    '1':pxShade(p.a,.3),'2':p.a,'3':p.b,'4':pxShade(p.b,-.3),c:p.c,C:pxShade(p.c,-.35),
    m:'#dfe3ef',n:'#9aa0b8',Y:'#ffd24d',y:'#c99a2a',K:'#4a3440',k:'#2a1e26',B:'#efe6d0',b:'#a89880',
    w:wg,W:pxShade(wg,-.25),V:pxShade(wg,-.45)};
}

// ---- side-view heads (20 wide, facing right) ----
var CB_SIDE_HAIR=[
"......hhhhhhh.......",
"....hhHHhhhhhh......",
"...hHhhhhhhhhhhh....",
"..hHhhhhhhhhhhhhh...",
"..hhhhhhhhhhhhhhhh..",
".jhhhhhhhhhhhhhhhhh.",
".jhhhhhhhhhhhhhhShh.",
".jhhhhhhhhhhhSSSShh.",
".jjhhhhhhhhSSSSSSSh.",
".jjhhhhhhhSSSSSEEES.",
".jjhhhhhhSSSSSSEIiS.",
".jjhhhhhSSSSSSSEIIS.",
".jjhhhhsSSSPSSSSSSSs",
"..jjhhhsSSSSSSSSMSS.",
"...jjj..sSSSSSSSSs..",
".........ssSSSSs....",
"..........sSSs......"];
var CB_SIDE_HELM=[
"........cc..........",
".......cCc..........",
"....mmmmmmmmm.......",
"...mmMmmmmmmmmm.....",
"..mmmmmmmmmmmmmmn...",
"..mmmmmmmmmmmmmmnn..",
".nnnYYYYYYYYYYYYYYn.",
".nnnhhhhhhhhhhhShh..",
".nnnhhhhhhhhSSSSShh.",
".nnjhhhhhhhSSSSSSSh.",
".nnjhhhhhhSSSSSEEES.",
".nnjhhhhhSSSSSSEIiS.",
"..njhhhhSSSSSSSEIIS.",
"..jjhhhsSSSPSSSSSSSs",
"...jjhhsSSSSSSSSMSS.",
"....jj..sSSSSSSSSs..",
".........ssSSSSs...."];
var CB_SIDE_HOOD=[
".......333333.......",
".....33222222333....",
"....3222222222223...",
"...322222222222223..",
"..3222222222222223..",
"..32222222222hhh23..",
".3222222222hhhhhh3..",
".322222222hhhhhShh..",
".32222222hhSSSSSSh..",
".32222222hSSSSSSSS..",
".3222222SSSSSSEEES..",
".3222222SSSSSSEIiS..",
".322222SSSSSSSEIIS..",
".322222sSSSPSSSSSSs.",
"..32222sSSSSSSSMSS..",
"...3222.sSSSSSSSs...",
"....333...ssSSSs...."];
// witch hat sits on top of the full head (hair rows 3+), tip bent back
var CB_SIDE_WITCH=[
"..33................",
"...333..............",
"....3323............",
"....32223...........",
"...3222223..........",
"...32222223.........",
"..cccccccccccc......",
".12222222222222223..."].concat(CB_SIDE_HAIR.slice(3));
function cbVariant(base,row,line){var r=base.slice();r[row]=line;return r}
var CB_SIDE_BAND=cbVariant(CB_SIDE_HAIR,4,"..cccccccccccccccc..");
var CB_SIDE_MASK=CB_SIDE_HAIR.map(function(r,j){return j>=12?r.replace(/[SsPM]/g,'3'):r});
var CB_SIDE={hair:CB_SIDE_HAIR,helm:CB_SIDE_HELM,hood:CB_SIDE_HOOD,witch:CB_SIDE_WITCH,band:CB_SIDE_BAND,mask:CB_SIDE_MASK,horns:CB_SIDE_HAIR,halo:CB_SIDE_HAIR};
var CB_SIDE_HORNS=["....B........B......","....Bb......bB......",".....Bb....bB......."];
var CB_HALO=["......yYYYYYYy......",".....Y........Y.....","......yYYYYYYy......"];

// ---- front-view heads: left halves (10 wide), mirrored ----
var CB_FRONT_HAIR=[
"......hhhh",
"....hhHHhh",
"...hHhhhhh",
"..hHhhhhhh",
"..hhhhhhhh",
".jhhhhhhhh",
".jhhhShhhS",
".jhhSSShSS",
".jhSSSSSSS",
".jhSSEEESS",
".jhSSEIiSS",
".jjSSEIISS",
".jjsPSSSSS",
"..j.sSSSSM",
"....ssSSSS",
"......ssSS",
"........sS"];
var CB_FRONT_HELM=[
"........cc",
".......cCc",
"....mmmmmm",
"...mMmmmmm",
"..mmmmmmmm",
".nmmmmmmmm",
".nYYYYYYYY",
".nnhhShhhS",
".nnhSSShSS",
".njSSSSSSS",
".njSSEEESS",
".njSSEIiSS",
"..jSSEIISS",
"..jsPSSSSS",
"...jsSSSSM",
"....ssSSSS",
"......ssSS"];
var CB_FRONT_HOOD=[
"......3333",
"....332222",
"...3222222",
"..32222222",
"..32222222",
".322222hhh",
".3222hhhhh",
".322hhShhS",
".322hSSSSS",
".322SSSSSS",
".32SSEEESS",
".32SSEIiSS",
".32SSEIISS",
".322sPSSSS",
"..322sSSSM",
"...322SSSS",
"....3.ssSS"];
var CB_FRONT_WITCH=[
".........3",
"........33",
"........32",
".......322",
"......3222",
".....32222",
"...ccccccc",
"1122222222"].concat(CB_FRONT_HAIR.slice(3));
var CB_FRONT_BAND=cbVariant(CB_FRONT_HAIR,4,"..cccccccc");
var CB_FRONT_MASK=CB_FRONT_HAIR.map(function(r,j){return j>=12?r.replace(/[SsPM]/g,'3'):r});
var CB_FRONT={hair:CB_FRONT_HAIR,helm:CB_FRONT_HELM,hood:CB_FRONT_HOOD,witch:CB_FRONT_WITCH,band:CB_FRONT_BAND,mask:CB_FRONT_MASK,horns:CB_FRONT_HAIR,halo:CB_FRONT_HAIR};
var CB_FRONT_HORNS=["..B.......","..Bb......","...Bb....."];

// front body, left half (15 wide incl. padding so the mirrored sprite is 30 wide)
var CB_FRONT_BODY=[
".............ss",
".........332222",
"........3322222",
"........3312222",
"........3312222",
"........3322222",
"........SS2222c",
"........SScccYY",
"..........33333",
"..........33333",
"...........444.",
"...........444.",
"...........444.",
"..........KKKK.",
"..........kkkk."];
var CB_FRONT_ROBE=[
".............ss",
".........332222",
"........3322222",
"........3312222",
"........3312222",
"........3322222",
"........SS2222c",
"........SScccYY",
"..........22222",
"..........32222",
".........322222",
".........322222",
"........3222222",
"........ccccccc",
"..........kk..."];
var CB_FRONT_CAPE=[".........cc....",".......Ccc.....",".......Ccc.....","......Cccc.....","......Cccc.....","......Cccc.....","......Cccc.....",".....CCccc.....",".....CCccc.....",".....CCcc......",".....CC........"];
var CB_WINGS=["V.............",".VV...........","VwwV..........","VwwwVV........","VwwwwwV.......",".VwwwwwV......","..WwwwwwV.....","...WWwwwwV....","......WwwV....",".........W...."];

function cbStamp(g,rows,x,y){pxStamp(g,rows,x,y+CBT)}
function cbMirror(rows){return rows.map(function(r){return r+r.split('').reverse().join('')})}
function cbPut(g,x,y,c){x=Math.round(x);y=Math.round(y)+CBT;if(y>=0&&y<g.length&&x>=0&&x<g[0].length&&c)g[y][x]=c}
function cbLine(g,x0,y0,x1,y1,c,w){
  var n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))*2+1;
  for(var i=0;i<=n;i++){var t=i/n,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t;for(var d=0;d<w;d++)cbPut(g,x+d-(w-1)/2,y,c)}
}

// pose table: legs [front dx, front lift, back dx, back lift, body bob], hand position
var CB_WALK=[[4,0,-4,0,0],[1,0,-1,2,-1],[-4,0,4,0,0],[-1,2,1,0,-1]];
function cbPose(pose,f){
  // pose 0 idle, 1..4 walk frames, 5 wind-up, 6 lunge
  if(pose>=1&&pose<=4){var L=CB_WALK[pose-1];return {L:L,hand:[18-L[0]*.5,25+L[4]]}}
  if(pose===5)return {L:[1,0,-3,0,0],hand:[11,22],lean:-1};
  if(pose===6)return {L:[4,0,-4,0,1],hand:[19,23],lean:1};
  return {L:[2,0,-2,0,0],hand:[18,25]};
}

// ---- side sprite ----
function cbSideGrid(hd,pose,f){
  var g=pxGrid(CBW,CBH),P=cbPose(pose,f),L=P.L,bob=L[4],hb=bob+((pose===0&&(f&1))?1:0),lean=P.lean||0;
  var flap=(f>>1)&1;
  if(hd.wings){cbStamp(g,CB_WINGS.map(function(r){return r}),0,13+bob-flap)}
  if(hd.cape){
    var sw=(pose>=1&&pose<=4)?(pose%2?-1:0):0;
    for(var y=19;y<31;y++){var k=(y-19)/11,x0=Math.round(10-k*4+sw*k);for(var x=x0;x<13;x++)cbPut(g,x,y+bob,x===x0?'C':'c')}
  }
  var hx=14,hy=27+bob;
  // back arm
  cbLine(g,13,21+bob,13-L[0]*.6,25+bob,'3',2);
  if(hd.robe){
    for(var ry=25;ry<33;ry++){var wd=(ry-25)*.5;for(var rx=Math.round(9-wd);rx<=Math.round(18+wd);rx++)cbPut(g,rx,ry+(ry<30?bob:0),ry===32?'c':(rx<11-wd*.6?'3':'2'))}
    cbPut(g,10+L[2]*.5,33,'k');cbPut(g,11+L[2]*.5,33,'k');cbPut(g,16+L[0]*.5,33,'k');cbPut(g,17+L[0]*.5,33,'k');cbPut(g,18+L[0]*.5,33,'k');
  }else{
    cbLine(g,hx-1,hy,hx-1+L[2],31-L[3],'4',3);
    for(var d=0;d<4;d++){cbPut(g,hx-2+L[2]+d,32-L[3],'k');if(d<3)cbPut(g,hx-2+L[2]+d,31-L[3],'K')}
    cbLine(g,hx+1,hy,hx+1+L[0],31-L[1],'3',3);
    for(d=0;d<4;d++){cbPut(g,hx+L[0]+d,32-L[1],'k');if(d<3)cbPut(g,hx+L[0]+d,31-L[1],'K')}
    for(y=25;y<28;y++)for(x=10;x<18;x++)cbPut(g,x,y+bob,x===10?'4':'3');
  }
  // torso
  for(y=19;y<25;y++)for(x=10+lean;x<18+lean;x++)cbPut(g,x,y+bob,'2');
  for(y=19;y<22;y++){cbPut(g,16+lean,y+bob,'1');cbPut(g,15+lean,y+bob+1,'1')}
  for(x=10;x<18;x++)cbPut(g,x+lean,24+bob,x===14?'Y':'c');
  for(x=10;x<14;x++){cbPut(g,x+lean,19+bob,'3');cbPut(g,x-1+lean,20+bob,'3')}
  // head
  var head=CB_SIDE[hd.head]||CB_SIDE_HAIR,hy0=2+hb+(lean>0?1:0),hx0=5+lean;
  if(hd.head==='witch')hy0-=5;
  cbStamp(g,head,hx0,hy0);
  if(hd.head==='horns')cbStamp(g,CB_SIDE_HORNS,hx0,hy0-2);
  if(hd.head==='halo')cbStamp(g,CB_HALO,hx0,hy0-3-(f&1));
  // front arm to the hand (weapon pivot)
  var H=P.hand;cbLine(g,14+lean,20+bob,H[0],H[1],'2',2);
  cbPut(g,H[0],H[1],'S');cbPut(g,H[0]+1,H[1],'S');cbPut(g,H[0],H[1]+1,'s');cbPut(g,H[0]+1,H[1]+1,'S');
  return {g:g,hand:H};
}

// ---- front sprite ----
function cbFrontGrid(hd,f){
  var g=pxGrid(CBW,CBH),hb=f&1,flap=(f>>1)&1;
  if(hd.wings){var wg=CB_WINGS.map(function(r){return r+Array(16-r.length+1).join('.')});cbStamp(g,cbMirror(wg.map(function(r){return r.substr(0,15)})),0,12-flap)}
  if(hd.cape)cbStamp(g,cbMirror(CB_FRONT_CAPE),0,19);
  cbStamp(g,cbMirror(hd.robe?CB_FRONT_ROBE:CB_FRONT_BODY),0,18);
  var head=cbMirror((CB_FRONT[hd.head]||CB_FRONT_HAIR).map(function(r){return '.....'+r}));
  var y0=2+hb;if(hd.head==='witch')y0-=5;
  cbStamp(g,head,0,y0);
  if(hd.head==='horns')cbStamp(g,cbMirror(CB_FRONT_HORNS.map(function(r){return '.....'+r})),0,y0-2);
  if(hd.head==='halo')cbStamp(g,CB_HALO,5,y0-3);
  return {g:g,hand:[23,24]};
}

// light from the top-left: rim highlight on upper/left edges, shade on lower/right edges
function cbLight(cv){
  var c=cv.getContext('2d'),W=cv.width,H=cv.height,im=c.getImageData(0,0,W,H),d=im.data,o=new Uint8ClampedArray(d);
  function A(x,y){return x<0||y<0||x>=W||y>=H?0:d[(y*W+x)*4+3]}
  function isOut(x,y){if(!A(x,y))return true;var k=(y*W+x)*4;return d[k]===22&&d[k+1]===18&&d[k+2]===31}
  for(var y=0;y<H;y++)for(var x=0;x<W;x++){
    var k=(y*W+x)*4;if(!d[k+3]||isOut(x,y))continue;
    var f=.08*(1-y/H)-.06*(y/H);
    if(isOut(x-1,y)||isOut(x,y-1))f+=.22;else if(isOut(x+1,y)||isOut(x,y+1))f-=.16;
    for(var i=0;i<3;i++){var v=d[k+i];o[k+i]=f>=0?v+(255-v)*f:v*(1+f)}
  }
  im.data.set(o);c.putImageData(im,0,0);return cv;
}

function cbSprite(hd,pose,f,front){
  var key=(front?'F':'S')+pose+'_'+f;hd._cb=hd._cb||{};
  if(hd._cb[key])return hd._cb[key];
  var r=front?cbFrontGrid(hd,f):cbSideGrid(hd,pose,f);
  return (hd._cb[key]={c:cbLight(pxCanvas(r.g,cbPal(hd),'#16121f')),hand:r.hand});
}


// ---- star-level effects (1..5 stars): stacked on top of the rarity effects, richer at each star ----
var STAR_GOLD=['#fffbe0','#ffe680','#ffc23d','#c9761a'];
function cbStar5(x,y,S,c0,c1){ // tiny pixel star (plus + diagonal tips)
  x=Math.round(x);y=Math.round(y);ctx.fillStyle=c1;ctx.fillRect(x-S*1.5,y-S/2,S*3,S);ctx.fillRect(x-S/2,y-S*1.5,S,S*3);
  ctx.fillStyle=c0;ctx.fillRect(x-S/2,y-S/2,S,S);
}
function cbSil(c,col){ // solid-colour silhouette of a sprite canvas, cached on it
  c._sil=c._sil||{};if(c._sil[col])return c._sil[col];
  var o=document.createElement('canvas');o.width=c.width;o.height=c.height;var g=o.getContext('2d');
  g.drawImage(c,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,o.width,o.height);
  return (c._sil[col]=o);
}
function cbStarBack(st,t,S,sp,ox,oy){
  if(st<3)return;
  var i,u,x,y;
  // 3+: light streaks rising from the ground
  var n=st===3?4:st===4?6:8;
  for(i=0;i<n;i++){u=(t*(.7+st*.1)+i/n)%1;x=Math.round(((i*37)%21-10)*S);y=Math.round(-u*30*S);
    ctx.globalAlpha=.85*Math.sin(u*Math.PI);ctx.fillStyle=i%2?STAR_GOLD[1]:STAR_GOLD[0];ctx.fillRect(x,y-S*(3+st),S,S*(3+st));}
  ctx.globalAlpha=1;
  // 3+: glowing gold disc under the feet
  var gd=ctx.createRadialGradient(0,0,1,0,0,12*S);gd.addColorStop(0,'rgba(255,220,110,'+(.5+.1*Math.sin(t*4)+(st-3)*.1)+')');gd.addColorStop(1,'rgba(255,200,80,0)');
  ctx.save();ctx.scale(1,.28);ctx.fillStyle=gd;ctx.beginPath();ctx.arc(0,0,12*S,0,6.3);ctx.fill();ctx.restore();
  // 4+: back half of the orbiting stars
  if(st>=4)cbOrbit(st,t,S,true);
  // 5: golden flame outline around the body + halo pillar
  if(st===4){var sl4=cbSil(sp.c,'#fff0a0');ctx.globalAlpha=.35+.2*Math.sin(t*5);ctx.drawImage(sl4,ox-S,oy,CBW*S,CBH*S);ctx.drawImage(sl4,ox+S,oy,CBW*S,CBH*S);ctx.drawImage(sl4,ox,oy-S,CBW*S,CBH*S);ctx.globalAlpha=1}
  if(st>=5){
    var g=ctx.createLinearGradient(0,-40*S,0,0);g.addColorStop(0,'rgba(255,214,90,0)');g.addColorStop(.6,'rgba(255,200,70,'+(.22+.08*Math.sin(t*3))+')');g.addColorStop(1,'rgba(255,240,170,.38)');
    ctx.fillStyle=g;ctx.fillRect(-9*S,-40*S,18*S,40*S);
    var sil=cbSil(sp.c,'#ffcf4a'),fl=Math.sin(t*9)>0?1:0;
    ctx.globalAlpha=.75;
    ctx.drawImage(sil,ox-S,oy-S*fl,CBW*S,CBH*S);ctx.drawImage(sil,ox+S,oy-S*fl,CBW*S,CBH*S);ctx.drawImage(sil,ox,oy-S*(1+fl),CBW*S,CBH*S);ctx.drawImage(sil,ox,oy+S,CBW*S,CBH*S);
    ctx.globalAlpha=1;
  }
}
function cbOrbit(st,t,S,back){
  var n=st===4?3:5,cy=-14*S;
  for(var i=0;i<n;i++){var a=t*2+i*6.283/n,z=Math.sin(a);if(back?z>0:z<=0)continue;
    var x=Math.cos(a)*13*S,y=cy+z*3*S;ctx.globalAlpha=back?.6:1;cbStar5(x,y,Math.max(1,S*(back?.8:1.2)),'#fff',STAR_GOLD[2])}
  ctx.globalAlpha=1;
}
function cbStarFront(st,t,S,top){
  if(st<2)return;
  var i;
  // 2+: twinkling stars around the hero
  var tw=st===2?3:st===3?4:6;
  for(i=0;i<tw;i++){var ph=(t*1.3+i*.37)%1,x=((i*53)%25-12)*S,y=-(8+(i*29)%26)*S;if(ph>.6)continue;
    ctx.globalAlpha=Math.sin(ph/.6*Math.PI);cbStar5(x,y,Math.max(1,S*.9),'#fff',st>=5?'hsl('+((t*90+i*80)%360)+',100%,75%)':STAR_GOLD[1])}
  ctx.globalAlpha=1;
  if(st>=4)cbOrbit(st,t,S,false);
  // 5: star crown floating above the head
  if(st>=5){var hy=top-4*S+Math.sin(t*2.5)*S;
    for(i=0;i<5;i++){var a=t*1.2+i*1.2566,x2=Math.cos(a)*7*S,y2=hy+Math.sin(a)*1.6*S;ctx.globalAlpha=Math.sin(a)>0?1:.55;cbStar5(x2,y2,Math.max(1,S*.8),'#fff',STAR_GOLD[1])}
    ctx.globalAlpha=1;}
}

function drawHeroModel(hd,o){
  var t=o.t,walking=!!o.walking,p=o.p===undefined?-1:o.p,wp=hd.wp,style=STYLE[wp.k],front=!!o.front;
  var S4=o.px||3;
  ctx.save();ctx.translate(o.x,o.y);if(o.scale)ctx.scale(o.scale,o.scale);
  ctx.imageSmoothingEnabled=false;
  var dead=!!o.dead,al=1;
  ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(0,2,7*S4,6,0,0,6.3);ctx.fill();
  if(dead){var dp=clamp(o.deadT/.5,0,1);ctx.rotate(-dp*1.45);al=1-clamp((o.deadT-1.4)/.9,0,1);ctx.globalAlpha=al}
  if(o.hurt>0&&'filter' in ctx)ctx.filter='brightness('+(1+o.hurt*1.6)+') saturate(.7)';
  var f=(Math.sin(t*2.5)>0?1:0)|(Math.sin(t*(walking?10:3))>0?2:0);
  var pose=0;
  if(!front){
    if(walking){pose=1+(Math.floor(((t*14/Math.PI)%2+2)%2*2)%4);f&=2}
    if(p>=0){pose=p<.3?5:(p<.75?6:0);f&=2}
  }
  var tier=dead?0:hd.r;
  pxTierBack(tier,t,S4,26*S4);
  if(tier>=2){ctx.shadowColor=tier===4?'hsl('+((t*120)%360)+',100%,65%)':RCOL[tier];ctx.shadowBlur=(tier===2?6:tier===3?10:14)+Math.sin(t*4)*3}
  var sp=cbSprite(hd,pose,f,front),ox=-CBW*S4/2,oy=-CB_FOOT*S4,st=dead?1:(o.star||1);
  if(st>=3){ctx.save();ctx.shadowBlur=0;cbStarBack(st,t,S4,sp,ox,oy);ctx.restore()}
  ctx.drawImage(sp.c,ox,oy,CBW*S4,CBH*S4);
  ctx.shadowBlur=0;
  pxTierFront(tier,t,S4,26*S4);
  cbStarFront(st,t,S4,oy+CBT*S4);
  if(pose===6&&p<.5&&!dead){ // dust kicked up by the lunge
    ctx.fillStyle='rgba(230,220,200,'+(.6*(1-(p-.3)/.2))+')';for(var di=0;di<4;di++){var dd=(p-.3)*90+di*6;ctx.fillRect(Math.round(-6*S4-dd-di*4),-4-di*3,S4,S4)}
  }
  // weapon, rotating around the hand
  var ang=.55,ext=0,sw=walking?Math.sin(t*14):0;
  if(style==='swing'){
    if(p<0)ang=walking?.3+sw*.12:.55+Math.sin(t*2.5)*.05;
    else if(p<.3)ang=lerp(.55,-.95,ease(p/.3));else if(p<.55)ang=lerp(-.95,2.0,ease((p-.3)/.25));else ang=lerp(2.0,.55,ease((p-.55)/.45));
  }else if(style==='thrust'){
    ang=p<0?(walking?.7:.9):1.35;
    if(p>=0){ext=p<.3?-8*ease(p/.3):(p<.55?lerp(-8,38,ease((p-.3)/.25)):lerp(38,0,ease((p-.55)/.45)))}
  }else if(style==='cast'){
    ang=p<0?(walking?.3:.35+Math.sin(t*2.5)*.04):(p<.5?lerp(.35,-.5,ease(p/.5)):lerp(-.5,.35,ease((p-.5)/.5)));
  }else{ang=p<0?(walking?1.0:1.2):1.5;if(p>=0&&p>.5)ext=-5*(1-(p-.5)*2)}
  var rot;
  if(style==='swing')rot=ang-.55;
  else if(style==='thrust')rot=wp.k==='fist'?0:(ang-.9)*3.5;
  else if(style==='cast')rot=ang-.35;
  else rot=wp.k==='gun'?ang+.37:ang-1.2;
  if(!front&&p<0&&wp.k!=='fist'&&wp.k!=='gun')rot+=.6; // side view: weapon leans toward the monsters, clear of the face
  var hx=ox+(sp.hand[0]+1)*S4,hy=oy+(sp.hand[1]+CBT+1)*S4;
  if(wp.k==='fist')hx+=ext;else{hx+=Math.sin(rot)*ext;hy-=Math.cos(rot)*ext}
  if(p>=.3&&p<.75&&style==='swing'){
    ctx.save();ctx.globalAlpha=.55*al*(1-(p-.3)/.45);ctx.strokeStyle=wp.c;ctx.lineWidth=12;ctx.lineCap='butt';ctx.beginPath();ctx.arc(hx,hy,15*S4,-.95-Math.PI/2,ang-.55-Math.PI/2);ctx.stroke();ctx.restore();
  }
  var W2=pxWeapon(wp,hd.pal.s),ws=S4*.85;
  ctx.save();ctx.translate(hx,hy);ctx.rotate(rot);
  if((o.sig||1)>=5){ctx.shadowColor=wp.c;ctx.shadowBlur=6+Math.min(o.sig,20)}
  if(st>=4){ctx.shadowColor=st>=5?'#ffd24d':'#fff1b0';ctx.shadowBlur=Math.max(ctx.shadowBlur,(st>=5?14:8)+Math.sin(t*5)*3)}
  ctx.drawImage(W2.c,-(W2.x+.5)*ws,-(W2.y+.5)*ws,W2.c.width*ws,W2.c.height*ws);
  ctx.restore();
  if(o.shield){ctx.globalAlpha=.35+.1*Math.sin(t*6);ctx.fillStyle='#7fb2ff';ctx.beginPath();ctx.ellipse(0,-15*S4,11*S4,17*S4,0,0,6.3);ctx.fill();ctx.strokeStyle='#cfe3ff';ctx.lineWidth=2;ctx.stroke();ctx.globalAlpha=1}
  if('filter' in ctx)ctx.filter='none';
  ctx.restore();
}
