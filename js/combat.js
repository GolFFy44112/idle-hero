'use strict';
// ================= RUNTIME =================
var G={state:'walk',stT:0,tm:[],m:null,mDur:.38,mHit:false,mT:1,
 scroll:0,shake:0,time:0,gainWin:0,winT:0,buffs:{},shield:null,q:[],fx:[],bannerT:0,banner:null,flash:0,mode:'stage',dg:null,petT:5,petAnim:0,dgLost:false};
var parts=[];
var motes=[];for(var mi=0;mi<34;mi++)motes.push({x:Math.random()*W,y:Math.random()*H,s:Math.random(),p:Math.random()*6});

// teams of 3 hit ~3x harder: monsters ramp up to x2 HP / x1.3 ATK over the first 30 stages (solo early game stays easy)
function teamScale(n){var r=Math.min(1,Math.max(0,n-1)/30);return {hp:1+r,atk:1+.3*r}}
function monStats(n){var b=isBoss(n),ts=teamScale(n);return {hp:14*Math.pow(1.2,n-1)*(b?5:1)*ts.hp,atk:3*Math.pow(1.15,n-1)*(b?1.5:1)*ts.atk,gold:3*Math.pow(1.17,n-1)*(b?4:1)}}
function makeMonster(n){
  var z=zoneOf(n),b=isBoss(n),st=monStats(n);
  var kind=zoneMon(z,b,Math.random());
  return {kind:kind,boss:b,hue:0,sc:b?1.55:1,hp:st.hp,max:st.hp,atk:st.atk,gold:st.gold,
    name:MNAME[kind],fly:!!FLY[kind],x:W+100,hurt:0,deadP:0,atkP:-1,seed:Math.random()*100,stun:0,dots:[],dotAcc:0,dotT:0,el:(Math.random()<.7?ZONE_EL[z%7]:Math.floor(Math.random()*6))};
}
function startWalk(){
  G.state='walk';G.stT=0;G.m=makeMonster(S.stage);G.q=[];
  // fallen team members get back up between monsters
  G.tm.forEach(function(mb){mb.hAnim=-1;if(mb.dead){mb.dead=false;mb.deadT=0;mb.hp=heroMax(mb)*.3;markDirty()}});
}
function heroMax(mb){return stats(mb?mb.id:S.active).hp}

