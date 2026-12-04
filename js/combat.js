'use strict';
// ================= RUNTIME =================
var G={state:'walk',stT:0,hp:1,hT:.3,hAnim:-1,hDur:.25,hHit:false,hurt:0,m:null,mDur:.38,mHit:false,mT:1,
 scroll:0,shake:0,time:0,gainWin:0,winT:0,cds:[0,0,0],buffs:{},shield:null,q:[],fx:[],bannerT:0,banner:null,flash:0,mode:'stage',dg:null,petT:5,petAnim:0,dgLost:false};
var parts=[];
var motes=[];for(var mi=0;mi<34;mi++)motes.push({x:Math.random()*W,y:Math.random()*H,s:Math.random(),p:Math.random()*6});

function monStats(n){var b=isBoss(n);return {hp:14*Math.pow(1.2,n-1)*(b?5:1),atk:3*Math.pow(1.15,n-1)*(b?1.5:1),gold:3*Math.pow(1.17,n-1)*(b?4:1)}}
function makeMonster(n){
  var z=zoneOf(n),b=isBoss(n),st=monStats(n);
  var kind=b?KINDS[(z+3)%6]:KINDS[(z+(Math.random()<.5?0:1))%6];
  return {kind:kind,boss:b,hue:KHUE[kind]+z*37,sc:b?1.55:1,hp:st.hp,max:st.hp,atk:st.atk,gold:st.gold,
    name:(b?'ราชา':'')+KNAME[kind]+ZONES[z%7].adj,x:W+100,hurt:0,deadP:0,atkP:-1,seed:Math.random()*100,stun:0,dots:[],dotAcc:0,dotT:0,el:(Math.random()<.7?ZONE_EL[z%7]:Math.floor(Math.random()*6))};
}
function startWalk(){G.state='walk';G.stT=0;G.m=makeMonster(S.stage);G.hAnim=-1;G.q=[]}
function heroMax(){return stats().hp}
function addText(x,y,txt,color,size,vy){parts.push({t:'text',x:x,y:y,vx:(Math.random()-.5)*30,vy:vy||-70,life:0,max:.95,txt:txt,color:color,size:size||18})}
function spark(x,y,color,n,sp){for(var i=0;i<n;i++){var a=Math.random()*6.28,v=(sp||180)*(.3+Math.random()*.7);parts.push({t:'spark',x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,life:0,max:.45+Math.random()*.3,color:color,size:2+Math.random()*3})}}
function coins(x,y,n){for(var i=0;i<n;i++)parts.push({t:'coin',x:x,y:y,vx:(Math.random()-.3)*160,vy:-160-Math.random()*140,life:0,max:.9,size:5})}
function sched(d,fn){G.q.push({t:d,fn:fn})}
function fxAdd(o){o.t=0;G.fx.push(o)}
// pixel skill effects live in js/skillfx.js (not loaded in tests); fall back to the plain fx list
function fxCall(n,a,b,c,d,e,f,g){if(typeof SKFX!=='undefined')return SKFX[n](a,b,c,d,e,f,g)}
function skfx(o){if(typeof SKFX!=='undefined')SKFX.add(o);else fxAdd(o)}
function mAlive(m){return G.m===m&&G.state==='fight'&&m.hp>0}

