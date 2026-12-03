'use strict';
// ================= DRAWING: BG =================
function layer(spacing,speed,fn){
  var off=G.scroll*speed,i0=Math.floor(off/spacing),cnt=Math.ceil((W+200)/spacing)+2;
  for(var i=i0-1;i<i0+cnt;i++)fn(i*spacing-off,i);
}
function drawBG(){
  var z=ZONES[zoneOf(S.stage)%7],t=G.time;
  var g=ctx.createLinearGradient(0,0,0,GY);g.addColorStop(0,z.sky[0]);g.addColorStop(1,z.sky[1]);
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  if(z.night){
    ctx.fillStyle='#fff';
    for(var i=0;i<46;i++){ctx.globalAlpha=(.4+.6*Math.abs(Math.sin(t*1.5+i)))*.8;ctx.fillRect(rnd(i)*W,rnd(i+99)*150,1.6,1.6)}
    ctx.globalAlpha=.9;ctx.fillStyle='#f4f0ff';ctx.beginPath();ctx.arc(660,70,24,0,6.3);ctx.fill();
    ctx.fillStyle=z.sky[0];ctx.beginPath();ctx.arc(670,64,22,0,6.3);ctx.fill();ctx.globalAlpha=1;
  }else if(z.deco==='lava'){
    ctx.fillStyle='#ff9a3a';ctx.globalAlpha=.5;ctx.beginPath();ctx.arc(600,130,60,0,6.3);ctx.fill();ctx.globalAlpha=.9;ctx.fillStyle='#ffd27a';ctx.beginPath();ctx.arc(600,130,32,0,6.3);ctx.fill();ctx.globalAlpha=1;
  }else{
    ctx.fillStyle='#fff7c8';ctx.globalAlpha=.85;ctx.beginPath();ctx.arc(640,66,28,0,6.3);ctx.fill();ctx.globalAlpha=.3;ctx.beginPath();ctx.arc(640,66,44,0,6.3);ctx.fill();ctx.globalAlpha=1;
  }
  var off=G.scroll*.1;
  ctx.fillStyle=z.far;ctx.beginPath();ctx.moveTo(0,GY);
  for(var x=0;x<=W;x+=8){var xx=x+off;ctx.lineTo(x,GY-100-(Math.sin(xx*.007)*34+Math.sin(xx*.019+1)*16+Math.sin(xx*.045)*5))}
  ctx.lineTo(W,GY);ctx.closePath();ctx.fill();
  var dk=z.deco;
  if(dk==='trees'){
    layer(95,.45,function(x,i){var h=60+rnd(i)*50,w=26+rnd(i+5)*14;ctx.fillStyle='#4a3320';ctx.fillRect(x-3,GY-18,6,18);ctx.fillStyle=z.mid;
      for(var k=0;k<3;k++){var yy=GY-18-k*h*.28,ww=w*(1-k*.22);ctx.beginPath();ctx.moveTo(x-ww,yy);ctx.lineTo(x,yy-h*.45);ctx.lineTo(x+ww,yy);ctx.closePath();ctx.fill()}})
  }else if(dk==='cave'){
    layer(70,.5,function(x,i){var h=30+rnd(i)*90;ctx.fillStyle=z.mid;ctx.beginPath();ctx.moveTo(x-18,0);ctx.lineTo(x,h);ctx.lineTo(x+18,0);ctx.fill();
      if(rnd(i+7)>.55){var h2=20+rnd(i+3)*50;ctx.beginPath();ctx.moveTo(x+30,GY);ctx.lineTo(x+44,GY-h2);ctx.lineTo(x+58,GY);ctx.fill();ctx.fillStyle='#8f7dff';ctx.globalAlpha=.6+.4*Math.sin(t*2+i);ctx.beginPath();ctx.arc(x+44,GY-h2+8,3,0,6.3);ctx.fill();ctx.globalAlpha=1}})
  }else if(dk==='cactus'){
    layer(150,.5,function(x,i){var h=50+rnd(i)*40;ctx.fillStyle='#4f8a45';rr(x-7,GY-h,14,h,7);ctx.fill();rr(x-24,GY-h*.7,10,24,5);ctx.fill();rr(x-24,GY-h*.7+16,22,8,4);ctx.fill();rr(x+14,GY-h*.55,10,24,5);ctx.fill();rr(x+2,GY-h*.55+16,20,8,4);ctx.fill()});
  }else if(dk==='lava'){
    layer(120,.5,function(x,i){var h=40+rnd(i)*60;ctx.fillStyle=z.mid;ctx.beginPath();ctx.moveTo(x-50,GY);ctx.lineTo(x-12,GY-h);ctx.lineTo(x+14,GY-h);ctx.lineTo(x+54,GY);ctx.fill();
      var gr=ctx.createRadialGradient(x,GY-h,2,x,GY-h,30);gr.addColorStop(0,'rgba(255,160,50,.9)');gr.addColorStop(1,'rgba(255,80,0,0)');ctx.fillStyle=gr;ctx.fillRect(x-34,GY-h-34,68,68)});
  }else if(dk==='ice'){
    layer(100,.5,function(x,i){var h=40+rnd(i)*70;ctx.fillStyle=z.mid;ctx.globalAlpha=.9;ctx.beginPath();ctx.moveTo(x-16,GY);ctx.lineTo(x-4,GY-h);ctx.lineTo(x+16,GY);ctx.fill();ctx.fillStyle='#d9f2ff';ctx.beginPath();ctx.moveTo(x+14,GY);ctx.lineTo(x+22,GY-h*.6);ctx.lineTo(x+34,GY);ctx.fill();ctx.globalAlpha=1});
  }else if(dk==='tomb'){
    layer(110,.5,function(x,i){var h=34+rnd(i)*26;ctx.fillStyle='#4a3d68';rr(x-14,GY-h,28,h,12);ctx.fill();ctx.fillStyle='#2e2446';ctx.fillRect(x-1.5,GY-h+8,3,14);ctx.fillRect(x-6,GY-h+12,12,3);
      if(rnd(i+9)>.6){ctx.strokeStyle='#1c1230';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x+50,GY);ctx.lineTo(x+50,GY-70);ctx.moveTo(x+50,GY-40);ctx.lineTo(x+68,GY-60);ctx.moveTo(x+50,GY-55);ctx.lineTo(x+36,GY-76);ctx.stroke()}});
  }else{
    layer(130,.4,function(x,i){var y=GY-90-rnd(i)*110+Math.sin(t*1.2+i)*8,r=12+rnd(i+4)*18;ctx.fillStyle=z.mid;ctx.beginPath();ctx.moveTo(x-r,y);ctx.lineTo(x-r*.4,y-r*.8);ctx.lineTo(x+r*.7,y-r*.5);ctx.lineTo(x+r,y+r*.2);ctx.lineTo(x,y+r);ctx.closePath();ctx.fill();ctx.fillStyle='#d6a8ff';ctx.globalAlpha=.5;ctx.fillRect(x-1,y+r,2,18);ctx.globalAlpha=1});
  }
  var gg=ctx.createLinearGradient(0,GY,0,H);gg.addColorStop(0,z.ground[0]);gg.addColorStop(1,z.ground[1]);
  ctx.fillStyle=gg;ctx.fillRect(0,GY,W,H-GY);ctx.fillStyle=z.top;ctx.fillRect(0,GY,W,5);
  ctx.fillStyle='rgba(0,0,0,.18)';layer(60,1,function(x,i){ctx.beginPath();ctx.ellipse(x,GY+14+rnd(i)*40,8+rnd(i+1)*10,2.5,0,0,6.3);ctx.fill()});
  ctx.fillStyle='rgba(255,255,255,.12)';layer(90,1,function(x,i){ctx.fillRect(x,GY+8+rnd(i+3)*50,18+rnd(i)*20,2)});
  if(dk==='lava'){ctx.strokeStyle='rgba(255,120,30,.7)';ctx.lineWidth=2;layer(140,1,function(x,i){ctx.beginPath();ctx.moveTo(x,GY+30);ctx.lineTo(x+20,GY+36);ctx.lineTo(x+34,GY+30);ctx.lineTo(x+60,GY+42);ctx.stroke()})}
  ctx.fillStyle=z.mote;
  for(var j=0;j<motes.length;j++){
    var m=motes[j],spd=(dk==='ice'?1:(dk==='lava'?-1:.2));
    m.y+=(spd*30*(.4+m.s)+Math.sin(t+m.p)*6)*.016;m.x+=Math.sin(t*.7+m.p)*.3-(G.state==='walk'?4:.3)*(.5+m.s);
    if(m.y<-5)m.y=H;if(m.y>H+5)m.y=-5;if(m.x<-5)m.x=W+5;
    ctx.globalAlpha=.35+.45*Math.abs(Math.sin(t*2+m.p));ctx.beginPath();ctx.arc(m.x,m.y,1+m.s*1.6,0,6.3);ctx.fill();
  }
  ctx.globalAlpha=1;
}

