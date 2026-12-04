'use strict';
// ================= SKILL FX + ATTACK ANIMATION (pixel style) =================
// Self-contained: wraps update/drawBG/drawHero/drawMonster/drawFx from the outside, so the
// sprite code underneath can change freely. Game logic calls in via fxCall() (combat.js).
var SKFX=(function(){
  var PX=4;            // size of one "pixel" block on the canvas
  var list=[];         // timed effects {k,t,max,...}
  var pp=[];           // pixel particles
  var A={ult:0,ultMax:1,col:'#ffffff',hitstop:0};

  // ---------- colour helpers ----------
  function hex(c){c=c.replace('#','');if(c.length===3)c=c[0]+c[0]+c[1]+c[1]+c[2]+c[2];var n=parseInt(c,16);return [n>>16&255,n>>8&255,n&255]}
  function mix(a,b,t){var x=hex(a),y=hex(b);return 'rgb('+Math.round(x[0]+(y[0]-x[0])*t)+','+Math.round(x[1]+(y[1]-x[1])*t)+','+Math.round(x[2]+(y[2]-x[2])*t)+')'}
  var palCache={};
  function pal(col){return palCache[col]||(palCache[col]=['#ffffff',mix(col,'#ffffff',.45),col,mix(col,'#000000',.45)])}
  function hh(a,b){var s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)}
  function rnd(a,b){return a+Math.random()*(b-a)}

  // ---------- pixel primitives ----------
  function sq(x,y,s,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x/PX)*PX,Math.round(y/PX)*PX,s||PX,s||PX)}
  function line(x0,y0,x1,y1,c,s){var d=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.ceil(d/PX));for(var i=0;i<=n;i++)sq(lerp(x0,x1,i/n),lerp(y0,y1,i/n),s,c)}
  function plus(x,y,c){sq(x,y,PX,c);sq(x-PX,y,PX,c);sq(x+PX,y,PX,c);sq(x,y-PX,PX,c);sq(x,y+PX,PX,c)}
  function arrow(x,y,c){sq(x,y-2*PX,PX,c);sq(x-PX,y-PX,PX,c);sq(x,y-PX,PX,c);sq(x+PX,y-PX,PX,c);sq(x,y,PX,c);sq(x,y+PX,PX,c)}
  function ring(x,y,r,c,thick,sy){var st=PX/Math.max(r,4);for(var a=0;a<6.283;a+=st)for(var d=0;d<(thick||1);d++)sq(x+Math.cos(a)*(r-d*PX),y+Math.sin(a)*(r-d*PX)*(sy||1),PX,c)}
  function star(x,y,L,c0,c1){for(var i=0;i<L;i++){var c=i<L*.4?c0:c1;sq(x+i*PX,y,PX,c);sq(x-i*PX,y,PX,c);sq(x,y+i*PX,PX,c);sq(x,y-i*PX,PX,c)}var D=Math.floor(L/3);for(var j=1;j<=D;j++){sq(x+j*PX,y+j*PX,PX,c1);sq(x-j*PX,y-j*PX,PX,c1);sq(x+j*PX,y-j*PX,PX,c1);sq(x-j*PX,y+j*PX,PX,c1)}}

  // ---------- particles (behaviour per element) ----------
  // ELEMS: 0 fire, 1 water, 2 wind, 3 earth, 4 light, 5 dark
  var PHYS=[{g:-140,drag:.6},{g:620,drag:.2},{g:0,drag:1.4,swirl:1},{g:950,drag:.1,big:1},{g:-40,drag:1.2,shape:'plus'},{g:-70,drag:1.8,flick:1}];
  function emit(x,y,el,col,n,sp,o){
    var ph=PHYS[el]||PHYS[0],P=pal(col);o=o||{};
    for(var i=0;i<n;i++){
      var a=o.up?rnd(-2.6,-.5):rnd(0,6.283),v=(sp||160)*rnd(.3,1);
      pp.push({x:x+rnd(-6,6),y:y+rnd(-6,6),vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:0,max:rnd(.35,.75)*(o.long?1.6:1),
        g:o.g!==undefined?o.g:ph.g,drag:ph.drag,swirl:ph.swirl,flick:ph.flick,P:P,s:(ph.big&&Math.random()<.5?2:1)*PX,shape:o.shape||ph.shape,seed:Math.random()*9});
    }
  }
  function towards(tx,ty,col,n,dur){var P=pal(col);for(var i=0;i<n;i++){var a=rnd(0,6.283),r=rnd(40,90),sx=tx+Math.cos(a)*r,sy=ty+Math.sin(a)*r*.8;
    pp.push({x:sx,y:sy,vx:(tx-sx)/dur,vy:(ty-sy)/dur,life:0,max:dur*rnd(.8,1),g:0,drag:0,P:P,s:PX,seed:i})}}

  // ---------- public: add a timed effect ----------
  function add(o){o.t=0;o.max=o.max||.4;o.P=pal(o.col||'#ffffff');list.push(o);return o}

  // a skill is cast: pose, magic circle, charge, ult cinematic, self effects
  // mb: the team member casting (its x position and pose timer)
  function cast(i,sd,hd,e,off,mb){
    var ult=i===2,col=sd.col,el=hd.el,HX=mb?mb.x:window.HX;
    if(mb)mb.cast=mb.castMax=ult?.75:.45;A.col=col;
    add({k:'circle',x:HX,y:GY-2,col:col,max:ult?1.3:.9,r:ult?62:46});
    towards(HX+28,GY-82,col,ult?26:12,ult?.45:.3);
    if(ult){A.ult=A.ultMax=1.4;G.flash=0;add({k:'ultring',x:HX,y:GY-60,col:col,max:.6});G.shake=Math.max(G.shake,8)}
    if(e.hl){add({k:'pillar',x:HX,col:'#5df2a0',max:.9});emit(HX,GY-20,4,'#5df2a0',18,90,{up:1,shape:'plus',long:1,g:-60})}
    if(e.sh){add({k:'hex',x:HX,y:GY-60,col:col,max:.6})}
    if(e.b){for(var b=0;b<8;b++)pp.push({x:HX+rnd(-34,34),y:GY-rnd(0,40),vx:0,vy:-rnd(60,120),life:0,max:rnd(.6,1),g:0,drag:0,P:pal(col),s:PX,shape:'arrow',seed:b})}
    if(e.gd)emit(HX+40,GY-80,4,'#ffd24d',10,140);
    if(!off)emit(HX,GY-60,el,col,14,120);
    // higher star heroes cast with extra golden sparkle
    var hsc=mb&&S.heroes[mb.id],hst=(hsc&&hsc.star)||((typeof HS==='function'&&HS()&&HS().star)||1);
    if(hst>=3)emit(HX,GY-40,4,'#ffd24d',hst*4,110);
    if(hst>=4)for(var sn=0;sn<hst-2;sn++)add({k:'star',x:HX+rnd(-30,30),y:GY-rnd(40,90),col:'#ffd24d',max:.35,L:hst>=5?14:10});
    if(hst>=5)add({k:'ultring',x:HX,y:GY-60,col:'#ffd24d',max:.5});
    // chibi signature visuals (as in the approved samples)
    var mx=G.m?G.m.x-10:MX;
    if(sd.fx==='slash'){
      add({k:'wave',x:HX+34,y:GY-58,x2:mx,col:col,max:ult?.42:.32,R:ult?40:28});
      if(hd.role==='spd'||hd.role==='dps')add({k:'ghost',hd:hd,x:HX,col:col,max:.35});
    }
    if(sd.fx==='rain'||(sd.fx==='burst'&&ult)){
      for(var n=0;n<3;n++)add({k:'flame',x:mx-40+n*36,col:col,max:.75,delay:.12*n,h:ult?130:95});
    }
  }
  // one hit of a skill landed on monster m
  function impact(m,col,el,k,hits,ult,fx){
    var x=m.x-10,y=GY-50*m.sc,last=k===hits-1,big=ult&&last;
    emit(x,y,el,col,big?48:(hits>4?8:16),big?320:220);
    add({k:'star',x:x+rnd(-10,10),y:y+rnd(-14,14),col:col,max:big?.3:.18,L:big?16:9});
    m._kb=Math.min(1.4,(m._kb||0)+(big?1.4:hits>4?.25:.6));
    if(fx==='rain'||fx==='burst'||big)add({k:'quake',x:m.x,y:GY,col:col,max:.45,r:big?150:80});
    if(big){A.hitstop=.09;G.shake=Math.max(G.shake,14);add({k:'ultring',x:x,y:y,col:col,max:.5,r:120})}
    popLastText(big?1.9:1.35);
  }
  // normal attack connected
  function basic(style,hd,m,hx){
    if(!m)return;var x=m.x-10,y=GY-55*m.sc,HX=hx||window.HX;
    if(style==='swing'||style==='thrust')add({k:'slash',x:x,y:y,col:hd.wp.c,max:.16,r:style==='thrust'?22:34,w:8,ang:style==='thrust'?0:rnd(-.5,.5),flat:style==='thrust'});
    else add({k:'proj',x:HX+52,y:GY-72,x2:x,y2:y,col:hd.wp.c,max:.16,small:1,arrow:hd.wp.k==='bow'});
    m._kb=Math.min(1.4,(m._kb||0)+.25);
    emit(x,y,hd.el,hd.wp.c,4,120);
  }
  // a monster hit the hero
  function hurt(hx){add({k:'claw',x:(hx||HX)+6,y:GY-70,col:'#ff6b8a',max:.2})}
  function popLastText(s){for(var i=parts.length-1;i>=0;i--){var q=parts[i];if(q.t==='text'&&!q.pop&&q.life<.05){q.pop=q.size;q.popS=s;return}}}

  // ---------- update ----------
  function tick(dt){
    A.ult=Math.max(0,A.ult-dt);
    for(var i=list.length-1;i>=0;i--){var f=list[i];f.t+=dt;
      if((f.k==='proj'&&!f.small)||f.k==='drop'){var h=head(f);if(Math.random()<.8)pp.push({x:h.x,y:h.y,vx:rnd(-20,20),vy:rnd(-20,20),life:0,max:.3,g:(PHYS[f.el]||PHYS[0]).g*.3,drag:0,P:f.P,s:PX,seed:i})}
      if(f.t>=f.max)list.splice(i,1)}
    for(var j=pp.length-1;j>=0;j--){var p=pp[j];p.life+=dt;if(p.life>=p.max){pp.splice(j,1);continue}
      if(p.swirl)p.vx+=Math.sin(p.life*12+p.seed)*400*dt;
      p.vy+=p.g*dt;var dr=Math.max(0,1-p.drag*dt);p.vx*=dr;p.vy*=dr;p.x+=p.vx*dt;p.y+=p.vy*dt}
    if(G.m)G.m._kb=Math.max(0,(G.m._kb||0)-dt*5);
    for(var q=0;q<parts.length;q++){var t=parts[q];if(t.pop)t.size=t.pop*(1+(t.popS-1)*Math.max(0,1-t.life/.14))}
    // lingering: burning/poisoned monsters drip particles; stunned get stars
    var m=G.m;if(m&&G.state==='fight'&&m.dots.length&&Math.random()<dt*14)emit(m.x+rnd(-20,20),GY-rnd(20,90)*m.sc,0,m.dots[0].col,1,30,{up:1,g:-80});
  }
  function head(f){var k=clamp(f.t/f.max,0,1);
    if(f.k==='drop')return {x:f.x,y:lerp(-30,f.y,k)};
    return {x:lerp(f.x,f.x2,k),y:lerp(f.y,f.y2,k)-Math.sin(k*Math.PI)*(f.small?4:18)}}

  // ---------- drawing ----------
  function drawOne(f){
    var k=clamp(f.t/f.max,0,1),P=f.P;
    if(f.k==='slash'){
      var sweep=ease(Math.min(1,k*2.4)),fade=k>.45?(k-.45)/.55:0,R=f.r||48,W2=f.w||14,a0=-1.25,span=2.5,ca=Math.cos(f.ang||0),sa=Math.sin(f.ang||0);
      for(var a=a0;a<=a0+span*sweep;a+=PX/R){var u=(a-a0)/span,th=Math.sin(u*Math.PI)*W2;
        for(var d=0;d<th;d+=PX){if(hh(a,d)<fade)continue;
          var lx=f.flat?(u-.5)*R*2.4:Math.cos(a)*(R-d)-R*.5,ly=f.flat?d-th/2:Math.sin(a)*(R-d)*.6;
          sq(f.x+lx*ca-ly*sa,f.y+lx*sa+ly*ca,PX,d<PX?P[0]:(d<th*.55?P[1]:P[2]))}}
    }else if(f.k==='proj'){
      var h=head(f);
      if(f.arrow){line(h.x-18,h.y,h.x,h.y,P[3]);sq(h.x,h.y-PX,PX,P[0]);sq(h.x+PX,h.y,PX,P[0]);sq(h.x,h.y+PX,PX,P[0]);return}
      var r=f.small?1:(f.ult?3:2);
      for(var j=5;j>=1;j--){var tf={k:'proj',x:f.x,y:f.y,x2:f.x2,y2:f.y2,small:f.small,t:Math.max(0,f.t-j*.025),max:f.max},th2=head(tf);sq(th2.x,th2.y,Math.max(PX,(r+1-j/3)*PX),j>3?P[3]:P[2])}
      for(var dx=-r;dx<=r;dx++)for(var dy=-r;dy<=r;dy++){var dd=Math.abs(dx)+Math.abs(dy);if(dd>r)continue;sq(h.x+dx*PX,h.y+dy*PX,PX,dd===0?P[0]:(dd<r?P[1]:P[2]))}
    }else if(f.k==='drop'){
      var hd2=head(f),len=f.el===0?6:9;
      for(var i=0;i<len;i++){var c=i<2?P[0]:(i<4?P[1]:(i<7?P[2]:P[3]));sq(hd2.x,hd2.y-i*PX,PX,c);if(f.el===0||f.el===3){sq(hd2.x-PX,hd2.y-i*PX+PX,PX,c);sq(hd2.x+PX,hd2.y-i*PX+PX,PX,c)}}
      if(k>.92)ring(f.x,f.y,8+30*(k-.92)/.08,P[1],1,.3);
    }else if(f.k==='beam'){
      var tx=f.m&&f.m.x?f.m.x-10:MX,ty=GY-55,n=9,pts=[[f.x,f.y]],al=1-k;
      for(var s=1;s<n;s++)pts.push([lerp(f.x,tx,s/n),lerp(f.y,ty,s/n)+rnd(-9,9)*(f.zig?1.4:.6)]);pts.push([tx,ty]);
      ctx.globalAlpha=al;
      for(var p=0;p<pts.length-1;p++){var A0=pts[p],A1=pts[p+1];line(A0[0],A0[1]-PX,A1[0],A1[1]-PX,P[2]);line(A0[0],A0[1]+PX,A1[0],A1[1]+PX,P[2]);if(k<.6)line(A0[0],A0[1]-2*PX,A1[0],A1[1]-2*PX,P[3]);line(A0[0],A0[1],A1[0],A1[1],P[0])}
      star(tx,ty,6,P[0],P[1]);ctx.globalAlpha=1;
    }else if(f.k==='ring'){
      var rr=10+(f.r||70)*ease(k);ctx.globalAlpha=1-k;
      if(k<.3){for(var yy=-rr*.7;yy<rr*.7;yy+=PX)for(var xx=-rr*.7;xx<rr*.7;xx+=PX)if(xx*xx+yy*yy<rr*rr*.45&&((xx+yy)/PX&1))sq(f.x+xx,f.y+yy,PX,P[1])}
      ring(f.x,f.y,rr,P[2],k<.5?3:2);ring(f.x,f.y,rr+PX,P[0],1);ctx.globalAlpha=1;
    }else if(f.k==='star'){ctx.globalAlpha=1-k*k;star(f.x,f.y,Math.round(f.L*(k<.3?k/.3:1)),P[0],P[1]);ctx.globalAlpha=1}
    else if(f.k==='quake'){ctx.globalAlpha=1-k;ring(f.x,f.y,10+f.r*ease(k),P[1],2,.22);ring(f.x,f.y,6+f.r*.6*ease(k),P[2],1,.22);ctx.globalAlpha=1}
    else if(f.k==='ultring'){ctx.globalAlpha=1-k;ring(f.x,f.y,20+(f.r||200)*ease(k),P[0],2);ring(f.x,f.y,8+(f.r||200)*.75*ease(k),P[2],1);ctx.globalAlpha=1}
    else if(f.k==='hex'){var R2=20+44*ease(k);ctx.globalAlpha=1-k*.8;for(var hx=0;hx<6;hx++){var b1=hx*1.047+.52,b2=b1+1.047;line(f.x+Math.cos(b1)*R2,f.y+Math.sin(b1)*R2*1.3,f.x+Math.cos(b2)*R2,f.y+Math.sin(b2)*R2*1.3,hx%2?P[1]:P[0])}ctx.globalAlpha=1}
    else if(f.k==='claw'){ctx.globalAlpha=1-k;for(var cl=-1;cl<=1;cl++)line(f.x-14+cl*8,f.y-16,f.x+6+cl*8,f.y+16*Math.min(1,k*4),cl?P[2]:P[0]);ctx.globalAlpha=1}
    else if(f.k==='wave'){ // crescent of light flying from the hero to the monster
      var wx=lerp(f.x,f.x2,ease(k)),R3=f.R*(1+.25*k);ctx.globalAlpha=k>.75?(1-k)/.25:1;
      for(var a3=-1.2;a3<=1.2;a3+=PX/R3){var th3=Math.cos(a3*1.3)*(f.R*.32);
        for(var d3=0;d3<th3;d3+=PX)sq(wx+Math.cos(a3)*(R3-d3)-R3*.5,f.y+Math.sin(a3)*(R3-d3),PX,d3<PX?P[0]:(d3<th3*.5?P[1]:P[2]))}
      for(var tr=1;tr<5;tr++)sq(wx-R3*.5-tr*10,f.y+((tr*7)%13-6),PX,P[1]);
      ctx.globalAlpha=1;
    }else if(f.k==='ghost'){ // afterimages behind the hero for fast slashes
      if(typeof cbSprite==='function'){var sp=cbSprite(f.hd,6,0),S4=3;
        for(var g=1;g<=3;g++){ctx.globalAlpha=(1-k)*(.5-g*.12);if('filter' in ctx)ctx.filter='brightness(1.9) saturate(.3)';
          ctx.drawImage(sp.c,(f.x||HX)-g*16-CBW*S4/2,GY-CB_FOOT*S4,CBW*S4,CBH*S4)}
        if('filter' in ctx)ctx.filter='none';ctx.globalAlpha=1}
    }else if(f.k==='flame'){ // fire / element pillar rising from the ground
      var kt=clamp((f.t-(f.delay||0))/(f.max-(f.delay||0)),0,1);if(kt<=0)return;
      var hg=f.h*Math.sin(kt*Math.PI),wd=24;
      for(var fx2=-wd;fx2<=wd;fx2+=PX){var edge=Math.abs(fx2)/wd,top=hg*(1-edge*edge)*(.85+.15*hh(fx2,Math.floor(G.time*20)));
        for(var fy=0;fy<top;fy+=PX){var u3=fy/Math.max(1,top),ci=edge>.7?3:(u3>.75?0:(edge<.35?1:2));sq(f.x+fx2,GY-fy,PX,P[ci])}}
      ring(f.x,GY-2,wd+6,P[2],1,.25);
    }else if(f.k==='aura'){ctx.globalAlpha=1-k;ring(f.x||HX,GY-55,30+34*ease(k),P[1],1,1.35);ctx.globalAlpha=1}
  }
  // ground layer: drawn right after the background, behind every character
  function drawGround(){
    if(A.ult>0){var u=A.ult/A.ultMax,da=Math.min(1,(1-u)*6)*Math.min(1,u*3);ctx.globalAlpha=.5*da;ctx.fillStyle='#05030f';ctx.fillRect(0,0,W,H);
      ctx.globalAlpha=.18*da;ctx.fillStyle=A.col;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1}
    for(var i=0;i<list.length;i++){var f=list[i];
      if(f.k==='circle'){var k=f.t/f.max,al=Math.min(1,k*5)*Math.min(1,(1-k)*4),rot=G.time*3,r=f.r*(.7+.3*ease(k*2));ctx.globalAlpha=al;
        for(var a=0;a<6.283;a+=PX/r){var on=((a+rot)*4|0)%3!==0;sq(f.x+Math.cos(a)*r,f.y+Math.sin(a)*r*.28,PX,on?f.P[1]:f.P[3])}
        ring(f.x,f.y,r*.62,f.P[2],1,.28);
        for(var n=0;n<6;n++){var b=rot*.5+n*1.047;plus(f.x+Math.cos(b)*r*.82,f.y+Math.sin(b)*r*.82*.28,f.P[0])}
        ctx.globalAlpha=1}
      else if(f.k==='pillar'){var kp=f.t/f.max,a2=Math.sin(kp*Math.PI);
        for(var x=-30;x<=30;x+=PX){var hgt=(150+20*Math.sin(x*.3+G.time*20))*a2;ctx.globalAlpha=.25*a2*(1-Math.abs(x)/34);ctx.fillStyle=Math.abs(x)<10?f.P[0]:f.P[1];ctx.fillRect(Math.round((f.x+x)/PX)*PX,GY-hgt,PX,hgt)}
        ctx.globalAlpha=1}}
  }
  function drawTop(){
    for(var i=0;i<list.length;i++){var f=list[i];if(f.k!=='circle'&&f.k!=='pillar')drawOne(f)}
    for(var j=0;j<pp.length;j++){var p=pp[j],u=p.life/p.max,ci=Math.min(3,Math.floor(u*4));
      if(p.flick&&Math.random()<.3)continue;ctx.globalAlpha=u>.7?(1-u)/.3:1;
      if(p.shape==='plus')plus(p.x,p.y,p.P[ci]);else if(p.shape==='arrow')arrow(p.x,p.y,p.P[Math.min(2,ci)]);else sq(p.x,p.y,u>.6?PX:p.s,p.P[ci])}
    ctx.globalAlpha=1;
    // persistent status visuals
    var fm=frontMember();
    if(G.shield&&G.state!=='hdead'&&fm){var c=pal('#7fb2ff');for(var s=0;s<5;s++){var a=G.time*2+s*1.257;sq(fm.x+Math.cos(a)*40,GY-55+Math.sin(a)*64,PX,s%2?c[0]:c[1])}}
    var al=teamAlive(),bi=0;for(var b in G.buffs){if(al.length&&Math.random()<.25){var bc={atk:'#ff6b4a',spd:'#6fd3ff',crit:'#ffd24d',cdmg:'#ff9a3a'}[b]||'#ffffff';pp.push({x:al[Math.floor(Math.random()*al.length)].x+rnd(-26,26),y:GY-rnd(0,30),vx:0,vy:-70,life:0,max:.6,g:0,drag:0,P:pal(bc),s:PX,shape:bi%2?'arrow':'sq',seed:bi})}bi++}
    var m=G.m;if(m&&m.stun>0&&G.state==='fight'){var top=GY-(m.boss?190:112)*(m.boss?1:m.sc);for(var st=0;st<3;st++){var sa=G.time*5+st*2.09;plus(m.x+Math.cos(sa)*22,top+Math.sin(sa)*6,st===0?'#ffffff':'#ffe14a')}}
    // ult letterbox
    if(A.ult>0){var u2=A.ult/A.ultMax,bh=Math.round(28*Math.min(1,(1-u2)*7)*Math.min(1,u2*4)/PX)*PX;ctx.fillStyle='#000';ctx.fillRect(0,0,W,bh);ctx.fillRect(0,H-bh,W,bh)}
  }

  // ---------- character animation transforms (on top of whatever sprite is drawn) ----------
  function around(x,y,rot,sx,sy,dx,dy){ctx.translate(x+(dx||0),y+(dy||0));ctx.rotate(rot);ctx.scale(sx,sy);ctx.translate(-x,-y)}
  function heroXf(mb){
    var rot=0,sx=1,sy=1,dy=0,dx=0; // basic attack/walk frames belong to the sprite code
    if(G.state==='hdead'||mb.dead)return [0,1,1,0,0];
    if(mb.cast>0){var c=1-mb.cast/mb.castMax,ult=mb.castMax>.6,j=Math.sin(c*Math.PI);
      dy=-j*(ult?24:10);sx=1+(c<.2?-.08:.05*j);sy=1+(c<.2?.1:-.03*j);rot=-.06*j}
    if(mb.hurt>0){rot-=.12*mb.hurt;dx-=6*mb.hurt}
    return [rot,sx,sy,dx,dy];
  }
  function monXf(m){
    var kb=m._kb||0,h=m.hurt||0,rot=kb*.16,sx=1+h*.1,sy=1-h*.1,dx=kb*16;
    if(m.stun>0)rot+=Math.sin(G.time*14)*.04;
    return [rot,sx,sy,dx,0];
  }
  return {add:add,cast:cast,impact:impact,basic:basic,hurt:hurt,tick:tick,drawGround:drawGround,drawTop:drawTop,heroXf:heroXf,monXf:monXf,around:around,
    hitstop:function(dt){if(A.hitstop>0){A.hitstop-=dt;return dt*.1}return dt},_list:list,_pp:pp};
})();

// ---- hook into the game loop / renderer without editing sprite code ----
(function(){
  var _update=update,_bg=drawBG,_hero=drawMember,_mon=drawMonster,_fx=drawFx;
  update=function(dt){dt=SKFX.hitstop(dt);_update(dt);SKFX.tick(dt)};
  drawBG=function(){_bg.apply(this,arguments);SKFX.drawGround()};
  drawMember=function(mb){var x=SKFX.heroXf(mb);ctx.save();SKFX.around(mb.x,GY,x[0],x[1],x[2],x[3],x[4]);_hero.apply(this,arguments);ctx.restore()};
  drawMonster=function(m){var x=SKFX.monXf(m);ctx.save();SKFX.around(m.x,GY,x[0],x[1],x[2],x[3],x[4]);_mon.apply(this,arguments);ctx.restore()};
  drawFx=function(){_fx.apply(this,arguments);SKFX.drawTop()};
})();
