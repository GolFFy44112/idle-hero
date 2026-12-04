'use strict';
// Pixel-art sprites: heroes (built from parts using each hero's data), weapons, pets.
// Sprites are char maps: each char is a colour key, '.' is transparent. Most are drawn
// as a left half and mirrored, then given a dark outline.

function pxHex(c){c=c.replace('#','');if(c.length===3)c=c[0]+c[0]+c[1]+c[1]+c[2]+c[2];return [parseInt(c.substr(0,2),16),parseInt(c.substr(2,2),16),parseInt(c.substr(4,2),16)]}
function pxShade(c,f){var a=pxHex(c);for(var i=0;i<3;i++)a[i]=Math.round(f>0?a[i]+(255-a[i])*f:a[i]*(1+f));return 'rgb('+a.join(',')+')'}
// mirror half rows (outer..centre) into full rows; rows are left-padded to width w
function pxMirror(rows,w){return rows.map(function(r){r=r.length<w?Array(w-r.length+1).join('.')+r:r;return r+r.split('').reverse().join('')})}
// paint rows onto a grid at (x,y); '.' leaves the grid alone
function pxStamp(g,rows,x,y){for(var j=0;j<rows.length;j++){var r=rows[j];for(var i=0;i<r.length;i++){var ch=r[i];if(ch==='.')continue;var Y=y+j,X=x+i;if(Y>=0&&Y<g.length&&X>=0&&X<g[0].length)g[Y][X]=ch}}}
function pxGrid(w,h){var g=[];for(var j=0;j<h;j++){g.push([]);for(var i=0;i<w;i++)g[j].push('.')}return g}
var pxTmp=null;
function pxRGB(v){
  if(v.charAt(0)==='#')return pxHex(v);
  var m=/^rgb\((\d+),(\d+),(\d+)\)$/.exec(v);if(m)return [+m[1],+m[2],+m[3]];
  if(!pxTmp){pxTmp=document.createElement('canvas').getContext('2d')}
  pxTmp.fillStyle='#000';pxTmp.fillStyle=v;var s=pxTmp.fillStyle;
  if(s.charAt(0)==='#')return pxHex(s);
  return s.replace(/[^\d,.]/g,'').split(',').slice(0,3).map(Number);
}
// render a grid with a palette to a canvas (1 px per cell), with outline
function pxCanvas(g,pal,outline){
  var h=g.length,w=g[0].length,c=document.createElement('canvas');c.width=w;c.height=h;
  var x=c.getContext('2d'),id=x.createImageData(w,h),d=id.data,cache={};
  function rgb(k){if(!cache[k]){var v=pal[k]||'#ff00ff';cache[k]=pxRGB(v)}return cache[k]}
  var ol=outline?pxHex(outline):null;
  for(var j=0;j<h;j++)for(var i=0;i<w;i++){
    var ch=g[j][i],o=(j*w+i)*4;
    if(ch!=='.'){var c3=rgb(ch);d[o]=c3[0];d[o+1]=c3[1];d[o+2]=c3[2];d[o+3]=255}
    else if(ol&&((i>0&&g[j][i-1]!=='.')||(i<w-1&&g[j][i+1]!=='.')||(j>0&&g[j-1][i]!=='.')||(j<h-1&&g[j+1][i]!=='.'))){d[o]=ol[0];d[o+1]=ol[1];d[o+2]=ol[2];d[o+3]=255}
  }
  x.putImageData(id,0,0);return c;
}
function pxDraw(c,x,y,s){var sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false;ctx.drawImage(c,x,y,c.width*s,c.height*s);ctx.imageSmoothingEnabled=sm}

// ================= HEROES =================
// hero bodies live in chibi.js; this file keeps rarity effects and weapons
function pxPad(rows){return rows.map(function(r){return '......'+r})}
// move the cells of a rectangle by (dx,dy); cells left behind become empty
function pxShift(g,x0,x1,y0,y1,dx,dy){
  var cut=[],j,i;
  for(j=y0;j<=y1;j++)for(i=x0;i<=x1;i++){if(g[j]&&g[j][i]!==undefined&&g[j][i]!=='.'){cut.push([i,j,g[j][i]]);g[j][i]='.'}}
  cut.forEach(function(c){var X=c[0]+dx,Y=c[1]+dy;if(Y>=0&&Y<g.length&&X>=0&&X<g[0].length)g[Y][X]=c[2]});
}

