'use strict';
// ================= DRAWING: BG =================
function layer(spacing,speed,fn){
  var off=G.scroll*speed,i0=Math.floor(off/spacing),cnt=Math.ceil((W+200)/spacing)+2;
  for(var i=i0-1;i<i0+cnt;i++)fn(i*spacing-off,i);
}
function drawBGVec(){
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
// the whole team, back row first so the front hero overlaps the others
function drawHero(){for(var i=G.tm.length-1;i>=0;i--)drawMember(G.tm[i])}
function drawMember(mb){
  var hd=HEROES[mb.id],hs=S.heroes[mb.id];if(!hs)return;
  var style=STYLE[hd.wp.k];
  var p=mb.hAnim>=0?mb.hAnim/mb.hDur:-1;
  var lunge=(p>=0&&(style==='swing'||style==='thrust'))?Math.sin(clamp(p,0,1)*Math.PI)*26:0;
  // fallen members lie on the ground (deadT capped so they stay visible) until the team regroups
  var dead=mb.dead||G.state==='hdead',dT=G.state==='hdead'?G.stT:Math.min(mb.deadT,1.3);
  drawHeroModel(hd,{x:mb.x+lunge,y:GY,t:G.time+mb.slot*.7,walking:G.state==='walk'&&!mb.dead,p:p,hurt:mb.hurt,dead:dead,deadT:dT,sig:hs.sig,star:hs.star,shield:!!G.shield});
  // buff glows
  if(!dead){var bi=0;for(var b in G.buffs){ctx.globalAlpha=.5+.3*Math.sin(G.time*8);ctx.fillStyle={atk:'#ff6b4a',spd:'#6fd3ff',crit:'#ffd24d',cdmg:'#ff9a3a'}[b]||'#fff';ctx.beginPath();ctx.arc(mb.x-20+bi*12,GY-132,4,0,6.3);ctx.fill();bi++}}
  ctx.globalAlpha=1;
}

// ================= DRAWING: MONSTERS =================
function eye(x,y,r,col){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,r,0,6.3);ctx.fill();ctx.fillStyle=col||'#1a1a2e';ctx.beginPath();ctx.arc(x-r*.3,y,r*.5,0,6.3);ctx.fill()}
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
  var top=DRAW[m.kind](t,m.hue,m.atkP);
  if(m.boss){ctx.fillStyle='#ffd24d';ctx.beginPath();var cy=-top+4;ctx.moveTo(-14,cy);ctx.lineTo(-14,cy-14);ctx.lineTo(-7,cy-6);ctx.lineTo(0,cy-18);ctx.lineTo(7,cy-6);ctx.lineTo(14,cy-14);ctx.lineTo(14,cy);ctx.closePath();ctx.fill()}
  if('filter' in ctx)ctx.filter='none';
  if(m.stun>0){ctx.font='700 16px Prompt,sans-serif';ctx.textAlign='center';ctx.fillText('💫',Math.sin(t*6)*12,-top-18)}
  if(m.dots.length){for(var di=0;di<3;di++){ctx.fillStyle=m.dots[0].col;ctx.globalAlpha=.7;ctx.beginPath();ctx.arc((di-1)*16+Math.sin(t*5+di)*4,-30-((t*40+di*20)%50),3,0,6.3);ctx.fill()}ctx.globalAlpha=1}
  ctx.restore();
  if(G.state==='fight'||G.state==='walk'){
    var bw=90*(m.boss?1.35:1),bx=m.x-bw/2,by=GY-(m.boss?195:125);
    ctx.fillStyle='rgba(0,0,0,.6)';rr(bx-2,by-2,bw+4,12,6);ctx.fill();
    ctx.fillStyle=m.boss?'#ff5a6e':'#e8556b';rr(bx,by,Math.max(2,bw*clamp(m.hp/m.max,0,1)),8,4);ctx.fill();
    ctx.font='600 12px Prompt,sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.strokeStyle='rgba(0,0,0,.7)';ctx.lineWidth=3;
    var fm=frontMember(),adv=elemMult(HEROES[fm?fm.id:S.active].el,m.el,0),lbl=ELEMS[m.el].ic+' '+(m.fly?'🪽':'')+m.name+(adv>1?' ▲':(adv<1?' ▼':''));ctx.strokeText(lbl,m.x,by-6);ctx.fillText(lbl,m.x,by-6);
  }
}