// ---- damage ----
function dealRaw(d,col,size,crit){
  var m=G.m;if(!m||G.state!=='fight')return 0;
  m.hp-=d;m.hurt=1;
  addText(m.x+(Math.random()*30-15),GY-(m.boss?215:140),fmt(d)+(crit?'!':''),col,size||18);
  spark(m.x-10,GY-50*m.sc,crit?'#ffd24d':col,crit?14:6,crit?260:170);
  if(m.hp<=0)killMonster();
  return d;
}
function dealDamage(base,kind,opt){
  var m=G.m;if(!m||G.state!=='fight')return 0;
  var s=stats(),crit=Math.random()<s.crit;
  var d=base*(0.9+Math.random()*0.2)*(crit?s.cd:1)*elemMult(HD().el,m.el,s.elem)*(m.boss?1+s.boss:1);
  if(opt&&opt.ex&&m.hp<m.max*.3)d*=opt.ex;
  var col=crit?'#ffd24d':(kind==='skill'?'#9fe6ff':'#ffffff');
  G.shake=Math.max(G.shake,crit?5:(kind==='skill'?6:2));
  return dealRaw(d,col,crit?26:(kind==='skill'?23:18),crit);
}
function expPerKill(boss){return 2*Math.pow(1.15,S.stage-1)*(boss?5:1)*(1+stats().exp)}
// give EXP to every hero (active gets full, benched 25%); quiet = no floating text/toasts.
// returns how many levels the active hero gained
function addHeroExp(base,quiet){
  var gained=0,unlocked=false;
  for(var id in S.heroes){
    var hs=S.heroes[id],hd=HEROES[id];
    var cap=lvCap(hs);
    if(hs.lv>=cap)continue;
    hs.exp+=base*(+id===S.active?1:.25);
    while(hs.lv<cap&&hs.exp>=expNeed(hs.lv)){hs.exp-=expNeed(hs.lv);hs.lv++;markDirty();
      if(+id===S.active){gained++;if(!quiet)addText(HX,GY-150,'LEVEL UP! Lv.'+hs.lv,'#6fd3ff',22,-40)}
      if(+id===S.active&&UNLOCK.indexOf(hs.lv)>0){unlocked=true;if(!quiet)toast('🔓 ปลดล็อกสกิลใหม่: '+hd.sk[UNLOCK.indexOf(hs.lv)].n)}}
    if(hs.lv>=cap)hs.exp=0;
  }
  if(unlocked)buildSkills();
  return gained;
}
function expGain(m){addHeroExp(expPerKill(m.boss),false)}
function killMonster(){
  if(G.mode==='dungeon'){dungeonWin();return}
  var m=G.m,s=stats();track('kills',1);if(G.m.boss)track('bosses',1);
  var g=m.gold*s.gm;S.gold+=g;G.gainWin+=g;S.kills++;
  addText(m.x,GY-(m.boss?215:140),'+'+fmt(g)+' 🪙','#ffd24d',20,-55);
  coins(m.x,GY-40,m.boss?14:6);
  spark(m.x,GY-50*m.sc,hsl(m.hue,80,60),m.boss?36:18,260);
  G.shake=Math.max(G.shake,m.boss?10:4);
  expGain(m);
  // gems
  var gem=0;
  if(m.boss){gem=8;if(S.stage>S.bossGem){S.bossGem=S.stage;gem+=40+S.stage;}}
  else if(Math.random()<.04)gem=2;
  gem=Math.round(gem*(1+s.gem));if(gem){S.gems+=gem;addText(m.x+30,GY-170,'+'+gem+' 💎','#6fd3ff',18,-45)}
  // gear drop
  if(m.boss||Math.random()<.12*(1+s.drop))dropGear(zoneOf(S.stage),m.boss?1.5:0);
  var swc=(m.boss?.25:.04)*(1+s.drop*.5);
  if(Math.random()<swc){var sw=genStageWeapon(S.stage);gainItem(sw);track('stageW',1);toast('🌟 ได้อาวุธเฉพาะด่าน: '+sw.nm)}
  if(m.boss){S.stones+=2;addText(m.x-30,GY-170,'+2 💠','#8be0ff',16,-45)}else if(Math.random()<.03){S.stones+=1}
  G.state='mdead';G.stT=0;G.q=[];
  if(!S.farm){
    S.stage++;if(S.stage>S.runMax){S.runMax=S.stage;track('stages',1)}if(S.stage>S.best)S.best=S.stage;
    if(isBoss(S.stage-1))toast('👑 ปราบบอสด่าน '+(S.stage-1)+' สำเร็จ! ไปต่อเขต '+ZONES[zoneOf(S.stage)%7].n);
  }
  uiDirty=true;
}
function heroHurt(d){
  if(G.god)return; // dev panel
  if(G.shield&&G.shield.v>0){var ab=Math.min(G.shield.v,d);G.shield.v-=ab;d-=ab;if(G.shield.v<=0)G.shield=null;addText(HX+20,GY-115,'🛡️','#9fc6ff',16)}
  if(d<=0)return;
  G.hp-=d;G.hurt=1;fxCall('hurt');
  addText(HX,GY-130,'-'+fmt(d),'#ff6b8a',20);
  spark(HX+8,GY-60,'#ff6b8a',6,150);G.shake=Math.max(G.shake,3);
  if(G.hp<=0){G.hp=0;G.state='hdead';G.stT=0;G.q=[];toast('💀 พ่ายแพ้… กำลังถอยกลับ');if(G.mode==='dungeon')dungeonEnd(false,true)}
}
function revive(){
  if(G.dgLost){G.dgLost=false}
  else if(S.stage>1){S.stage--;if(!S.farm){S.farm=true;toast('🔁 เปิดโหมดฟาร์มให้อัตโนมัติ — เก่งขึ้นแล้วค่อยปิดเพื่อไปต่อ')}}
  G.hp=heroMax();G.shield=null;G.buffs={};markDirty();uiDirty=true;startWalk();
}