// ---- rarity effects: N plain, R ring, SR ring + glow, SSR + gold sparkles, UR + aura pillar, orbs, embers ----
function pxSpark(x,y,s,col){ctx.fillStyle=col;ctx.fillRect(x-s/2,y-s*1.5,s,s*3);ctx.fillRect(x-s*1.5,y-s/2,s*3,s)}
function pxTierBack(r,t,S,h){
  if(r<1)return;
  var col=RCOL[r];
  if(r===4){ctx.save();ctx.scale(.7,1);var gr=ctx.createRadialGradient(0,-h*.45,4,0,-h*.45,h*.95);gr.addColorStop(0,'rgba(255,60,110,'+(.45+.12*Math.sin(t*3))+')');gr.addColorStop(.6,'rgba(160,40,255,.18)');gr.addColorStop(1,'rgba(160,40,255,0)');ctx.fillStyle=gr;ctx.fillRect(-h*1.4,-h*1.45,h*2.8,h*1.5);ctx.restore()}
  if(r===3){var g3=ctx.createRadialGradient(0,-h*.5,4,0,-h*.5,h*.8);g3.addColorStop(0,'rgba(255,200,80,.28)');g3.addColorStop(1,'rgba(255,200,80,0)');ctx.fillStyle=g3;ctx.fillRect(-h,-h*1.3,h*2,h*1.4)}
  // dotted ring at the feet
  var n=r>=3?20:14,rx=10*S,ry=2.5*S,rot=t*(r>=3?1.6:1);
  for(var i=0;i<n;i++){var a=rot+i/n*6.283,y=Math.sin(a)*ry;if(y<0)continue;ctx.globalAlpha=.45+.35*Math.sin(t*4+i);ctx.fillStyle=(r===4&&i%2)?'#ffd24d':col;ctx.fillRect(Math.round(Math.cos(a)*rx-S/2),Math.round(y-S/2),S,S)}
  ctx.globalAlpha=1;
}
function pxTierFront(r,t,S,h){
  if(r<1)return;
  var col=RCOL[r],i,u,x,y;
  // front half of the ring
  var n=r>=3?20:14,rx=10*S,ry=2.5*S,rot=t*(r>=3?1.6:1);
  for(i=0;i<n;i++){var a=rot+i/n*6.283;y=Math.sin(a)*ry;if(y>=0)continue;ctx.globalAlpha=.45+.35*Math.sin(t*4+i);ctx.fillStyle=(r===4&&i%2)?'#ffd24d':col;ctx.fillRect(Math.round(Math.cos(a)*rx-S/2),Math.round(y-S/2),S,S)}
  ctx.globalAlpha=1;
  if(r>=3){ // rising sparkles
    var cnt=r===4?9:6;
    for(i=0;i<cnt;i++){u=(t*.45+i/cnt)%1;x=Math.round((rnd(i*7+r)*2-1)*10*S);y=Math.round(-u*h*1.25);
      ctx.globalAlpha=Math.sin(u*Math.PI);
      if(i%3===0)pxSpark(x,y,Math.max(1,S*.6),r===4?'#ffe0f0':'#fff3b0');else{ctx.fillStyle=r===4?(i%2?'#ff5a7a':'#ffb84d'):'#ffd24d';ctx.fillRect(x,y,S,S)}}
    ctx.globalAlpha=1;
  }
  if(r===4){ // orbiting orbs
    for(i=0;i<3;i++){var b=t*2.2+i*2.094,ox=Math.cos(b)*12*S,oy=-h*.55+Math.sin(b)*3*S;if(Math.sin(b)>0)continue;
      ctx.fillStyle='#fff';ctx.fillRect(Math.round(ox-S),Math.round(oy-S),S*2,S*2);ctx.fillStyle='#ff5a7a';ctx.globalAlpha=.6;ctx.fillRect(Math.round(ox-S*1.5),Math.round(oy-S*.5),S*3,S);ctx.fillRect(Math.round(ox-S*.5),Math.round(oy-S*1.5),S,S*3);ctx.globalAlpha=1}
  }
}