// ================= DRAWING: FX / HUD =================
function drawFx(){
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
      ctx.beginPath();ctx.ellipse(f.x||HX,GY-55,30+34*ease(k),42+46*ease(k),0,0,6.3);ctx.stroke();
      ctx.beginPath();ctx.ellipse(f.x||HX,GY-4,30+50*ease(k),8+10*ease(k),0,0,6.3);ctx.stroke();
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
  var n=S.stage,z=ZONES[zoneOf(n)%7];
  // team line: element, name and level of each member
  ctx.font='600 11px Prompt,sans-serif';
  var segs=G.tm.map(function(mb){var hd=HEROES[mb.id];return {t:ELEMS[hd.el].ic+' '+hd.n+' Lv.'+S.heroes[mb.id].lv,c:mb.dead?'#7a7f99':RCOL[hd.r]}});
  var sw=0;segs.forEach(function(sg,i){sg.w=ctx.measureText(sg.t+(i<segs.length-1?' · ':'')).width;sw+=sg.w});
  ctx.fillStyle='rgba(8,10,30,.62)';rr(10,10,Math.max(250,sw+24),64,12);ctx.fill();
  ctx.textAlign='left';ctx.font='700 16px Prompt,sans-serif';ctx.fillStyle='#fff';ctx.fillText(G.mode==='dungeon'&&G.dg?'🏰 '+DUN[G.dg.i].n+' · '+DTIER[G.dg.tier]:'ด่าน '+n+' · '+z.n,22,31);
  var idx=(n-1)%10;
  for(var i=0;i<10;i++){ctx.fillStyle=i<idx?'#ffd24d':(i===idx?'#ffffff':'rgba(255,255,255,.25)');if(i===9&&i>=idx&&i!==idx)ctx.fillStyle='rgba(255,90,110,.7)';rr(22+i*22,40,18,9,3);ctx.fill()}
  ctx.font='600 11px Prompt,sans-serif';var lx=22;segs.forEach(function(sg,i){ctx.fillStyle=sg.c;ctx.fillText(sg.t+(i<segs.length-1?' · ':''),lx,66);lx+=sg.w});
  if(S.farm){ctx.font='600 11px Prompt,sans-serif';ctx.fillStyle='#ffd24d';ctx.textAlign='right';ctx.fillText('🔁 ฟาร์ม',W-16,26)}
  if(G.mode==='dungeon'&&G.dg){ctx.font='700 20px Prompt,sans-serif';ctx.textAlign='center';ctx.fillStyle=G.dg.time<15?'#ff4a5e':'#fff';ctx.strokeStyle='#000';ctx.lineWidth=4;var tt='⏱ '+Math.max(0,Math.ceil(G.dg.time))+' วิ';ctx.strokeText(tt,W/2,30);ctx.fillText(tt,W/2,30)}
  // one HP bar per standing member; the shared shield shows on the front one (it takes the hits)
  var fm=frontMember();
  if(G.state!=='hdead')G.tm.forEach(function(mb){
    if(mb.dead)return;
    var mx=heroMax(mb),bw=72,bx=mb.x-bw/2,by=GY-120;
    ctx.fillStyle='rgba(0,0,0,.6)';rr(bx-2,by-2,bw+4,12,6);ctx.fill();
    ctx.fillStyle=mb.hp/mx<.3?'#ff8a4a':'#4be08a';rr(bx,by,Math.max(2,bw*clamp(mb.hp/mx,0,1)),8,4);ctx.fill();
    if(G.shield&&mb===fm){ctx.fillStyle='rgba(127,178,255,.9)';rr(bx,by,Math.max(2,bw*clamp(G.shield.v/mx,0,1)),3,2);ctx.fill()}
    ctx.font='600 10px Prompt,sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.strokeStyle='rgba(0,0,0,.7)';ctx.lineWidth=3;
    var tx=CLS[HEROES[mb.id].cls].ic+' '+fmt(Math.ceil(mb.hp));ctx.strokeText(tx,mb.x,by-5);ctx.fillText(tx,mb.x,by-5);
  });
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
  var pst=(!locked&&S.heroes[i]&&S.heroes[i].star)||1,key=i+(locked?'L':'U')+pst;if(portCache[key])return portCache[key];
  var c=document.createElement('canvas');c.width=120;c.height=150;
  var save=ctx;ctx=c.getContext('2d');
  var hd=HEROES[i],g=ctx.createLinearGradient(0,0,0,150);
  g.addColorStop(0,hsl(hd.r*50+200,45,22));g.addColorStop(1,hsl(hd.r*50+200,50,10));ctx.fillStyle=g;ctx.fillRect(0,0,120,150);
  var rg=ctx.createRadialGradient(60,90,5,60,90,70);rg.addColorStop(0,RCOL[hd.r]+'55');rg.addColorStop(1,'transparent');ctx.fillStyle=rg;ctx.fillRect(0,0,120,150);
  if(locked&&'filter' in ctx)ctx.filter='brightness(0)';
  if(locked)ctx.globalAlpha=.55;
  drawHeroModel(hd,{x:60,y:144,t:.4,sig:10,px:3,front:true,star:pst});
  ctx.filter='none';ctx.globalAlpha=1;
  ctx.fillStyle=RCOL[hd.r];ctx.font='700 11px sans-serif';ctx.textAlign='left';
  var url=c.toDataURL();ctx=save;portCache[key]=url;return url;
}