// ================= DRAWING: HERO =================
function drawWeapon(wp,t,sigLv){
  var c=wp.c,k=wp.k,v=wp.v;
  ctx.save();
  if(sigLv>=5){ctx.shadowColor=c;ctx.shadowBlur=6+Math.min(sigLv,20)}
  if(k==='blade'||k==='dagger'){
    var len=wp.len||50,w=wp.w||8,cv2=wp.cv||0;
    ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(-w/2,-6);ctx.quadraticCurveTo(-w/2+cv2,-len*.55,cv2*1.6,-len-8);ctx.quadraticCurveTo(w/2+cv2,-len*.5,w/2,-6);ctx.closePath();ctx.fill();
    ctx.shadowBlur=0;ctx.fillStyle='rgba(255,255,255,.5)';ctx.fillRect(-.8+cv2*.3,-len*.9,1.6,len*.8);
    ctx.fillStyle='#ffd24d';ctx.fillRect(-(k==='dagger'?6:10),-8,k==='dagger'?12:20,4);ctx.fillStyle='#6b4423';ctx.fillRect(-2,-5,4,12);ctx.fillStyle='#ffd24d';ctx.beginPath();ctx.arc(0,9,3,0,6.3);ctx.fill();
  }else if(k==='axe'){
    ctx.fillStyle='#6b4423';ctx.fillRect(-2.5,-62,5,72);ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(2,-64);ctx.quadraticCurveTo(34,-70,28,-34);ctx.quadraticCurveTo(12,-44,2,-40);ctx.closePath();ctx.fill();
    ctx.shadowBlur=0;ctx.fillStyle='rgba(255,255,255,.4)';ctx.fillRect(10,-60,2,16);
  }else if(k==='hammer'){
    ctx.fillStyle='#6b4423';ctx.fillRect(-2.5,-58,5,68);ctx.fillStyle=c;
    if(v==='mace'){ctx.beginPath();ctx.arc(0,-66,12,0,6.3);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#b8860b';for(var a=0;a<6;a++){ctx.save();ctx.translate(0,-66);ctx.rotate(a*1.05);ctx.fillRect(-2,-17,4,7);ctx.restore()}}
    else{rr(-16,-78,32,24,4);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#b8860b';ctx.fillRect(-16,-68,32,4)}
  }else if(k==='spear'||k==='trident'){
    ctx.fillStyle='#6b4423';ctx.fillRect(-2,-80,4,96);ctx.fillStyle=c;
    if(k==='trident'){ctx.beginPath();ctx.moveTo(-10,-82);ctx.lineTo(-10,-100);ctx.lineTo(-6,-92);ctx.lineTo(-3,-82);ctx.moveTo(10,-82);ctx.lineTo(10,-100);ctx.lineTo(6,-92);ctx.lineTo(3,-82);ctx.moveTo(-4,-82);ctx.lineTo(0,-110);ctx.lineTo(4,-82);ctx.fill();ctx.fillRect(-10,-84,20,4)}
    else{ctx.beginPath();ctx.moveTo(-6,-80);ctx.lineTo(0,-106);ctx.lineTo(6,-80);ctx.closePath();ctx.fill();
      if(v==='valk'){ctx.shadowBlur=0;ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(-3,-80);ctx.quadraticCurveTo(-24,-90,-28,-72);ctx.quadraticCurveTo(-14,-78,-3,-72);ctx.fill();ctx.beginPath();ctx.moveTo(3,-80);ctx.quadraticCurveTo(24,-90,28,-72);ctx.quadraticCurveTo(14,-78,3,-72);ctx.fill()}}
  }else if(k==='scythe'){
    ctx.fillStyle='#4a3622';ctx.fillRect(-2.5,-88,5,100);ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(2,-90);ctx.quadraticCurveTo(46,-104,54,-62);ctx.quadraticCurveTo(28,-90,2,-74);ctx.closePath();ctx.fill();
  }else if(k==='staff'){
    ctx.fillStyle='#6b4423';ctx.fillRect(-2.5,-72,5,82);
    var gl=.7+.3*Math.sin(t*4);
    if(v==='crystal'){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(0,-98);ctx.lineTo(9,-82);ctx.lineTo(0,-66);ctx.lineTo(-9,-82);ctx.closePath();ctx.fill()}
    else if(v==='leaf'){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(-7,-80,6,12,-.5,0,6.3);ctx.ellipse(7,-80,6,12,.5,0,6.3);ctx.fill()}
    else if(v==='crescent'){ctx.strokeStyle=c;ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,-82,11,.5,5.8);ctx.stroke()}
    else if(v==='skull'){ctx.fillStyle='#f3efe0';ctx.beginPath();ctx.arc(0,-82,10,0,6.3);ctx.fill();ctx.fillRect(-6,-76,12,8);ctx.fillStyle=c;ctx.beginPath();ctx.arc(-4,-83,2.6,0,6.3);ctx.arc(4,-83,2.6,0,6.3);ctx.fill()}
    else{ctx.fillStyle=c;ctx.globalAlpha=gl;ctx.beginPath();ctx.arc(0,-82,10,0,6.3);ctx.fill();ctx.globalAlpha=1;ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.arc(-3,-85,3,0,6.3);ctx.fill()}
  }else if(k==='orb'){
    ctx.fillStyle='#6b4423';ctx.fillRect(-3,-4,6,12);ctx.fillStyle=c;ctx.globalAlpha=.7+.3*Math.sin(t*5);ctx.beginPath();ctx.arc(0,-24+Math.sin(t*3)*3,13,0,6.3);ctx.fill();ctx.globalAlpha=1;
    ctx.shadowBlur=0;ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.beginPath();var ox=0,oy=-24;ctx.moveTo(ox-8,oy);ctx.lineTo(ox-2,oy-6);ctx.lineTo(ox+2,oy+2);ctx.lineTo(ox+8,oy-4);ctx.stroke();
  }else if(k==='tome'){
    var by=-30+Math.sin(t*3)*3;ctx.fillStyle='#3a2450';rr(-15,by-18,30,36,3);ctx.fill();ctx.fillStyle=c;rr(-15,by-18,6,36,3);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#f0e6c8';ctx.fillRect(-8,by-16,21,32);ctx.fillStyle=c;ctx.beginPath();ctx.arc(2,by,7,0,6.3);ctx.fill();ctx.fillStyle='#3a2450';ctx.beginPath();ctx.arc(2,by,3,0,6.3);ctx.fill();
  }else if(k==='hourglass'){
    var hy2=-32+Math.sin(t*3)*3;ctx.fillStyle='#8a5a2b';ctx.fillRect(-12,hy2-22,24,4);ctx.fillRect(-12,hy2+18,24,4);ctx.fillStyle='rgba(180,230,255,.6)';ctx.beginPath();ctx.moveTo(-10,hy2-18);ctx.lineTo(10,hy2-18);ctx.lineTo(1,hy2);ctx.lineTo(10,hy2+18);ctx.lineTo(-10,hy2+18);ctx.lineTo(-1,hy2);ctx.closePath();ctx.fill();ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(-6,hy2+18);ctx.lineTo(6,hy2+18);ctx.lineTo(0,hy2+8);ctx.fill();
  }else if(k==='lute'){
    ctx.fillStyle='#6b4423';ctx.fillRect(-2,-56,4,50);ctx.fillRect(-4,-62,8,8);ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(0,-6,13,17,0,0,6.3);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#3a2410';ctx.beginPath();ctx.arc(0,-6,4,0,6.3);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(-1,-56);ctx.lineTo(-1,6);ctx.moveTo(1,-56);ctx.lineTo(1,6);ctx.stroke();
  }else if(k==='bow'){
    ctx.strokeStyle=c;ctx.lineWidth=4;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-28,6);ctx.quadraticCurveTo(0,-30,28,6);ctx.stroke();
    ctx.shadowBlur=0;ctx.strokeStyle='#eee';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-28,6);ctx.lineTo(0,10);ctx.lineTo(28,6);ctx.stroke();
  }else if(k==='gun'){
    ctx.fillStyle='#3a3a46';ctx.fillRect(-3.5,-46,7,46);ctx.fillStyle=c;ctx.fillRect(-4.5,-48,9,4);ctx.fillStyle='#6b4423';ctx.beginPath();ctx.moveTo(-4,-2);ctx.lineTo(4,-2);ctx.lineTo(8,14);ctx.lineTo(-2,14);ctx.closePath();ctx.fill();
  }else if(k==='fist'){
    ctx.fillStyle=c;ctx.beginPath();ctx.arc(0,-6,8,0,6.3);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#b8860b';ctx.fillRect(-7,-12,14,4);for(var q2=-1;q2<=1;q2++){ctx.fillRect(q2*4-1,-17,2.5,5)}
  }else if(k==='wrench'){
    ctx.fillStyle='#6b4423';ctx.fillRect(-3,-50,6,60);ctx.fillStyle=c;ctx.fillRect(-11,-66,6,18);ctx.fillRect(5,-66,6,18);ctx.fillRect(-11,-52,22,7);
  }
  ctx.restore();
}
function drawHeroModel(hd,o){
  var pal=hd.pal,t=o.t,walking=!!o.walking,p=o.p===undefined?-1:o.p,wp=hd.wp,style=STYLE[wp.k];
  ctx.save();ctx.translate(o.x,o.y);if(o.scale)ctx.scale(o.scale,o.scale);
  var dead=!!o.dead;
  ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(0,2,30,7,0,0,6.3);ctx.fill();
  var al=1;
  if(dead){var dp=clamp(o.deadT/.5,0,1);ctx.rotate(-dp*1.45);al=1-clamp((o.deadT-1.4)/.9,0,1);ctx.globalAlpha=al}
  var bob=walking?Math.abs(Math.sin(t*14))*3:Math.sin(t*2.5)*1.5;
  ctx.translate(0,-bob);
  if(o.hurt>0&&'filter' in ctx)ctx.filter='brightness('+(1+o.hurt*1.6)+') saturate(.7)';
  var sw=walking?Math.sin(t*14):0,wv=walking?Math.sin(t*10)*9:Math.sin(t*3)*3;
  // wings
  if(hd.wings){var fl=Math.sin(t*(walking?10:2.5))*.18;ctx.fillStyle=hd.wings;ctx.globalAlpha=.9*al;
    for(var wi=0;wi<2;wi++){ctx.save();ctx.translate(-8,-68);ctx.rotate(-.5-wi*.35+fl);ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(-44,-30,-58,-4);ctx.quadraticCurveTo(-34,-6,-30,6);ctx.quadraticCurveTo(-18,0,0,12);ctx.fill();ctx.restore()}
    ctx.globalAlpha=al}
  // cape
  if(hd.cape){ctx.fillStyle=pal.c;ctx.beginPath();ctx.moveTo(-10,-72);ctx.quadraticCurveTo(-40+wv,-52,-36+wv*1.5,-14);ctx.lineTo(-8,-24);ctx.closePath();ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.18)';ctx.beginPath();ctx.moveTo(-10,-72);ctx.quadraticCurveTo(-30+wv*.6,-56,-26+wv,-30);ctx.lineTo(-9,-40);ctx.closePath();ctx.fill()}
  // legs / robe
  if(hd.robe){
    ctx.fillStyle=pal.b;ctx.beginPath();ctx.moveTo(-16,-40);ctx.lineTo(18,-40);ctx.lineTo(24+(walking?sw*3:0),-2);ctx.lineTo(-24-(walking?sw*3:0),-2);ctx.closePath();ctx.fill();
    ctx.fillStyle=pal.c;ctx.fillRect(-24,-6,48,4);
  }else{
    for(var i=0;i<2;i++){
      var a=walking?Math.sin(t*14+i*Math.PI)*.75:(p>=0?(i?.3:-.25):0);
      ctx.save();ctx.translate(i?7:-7,-30);ctx.rotate(a);ctx.fillStyle=pal.b;ctx.fillRect(-5,0,10,26);ctx.fillStyle='#2a2440';rr(-6,22,15,7,3);ctx.fill();ctx.restore();
    }
  }
  // torso
  var tg=ctx.createLinearGradient(-16,-72,16,-30);tg.addColorStop(0,pal.a);tg.addColorStop(1,pal.b);
  ctx.fillStyle=tg;rr(-16,-74,32,hd.robe?36:46,8);ctx.fill();
  ctx.fillStyle=pal.c;ctx.fillRect(-16,-40,32,4);ctx.fillStyle='#ffd24d';ctx.fillRect(-4,-41,8,6);
  ctx.fillStyle='rgba(255,255,255,.22)';ctx.fillRect(-12,-70,5,26);
  // head
  var hy=-90;
  var st=hd.head;
  if(st==='hood'||st==='mask'){ctx.fillStyle=pal.h;ctx.beginPath();ctx.arc(1,hy-1,16,0,6.3);ctx.fill()}
  ctx.fillStyle=pal.s;ctx.beginPath();ctx.arc(st==='hood'?4:2,hy,st==='hood'?11:13,0,6.3);ctx.fill();
  if(st==='mask'){ctx.fillStyle=pal.h;ctx.fillRect(-10,hy-2,26,14);ctx.fillStyle=pal.c;ctx.fillRect(-12,hy-8,28,4);ctx.beginPath();ctx.moveTo(-12,hy-6);ctx.lineTo(-26+wv*.5,hy-2);ctx.lineTo(-12,hy-2);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(4,hy-3,5,2.5)}
  if(st==='helm'){
    ctx.fillStyle=pal.h;ctx.beginPath();ctx.arc(2,hy-2,15,Math.PI,0);ctx.lineTo(17,hy+4);ctx.lineTo(-13,hy+4);ctx.closePath();ctx.fill();ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(-13,hy,30,3);
    ctx.fillStyle='#232a52';ctx.fillRect(5,hy+5,11,3);ctx.fillStyle=pal.c;ctx.beginPath();ctx.moveTo(0,hy-16);ctx.quadraticCurveTo(-14+wv*.5,hy-26,-24+wv,hy-10);ctx.quadraticCurveTo(-12+wv*.4,hy-14,2,hy-8);ctx.closePath();ctx.fill();
  }else if(st==='witch'){
    ctx.fillStyle=pal.h;ctx.beginPath();ctx.ellipse(2,hy-9,22,5,0,0,6.3);ctx.fill();ctx.beginPath();ctx.moveTo(-10,hy-9);ctx.quadraticCurveTo(0,hy-28,12+wv*.3,hy-44);ctx.quadraticCurveTo(14,hy-24,16,hy-9);ctx.closePath();ctx.fill();ctx.fillStyle=pal.c;ctx.fillRect(-10,hy-14,26,4);
  }else if(st==='hair'||st==='horns'||st==='band'||st==='halo'){
    ctx.fillStyle=pal.h;ctx.beginPath();ctx.arc(2,hy-2,14.5,Math.PI,0);ctx.lineTo(16,hy+3);ctx.lineTo(8,hy-5);ctx.lineTo(-2,hy-2);ctx.lineTo(-8,hy-6);ctx.lineTo(-13,hy+8);ctx.closePath();ctx.fill();
    ctx.beginPath();ctx.moveTo(-10,hy-4);ctx.quadraticCurveTo(-26+wv*.5,hy+6,-18+wv*.5,hy+22);ctx.lineTo(-8,hy+4);ctx.fill();
    if(st==='horns'){ctx.fillStyle=pal.c;ctx.beginPath();ctx.moveTo(-6,hy-12);ctx.quadraticCurveTo(-20,hy-20,-14,hy-34);ctx.quadraticCurveTo(-10,hy-20,-2,hy-14);ctx.fill();ctx.beginPath();ctx.moveTo(10,hy-12);ctx.quadraticCurveTo(24,hy-20,18,hy-34);ctx.quadraticCurveTo(14,hy-20,6,hy-14);ctx.fill()}
    if(st==='band'){ctx.fillStyle=pal.c;ctx.fillRect(-12,hy-8,28,4);ctx.beginPath();ctx.moveTo(-12,hy-6);ctx.lineTo(-28+wv*.6,hy-2);ctx.lineTo(-12,hy-2);ctx.fill()}
    if(st==='halo'){ctx.strokeStyle='#ffd24d';ctx.lineWidth=3;ctx.shadowColor='#ffd24d';ctx.shadowBlur=8;ctx.beginPath();ctx.ellipse(2,hy-22,13,4,0,0,6.3);ctx.stroke();ctx.shadowBlur=0}
  }
  if(st!=='helm'&&st!=='mask'){ctx.fillStyle='#232a52';ctx.beginPath();ctx.arc(8,hy+1,1.8,0,6.3);ctx.arc(1,hy+1,1.8,0,6.3);ctx.fill()}
  // weapon arm
  var sx=12,sy=-66,ang=.55,ext=0;
  if(style==='swing'){
    if(p<0)ang=walking?.3+sw*.12:.55+Math.sin(t*2.5)*.05;
    else if(p<.3)ang=lerp(.55,-.95,ease(p/.3));else if(p<.55)ang=lerp(-.95,2.0,ease((p-.3)/.25));else ang=lerp(2.0,.55,ease((p-.55)/.45));
  }else if(style==='thrust'){
    ang=p<0?(walking?.7:.9):1.35;
    if(p>=0){ext=p<.3?-8*ease(p/.3):(p<.55?lerp(-8,38,ease((p-.3)/.25)):lerp(38,0,ease((p-.55)/.45)))}
  }else if(style==='cast'){
    ang=p<0?(walking?.3:.35+Math.sin(t*2.5)*.04):(p<.5?lerp(.35,-.5,ease(p/.5)):lerp(-.5,.35,ease((p-.5)/.5)));
  }else{ // shoot
    ang=p<0?(walking?1.0:1.2):1.5;
    if(p>=0&&p>.5)ext=-5*(1-(p-.5)*2);
  }
  var L=20+ext,hx=sx+Math.sin(ang)*L,hyy=sy-Math.cos(ang)*L;
  if(p>=.3&&p<.75&&style==='swing'){
    ctx.save();ctx.globalAlpha=.55*al*(1-(p-.3)/.45);ctx.strokeStyle=wp.c;ctx.lineWidth=12;ctx.lineCap='round';ctx.beginPath();ctx.arc(sx,sy,68,-.95-Math.PI/2,ang-Math.PI/2);ctx.stroke();ctx.restore();
  }
  ctx.strokeStyle=pal.b;ctx.lineWidth=9;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(hx,hyy);ctx.stroke();
  ctx.fillStyle='#d9d9e6';ctx.beginPath();ctx.arc(hx,hyy,5.5,0,6.3);ctx.fill();
  ctx.save();ctx.translate(hx,hyy);ctx.rotate(ang);drawWeapon(wp,t,o.sig||1);ctx.restore();
  if(o.shield){ctx.globalAlpha=.35+.1*Math.sin(t*6);ctx.fillStyle='#7fb2ff';ctx.beginPath();ctx.ellipse(0,-52,38,62,0,0,6.3);ctx.fill();ctx.strokeStyle='#cfe3ff';ctx.lineWidth=2;ctx.stroke();ctx.globalAlpha=1}
  if('filter' in ctx)ctx.filter='none';
  ctx.restore();
}
function drawHero(){
  var hd=HD(),hs=HS(),style=STYLE[hd.wp.k];
  var p=G.hAnim>=0?G.hAnim/G.hDur:-1;
  var lunge=(p>=0&&(style==='swing'||style==='thrust'))?Math.sin(clamp(p,0,1)*Math.PI)*26:0;
  var dead=G.state==='hdead';
  drawHeroModel(hd,{x:HX+lunge,y:GY,t:G.time,walking:G.state==='walk',p:p,hurt:G.hurt,dead:dead,deadT:G.stT,sig:hs.sig,shield:!!G.shield});
  // buff glows
  var bi=0;for(var b in G.buffs){ctx.globalAlpha=.5+.3*Math.sin(G.time*8);ctx.fillStyle={atk:'#ff6b4a',spd:'#6fd3ff',crit:'#ffd24d',cdmg:'#ff9a3a'}[b]||'#fff';ctx.beginPath();ctx.arc(HX-26+bi*14,GY-150,4,0,6.3);ctx.fill();bi++}
  ctx.globalAlpha=1;
}