// ---- weapons: drawn pointing up; 'H' is the hand (pivot), '@' is a pivot drawn in weapon colour ----
var PX_WEAP={
 axe:[".22L22.","322L223","322L223",".22L22.","...L...","...L...","...L...","...L...","...L...","...L...","...H...","...l..."],
 mace:[".Y.Y.","Y222Y","21222","22222",".222.","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..H..","..Y.."],
 hammer:["3222223","2111112","YYYYYYY","3222223","...L...","...L...","...L...","...L...","...L...","...L...","...L...","...H...","...Y..."],
 spear:["..1..",".121.",".121.",".121.","..2..",".YYY.","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..H..","..L..","..L.."],
 valk:["...1...","..121..","..121..","..121..","...2...","W.YYY.W","WW.L.WW",".W.L.W.","...L...","...L...","...L...","...L...","...L...","...L...","...L...","...L...","...L...","...L...","...L...","...H...","...L...","...L..."],
 trident:["1.1.1","2.2.2","2.2.2","22222","..Y..","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..H..","..L..","..L.."],
 scythe:["L1222..","L2..322","L....32","L.....3","L......","L......","L......","L......","L......","L......","L......","L......","L......","L......","L......","H......","L......","L......"],
 orbstaff:[".122.","1W222","22222",".223.","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..H..","..L..","..L.."],
 crystal:["..W..",".W21.","W2223",".223.","..3..","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..H..","..L..","..L.."],
 leaf:["2...2","22.22","32L23",".3L3.","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..H..","..L..","..L.."],
 crescent:[".222.","2...3","2....","2...3",".222.","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..H..","..L..","..L.."],
 skull:[".BBB.","B2B2B","BBBBB",".B.B.","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..L..","..H..","..L..","..L.."],
 orb:[".122.","1W222","22222","22223",".233.",".....","..H.."],
 tome:["322222","3WWWW2","3W22W2","3WWWW2","3WW2W2","322222","..H..."],
 hourglass:["LLLLL",".1W1.","..1..",".W2W.","LLLLL",".....","..H.."],
 lute:["..L..","..L..","..L..","..L..","..L..",".222.","22K22","22222",".222.","..H.."],
 bow:["22..","W.2.","W..2","W..2","W..2","W..H","W..2","W..2","W..2","W.2.","22.."],
 gun:[".2.",".K.",".K.",".K.",".K.","YK.",".KH",".LL",".LL"],
 fist:["Y2Y2","2222","21@2","3223"],
 wrench:["2.2","2.2","222",".L.",".L.",".L.",".L.",".L.",".L.",".L.",".H.",".L."]
};
function pxBlade(wp){
  var n=Math.round((wp.len||50)/4.5),w=(wp.w||8)>=7?3:2,rows=[];
  var pad=w===3?'..':'..';
  rows.push(pad+'W'+(w===3?'.':'')+pad);
  for(var i=0;i<n;i++)rows.push(pad+(w===3?'W22':'W2')+pad);
  rows.push(wp.k==='dagger'?'.yYYy.'.substr(0,4+w)+'':'yYYYYy'.substr(0,4+w));
  rows.push(pad+(w===3?'LH.':'HL')+pad);rows.push(pad+(w===3?'LL.':'LL')+pad);rows.push(pad+(w===3?'YY.':'YY')+pad);
  return rows;
}
function pxWeapon(wp,skin){
  if(wp._px)return wp._px;
  var k=wp.k,v=wp.v,rows;
  if(k==='blade'||k==='dagger')rows=pxBlade(wp);
  else if(k==='hammer')rows=PX_WEAP[v==='mace'?'mace':'hammer'];
  else if(k==='spear')rows=PX_WEAP[v==='valk'?'valk':'spear'];
  else if(k==='staff')rows=PX_WEAP[{crystal:'crystal',leaf:'leaf',crescent:'crescent',skull:'skull'}[v]||'orbstaff'];
  else rows=PX_WEAP[k]||PX_WEAP.wrench;
  var w=0,px=0,py=0;rows.forEach(function(r,j){w=Math.max(w,r.length);var a=r.indexOf('H'),b=r.indexOf('@');if(a>=0){px=a;py=j}if(b>=0){px=b;py=j}});
  var g=pxGrid(w,rows.length);pxStamp(g,rows,0,0);
  var c=wp.c,pal={'1':pxShade(c,.4),'2':c,'3':pxShade(c,-.35),'@':c,L:'#6b4423',l:'#4a2e17',Y:'#ffd24d',y:'#c99a2a',W:'#f4f7ff',K:'#3a3a46',B:'#f3efe0',H:skin};
  return (wp._px={c:pxCanvas(g,pal,'#16121f'),x:px,y:py});
}