// ---- skills ----
function skillOffensive(e){return !!(e.d||e.dot||e.st)}
function castSkill(i){
  var hd=HD(),hs=HS(),sd=hd.sk[i],e=sd.e;
  if(hs.lv<UNLOCK[i]||G.cds[i]>0)return false;
  var off=skillOffensive(e);
  if(off&&G.state!=='fight')return false;
  if(!off&&G.state!=='fight'&&G.state!=='walk')return false;
  var lv=hs.sk[i],pw=1+0.15*(lv-1),s=stats(),m=G.m;
  G.cds[i]=sd.cd;track('casts',1);G.hAnim=0;G.hDur=.34;G.hHit=true;
  G.banner=sd.n;G.bannerT=1.1;G.bannerCol=sd.col;
  if(i===2){G.flash=.35;G.shake=Math.max(G.shake,6)}
  fxCall('cast',i,sd,hd,e,off);
  // self effects
  if(e.hl){var h=heroMax()*e.hl*pw;G.hp=Math.min(heroMax(),G.hp+h);addText(HX,GY-130,'+'+fmt(h),'#5df2a0',22);for(var k=0;k<14;k++)parts.push({t:'plus',x:HX+(Math.random()*60-30),y:GY-10,vx:0,vy:-60-Math.random()*60,life:0,max:.9,size:10+Math.random()*6})}
  if(e.sh){G.shield={v:heroMax()*e.sh*pw,t:e.sht||6}}
  if(e.b){G.buffs[e.b]={v:e.bv*pw,t:e.bt||8};markDirty()}
  if(!off||sd.fx==='aura'){skfx({k:'aura',col:sd.col,max:.9})}
  if(e.gd&&m&&G.state==='fight'){var gg=m.gold*s.gm*e.gd*pw;S.gold+=gg;G.gainWin+=gg;addText(m.x,GY-150,'+'+fmt(gg)+' 🪙','#ffd24d',20)}
  if(!off)return true;
  // offensive
  var hits=e.h||1,fx=sd.fx==='aura'?'burst':sd.fx;
  var mm=m;
  var perHit=s.atk*e.d*0+0;
  var dmgMul=(e.d||0)*pw*s.skill;
  var hx=HX+60,hy=GY-70;
  if(fx==='beam')skfx({k:'beam',x:hx,y:hy,col:sd.col,max:.55,m:mm,zig:i===2||hd.el===4,el:hd.el});
  for(var k2=0;k2<hits;k2++){(function(k){
    var delay,tx=mm.x,ty=GY-50*mm.sc;
    if(fx==='proj'){delay=.28+.1+k*.07;sched(delay-.28,function(){skfx({k:'proj',x:hx,y:hy,x2:mm.x-10,y2:GY-55,max:.28,col:sd.col,el:hd.el,ult:i===2})})}
    else if(fx==='slash'){delay=.12+k*(.32/hits);sched(delay,function(){skfx({k:'slash',x:mm.x-6,y:GY-55,col:sd.col,max:.25,r:i===2?60:48,w:i===2?18:14,ang:(k%2?-1:1)*(.6+Math.random()*.5)})})}
    else if(fx==='burst'){delay=.22+k*(.1);sched(delay-.05,function(){skfx({k:'ring',x:mm.x,y:GY-45*mm.sc,col:sd.col,max:.45,r:70+k*10})})}
    else if(fx==='beam'){delay=.15+k*(.4/hits)}
    else {delay=.38+k*(.9/hits);var rx=mm.x+(Math.random()-.5)*80;sched(delay-.28,function(){skfx({k:'drop',x:rx,y:GY-5,max:.28,col:sd.col,el:hd.el})})}
    sched(delay,function(){
      if(!mAlive(mm))return;
      if(k===0){
        if(e.st){mm.stun=Math.max(mm.stun,e.st*(1+0.05*(lv-1))*(mm.boss?.5:1))}
        if(e.dot){mm.dots.push({dps:stats().atk*e.dot*pw*stats().skill/(e.dt||5),t:e.dt||5,col:sd.col})}
      }
      if(dmgMul>0){
        var dd=dealDamage(stats().atk*dmgMul,'skill',{ex:e.ex});
        if(e.dr&&dd>0){var hh=dd*e.dr;G.hp=Math.min(heroMax(),G.hp+hh);if(k===hits-1)addText(HX,GY-130,'+'+fmt(hh),'#5df2a0',18)}
        if(fx==='burst')spark(mm.x,GY-50,sd.col,10,260);
        if(dd>0)fxCall('impact',mm,sd.col,hd.el,k,hits,i===2,sd.fx);
      }
    });
  })(k2)}
  return true;
}
function autoCast(){
  var hd=HD(),hs=HS(),mx=heroMax();
  for(var i=2;i>=0;i--){
    if(hs.lv<UNLOCK[i]||G.cds[i]>0)continue;
    var e=hd.sk[i].e,off=skillOffensive(e);
    if(off){if(G.state==='fight')castSkill(i)}
    else if(e.hl||e.sh){if((G.state==='fight'||G.state==='walk')&&G.hp<mx*0.65&&!(e.sh&&G.shield&&!e.hl))castSkill(i)}
    else if(e.b){if(G.state==='fight'&&!G.buffs[e.b])castSkill(i)}
    else if(G.state==='fight')castSkill(i);
  }
}