// ================= DRAWING: MONSTERS =================
function eye(x,y,r,col){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,r,0,6.3);ctx.fill();ctx.fillStyle=col||'#1a1a2e';ctx.beginPath();ctx.arc(x-r*.3,y,r*.5,0,6.3);ctx.fill()}
var DRAW={
 slime:function(t,h){var sq=Math.sin(t*4),w=36+3*sq,hh=46-5*sq;
  ctx.fillStyle=hsl(h,70,52,.95);ctx.beginPath();ctx.moveTo(-w,0);ctx.bezierCurveTo(-w,-hh*1.35,w,-hh*1.35,w,0);ctx.closePath();ctx.fill();
  ctx.fillStyle=hsl(h,80,75,.6);ctx.beginPath();ctx.ellipse(-w*.45,-hh*.8,8,5,-.5,0,6.3);ctx.fill();
  eye(-14,-hh*.5,6.5);eye(6,-hh*.5,6.5);ctx.strokeStyle='#1a1a2e';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(-4,-hh*.25,7,.2,2.9);ctx.stroke();return hh+8},
 bat:function(t,h){var by=-64+Math.sin(t*3)*8,wing=Math.sin(t*14)*.65;
  for(var s=-1;s<=1;s+=2){ctx.save();ctx.translate(s*10,by);ctx.rotate(s*(wing-.25));ctx.fillStyle=hsl(h,45,32);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(s*50,-22);ctx.lineTo(s*42,-2);ctx.lineTo(s*32,12);ctx.lineTo(s*22,2);ctx.lineTo(s*10,14);ctx.closePath();ctx.fill();ctx.restore()}
  ctx.fillStyle=hsl(h,40,42);ctx.beginPath();ctx.ellipse(0,by,17,21,0,0,6.3);ctx.fill();
  ctx.beginPath();ctx.moveTo(-14,by-12);ctx.lineTo(-10,by-34);ctx.lineTo(-3,by-18);ctx.fill();ctx.beginPath();ctx.moveTo(14,by-12);ctx.lineTo(10,by-34);ctx.lineTo(3,by-18);ctx.fill();
  ctx.fillStyle='#ff4a5e';ctx.beginPath();ctx.arc(-6,by-4,3.2,0,6.3);ctx.arc(6,by-4,3.2,0,6.3);ctx.fill();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(-5,by+7);ctx.lineTo(-3,by+14);ctx.lineTo(-1,by+7);ctx.moveTo(1,by+7);ctx.lineTo(3,by+14);ctx.lineTo(5,by+7);ctx.fill();return -by+40},
 goblin:function(t,h){var bob=Math.sin(t*5)*2;
  ctx.fillStyle='#5a3d22';ctx.fillRect(-9,-24,8,24);ctx.fillRect(3,-24,8,24);
  ctx.save();ctx.translate(-26,-40);ctx.rotate(-.6+Math.sin(t*3)*.08);ctx.fillStyle='#7a5530';ctx.fillRect(-3,-30,7,44);ctx.beginPath();ctx.ellipse(0,-34,10,14,0,0,6.3);ctx.fill();ctx.restore();
  ctx.fillStyle=hsl(h,45,42);ctx.beginPath();ctx.ellipse(0,-42+bob,18,22,0,0,6.3);ctx.fill();ctx.fillStyle='#7a4a22';ctx.fillRect(-15,-36+bob,30,8);
  ctx.fillStyle=hsl(h,50,48);ctx.beginPath();ctx.arc(-2,-74+bob,16,0,6.3);ctx.fill();
  ctx.beginPath();ctx.moveTo(-14,-78+bob);ctx.lineTo(-36,-84+bob);ctx.lineTo(-14,-66+bob);ctx.fill();ctx.beginPath();ctx.moveTo(10,-78+bob);ctx.lineTo(30,-86+bob);ctx.lineTo(12,-66+bob);ctx.fill();
  ctx.fillStyle='#ffe14a';ctx.beginPath();ctx.arc(-9,-76+bob,3.6,0,6.3);ctx.arc(3,-76+bob,3.6,0,6.3);ctx.fill();ctx.fillStyle='#000';ctx.fillRect(-10,-77+bob,2,3);ctx.fillRect(2,-77+bob,2,3);
  ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(-10,-65+bob);ctx.lineTo(-8,-60+bob);ctx.lineTo(-6,-65+bob);ctx.fill();return 100},
 skeleton:function(t,h){var bob=Math.sin(t*4)*1.5;ctx.strokeStyle='#e9e4d2';ctx.lineWidth=5;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(-6,-28);ctx.lineTo(-8,0);ctx.moveTo(6,-28);ctx.lineTo(8,0);ctx.moveTo(0,-28);ctx.lineTo(0,-66+bob);ctx.stroke();
  ctx.lineWidth=3.5;for(var i=0;i<4;i++){ctx.beginPath();ctx.moveTo(-15,-34-i*8+bob);ctx.quadraticCurveTo(0,-30-i*8+bob,15,-34-i*8+bob);ctx.stroke()}
  ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-14,-64+bob);ctx.lineTo(-32,-44);ctx.lineTo(-38,-30);ctx.stroke();
  ctx.save();ctx.translate(-38,-30);ctx.rotate(-.9+Math.sin(t*3)*.1);ctx.fillStyle='#9aa2b0';ctx.fillRect(-2.5,-38,5,40);ctx.fillStyle='#7a5530';ctx.fillRect(-7,0,14,3);ctx.restore();
  ctx.fillStyle='#f3efe0';ctx.beginPath();ctx.arc(0,-82+bob,15,0,6.3);ctx.fill();ctx.fillRect(-9,-72+bob,18,8);
  ctx.fillStyle='#1b1626';ctx.beginPath();ctx.arc(-6,-83+bob,4.2,0,6.3);ctx.arc(6,-83+bob,4.2,0,6.3);ctx.fill();
  ctx.fillStyle=hsl(h+160,90,60);ctx.beginPath();ctx.arc(-6,-83+bob,1.8,0,6.3);ctx.arc(6,-83+bob,1.8,0,6.3);ctx.fill();return 102},
 ghost:function(t,h){var fy=-14+Math.sin(t*2.4)*8;ctx.globalAlpha*=.85;
  var g=ctx.createLinearGradient(0,-90+fy,0,fy);g.addColorStop(0,hsl(h,60,85));g.addColorStop(1,hsl(h,60,60,.55));ctx.fillStyle=g;
  ctx.beginPath();ctx.arc(0,-62+fy,28,Math.PI,0);ctx.lineTo(28,-8+fy);
  for(var i=0;i<4;i++){var xx=28-i*14-7;ctx.quadraticCurveTo(xx+3,fy+(i%2?14:-4),xx-7,-8+fy)}
  ctx.lineTo(-28,-62+fy);ctx.closePath();ctx.fill();
  ctx.fillStyle='#1a1630';ctx.beginPath();ctx.ellipse(-10,-62+fy,5,8,0,0,6.3);ctx.ellipse(8,-62+fy,5,8,0,0,6.3);ctx.fill();ctx.beginPath();ctx.ellipse(-1,-44+fy,6,8+Math.sin(t*5)*2,0,0,6.3);ctx.fill();return -fy+96},
 golem:function(t,h){var b=Math.sin(t*2)*1.5;ctx.fillStyle=hsl(h,18,36);
  ctx.fillRect(-24,-26,18,26);ctx.fillRect(6,-26,18,26);ctx.fillStyle=hsl(h,18,44);rr(-32,-84+b,64,60,8);ctx.fill();
  ctx.fillStyle=hsl(h,18,38);rr(-52,-80+b,20,52,6);ctx.fill();rr(32,-80+b,20,52,6);ctx.fill();ctx.fillStyle=hsl(h,18,50);rr(-20,-108+b,40,28,6);ctx.fill();
  ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-10,-70+b);ctx.lineTo(0,-56+b);ctx.lineTo(-6,-40+b);ctx.moveTo(14,-80+b);ctx.lineTo(8,-62+b);ctx.stroke();
  ctx.fillStyle=hsl(h+180,100,62);ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=10;ctx.fillRect(-13,-98+b,9,6);ctx.fillRect(4,-98+b,9,6);ctx.shadowBlur=0;return 112}
};
function drawMonster(m){
  var t=G.time+m.seed;
  ctx.save();ctx.translate(m.x,GY);
  var lunge=m.atkP>=0?Math.sin(clamp(m.atkP,0,1)*Math.PI)*44:0;
  ctx.translate(-lunge+(m.hurt>0?(Math.random()-.5)*6*m.hurt:0),0);
  ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(0,2,34*m.sc,7,0,0,6.3);ctx.fill();
  if(m.boss){var ag=ctx.createRadialGradient(0,-60*m.sc,10,0,-60*m.sc,110);ag.addColorStop(0,'rgba(255,60,80,.35)');ag.addColorStop(1,'rgba(255,60,80,0)');ctx.fillStyle=ag;ctx.fillRect(-130,-190,260,240)}
  if(m.deadP>0){ctx.globalAlpha=1-m.deadP;ctx.scale(1+m.deadP*.25,1-m.deadP*.5)}
  if(m.hurt>0&&'filter' in ctx)ctx.filter='brightness('+(1+m.hurt*2)+')';
  else if(m.stun>0&&'filter' in ctx)ctx.filter='saturate(.5) brightness(.9)';
  ctx.scale(m.sc,m.sc);
  var top=DRAW[m.kind](t,m.hue);
  if(m.boss){ctx.fillStyle='#ffd24d';ctx.beginPath();var cy=-top+4;ctx.moveTo(-14,cy);ctx.lineTo(-14,cy-14);ctx.lineTo(-7,cy-6);ctx.lineTo(0,cy-18);ctx.lineTo(7,cy-6);ctx.lineTo(14,cy-14);ctx.lineTo(14,cy);ctx.closePath();ctx.fill()}
  if('filter' in ctx)ctx.filter='none';
  if(m.stun>0){ctx.font='700 16px Prompt,sans-serif';ctx.textAlign='center';ctx.fillText('💫',Math.sin(t*6)*12,-top-18)}
  if(m.dots.length){for(var di=0;di<3;di++){ctx.fillStyle=m.dots[0].col;ctx.globalAlpha=.7;ctx.beginPath();ctx.arc((di-1)*16+Math.sin(t*5+di)*4,-30-((t*40+di*20)%50),3,0,6.3);ctx.fill()}ctx.globalAlpha=1}
  ctx.restore();
  if(G.state==='fight'||G.state==='walk'){
    var bw=90*(m.boss?1.35:1),bx=m.x-bw/2,by=GY-(m.boss?235:165);
    ctx.fillStyle='rgba(0,0,0,.6)';rr(bx-2,by-2,bw+4,12,6);ctx.fill();
    ctx.fillStyle=m.boss?'#ff5a6e':'#e8556b';rr(bx,by,Math.max(2,bw*clamp(m.hp/m.max,0,1)),8,4);ctx.fill();
    ctx.font='600 12px Prompt,sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.strokeStyle='rgba(0,0,0,.7)';ctx.lineWidth=3;
    var adv=elemMult(HD().el,m.el,0),lbl=ELEMS[m.el].ic+' '+m.name+(adv>1?' ▲':(adv<1?' ▼':''));ctx.strokeText(lbl,m.x,by-6);ctx.fillText(lbl,m.x,by-6);
  }
}