// ================= PETS =================
// 20x18 sprites, half width 10, rows bottom-aligned; P blush, N nose, E eye, i highlight, W white, K black, Y gold
var PX_PET_COMMON={E:'#22223a',i:'#ffffff',P:'#f29a9a',N:'#3a2430',W:'#fbfbff',K:'#2a2a35',Y:'#ffd24d',y:'#c99a2a'};
var PX_PETS=[
 [{A:'#f2a444',a:'#c97a2a',B:'#fff1dc',N:'#ef7088'},["A.......","AA......","ABA.....","ABAAAAAA","AAAAaAaA","AAAAAAAA","AAEiAAAA","AAEEAAAA","PAAAABBB",".AAAABBN","...AAAAA","..aAAABB","..aAAABB","...BB..."]],
 [{A:'#e8c48a',a:'#b88f55',B:'#fff4e0',C:'#8a5a30'},["..CCAAAA",".CCAAAAA","CCCAAAAA","CCAAAAAA","CCAEiAAA","CCAEEAAA",".CAAAABB","..PAABBN","...AABBB","...aAAAA","..aAAAAB","..aAAAAB","...BB..."]],
 [{A:'#f4f4fa',a:'#c8c8d8',B:'#ffb3c8',N:'#ff8aa8'},["AA......","ABA.....","ABA.....","ABA.....","AAAAAAAA","AAAAAAAA","AEiAAAAA","AEEAAAAA","PAAAAAAN",".AAAAAAA","..AAAAAA","..aAAAAA","..aAAAAA","...AA..."]],
 [{A:'#ffd84a',a:'#e0a820',C:'#ff9a2a'},["......AA",".......A","...AAAAA","..AAAAAA",".AAAAAAA",".AAEiAAA",".AAEEAAA",".PAAAACC",".AAAAAAC","AaAAAAAA","AaAAAAAA",".aAAAAAA","..AAAAAA","....CC.."]],
 [{A:'#6cc45a',a:'#3f8f3a',B:'#d8f0a0'},["..AAA...",".AWWWA..",".AWEWA..",".AWWWAAA","AAAAAAAA","AAAAAAAA","APAAAAAA","AAaaaaaa",".AAAAAAA","..ABBBBB",".aABBBBB","aaAABBBB","AAA..AA."]],
 [{A:'#7cc46a',a:'#4f9040',B:'#c9a24a',b:'#8a6a2a',Y:'#ffe08a'},["....AAAA","...AAAAA","...AEiAA","...AEEAA","...PAAAA","....AAAA","..bbBBBB",".bBBYBBB","bBBYBYBB","bBBBYBBB","bBBYBYBB",".bBBBYBB","..bbbbbb",".AA....."]],
 [{A:'#d8dce8',a:'#9aa2b8',B:'#ffffff',C:'#5a6078'},["C.......","CA......","AAA.....","ABAA....","ABAAAAAA","AAAAAAAA",".AEiAAAA",".AEEAAAA","..AAABBB","...ABBBN","....BBBB","...aAABB","..aAAABB","..aAABBB","...CC..."]],
 [{A:'#8a93a8',a:'#5a6278',B:'#d8dce8',C:'#3a3f50',E:'#ffd24d'},["A.......","AA......","ACA.....","ACAAAAAA","AAAAAaaA","AAAAAAAA","AAEiAAAA","AaEEAAAA",".aAABBBB","..aABBBN","...ABBBB","..aAAABB","..aAAABB","...CC..."]],
 [{A:'#a8744a',a:'#7a5030',B:'#f0dcb0',Y:'#ffd24d',C:'#e0a030'},["A.......","AA......","AAAAAAAA","ABBBBBAA","BYYYYBBA","BYEEYBBA","BYEiYBBA","BYYYYBBC","ABBBBBCC","AaBaBBBB","AaBBaBBB",".AaBBBBB","..AAAAAA","...CC..."]],
 [{A:'#a8703a',a:'#7a4a20',B:'#e8c48a'},["AA......","ABA.....","AAAAAAAA",".AAAAAAA",".AAEiAAA",".AAEEAAA",".PAABBBB","..AABBBN","...ABBBB","..aAAAAA",".aAAABBB",".aAAABBB","..aAABBB","..AAA..."]],
 [{A:'#f4f4f8',a:'#c8c8d8'},["KK......","KKK.....",".AAAAAAA","AAAAAAAA","AKKKAAAA","KKiEKAAA","AKEEKAAA","AAKKAAAA","APAAAAAK",".AAAAAAA","..KKAAAA",".KKKAAAA",".KKKAAAA","..KAAAAA","..KK...."]],
 [{A:'#8a5a3a',a:'#5a3a22',B:'#e8b8a0',C:'#3a2418'},["C.......","CA......","AACCCCCC","AAAAAAAA","AAEiAAAA","AAEEAAAA","AAAAABBB","AAAABNBB",".AWABBBB",".WAAAAAA","..aAAAAA",".aAAAAAA",".aAAAAAA","..CC...."]],
 [{A:'#f8f8f0',a:'#c8c8b8',G:'#2f8a5a',C:'#ffb030'},["..GGGGGG","...GGGGG","..GGGGGG",".GGEiGGG",".GGEEGGG",".GGGGCCC","..GGCCCC","...WWWWW","..AAAAAA",".aAAAAAA","aaAAAAAA",".aAAAAAA","..aAAAAA","...CC..."]],
 [{Y:'#ffd24d',K:'#2a2a35',W:'#dff4ff',w:'#a8d8f0'},["K.......",".K......","..KYYYYY","WW.YYYYY","WwWYYYYY","WwWYEiYY",".WWYEEYY","...YYYYY","..KKKKKK","..YYYYYY","..KKKKKK","...YYYYY","....KKKK",".......K"]],
 [{A:'#c8a070',a:'#946a40',B:'#fff4e0',L:'#e8e0ff',K:'#4a3020'},["L.L.....",".LL.L...","..LL....","AA.L.AAA","ABA.AAAA",".AAAAAAA","..AEiAAA","..AEEAAA","...AAAAA","...PABBB","....ABBN","...aAAAW","..aAWAAA","..aAAAAW","...KK..."]],
 [{A:'#f09030',a:'#c06010',K:'#2a2020',B:'#fff4e0'},["A.......","ABA.....","AAAAAAKA","AKAAAAAK","AAAKAAAA","AAEiAAAA","KAEEAAAK","AAAAABBB",".AAABBBN","..AABWBB","...AAWAA","..aAAAAA","..aKAAKA","..aAAAAA","...KK..."]],
 [{A:'#f0b040',a:'#c08020',B:'#fff0d0',M:'#c0601a',m:'#8a3a10'},["..MMMMMM",".MMMMMMM","MMMAAAAA","MMAAAAAA","MMAEiAAA","MMAEEAAA","MMPAABBB","mMMAABBN",".mMMABBB","..mMMMMM","...AAAAA","..aAAAAA","..aAAAAA","...AA..."]],
 [{A:'#8a5a30',a:'#5a3a1a',C:'#ffe14a'},["......WW","....WWWW","...WWWWW","...WEiWW","...WEEWW","....WWCC","AA...WWC","AAA.AAAA","AAAAAAAA","aAAAAAAA",".aaAAAAA","..a.aAAA","..C..AAA","....CC.."]],
 [{A:'#a06ad8',a:'#6a3aa0',B:'#ffd24d'},["....AAAA","..AAAAAA",".AAAAAAA",".AAWAAAA",".AAAAAAA",".AEiAAAA",".AEEAAAA",".PAAAAAA","..AAAAAA",".AaAaAaA",".A.A.A.A","A..A..A.","A...A..A"]],
 [{A:'#5a8ab8',a:'#3a5a80',B:'#e8f0f8'},["......AA",".....AAA","...AAAAA","..AAAAAA",".AAAAAAA",".AEiAAAA",".AEEAAAA","AAAAAAAA","AKKKKKKK","AWKWKWKW","ABBBBBBB",".aBBBBBB","AA.aBBBB","....aaaa"]],
 [{A:'#4ab84a',a:'#2a7a2a',B:'#c8f0a0',C:'#e04a5a'},["...AAAAA","..AAAAAA","..AEiAAA","..AEEAAA","...AAAAA","....AAAA",".......C","..aaAAAA",".aAAAAAA","aAABBBBB","aAAAAAAA",".aaaaaaa"]],
 [{A:'#7a5ab0',a:'#4a3080',W:'#b8a0e8',w:'#8a70c8',E:'#ff4a6a',C:'#8fe0ff'},["....A...","....AA..","....AAAA","W..AAAAA","WW.AEiAA","WWWAEEAA","WwWWAAAA","WwwWWAiA","WwwwWAAA","W.wwWACC","...w.AAC",".....AAA"]],
 [{A:'#f8f4ff',a:'#c8c0e0',R:'#ff8ab0',B:'#8fd0ff',G:'#b08aff'},[".......Y","......YY","..A...Yy","..AA.AAA",".RAAAAAA","RRAAAAAA","BRAEiAAA","BRAEEAAA","GBRAAAAA","GBRAAAAA",".GBAAPAA","..BAAAAN","...aAAAA","..aAAAAA","..aAAAAA","...YY..."]],
 [{A:'#e84a3a',a:'#a02a1a',B:'#ffd280',W:'#ff9a5a'},["Y.......","YY......",".YAAAAAA","..AAAAAA",".AAEiAAA",".AAEEAAA","WAAAAAAA","WW.AABBB","WWW.ABBB","WWWAABBB","W.aAABBB","..aAABBB","..aAAABB","...AA..."]],
 [{T:'#2a8a8a',t:'#1a5a6a',O:'#4ad0c0',B:'#2a6ad0',C:'#ffd24d'},["....T..Y","..T.TT.Y",".TYTYTTT","TYOYTTBB","TTYTTBBB","TTTTBEiB","tTTTBEEB","tTYTTBBC","ttTTTBBB",".tYTTBBB","..tTTBBB","...tTBBB","....tBBB",".....CC."]],
 [{W:'#fafaff',w:'#c8d0e0',C:'#ff9a3a'},["......YY",".....WWW","....WWWW","....WEWW","....WWWC",".....WCC","......WW","WW....WW","WWW...WW","wWWW.WWW","wwWWWWWW",".wwWWWWW","..wwWWWW","...wwwww"]],
 [{A:'#4ad08a',a:'#2a8a5a',B:'#c8f0b0',F:'#ff7a3a',E:'#c0201a'},["..F.F.F.",".FFFFFFF","FFAAAAAA","FAAAAAAA","FAEiAAAA","FAEEAAAA","FFAAAAAA",".FFAAAAK","..FAABBB","...AABBB",".aAAABBB","aA.AABBB","...AABBB","..AA...."]],
 [{Y:'#ffd24d',a:'#c99a2a',K:'#3a2010',E:'#c0201a'},[".......K",".......Y",".......Y",".......Y","YY.....Y","YaY...YY",".YY..YYY","..YYYYYY","...YEiYY","...YEEYY","..aYYYYY",".a.aYYYY","a.a.aYYY","...a.a.."]],
 [{B:'#8fd0ff',b:'#5a9ad8',P:'#b08aff',p:'#7a5ad0',K:'#2a2a45'},[".....K..","......K.","BBB....K","BbBB...K","BbYbB..K","BbbbBB.K",".BBbbBBK","..BBBBBK","..PPPP.K",".PpYpP.K",".PppPP.K","..PPP..K"]],
 [{A:'#a8b0d0',a:'#7a84a8',R:'#ff4a6a'},["...YYYYR","AA.AAAAA","AAAAAAAA","AaAAEiAA","AaAAEEAA","AaAAAAAA","AaaAAAAA",".aaAWAAA","..a.W.AA","..aAA.AA",".aAAAA.A",".aAAAAAA","..aAAAAA","..YY..YY"]]
];
var PXPW=20,PXPH=18;
// frame 0 normal, 1 blink, 2 squash (crouch before / after a hop)
function pxPetSprite(i,fr){
  fr=fr||0;var d=PETS[i];d._px=d._px||[];if(d._px[fr])return d._px[fr];
  var def=PX_PETS[i]||PX_PETS[0],rows=pxMirror(def[1],10),g=pxGrid(PXPW,PXPH);
  pxStamp(g,rows,0,PXPH-1-rows.length);
  var pal={};for(var k in PX_PET_COMMON)pal[k]=PX_PET_COMMON[k];for(k in def[0])pal[k]=def[0][k];
  if(!pal.a&&pal.A)pal.a=pxShade(pal.A,-.3);
  if(fr===1){ // close the eyes: lowest eye cell in each column becomes a line, the rest skin
    for(var x=0;x<PXPW;x++){var low=-1;for(var y=0;y<PXPH;y++)if(g[y][x]==='E'||g[y][x]==='i')low=y;
      for(y=0;y<PXPH;y++)if(g[y][x]==='E'||g[y][x]==='i')g[y][x]=y===low?'E':(g[y][x+1]&&g[y][x+1]!=='.'&&g[y][x+1]!=='E'&&g[y][x+1]!=='i'?g[y][x+1]:(g[y][x-1]||'a'))}
  }else if(fr===2){
    pxShift(g,0,PXPW-1,0,PXPH-3,0,1);
  }
  return (d._px[fr]=pxCanvas(g,pal,'#16121f'));
}
function drawPetSprite(i,x,y,s,fr){var c=pxPetSprite(i,fr);pxDraw(c,Math.round(x-c.width*s/2),Math.round(y-(PXPH-1)*s),s)}