// ---- team runtime: one entry per hero in S.team, front first ----
// x positions on the canvas for slot 0 (front), 1, 2
var TEAMX=[290,200,110],PETX=40;
function mkMember(id,slot){return {id:id,slot:slot,x:TEAMX[slot],hp:stats(id).hp,hurt:0,hT:.25+slot*.18,hAnim:-1,hDur:.25,hHit:false,cds:[0,0,0],dead:false,deadT:0,cast:0,castMax:1,supT:SUP_EVERY}}
// rebuild G.tm from S.team; heroes that stay keep their HP and cooldowns
function syncTeam(){
  var old={};G.tm.forEach(function(mb){old[mb.id]=mb});
  G.tm=teamIds().map(function(id,i){var mb=old[id]||mkMember(id,i);mb.slot=i;mb.x=TEAMX[i];mb.hp=Math.min(mb.hp,heroMax(mb));return mb});
  if(G.state==='hdead'&&teamAlive().length)G.state='walk';
}
// whole team back to full HP, cooldowns and buffs cleared
function resetTeam(){G.tm=[];syncTeam();G.buffs={};G.shield=null;markDirty()}
function teamAlive(){return G.tm.filter(function(mb){return !mb.dead})}
function frontMember(){for(var i=0;i<G.tm.length;i++)if(!G.tm[i].dead)return G.tm[i];return null}
// the member the monster attacks: a standing tank (front-most) taunts, else the front-most standing member
function aggroMember(){for(var i=0;i<G.tm.length;i++)if(!G.tm[i].dead&&HEROES[G.tm[i].id].cls==='tank')return G.tm[i];return frontMember()}
function ctrlUp(){return teamClsCount('ctrl',true)>0}
// class + flying modifiers on damage hero `hid` deals to monster m
function clsDmgMul(hid,m){
  var c=HEROES[hid].cls,k=1;
  if(c==='melee')k*=1.15;
  if(c==='ranged'){var ag=aggroMember();if(!ag||ag.id!==+hid)k*=1.25}
  if(ctrlUp())k*=1.1;
  if(m&&m.fly){if(heroReach(hid)==='melee')k*=FLY_MELEE;if(c==='ranged')k*=1+FLY_RANGED}
  return k;
}
var SUP_EVERY=8,SUP_HEAL=.12;
// support passive: heal the standing member with the lowest HP ratio
function supPulse(mb){
  var low=null,lr=1;G.tm.forEach(function(o){if(o.dead)return;var r=o.hp/heroMax(o);if(r<lr){lr=r;low=o}});
  if(!low||lr>=.98)return false;
  var h=heroMax(low)*SUP_HEAL;healMember(low,h);addText(low.x,GY-130,'+'+fmt(h),'#5df2a0',18);
  for(var k=0;k<6;k++)parts.push({t:'plus',x:low.x+(Math.random()*40-20),y:GY-20,vx:0,vy:-50-Math.random()*40,life:0,max:.8,size:9+Math.random()*5});
  return true;
}
function memberOf(id){for(var i=0;i<G.tm.length;i++)if(G.tm[i].id===+id)return G.tm[i];return null}
function healMember(mb,h){if(mb.dead)return 0;var mx=heroMax(mb),b=mb.hp;mb.hp=Math.min(mx,mb.hp+h);return mb.hp-b}
// heal every standing member by frac of their own max HP
function healTeam(frac,txt){G.tm.forEach(function(mb){if(mb.dead)return;var h=heroMax(mb)*frac;healMember(mb,h);if(txt)addText(mb.x,GY-130,'+'+fmt(h),'#5df2a0',18)})}
function teamHpRatio(){var r=1;G.tm.forEach(function(mb){if(!mb.dead)r=Math.min(r,mb.hp/heroMax(mb))});return r}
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
// opt.id: the hero dealing the damage (crit, element, boss bonus); default the leader
function dealDamage(base,kind,opt){
  var m=G.m;if(!m||G.state!=='fight')return 0;
  var hid=opt&&opt.id!==undefined?opt.id:S.active;
  var s=stats(hid),crit=Math.random()<s.crit;
  var d=base*(0.9+Math.random()*0.2)*(crit?s.cd:1)*elemMult(HEROES[hid].el,m.el,s.elem)*(m.boss?1+s.boss:1)*clsDmgMul(hid,m);
  if(opt&&opt.ex&&m.hp<m.max*.3)d*=opt.ex;
  var col=crit?'#ffd24d':(kind==='skill'?'#9fe6ff':'#ffffff');
  if(m.fly&&heroReach(hid)==='melee'&&!crit)col='#9aa4c4'; // grey: melee barely reaches a flyer
  G.shake=Math.max(G.shake,crit?5:(kind==='skill'?6:2));
  return dealRaw(d,col,crit?26:(kind==='skill'?23:18),crit);
}
function expPerKill(boss){return 2*Math.pow(1.15,S.stage-1)*(boss?5:1)*(1+stats().exp)}
// give EXP to every hero (team members get full, benched 25%); quiet = no floating text/toasts.
// returns how many levels the team members gained
function addHeroExp(base,quiet){
  var gained=0,unlocked=false;
  for(var id in S.heroes){
    var hs=S.heroes[id],hd=HEROES[id],tm=inTeam(id);
    var cap=lvCap(hs);
    if(hs.lv>=cap)continue;
    hs.exp+=base*(tm?1:.25);
    while(hs.lv<cap&&hs.exp>=expNeed(hs.lv)){hs.exp-=expNeed(hs.lv);hs.lv++;markDirty();
      if(tm){gained++;var mb=memberOf(id);if(!quiet)addText(mb?mb.x:HX,GY-150,'LEVEL UP! Lv.'+hs.lv,'#6fd3ff',20,-40)}
      if(tm&&UNLOCK.indexOf(hs.lv)>0){unlocked=true;if(!quiet)toast('🔓 ปลดล็อกสกิลใหม่: '+hd.sk[UNLOCK.indexOf(hs.lv)].n)}}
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
// monster hit a team member (default: the front-most one still standing)
function heroHurt(d,mb){
  if(G.god)return; // dev panel
  mb=mb||frontMember();if(!mb)return;
  if(G.shield&&G.shield.v>0){var ab=Math.min(G.shield.v,d);G.shield.v-=ab;d-=ab;if(G.shield.v<=0)G.shield=null;addText(mb.x+20,GY-115,'🛡️','#9fc6ff',16)}
  if(HEROES[mb.id].cls==='tank')d*=.7;
  if(d<=0)return;
  mb.hp-=d;mb.hurt=1;fxCall('hurt',mb.x);
  addText(mb.x,GY-130,'-'+fmt(d),'#ff6b8a',20);
  spark(mb.x+8,GY-60,'#ff6b8a',6,150);G.shake=Math.max(G.shake,3);
  if(mb.hp<=0){mb.hp=0;mb.dead=true;mb.deadT=0;mb.hAnim=-1;markDirty();
    if(!teamAlive().length){G.state='hdead';G.stT=0;G.q=[];toast('💀 พ่ายแพ้… กำลังถอยกลับ');if(G.mode==='dungeon')dungeonEnd(false,true)}
    else addText(mb.x,GY-150,'💀','#ff6b8a',20,-30)}
}
function revive(){
  if(G.dgLost){G.dgLost=false}
  else if(S.stage>1){S.stage--;if(!S.farm){S.farm=true;toast('🔁 เปิดโหมดฟาร์มให้อัตโนมัติ — เก่งขึ้นแล้วค่อยปิดเพื่อไปต่อ')}}
  markDirty();resetTeam();uiDirty=true;startWalk();
}

// ---- skills ----
function skillOffensive(e){return !!(e.d||e.dot||e.st)}
// skill i of the hero in team slot `slot` (default the leader)
function castSkill(i,slot){
  var mb=G.tm[slot||0];if(!mb||mb.dead)return false;
  var hid=mb.id,hd=HEROES[hid],hs=S.heroes[hid],sd=hd.sk[i],e=sd.e;
  if(!hs||hs.lv<UNLOCK[i]||mb.cds[i]>0)return false;
  var off=skillOffensive(e);
  if(off&&G.state!=='fight')return false;
  if(!off&&G.state!=='fight'&&G.state!=='walk')return false;
  var lv=hs.sk[i],pw=1+0.15*(lv-1),s=stats(hid),m=G.m,X=mb.x,cl=hd.cls,hpw=pw*(cl==='sup'?1.3:1);
  mb.cds[i]=sd.cd;track('casts',1);mb.hAnim=0;mb.hDur=.34;mb.hHit=true;
  G.banner=sd.n;G.bannerT=1.1;G.bannerCol=sd.col;
  if(i===2){G.flash=.35;G.shake=Math.max(G.shake,6)}
  fxCall('cast',i,sd,hd,e,off,mb);
  // team effects: heal everyone standing, shield and buffs are shared by the team
  if(e.hl){healTeam(e.hl*hpw,true);for(var k=0;k<14;k++)parts.push({t:'plus',x:X+(Math.random()*60-30),y:GY-10,vx:0,vy:-60-Math.random()*60,life:0,max:.9,size:10+Math.random()*6})}
  if(e.sh){G.shield={v:s.hp*e.sh*hpw,t:e.sht||6}}
  if(e.b){G.buffs[e.b]={v:e.bv*pw*(cl==='buff'?1.25:1),t:(e.bt||8)*(cl==='buff'?1.5:1)};markDirty()}
  if(!off||sd.fx==='aura'){skfx({k:'aura',x:X,col:sd.col,max:.9})}
  if(e.gd&&m&&G.state==='fight'){var gg=m.gold*s.gm*e.gd*pw;S.gold+=gg;G.gainWin+=gg;addText(m.x,GY-150,'+'+fmt(gg)+' 🪙','#ffd24d',20)}
  if(!off)return true;
  // offensive
  var hits=e.h||1,fx=sd.fx==='aura'?'burst':sd.fx;
  var mm=m;
  var dmgMul=(e.d||0)*pw*s.skill;
  var hx=X+60,hy=GY-70;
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
        if(e.st){mm.stun=Math.max(mm.stun,e.st*(1+0.05*(lv-1))*(mm.boss?.5:1)*(cl==='ctrl'?1.4:1))}
        if(e.dot){var sk=stats(hid);mm.dots.push({dps:sk.atk*e.dot*pw*sk.skill/(e.dt||5),t:e.dt||5,col:sd.col})}
      }
      if(dmgMul>0){
        var dd=dealDamage(stats(hid).atk*dmgMul,'skill',{ex:e.ex,id:hid});
        if(e.dr&&dd>0&&!mb.dead){var hh=dd*e.dr;healMember(mb,hh);if(k===hits-1)addText(X,GY-130,'+'+fmt(hh),'#5df2a0',18)}
        if(fx==='burst')spark(mm.x,GY-50,sd.col,10,260);
        if(dd>0)fxCall('impact',mm,sd.col,hd.el,k,hits,i===2,sd.fx);
      }
    });
  })(k2)}
  return true;
}
function autoCast(){
  for(var si=0;si<G.tm.length;si++){
    var mb=G.tm[si];if(mb.dead)continue;
    var hd=HEROES[mb.id],hs=S.heroes[mb.id];if(!hs)continue;
    for(var i=2;i>=0;i--){
      if(hs.lv<UNLOCK[i]||mb.cds[i]>0)continue;
      var e=hd.sk[i].e,off=skillOffensive(e);
      if(off){if(G.state==='fight')castSkill(i,si)}
      else if(e.hl||e.sh){if((G.state==='fight'||G.state==='walk')&&teamHpRatio()<0.65&&!(e.sh&&G.shield&&!e.hl))castSkill(i,si)}
      else if(e.b){if(G.state==='fight'&&!G.buffs[e.b])castSkill(i,si)}
      else if(G.state==='fight')castSkill(i,si);
    }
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
  G.time+=dt;
  // per hero: cooldowns, regen; walking/between fights heal a bit
  var heal=G.state==='walk'?.12:(G.state==='fight'?.015:(G.state==='mdead'?.1:0));
  G.tm.forEach(function(mb){
    var s=stats(mb.id),mx=s.hp;
    for(var c=0;c<3;c++)mb.cds[c]=Math.max(0,mb.cds[c]-dt*(1+s.cdr));
    mb.hurt=Math.max(0,mb.hurt-dt*4);mb.cast=Math.max(0,mb.cast-dt);
    if(mb.dead){mb.deadT+=dt;return}
    if(HEROES[mb.id].cls==='sup'&&(G.state==='fight'||G.state==='walk')){mb.supT=(mb.supT===undefined?SUP_EVERY:mb.supT)-dt;if(mb.supT<=0){mb.supT=supPulse(mb)?SUP_EVERY:1}}
    if(mb.hp>mx)mb.hp=mx;
    mb.hp=Math.min(mx,mb.hp+mx*(heal+s.regen)*dt);
  });
  G.shake=Math.max(0,G.shake-dt*30);G.flash=Math.max(0,G.flash-dt);G.bannerT=Math.max(0,G.bannerT-dt);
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
    G.stT+=dt;G.scroll+=250*dt;
    G.m.x=lerp(W+100,MX,ease(G.stT/1.15));
    if(G.stT>=1.15){G.state='fight';G.hT=.25;G.mT=.9;G.m.x=MX}
  }else if(st==='fight'){
    G.scroll+=10*dt;
    // every standing hero attacks on its own timer
    for(var ti=0;ti<G.tm.length&&G.state==='fight';ti++){
      var mb=G.tm[ti];if(mb.dead)continue;
      var hs2=stats(mb.id),hd=HEROES[mb.id],style=STYLE[hd.wp.k];
      mb.hT-=dt;
      if(mb.hT<=0&&mb.hAnim<0){mb.hAnim=0;mb.hHit=false;mb.hDur=clamp(.8/hs2.spd,.13,.3);mb.hT=1/hs2.spd}
      if(mb.hAnim>=0){
        mb.hAnim+=dt;var p=mb.hAnim/mb.hDur;
        if(p>=.5&&!mb.hHit){mb.hHit=true;
          if(typeof SKFX!=='undefined')SKFX.basic(style,hd,G.m,mb.x);
          else if(style==='shoot'||style==='cast'){fxAdd({k:'proj',x:mb.x+52,y:GY-72,x2:G.m.x-10,y2:GY-55,max:.16,col:hd.wp.c,small:true,arrow:hd.wp.k==='bow'})}
          var bd=dealDamage(hs2.atk,'basic',{id:mb.id}),ls=hs2.ls+(hd.cls==='melee'?.08:0);if(bd>0&&ls>0&&G.state==='fight')healMember(mb,bd*ls)}
        if(p>=1)mb.hAnim=-1;
      }
    }
    var m=G.m;
    if(G.state==='fight'&&m){
      // dots
      if(m.dots.length){
        for(var di=m.dots.length-1;di>=0;di--){var dd=m.dots[di];m.dotAcc+=dd.dps*Math.min(dt,dd.t);dd.t-=dt;if(dd.t<=0)m.dots.splice(di,1)}
        m.dotT+=dt;if(m.dotT>=.5&&m.dotAcc>0){var da=m.dotAcc*(ctrlUp()?1.1:1);m.dotAcc=0;m.dotT=0;dealRaw(da,'#ff9a6a',16,false)}
      }
    }
    if(G.state==='fight'&&G.m){
      m=G.m;
      if(m.stun>0){m.stun-=dt}
      else{
        G.mT-=dt;
        if(G.mT<=0&&m.atkP<0){m.atkP=0;G.mHit=false;G.mT=m.boss?1.3:1.5}
        if(m.atkP>=0){m.atkP+=dt/G.mDur;
          if(m.atkP>=.5&&!G.mHit){G.mHit=true;var tg=aggroMember();if(tg)heroHurt(m.atk*elemIn(m.el,HEROES[tg.id].el)*(ctrlUp()?.85:1),tg)}
          if(m.atkP>=1)m.atkP=-1}
      }
    }
  }else if(st==='mdead'){
    G.stT+=dt;G.m.deadP=clamp(G.stT/.6,0,1);G.scroll+=10*dt;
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