// ================= DRAWING: FX / HUD =================
function drawFx(){
  var hdCol=HD().wp.c;
  for(var i=0;i<G.fx.length;i++){
    var f=G.fx[i],k=f.t/f.max;
    ctx.save();
    if(f.k==='proj'){
      var x=lerp(f.x,f.x2,k),y=lerp(f.y,f.y2,k)-Math.sin(k*Math.PI)*(f.small?4:18);
      ctx.shadowColor=f.col;ctx.shadowBlur=14;ctx.strokeStyle=f.col;ctx.fillStyle=f.col;
      if(f.arrow){ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(x-18,y);ctx.lineTo(x,y);ctx.stroke()}
      else{ctx.globalAlpha=.35;ctx.beginPath();ctx.arc(x-12*(1-k),y,f.small?5:8,0,6.3);ctx.fill();ctx.globalAlpha=1;ctx.beginPath();ctx.arc(x,y,f.small?4:7,0,6.3);ctx.fill()}
    }else if(f.k==='ring'){
      ctx.globalAlpha=1-k;ctx.strokeStyle=f.col;ctx.lineWidth=8*(1-k)+2;ctx.shadowColor=f.col;ctx.shadowBlur=16;ctx.beginPath();ctx.arc(f.x,f.y,10+f.r*ease(k),0,6.3);ctx.stroke();
      ctx.globalAlpha=(1-k)*.4;ctx.fillStyle=f.col;ctx.beginPath();ctx.arc(f.x,f.y,10+f.r*ease(k)*.8,0,6.3);ctx.fill();
    }else if(f.k==='slash'){
      ctx.globalAlpha=1-k;ctx.strokeStyle=f.col;ctx.lineWidth=7*(1-k)+1;ctx.lineCap='round';ctx.shadowColor=f.col;ctx.shadowBlur=14;
      ctx.translate(f.x,f.y);ctx.rotate(f.ang);ctx.beginPath();ctx.moveTo(-50*ease(Math.min(1,k*2)),0);ctx.lineTo(50*ease(Math.min(1,k*2)),0);ctx.stroke();
    }else if(f.k==='beam'){
      var tx=f.m&&f.m.x?f.m.x-10:MX;ctx.globalAlpha=(1-k)*.9;ctx.strokeStyle=f.col;ctx.shadowColor=f.col;ctx.shadowBlur=20;
      ctx.lineWidth=14*(1-k)+3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(f.x,f.y);ctx.lineTo(tx,GY-55);ctx.stroke();
      ctx.strokeStyle='#fff';ctx.lineWidth=4*(1-k);ctx.beginPath();ctx.moveTo(f.x,f.y);ctx.lineTo(tx,GY-55);ctx.stroke();
    }else if(f.k==='drop'){
      var yy=lerp(-30,f.y,k);ctx.shadowColor=f.col;ctx.shadowBlur=14;ctx.strokeStyle=f.col;ctx.lineWidth=4;ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(f.x,yy-34);ctx.lineTo(f.x,yy);ctx.stroke();ctx.fillStyle=f.col;ctx.beginPath();ctx.arc(f.x,yy,5,0,6.3);ctx.fill();
    }else if(f.k==='aura'){
      ctx.globalAlpha=1-k;ctx.strokeStyle=f.col;ctx.lineWidth=5*(1-k)+1;ctx.shadowColor=f.col;ctx.shadowBlur=16;
      ctx.beginPath();ctx.ellipse(HX,GY-55,30+34*ease(k),42+46*ease(k),0,0,6.3);ctx.stroke();
      ctx.beginPath();ctx.ellipse(HX,GY-4,30+50*ease(k),8+10*ease(k),0,0,6.3);ctx.stroke();
    }
    ctx.restore();
  }
  for(var j=0;j<parts.length;j++){
    var q=parts[j],kk=q.life/q.max,a=1-kk;
    if(q.t==='text'){ctx.globalAlpha=clamp(a*1.6,0,1);ctx.font='700 '+q.size+'px Prompt,sans-serif';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,.75)';ctx.strokeText(q.txt,q.x,q.y);ctx.fillStyle=q.color;ctx.fillText(q.txt,q.x,q.y)}
    else if(q.t==='spark'){ctx.globalAlpha=a;ctx.fillStyle=q.color;ctx.fillRect(q.x,q.y,q.size,q.size)}
    else if(q.t==='coin'){ctx.globalAlpha=a;ctx.fillStyle='#ffd24d';ctx.beginPath();ctx.ellipse(q.x,q.y,q.size*Math.abs(Math.cos(q.life*14)),q.size,0,0,6.3);ctx.fill();ctx.strokeStyle='#b8860b';ctx.lineWidth=1;ctx.stroke()}
    else if(q.t==='plus'){ctx.globalAlpha=a;ctx.fillStyle='#5df2a0';ctx.font='700 '+q.size+'px Prompt,sans-serif';ctx.textAlign='center';ctx.fillText('+',q.x,q.y)}
  }
  ctx.globalAlpha=1;
}
function drawHUD(){
  var n=S.stage,z=ZONES[zoneOf(n)%7],hd=HD(),hs=HS();
  ctx.fillStyle='rgba(8,10,30,.62)';rr(10,10,250,64,12);ctx.fill();
  ctx.textAlign='left';ctx.font='700 16px Prompt,sans-serif';ctx.fillStyle='#fff';ctx.fillText(G.mode==='dungeon'&&G.dg?'🏰 '+DUN[G.dg.i].n+' · '+DTIER[G.dg.tier]:'ด่าน '+n+' · '+z.n,22,31);
  var idx=(n-1)%10;
  for(var i=0;i<10;i++){ctx.fillStyle=i<idx?'#ffd24d':(i===idx?'#ffffff':'rgba(255,255,255,.25)');if(i===9&&i>=idx&&i!==idx)ctx.fillStyle='rgba(255,90,110,.7)';rr(22+i*22,40,18,9,3);ctx.fill()}
  ctx.font='600 11px Prompt,sans-serif';ctx.fillStyle=RCOL[hd.r];ctx.fillText(ELEMS[hd.el].ic+' ['+RN[hd.r]+'] '+hd.n+' · '+hd.c+'  Lv.'+hs.lv,22,66);
  if(S.farm){ctx.font='600 11px Prompt,sans-serif';ctx.fillStyle='#ffd24d';ctx.textAlign='right';ctx.fillText('🔁 ฟาร์ม',W-16,26)}
  if(G.mode==='dungeon'&&G.dg){ctx.font='700 20px Prompt,sans-serif';ctx.textAlign='center';ctx.fillStyle=G.dg.time<15?'#ff4a5e':'#fff';ctx.strokeStyle='#000';ctx.lineWidth=4;var tt='⏱ '+Math.max(0,Math.ceil(G.dg.time))+' วิ';ctx.strokeText(tt,W/2,30);ctx.fillText(tt,W/2,30)}
  var mx=heroMax(),bw=110,bx=HX-bw/2,by=GY-165;
  if(G.state!=='hdead'){
    ctx.fillStyle='rgba(0,0,0,.6)';rr(bx-2,by-2,bw+4,12,6);ctx.fill();
    ctx.fillStyle='#4be08a';rr(bx,by,Math.max(2,bw*clamp(G.hp/mx,0,1)),8,4);ctx.fill();
    if(G.shield){ctx.fillStyle='rgba(127,178,255,.9)';rr(bx,by,Math.max(2,bw*clamp(G.shield.v/mx,0,1)),3,2);ctx.fill()}
    ctx.font='600 11px Prompt,sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.strokeStyle='rgba(0,0,0,.7)';ctx.lineWidth=3;
    var tx=fmt(Math.ceil(G.hp))+' / '+fmt(mx);ctx.strokeText(tx,HX,by-5);ctx.fillText(tx,HX,by-5);
  }
  if(G.state==='hdead'){ctx.font='700 30px Prompt,sans-serif';ctx.textAlign='center';ctx.fillStyle='#ff6b8a';ctx.strokeStyle='rgba(0,0,0,.8)';ctx.lineWidth=5;ctx.strokeText('พ่ายแพ้…',W/2,150);ctx.fillText('พ่ายแพ้…',W/2,150)}
  if(G.state==='walk'&&G.m&&G.m.boss){ctx.globalAlpha=.6+.4*Math.sin(G.time*10);ctx.font='700 26px Prompt,sans-serif';ctx.textAlign='center';ctx.fillStyle='#ff4a5e';ctx.strokeStyle='#000';ctx.lineWidth=5;ctx.strokeText('⚠ บอสปรากฏ!',W/2,120);ctx.fillText('⚠ บอสปรากฏ!',W/2,120);ctx.globalAlpha=1}
  if(G.bannerT>0&&G.banner){var ba=clamp(G.bannerT/.4,0,1),bs=1+(1.1-G.bannerT)*.1;ctx.save();ctx.globalAlpha=ba;ctx.translate(W/2,96);ctx.scale(bs,bs);ctx.font='700 28px Prompt,sans-serif';ctx.textAlign='center';ctx.lineWidth=6;ctx.strokeStyle='rgba(0,0,0,.8)';ctx.shadowColor=G.bannerCol;ctx.shadowBlur=18;ctx.strokeText(G.banner,0,0);ctx.fillStyle=G.bannerCol||'#fff';ctx.fillText(G.banner,0,0);ctx.restore()}
  if(G.flash>0){ctx.globalAlpha=G.flash*1.2;ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);ctx.globalAlpha=1}
}
function render(){
  ctx.save();
  if(G.shake>0)ctx.translate((Math.random()-.5)*G.shake,(Math.random()-.5)*G.shake);
  drawBG();
  if(G.m)drawMonster(G.m);
  drawPet();drawHero();drawFx();
  ctx.restore();
  drawHUD();
}