// ================= MONSTERS =================
// [scale, half width, frames...]; colours come from the monster's hue
var PX_MON={
 slime:[4,11,[
  ["......aaAA","....aAAAAA","...aAABBAA","..aAABBAAA","..aAABAAAA",".aAAAAAAAA",".aAAWWAAAA",".aAAWEAAAA","aaAAWEAAAA","aaAAAAAKAA","aaaAAAAAKK","aaaAAAAAAA",".aaaaaaaaa"],
  ["....aaaAAA","..aaAABBAA",".aAAABBAAA",".aAAABAAAA","aAAAAAAAAA","aAAAWWAAAA","aAAAWEAAAA","aaAAWEAAAA","aaAAAAAKAA","aaaAAAAAKK","aaaaAAAAAA","aaaaaaaaaa"]]],
 bat:[4,12,[
  ["VV.......A..","VwV......AA.","VwwV.....AAA",".VwwV...AAAA",".VwwwVVAAAAA","..VwwwVAARAA","..VwwwVAARAA","...VwVVAAAAA","....V..AAWAA",".......AAAAA","........aAAA",".........a.a"],
  [".........A..",".........AA.","........AAAA","....VVVAAAAA","..VVwwVAARAA",".VwwwwVAARAA","VwwwwwVAAAAA","VwwwwVVAAWAA","VwwV.V.AAAAA","V.V....aAAAA","........aAAA",".........a.a"]]],
 goblin:[4,10,[
  ["A.........","AA....aAAA","AAA..aAAAA",".AAAaAAAAA","..AAAAAAAA","...AYKAAAA","...AYYAAAA","...aAAAAAA","....aAKKKK","....aAAWAW","...LLLLLLL","..ALLLLLLL","..AaLLLYLL","..A.LLLLLL","....aAA...","....KKK..."]]],
 skeleton:[4,10,[
  ["....BBBBBB","...BBBBBBB","..BBBBBBBB","..BKKKBBBB","..BKGKBBBB","..BKKKBBBK","...BBBBBBB","....BKBKBK","....BBBBBB",".........B",".....BBBBB","..B..KKKKB","..B..BBBBB","..B..KKKKB","..b..BBBBB",".........B","......BBBB","......B...","......B...",".....BB..."]]],
 ghost:[4,10,[
  ["....aAAAAA","..aAAAAAAA",".aAAAAAAAA",".AAAAAAAAA","aAAKKAAAAA","aAAKKAAAAA","aAAKKAAAAA","aAAAAAAAAK","aAAAAAAAAK","aAAAAAAAAA","aAAAAAAAAA","aAAAAAAAAA","aA.aAA.aAA",".a...a...a"],
  ["....aAAAAA","..aAAAAAAA",".aAAAAAAAA",".AAAAAAAAA","aAAKKAAAAA","aAAKKAAAAA","aAAKKAAAAA","aAAAAAAAAK","aAAAAAAAAK","aAAAAAAAAA","aAAAAAAAAA","aAAAAAAAAA","aAAa.AAAa.","..a...aa.."]]],
 golem:[5,12,[
  ["........BBBB",".......BGGBB",".......aBBBB","..aaa.aAAAAA",".aAAaAAaAAAA",".aAAaAAAAKAA",".aAAaAAKAAAA",".aAAa.AAAAAA",".aAAa.AAaAAA",".aBAa.AAAAAA","..aa..aAAAAA","......AAAAAA","......aAAA..","......aAAA..",".....aaaaa.."]]]
};
function pxMonPal(kind,h){
  if(kind==='skeleton')return {B:'#f3efe0',b:'#b8b2a0',K:'#1b1626',G:hsl(h+160,90,60)};
  if(kind==='golem')return {A:hsl(h,18,44),a:hsl(h,18,34),B:hsl(h,18,54),K:hsl(h,18,26),G:hsl(h+180,100,62)};
  if(kind==='ghost')return {A:hsl(h,60,85),a:hsl(h,55,66),K:'#1a1630'};
  if(kind==='bat')return {A:hsl(h,40,42),a:hsl(h,40,30),V:hsl(h,45,20),w:hsl(h,45,32),R:'#ff4a5e',W:'#ffffff'};
  if(kind==='goblin')return {A:hsl(h,45,46),a:hsl(h,45,34),Y:'#ffe14a',K:'#1b1626',W:'#ffffff',L:'#7a4a22'};
  return {A:hsl(h,70,52),a:hsl(h,70,38),B:hsl(h,80,78),W:'#ffffff',E:'#1a1a2e',K:'#1a1a2e'};
}
var pxMonCache={};
// v: 0 normal, 1 breathe (upper body down 1), 2 lean in to attack (upper body toward the hero)
function pxMonSprite(kind,h,f,v){
  v=v||0;var def=PX_MON[kind],fr=def[2],key=kind+'|'+Math.round(h)+'|'+(f%fr.length)+'|'+v;
  if(pxMonCache[key])return pxMonCache[key];
  var rows=pxMirror(fr[f%fr.length],def[1]),w=def[1]*2,g=pxGrid(w+2,rows.length+1);pxStamp(g,rows,1,1);
  var cut=Math.floor(rows.length*.65);
  if(v===1)pxShift(g,0,w+1,0,cut,0,1);
  else if(v===2){pxShift(g,0,w+1,0,cut,-1,1);if(kind==='golem'||kind==='goblin'||kind==='skeleton')pxShift(g,0,Math.floor(w/2),cut+1,rows.length,-1,0)}
  return (pxMonCache[key]=pxCanvas(g,pxMonPal(kind,h),'#120c1c'));
}
// DRAW[kind](t,hue,atk) draws the monster with its feet at (0,0) and returns its height; atk = attack progress or -1
function pxMonDraw(kind,t,h,f,lift,atk){
  var s=PX_MON[kind][0],v=(atk!==undefined&&atk>=0&&atk<.8)?2:((kind==='skeleton'||kind==='golem')&&Math.sin(t*2.6)>0?1:0);
  if(v===2&&kind==='slime')f=1;if(v===2&&kind==='bat')f=1;
  var c=pxMonSprite(kind,h,f,v),w=c.width*s,hh=c.height*s;
  pxDraw(c,-w/2,-hh-lift+s,s);return hh+lift+4-s;
}
var DRAW={
 slime:function(t,h,a){return pxMonDraw('slime',t,h,Math.sin(t*4)>0?0:1,0,a)},
 bat:function(t,h,a){return pxMonDraw('bat',t,h,Math.sin(t*14)>0?0:1,Math.round(24+Math.sin(t*3)*6),a)},
 goblin:function(t,h,a){return pxMonDraw('goblin',t,h,0,Math.sin(t*5)>0?4:0,a)},
 skeleton:function(t,h,a){return pxMonDraw('skeleton',t,h,0,0,a)},
 ghost:function(t,h,a){var al=ctx.globalAlpha;ctx.globalAlpha=al*.88;var r=pxMonDraw('ghost',t,h,Math.sin(t*4)>0?0:1,Math.round(10+Math.sin(t*2.4)*6),a);ctx.globalAlpha=al;return r},
 golem:function(t,h,a){return pxMonDraw('golem',t,h,0,0,a)}
};

// ================= BACKGROUND =================
// The zone scenery is drawn at 1/4 resolution, then scaled up with hard pixels.
var PXBG=4,pxBgC=null;
function drawBG(){
  if(!pxBgC){pxBgC=document.createElement('canvas');pxBgC.width=Math.ceil(W/PXBG);pxBgC.height=Math.ceil(H/PXBG)}
  var save=ctx;ctx=pxBgC.getContext('2d');
  try{ctx.setTransform(1/PXBG,0,0,1/PXBG,0,0);ctx.clearRect(0,0,W,H);drawBGVec()}finally{ctx=save}
  pxDraw(pxBgC,0,0,PXBG);
}