// ---- update ----
// ---- battle speed x1/x2/x3, unlocked by the best stage ever reached (S.best survives rebirth) ----
var SPEED_UNLOCK={1:1,2:10,3:30};
function speedUnlocked(n){return S.best>=(SPEED_UNLOCK[n]||Infinity)}
// the speed actually used: a saved speed that is no longer unlocked (e.g. imported save) falls back
function gameSpeed(){var n=+S.spd||1;while(n>1&&!speedUnlocked(n))n--;return n}
function setSpeed(n){n=+n;if(!SPEED_UNLOCK[n])return false;if(!speedUnlocked(n))return false;S.spd=n;return true}
function update(dt){
  G.time+=dt;var s=stats(),mx=s.hp;
  for(var c=0;c<3;c++)G.cds[c]=Math.max(0,G.cds[c]-dt*(1+s.cdr));
  if(G.hp>mx)G.hp=mx;
  if(s.regen>0&&G.state!=='hdead')G.hp=Math.min(mx,G.hp+mx*s.regen*dt);
  G.hurt=Math.max(0,G.hurt-dt*4);G.shake=Math.max(0,G.shake-dt*30);G.flash=Math.max(0,G.flash-dt);G.bannerT=Math.max(0,G.bannerT-dt);
  if(G.m)G.m.hurt=Math.max(0,G.m.hurt-dt*5);
  // buffs/shield timers
  for(var b in G.buffs){G.buffs[b].t-=dt;if(G.buffs[b].t<=0){delete G.buffs[b];markDirty()}}
  if(G.shield){G.shield.t-=dt;if(G.shield.t<=0)G.shield=null}
  // queue
  var due=[],keepQ=[];for(var qi=0;qi<G.q.length;qi++){var q=G.q[qi];q.t-=dt;if(q.t<=0)due.push(q);else keepQ.push(q)}G.q=keepQ;for(var di2=0;di2<due.length;di2++)due[di2].fn();
  // fx
  for(var fi=G.fx.length-1;fi>=0;fi--){var f=G.fx[fi];f.t+=dt;if(f.t>=f.max)G.fx.splice(fi,1)}
  if(S.auto)autoCast();
  if(G.petAnim>0)G.petAnim-=dt;
  if(pet()&&G.state!=='hdead'){G.petT-=dt;if(G.petT<=0)petAct()}
  if(G.mode==='dungeon'&&G.dg&&G.state==='fight'){G.dg.time-=dt;if(G.dg.time<=0)dungeonEnd(false,false)}
  var st=G.state;
  if(st==='walk'){
    G.stT+=dt;G.scroll+=250*dt;G.hp=Math.min(mx,G.hp+mx*0.12*dt);
    G.m.x=lerp(W+100,MX,ease(G.stT/1.15));
    if(G.stT>=1.15){G.state='fight';G.hT=.25;G.mT=.9;G.m.x=MX}
  }else if(st==='fight'){
    G.scroll+=10*dt;G.hp=Math.min(mx,G.hp+mx*0.015*dt);
    var hd=HD(),style=STYLE[hd.wp.k];
    G.hT-=dt;
    if(G.hT<=0&&G.hAnim<0){G.hAnim=0;G.hHit=false;G.hDur=clamp(.8/s.spd,.13,.3);G.hT=1/s.spd}
    if(G.hAnim>=0){
      G.hAnim+=dt;var p=G.hAnim/G.hDur;
      if(p>=.5&&!G.hHit){G.hHit=true;
        if(typeof SKFX!=='undefined')SKFX.basic(style,hd,G.m);
        else if(style==='shoot'||style==='cast'){fxAdd({k:'proj',x:HX+52,y:GY-72,x2:G.m.x-10,y2:GY-55,max:.16,col:hd.wp.c,small:true,arrow:hd.wp.k==='bow'})}
        var bd=dealDamage(s.atk,'basic');if(bd>0&&s.ls>0&&G.state==='fight')G.hp=Math.min(mx,G.hp+bd*s.ls)}
      if(p>=1)G.hAnim=-1;
    }
    var m=G.m;
    if(G.state==='fight'&&m){
      // dots
      if(m.dots.length){
        for(var di=m.dots.length-1;di>=0;di--){var dd=m.dots[di];m.dotAcc+=dd.dps*Math.min(dt,dd.t);dd.t-=dt;if(dd.t<=0)m.dots.splice(di,1)}
        m.dotT+=dt;if(m.dotT>=.5&&m.dotAcc>0){var da=m.dotAcc;m.dotAcc=0;m.dotT=0;dealRaw(da,'#ff9a6a',16,false)}
      }
    }
    if(G.state==='fight'&&G.m){
      m=G.m;
      if(m.stun>0){m.stun-=dt}
      else{
        G.mT-=dt;
        if(G.mT<=0&&m.atkP<0){m.atkP=0;G.mHit=false;G.mT=m.boss?1.3:1.5}
        if(m.atkP>=0){m.atkP+=dt/G.mDur;
          if(m.atkP>=.5&&!G.mHit){G.mHit=true;heroHurt(m.atk*elemIn(m.el,HD().el))}
          if(m.atkP>=1)m.atkP=-1}
      }
    }
  }else if(st==='mdead'){
    G.stT+=dt;G.m.deadP=clamp(G.stT/.6,0,1);G.scroll+=10*dt;G.hp=Math.min(mx,G.hp+mx*.1*dt);
    if(G.stT>=.7){G.m=null;startWalk();G.m.x=W+100}
  }else if(st==='hdead'){
    G.stT+=dt;if(G.m)G.m.deadP=clamp(G.stT/1.2,0,1);
    if(G.stT>=2.4)revive();
  }
  for(var i=parts.length-1;i>=0;i--){
    var pq=parts[i];pq.life+=dt;
    if(pq.life>=pq.max){parts.splice(i,1);continue}
    pq.x+=pq.vx*dt;pq.y+=pq.vy*dt;
    if(pq.t==='spark'||pq.t==='coin')pq.vy+=520*dt;
  }
  G.winT+=dt;
  if(G.winT>=5){var r=G.gainWin/G.winT;S.gps=S.gps>0?S.gps*.6+r*.4:r;G.gainWin=0;G.winT=0}
}