// ================= PORTRAITS =================
var portCache={};
function portrait(i,locked){
  var key=i+(locked?'L':'U');if(portCache[key])return portCache[key];
  var c=document.createElement('canvas');c.width=120;c.height=150;
  var save=ctx;ctx=c.getContext('2d');
  var hd=HEROES[i],g=ctx.createLinearGradient(0,0,0,150);
  g.addColorStop(0,hsl(hd.r*50+200,45,22));g.addColorStop(1,hsl(hd.r*50+200,50,10));ctx.fillStyle=g;ctx.fillRect(0,0,120,150);
  var rg=ctx.createRadialGradient(60,90,5,60,90,70);rg.addColorStop(0,RCOL[hd.r]+'55');rg.addColorStop(1,'transparent');ctx.fillStyle=rg;ctx.fillRect(0,0,120,150);
  if(locked&&'filter' in ctx)ctx.filter='brightness(0)';
  if(locked)ctx.globalAlpha=.55;
  drawHeroModel(hd,{x:60,y:132,t:.4,scale:.88,sig:10});
  ctx.filter='none';ctx.globalAlpha=1;
  ctx.fillStyle=RCOL[hd.r];ctx.font='700 11px sans-serif';ctx.textAlign='left';
  var url=c.toDataURL();ctx=save;portCache[key]=url;return url;
}

