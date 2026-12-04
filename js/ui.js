'use strict';
// ================= UI =================
var uiDirty=true,mode='1',tab='battle',upEls=[];
var UPG=[
 {k:'atk',ic:'⚔️',n:'พลังโจมตี',base:10,g:1.15,cap:9999,d:function(L){return 'ดาเมจพื้นฐาน '+fmt(atkOf(L))+' → '+fmt(atkOf(L+1))}},
 {k:'spd',ic:'⚡',n:'ความเร็วฟัน',base:50,g:1.25,cap:80,d:function(L){return spdOf(L).toFixed(2)+' → '+spdOf(L+1).toFixed(2)+' เท่า'}},
 {k:'hp',ic:'❤️',n:'พลังชีวิต',base:10,g:1.15,cap:9999,d:function(L){return 'HP พื้นฐาน '+fmt(hpOf(L))+' → '+fmt(hpOf(L+1))}},
 {k:'crit',ic:'🎯',n:'โอกาสคริติคอล',base:40,g:1.2,cap:90,d:function(L){return Math.round(critOf(L)*100)+'% → '+Math.round(critOf(L+1)*100)+'%'}},
 {k:'cdmg',ic:'💥',n:'ความแรงคริติคอล',base:40,g:1.2,cap:9999,d:function(L){return 'x'+cdOf(L).toFixed(2)+' → x'+cdOf(L+1).toFixed(2)}},
 {k:'gold',ic:'💰',n:'โชคลาภ (ทอง)',base:80,g:1.22,cap:9999,d:function(L){return 'ทอง +'+Math.round((gmOf(L)-1)*100)+'% → +'+Math.round((gmOf(L+1)-1)*100)+'%'}}
];
function costN(u,n){var L=S.lv[u.k];return u.base*Math.pow(u.g,L)*(Math.pow(u.g,n)-1)/(u.g-1)}
function maxN(u){var L=S.lv[u.k],first=u.base*Math.pow(u.g,L);return Math.max(0,Math.min(Math.floor(Math.log(S.gold*(u.g-1)/first+1)/Math.log(u.g)),u.cap-L))}
function countFor(u){var L=S.lv[u.k],room=u.cap-L;if(room<=0)return 0;if(mode==='max')return Math.max(1,maxN(u));return Math.min(parseInt(mode,10),room)}
function buildUps(){
  var box=$('ups');box.innerHTML='';upEls=[];
  UPG.forEach(function(u){
    var el=document.createElement('div');el.className='up no';
    el.innerHTML='<div class="ic">'+u.ic+'</div><div class="mid"><div class="nm">'+u.n+'<i></i></div><div class="ds"></div></div><div class="pr"></div>';
    el.addEventListener('click',function(){var n=countFor(u);if(n<=0)return;var c=costN(u,n);if(S.gold<c)return;S.gold-=c;S.lv[u.k]+=n;markDirty();uiDirty=true});
    box.appendChild(el);upEls.push({el:el,lv:el.querySelector('i'),ds:el.querySelector('.ds'),pr:el.querySelector('.pr')});
  });
}
function skillDesc(sd,lv){
  var e=sd.e,pw=1+.15*(lv-1),p=[];
  if(e.d)p.push('ดาเมจ '+Math.round(e.d*pw*100)+'%'+(e.h>1?' ×'+e.h+' ครั้ง':''));
  if(e.ex)p.push('x'+e.ex+' ถ้ามอน HP<30%');
  if(e.dot)p.push('เผาต่อเนื่อง '+Math.round(e.dot*pw*100)+'% ใน '+e.dt+' วิ');
  if(e.st)p.push('สตัน '+(e.st*(1+.05*(lv-1))).toFixed(1)+' วิ');
  if(e.dr)p.push('ดูดเลือด '+Math.round(e.dr*100)+'%');
  if(e.hl)p.push('ฟื้น HP '+Math.round(e.hl*pw*100)+'%');
  if(e.sh)p.push('โล่ '+Math.round(e.sh*pw*100)+'% HP นาน '+e.sht+' วิ');
  if(e.b)p.push(BUFFN[e.b]+' +'+Math.round(e.bv*pw*100)+'% นาน '+e.bt+' วิ');
  if(e.gd)p.push('ปล้นทอง x'+(e.gd*pw).toFixed(1));
  return p.join(' · ');
}
function skCost(i,lv){return Math.floor(80*Math.pow(1.6,lv)*[1,2.5,6][i]*scl())}
function sigCost(lv){return Math.floor(200*Math.pow(1.45,lv)*scl())}
var SKMAX=10,SIGMAX=20;

var TSLOTN=['หน้า','กลาง','หลัง'];
function clsTag(id,full){var c=CLS[HEROES[id].cls];return '<span class="cls" style="color:'+c.c+'">'+c.ic+(full?' '+c.n:'')+'</span>'}
// battle team: 3 slots, front takes the monster's hits
function teamHTML(){
  var t=teamIds(),h='<div class="card"><h2>⚔️ ทีมต่อสู้ ('+t.length+'/'+TEAM_MAX+')</h2><div class="team">';
  for(var k=0;k<TEAM_MAX;k++){
    var id=t[k];
    if(id===undefined){h+='<div class="tslot empty"><div class="tsl">'+(k+1)+' · '+TSLOTN[k]+'</div><div class="tse">➕</div><div class="hn">ว่าง</div><div class="hs">แตะตัวละครด้านล่าง</div></div>';continue}
    var hd=HEROES[id],hs=S.heroes[id];
    h+='<div class="tslot r'+hd.r+'" data-act="selhero" data-id="'+id+'"><div class="tsl">'+(k+1)+' · '+TSLOTN[k]+'</div><img src="'+portrait(id)+'"><div class="hn" style="color:'+RCOL[hd.r]+'">'+ELEMS[hd.el].ic+hd.n+'</div><div class="hs">'+clsTag(id,true)+'</div><div class="hs">Lv.'+hs.lv+' '+stars(hs.star)+'</div></div>';
  }
  h+='</div>'+teamClsHTML(t)+'<div class="row" style="justify-content:space-between;align-items:center;margin-top:6px"><div class="info">พลังทีม <b>'+fmt(heroPower())+'</b> · แท้งค์โดนมอนตีก่อน (ไม่มีแท้งค์ = ตัวหน้า) · ตัวในทีมได้ EXP เต็ม</div><button class="btn sm blue" data-act="autoteam">🤖 จัดทีมอัตโนมัติ</button></div></div>';
  return h;
}
// class summary under the team: synergy, auras, and hints for missing jobs
function teamClsHTML(t){
  var set=teamClsSet(),tb=teamBonus(),h='<div class="tcls">';
  h+='<div>'+(tb.syn?'<b class="up2">✅ โบนัสทีม 3 สาย: ATK/HP +'+Math.round(TEAM_SYN.atk*100)+'%</b>':'<span class="dn2">จัด 3 สายไม่ซ้ำกันเพื่อรับโบนัส ATK/HP +'+Math.round(TEAM_SYN.atk*100)+'%</span>')+' ('+set.length+'/3)</div>';
  var tips=[];
  if(set.indexOf('tank')<0)tips.push('🛡️ ไม่มีแท้งค์ — ตัวหน้ารับดาเมจเต็ม');
  if(!t.some(function(id){return heroReach(id)==='ranged'}))tips.push('🪽 ไม่มีตัวตีไกล — มอนบินจะโดนดาเมจแค่ครึ่งเดียว');
  if(tb.buff)tips.push('✨ บัฟเฟอร์: ทั้งทีม ATK +'+Math.round((.15+.05*(tb.buff-1))*100)+'%');
  if(set.indexOf('ctrl')>=0)tips.push('🌀 ควบคุม: มอนตีเบาลง 15% โดนแรงขึ้น 10%');
  if(tips.length)h+='<div class="info">'+tips.join(' · ')+'</div>';
  return h+'</div>';
}
var rosterF={cls:'',el:-1,sort:'def'};
// filter chips: class, element, sort order
function rosterFilterHTML(){
  var f=rosterF,ch=function(act,v,on,lbl,col){return '<button class="fchip'+(on?' on':'')+'" data-act="'+act+'" data-v="'+v+'"'+(col?' style="--c:'+col+'"':'')+'>'+lbl+'</button>'};
  var h='<div class="rfilt"><div class="frow"><span>สาย</span>'+ch('rfcls','',!f.cls,'ทั้งหมด');
  CLS_ORDER.forEach(function(c){h+=ch('rfcls',c,f.cls===c,CLS[c].ic+' '+CLS[c].n,CLS[c].c)});
  h+='</div><div class="frow"><span>ธาตุ</span>'+ch('rfel',-1,f.el<0,'ทั้งหมด');
  ELEMS.forEach(function(e,i){h+=ch('rfel',i,f.el===i,e.ic+' '+e.n,e.c)});
  h+='</div><div class="frow"><span>เรียง</span>';
  RSORT.forEach(function(s){h+=ch('rfsort',s[0],f.sort===s[0],s[1])});
  return h+'</div></div>';
}
function rosterHTML(){
  var ids=rosterList(rosterF);
  var h=teamHTML()+'<div class="card"><h2>🧑‍🤝‍🧑 ตัวละคร ('+Object.keys(S.heroes).length+'/30) · แตะเพื่อดูรายละเอียดและอัปเกรด</h2>'+rosterFilterHTML()+'<div class="grid">';
  if(!ids.length)h+='<div class="info" style="grid-column:1/-1;text-align:center;padding:16px">ไม่มีตัวละครที่ตรงกับตัวกรอง</div>';
  ids.forEach(function(i){var hd=HEROES[i];
    var own=S.heroes[i],ti=S.team.indexOf(i),cls='hc r'+hd.r+(own?'':' lk')+(S.sel===i?' sel':'')+(ti>=0?' act':'');
    h+='<div class="'+cls+'" data-act="selhero" data-id="'+i+'"><img src="'+portrait(i,!own)+'"><span class="rb" style="color:'+RCOL[hd.r]+'">'+RN[hd.r]+'</span><span class="cb" title="'+CLS[hd.cls].n+'">'+CLS[hd.cls].ic+'</span>'+(ti>=0?'<span class="tb">'+(ti+1)+'</span>':'')+'<div class="hn">'+(own?ELEMS[hd.el].ic+hd.n:'???')+'</div><div class="hs">'+(own?stars(own.star):'🔒')+'</div></div>';
  });
  return h+'</div></div>';
}
function detailHTML(extra){
  var i=S.sel,hd=HEROES[i],hs=S.heroes[i],R=CLS[hd.cls].st,C=CLS[hd.cls];
  if(!hs){return '<div class="card"><div class="detail"><img src="'+portrait(i,true)+'"><div><b style="font-size:16px">??? <span style="color:'+RCOL[hd.r]+'">['+RN[hd.r]+']</span></b><div class="info">ยังไม่ได้ตัวละครนี้ — ลองสุ่มกาชา!<br>อาชีพ: <b>'+hd.c+'</b> · สาย: '+clsTag(i,true)+'</div></div></div></div>'}
  var cap=lvCap(hs),need=expNeed(hs.lv),pc=hs.lv>=cap?100:Math.min(100,hs.exp/need*100);
  var sp=SPEC[hd.sig.sp],spv=sigSp(hd,hs);
  var h='<div class="card"><div class="detail"><div><img src="'+portrait(i)+'" style="border-color:'+RCOL[hd.r]+'"></div><div>';
  h+='<div style="font-size:17px;font-weight:700">'+hd.n+' <span style="color:'+RCOL[hd.r]+';font-size:13px">['+RN[hd.r]+'] '+hd.c+'</span> <span style="color:'+ELEMS[hd.el].c+';font-size:13px">'+ELEMS[hd.el].ic+' ธาตุ'+ELEMS[hd.el].n+'</span></div>';
  h+='<div style="color:var(--acc);font-size:15px">'+stars(hs.star)+'</div>';
  h+='<div class="clsbox" style="border-color:'+C.c+'">'+clsTag(i,true)+' <span class="info">'+C.d+(heroReach(i)==='melee'?' · 🗡️ ตีใกล้ (มอนบินโดนครึ่งเดียว)':' · 🏹 ตีไกล (ตีมอนบินได้เต็ม)')+'</span></div>';
  h+='<div class="info">เลเวล <b>'+hs.lv+'</b> / '+cap+(hs.lv<cap?' · EXP '+fmt(hs.exp)+' / '+fmt(need):' (เต็ม — เพิ่มดาวเพื่อขยาย)')+'</div><div class="bar"><i style="width:'+pc+'%"></i></div>';
  h+='<div class="info">พลังพื้นฐาน: โจมตี <b>x'+(R[0]*RSCALE[hd.r]).toFixed(2)+'</b> · HP <b>x'+(R[1]*RSCALE[hd.r]).toFixed(2)+'</b> · ความเร็ว <b>x'+(R[2]*(1+.04*hd.r)).toFixed(2)+'</b> · ดาว <b>+'+Math.round(15*(hs.star-1))+'%</b> · เลเวล <b>x'+Math.pow(1.045,hs.lv-1).toFixed(2)+'</b></div>';
  // team controls: put this hero into slot 1/2/3 (swaps if already in the team)
  var ti=S.team.indexOf(i),tl=S.team.length;
  h+='<div class="teambtns"><span class="info">'+(ti>=0?'⚔️ อยู่ในทีม':'ใส่ทีม:')+'</span>';
  for(var k=0;k<TEAM_MAX;k++){var on=ti===k,ok=k<=tl-(ti>=0?1:0);
    h+='<button class="btn sm'+(on?' on no':(ok?' blue':' no'))+'" data-act="teamput" data-id="'+i+'" data-slot="'+k+'">'+(k+1)+' · '+TSLOTN[k]+'</button>'}
  if(ti>=0&&tl>1)h+='<button class="btn sm" data-act="teamrm" data-id="'+i+'">ออกจากทีม</button>';
  h+='</div>';
  h+='</div></div>';
  // signature weapon
  var sc=sigCost(hs.sig);
  h+='<div class="skr" style="margin-top:10px;border-color:'+hd.wp.c+'"><div class="ic">⚔️</div><div class="mid"><div class="nm">อาวุธประจำตัว: '+hd.sig.n+'<i>Lv.'+hs.sig+'/'+SIGMAX+'</i></div><div class="ds">โจมตี <b>+'+(15*hs.sig)+'%</b> · ทุก 5 เลเวลปลดบัฟพิเศษ: '+sp.n+' <b>+'+Math.round(spv*100)+'%</b> (ตอนนี้) · เรืองแสงมากขึ้นตามเลเวล</div></div>'+
    (hs.sig>=SIGMAX?'<button class="btn sm no">MAX</button>':'<button class="btn sm" data-act="sigup" data-id="'+i+'" data-cost="'+sc+'" data-cur="gold">'+fmt(sc)+' 🪙</button>')+'</div>';
  // skills
  hd.sk.forEach(function(sd,k){
    var lv=hs.sk[k],lock=hs.lv<UNLOCK[k],c=skCost(k,lv);
    h+='<div class="skr'+(lock?' lk':'')+'"><div class="ic">'+sd.ic+'</div><div class="mid"><div class="nm">'+(k===2?'⭐ ':'')+sd.n+'<i>Lv.'+lv+'/'+SKMAX+' · คูลดาวน์ '+sd.cd+' วิ</i></div><div class="ds">'+(lock?'🔒 ปลดล็อกที่เลเวลตัวละคร '+UNLOCK[k]+' · ':'')+skillDesc(sd,lv)+'</div></div>'+
      (lv>=SKMAX?'<button class="btn sm no">MAX</button>':'<button class="btn sm" data-act="skup" data-id="'+i+'" data-k="'+k+'" data-cost="'+c+'" data-cur="gold">'+fmt(c)+' 🪙</button>')+'</div>';
  });
  return h+(extra||'')+'</div>';
}
function renderHeroes(){$('p-heroes').innerHTML=rosterHTML();if($('heroPop')&&$('modal').classList.contains('on'))heroPop()}
// hero detail opens as a popup instead of sitting below the roster
function eqSummaryHTML(){
  var eq=EQ(S.sel),h='<div class="skr" style="margin-top:10px"><div class="ic">🎒</div><div class="mid"><div class="nm">อุปกรณ์ที่สวมอยู่</div><div class="ds eqmini">';
  SO.forEach(function(sl){var it=eq[sl];h+='<span title="'+SLOTN[sl]+'" style="border-color:'+(it?GCOL[it.r]:'var(--line)')+'">'+SLOTI[sl]+(it?'<b style="color:'+GCOL[it.r]+'">'+(it.enh?'+'+it.enh:'')+'</b>':'<i>ว่าง</i>')+'</span>'});
  return h+'</div></div><button class="btn sm blue" data-act="gotogear">จัดการ</button></div>';
}
function heroPop(){
  var h='<div id="heroPop" class="heropop">'+detailHTML(S.heroes[S.sel]?eqSummaryHTML():'')+'</div>';
  h+='<div class="row" style="justify-content:center;margin-top:8px"><button class="btn sm" data-act="herostep" data-d="-1">◀</button><button class="btn blue" data-act="closem">ปิด</button><button class="btn sm" data-act="herostep" data-d="1">▶</button></div>';
  $('mbox').innerHTML=h;$('modal').classList.add('on');
}
function renderGacha(){
  var h='<div class="banner"><h3>🎰 อัญเชิญวีรบุรุษ</h3><p>สุ่มตัวละครจาก 30 อาชีพ · เจอซ้ำ = เพิ่มดาว (สูงสุด 5★)</p></div>';
  h+='<div class="rates">';for(var i=4;i>=0;i--)h+='<span style="color:'+RCOL[i]+';border-color:'+RCOL[i]+'">'+RN[i]+' '+RW[i]+'%</span>';
  h+='</div><div class="card"><div class="info" style="text-align:center">การันตี SSR ขึ้นไปทุก 50 ครั้ง (สะสม <b>'+S.pity+'/50</b>) · สุ่ม 10 ครั้งการันตี SR ขึ้นไป · สุ่มทั้งหมด <b>'+S.pulls+'</b> ครั้ง<br>ได้เพชรจากการปราบบอส (บอสด่านใหม่ได้เยอะ) และมอนทั่วไปมีโอกาสดรอป</div>';
  h+='<div class="bar"><i style="width:'+(S.pity/50*100)+'%"></i></div>';
  h+='<div class="row" style="justify-content:center;margin-top:8px"><button class="btn" data-act="pull1" data-cost="160" data-cur="gems">สุ่ม x1 · 160 💎</button><button class="btn blue" data-act="pull10" data-cost="1500" data-cur="gems">สุ่ม x10 · 1500 💎</button></div></div>';
  $('p-gacha').innerHTML=h;
}
function renderAll(){renderHeroes();renderPets();renderGacha();renderGear();renderDungeon();renderQuests();renderShop();buildSkills();refreshUI()}
// skill bar: one group per team member (portrait + its 3 skills); a solo hero keeps the full-size buttons
function buildSkills(){
  if(G.tm.length!==teamIds().length)syncTeam();
  var h='',solo=G.tm.length<=1;
  G.tm.forEach(function(mb,si){
    var hd=HEROES[mb.id],hs=S.heroes[mb.id];
    h+='<div class="skgrp'+(solo?' solo':'')+'" data-s="'+si+'">'+(solo?'':'<img src="'+portrait(mb.id)+'" title="'+hd.n+'">');
    hd.sk.forEach(function(sd,i){
      var lock=hs.lv<UNLOCK[i],sub=lock?'🔒 Lv.'+UNLOCK[i]:'Lv.'+hs.sk[i]+' · '+sd.cd+'s';
      h+='<button class="skill'+(lock?' lock':'')+'" data-act="cast" data-i="'+i+'" data-s="'+si+'" title="'+sd.n+' · '+sub+'"><span class="ico">'+sd.ic+'</span>'+(solo?'<span class="sn">'+sd.n+'<small>'+sub+'</small></span>':'')+'<kbd>'+KEYS[si*3+i]+'</kbd><div class="cdv"></div></button>';
    });
    h+='</div>';
  });
  h+='<button class="tog'+(S.auto?' on':'')+'" data-act="auto">🤖 สกิลออโต้</button><button class="tog'+(S.farm?' on':'')+'" data-act="farm">🔁 ฟาร์มด่านนี้</button>';
  h+=speedHTML();
  $('skills').innerHTML=h;
}
function speedHTML(){
  var cur=gameSpeed(),h='<div class="spdbox" title="ความเร็วการต่อสู้">⏩';
  [1,2,3].forEach(function(n){
    var ok=speedUnlocked(n);
    h+='<button class="spd'+(n===cur?' on':'')+(ok?'':' lk')+'" data-act="speed" data-n="'+n+'"'+(ok?'':' title="ปลดล็อกเมื่อไปถึงด่าน '+SPEED_UNLOCK[n]+'"')+'>x'+n+(ok?'':'<small>🔒 ด่าน '+SPEED_UNLOCK[n]+'</small>')+'</button>';
  });
  return h+'</div>';
}
var spdKey='';
function refreshSpeed(){var k=gameSpeed()+'|'+speedUnlocked(2)+speedUnlocked(3);if(k!==spdKey){spdKey=k;buildSkills()}}
function prestigeGain(){return Math.max(0,Math.floor(S.runMax/5)-3)}
function refreshUI(){
  $('cGold').textContent='🪙 '+fmt(S.gold);$('cGem').textContent='💎 '+fmt(S.gems);
  $('cSoul').innerHTML='✨ '+fmt(S.souls)+'<small>วิญญาณ</small>';$('cBest').textContent='🏆 ด่าน '+S.best;
  UPG.forEach(function(u,i){
    var e=upEls[i],L=S.lv[u.k],n=countFor(u);e.lv.textContent='Lv.'+L;
    if(n<=0){e.ds.textContent=u.d(L).split('→')[0];e.pr.textContent='MAX';e.el.className='up max no';return}
    var c=costN(u,n);e.ds.textContent=u.d(L)+(n>1?'  (+'+n+' เลเวล)':'');e.pr.textContent=fmt(c)+' 🪙';e.el.className='up '+(S.gold>=c?'can':'no');
  });
  var s=stats(),st='';
  teamIds().forEach(function(id,k){var hd=HEROES[id],hs=S.heroes[id],si=stats(id);
    st+=(k+1)+'. <b style="color:'+RCOL[hd.r]+'">'+ELEMS[hd.el].ic+hd.n+'</b> Lv.<b>'+hs.lv+'</b> · โจมตี <b>'+fmt(si.atk)+'</b> x<b>'+si.spd.toFixed(2)+'</b>/วิ · HP <b>'+fmt(si.hp)+'</b> · คริ <b>'+Math.round(si.crit*100)+'%</b><br>'});
  setHTML($('stats'),st+'ดาเมจ/วิ ทั้งทีม (เฉลี่ย ไม่รวมสกิล): <b>'+fmt(teamDps())+'</b> · HP รวม: <b>'+fmt(teamHp())+'</b><br>ทอง: <b>x'+s.gm.toFixed(2)+'</b> · มอนที่ปราบทั้งหมด: <b>'+fmt(S.kills)+'</b>');
  var g=prestigeGain();$('pGain').textContent=fmt(g);$('pBonus').textContent='+'+Math.round(S.souls*10)+'%';$('prestBtn').disabled=S.runMax<20||g<1;
  $('prestBtn').classList.toggle('no',S.runMax<20||g<1);
  // affordability marks
  var els=document.querySelectorAll('[data-cost]');
  for(var i2=0;i2<els.length;i2++){var el=els[i2],c2=+el.dataset.cost,cur=el.dataset.cur==='gems'?S.gems:S.gold;el.classList.toggle('no',cur<c2)}
  updExtra();$('cStone').textContent='💠 '+fmt(S.stones)+' · 🧿 '+S.prot;
  refreshSpeed();
  uiDirty=false;
}
function refreshCd(){
  var b=document.querySelectorAll('#skills .skill');
  for(var i=0;i<b.length;i++){var mb=G.tm[+b[i].dataset.s],k=+b[i].dataset.i;if(!mb)continue;
    var cd=HEROES[mb.id].sk[k].cd,ov=b[i].querySelector('.cdv');ov.style.height=(mb.dead?100:(mb.cds[k]>0?(mb.cds[k]/cd*100):0))+'%'}
}
function setTab(t){
  tab=t;[].forEach.call(document.querySelectorAll('.tab'),function(b){b.classList.toggle('on',b.dataset.tab===t)});
  [].forEach.call(document.querySelectorAll('.pane'),function(p){p.classList.toggle('on',p.id==='p-'+t)});
  if(t==='heroes')renderHeroes();if(t==='gacha')renderGacha();if(t==='gear')renderGear();if(t==='pets')renderPets();if(t==='dungeon')renderDungeon();if(t==='quests'){lastQKey='';renderQuests()}if(t==='shop')renderShop();
}
function teamChanged(){syncTeam();buildSkills();renderHeroes();refreshUI();save()}
function setActive(id){setTeamSlot(id,0)}
function setTeamSlot(id,slot){
  var was=inTeam(id);if(!teamPut(id,slot))return;
  teamChanged();if(!was)toast('⚔️ ส่ง '+HEROES[id].n+' ลงสนาม');
}
function equipItem(id){
  var ix=S.inv.findIndex(function(x){return x.id===id});if(ix<0)return;
  var eq=EQ(gearHero()),it=S.inv.splice(ix,1)[0],cur=eq[it.slot];eq[it.slot]=it;if(cur)S.inv.push(cur);markDirty();renderGear();refreshUI();
}
// global click delegation
document.addEventListener('click',function(ev){
  var t=ev.target.closest('[data-act],[data-tab]');if(!t)return;
  if(t.dataset.tab){setTab(t.dataset.tab);return}
  var a=t.dataset.act;
  if(t.classList.contains('no')&&a!=='selhero')return;
  var id=+t.dataset.id;
  if(extraClick(a,t))return;
  switch(a){
   case 'cast':castSkill(+t.dataset.i,+t.dataset.s||0);break;
   case 'auto':S.auto=!S.auto;buildSkills();break;
   case 'speed':{var sn=+t.dataset.n;if(setSpeed(sn)){spdKey='';buildSkills();toast('⏩ ความเร็ว x'+sn)}else toast('🔒 ปลดล็อกเมื่อไปถึงด่าน '+SPEED_UNLOCK[sn]);break}
   case 'farm':S.farm=!S.farm;buildSkills();break;
   case 'selhero':S.sel=id;renderHeroes();heroPop();break;
   case 'herostep':{var rl=rosterList(rosterF),ri=rl.indexOf(S.sel);if(ri<0||!rl.length)S.sel=(S.sel+(+t.dataset.d)+HEROES.length)%HEROES.length;else S.sel=rl[(ri+(+t.dataset.d)+rl.length)%rl.length];renderHeroes();heroPop();break}
   case 'rfcls':rosterF.cls=t.dataset.v;renderHeroes();break;
   case 'rfel':rosterF.el=+t.dataset.v;renderHeroes();break;
   case 'rfsort':rosterF.sort=t.dataset.v;renderHeroes();break;
   case 'gotogear':$('modal').classList.remove('on');gearSel=S.sel;setTab('gear');break;
   case 'setact':if(S.heroes[id])setActive(id);break;
   case 'teamput':if(S.heroes[id])setTeamSlot(id,+t.dataset.slot);break;
   case 'teamrm':if(teamRemove(id)){teamChanged();toast('↩️ '+HEROES[id].n+' ออกจากทีม')}break;
   case 'autoteam':autoTeam();teamChanged();toast('🤖 จัดทีมที่แข็งที่สุดแล้ว');break;
   case 'sigup':{var hs=S.heroes[id],c=sigCost(hs.sig);if(S.gold>=c&&hs.sig<SIGMAX){S.gold-=c;hs.sig++;markDirty();renderHeroes();refreshUI()}break}
   case 'skup':{var h2=S.heroes[id],k=+t.dataset.k,c2=skCost(k,h2.sk[k]);if(S.gold>=c2&&h2.sk[k]<SKMAX){S.gold-=c2;h2.sk[k]++;renderHeroes();buildSkills();refreshUI()}break}
   case 'pull1':doPull(1);break;
   case 'pull10':doPull(10);break;
   case 'closem':$('modal').classList.remove('on');if(smRun)smEnd(smRun);break;
   case 'equip':equipItem(id);break;
   case 'sell':{var ix=S.inv.findIndex(function(x){return x.id===id});if(ix>=0){S.gold+=sellVal(S.inv[ix]);S.inv.splice(ix,1);renderGear();refreshUI()}break}
   case 'enh':{var it=EQ(gearHero())[t.dataset.slot],ec=it&&enhCost(it);if(it&&it.enh<ENHMAX&&S.gold>=ec){S.gold-=ec;it.enh++;markDirty();renderGear();refreshUI()}break}
   case 'forge1':case 'forge10':{
     var n=a==='forge1'?1:10,cost=a==='forge1'?forgeCost():Math.floor(forgeCost()*9.5);
     if(S.gold<cost)return;S.gold-=cost;
     var got=[];for(var q=0;q<n;q++){var slot=SLOTS[Math.floor(Math.random()*5)],it2=genItem(dropR(zoneOf(S.best),.6),slot);got.push({it:it2,note:gainItem(it2,true)})}track('forges',n);
     renderGear();refreshUI();showGearPull(got);break}
   case 'autoeq':S.autoEquip=!S.autoEquip;renderGear();break;
   case 'sellall':{var tot=0,keep=[];S.inv.forEach(function(it){if(weakForTeam(it)&&!it.enh&&!it.stg){tot+=sellVal(it)}else keep.push(it)});S.gold+=tot;S.inv=keep;toast('💰 ขายแล้วได้ '+fmt(tot)+' ทอง');renderGear();refreshUI();break}
  }
});
document.addEventListener('change',function(ev){var t=ev.target;if(t.dataset&&t.dataset.sel==='autoSell'){S.autoSell=+t.value}});
$('modes').addEventListener('click',function(ev){var b=ev.target.closest('.mode');if(!b)return;mode=b.dataset.m;[].forEach.call(document.querySelectorAll('.mode'),function(x){x.classList.toggle('on',x===b)});refreshUI()});
window.addEventListener('keydown',function(e){if(e.repeat||e.target.tagName==='SELECT'||e.target.tagName==='TEXTAREA'||e.target.tagName==='INPUT')return;var k=e.key.toUpperCase(),n=KEYS.indexOf(k);if(n>=0)castSkill(n%3,Math.floor(n/3))});
function armed(btn,label,action){
  var t=null,orig=btn.textContent;
  btn.addEventListener('click',function(){
    if(btn.classList.contains('no'))return;
    if(btn.dataset.armed){clearTimeout(t);delete btn.dataset.armed;btn.textContent=orig;action();return}
    orig=btn.textContent;btn.dataset.armed='1';btn.textContent=label;t=setTimeout(function(){delete btn.dataset.armed;btn.textContent=orig},3500);
  });
}
armed($('prestBtn'),'กดอีกครั้งเพื่อยืนยัน',function(){
  var g=prestigeGain();if(S.runMax<20||g<1)return;
  var f0=fresh();['gold','stage','runMax','lv','farm'].forEach(function(k){S[k]=f0[k]});S.souls+=g;G.mode='stage';G.dg=null;
  markDirty();resetTeam();G.m=null;startWalk();save();renderAll();toast('✨ เกิดใหม่! ได้วิญญาณ '+g+' ดวง');
});
armed($('resetBtn'),'⚠️ ลบทั้งหมดจริง? กดอีกครั้ง',function(){
  S=fresh();dailyCheck(true);G.mode='stage';G.dg=null;markDirty();resetTeam();startWalk();save();renderAll();toast('เริ่มเกมใหม่แล้ว');
});
$('saveBtn').addEventListener('click',function(){save();toast('💾 เซฟแล้ว')});
// ---- export / import ----
function resetRuntime(){G.mode='stage';G.dg=null;markDirty();resetTeam();G.m=null;startWalk()}
function showExport(){
  $('mbox').innerHTML='<h3>📤 ส่งออกเซฟ</h3><div class="info">คัดลอกโค้ดนี้เก็บไว้ แล้วนำไปวางที่ "นำเข้าเซฟ" บนเครื่องหรือเบราว์เซอร์อื่นได้</div>'+
    '<textarea id="saveTxt" class="savetxt" readonly></textarea>'+
    '<div class="row" style="justify-content:center"><button class="btn blue" id="copySave">📋 คัดลอก</button><button class="btn" data-act="closem">ปิด</button></div>';
  var ta=$('saveTxt');ta.value=exportSave();$('modal').classList.add('on');ta.focus();ta.select();
  $('copySave').addEventListener('click',function(){
    ta.select();
    var done=function(){toast('📋 คัดลอกโค้ดเซฟแล้ว')};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(ta.value).then(done,function(){try{document.execCommand('copy');done()}catch(e){}});
    else{try{document.execCommand('copy');done()}catch(e){}}
  });
}
function showImport(){
  $('mbox').innerHTML='<h3>📥 นำเข้าเซฟ</h3><div class="info">วางโค้ดเซฟที่ส่งออกไว้ <b>ความคืบหน้าปัจจุบันจะถูกแทนที่ทั้งหมด</b></div>'+
    '<textarea id="saveTxt" class="savetxt" placeholder="IDLEHERO1:..."></textarea><div class="info" id="impMsg"></div>'+
    '<div class="row" style="justify-content:center"><button class="btn" id="doImport">นำเข้า</button><button class="btn" data-act="closem">ยกเลิก</button></div>';
  $('modal').classList.add('on');$('saveTxt').focus();
  armed($('doImport'),'แทนที่เซฟปัจจุบัน? กดอีกครั้ง',function(){
    var f=decodeSave($('saveTxt').value);
    if(!f){$('impMsg').textContent='❌ โค้ดเซฟไม่ถูกต้อง';return}
    S=f;dailyCheck(true);resetRuntime();save();renderAll();$('modal').classList.remove('on');toast('📥 นำเข้าเซฟเรียบร้อย');
  });
}
$('exportBtn').addEventListener('click',showExport);
$('importBtn').addEventListener('click',showImport);

// ---- offline ----
// rewards are computed in offline.js; this shows the summary
function applyOffline(sec){
  var o=offlineGains(sec);if(!o)return;
  var r=applyOfflineGains(o);
  var h=Math.floor(o.sec/3600),mn=Math.round((o.sec%3600)/60);
  var lines=['🪙 ทอง '+fmt(o.gold),'⚔️ ปราบมอน ~'+fmt(o.kills)+' ตัว','📈 EXP '+fmt(o.exp)+(r.levels?' (เลเวลอัป +'+r.levels+')':'')];
  if(o.items)lines.push('🎒 อุปกรณ์ '+o.items+' ชิ้น'+(r.best>=0?' (ดีสุด: '+GRN[r.best]+')':''));
  if(o.stones)lines.push('💠 หินตีบวก '+o.stones);
  $('mbox').innerHTML='<h3>🌙 ระหว่างที่ไม่อยู่ '+(h?h+' ชม. ':'')+mn+' นาที'+(r.capped?' (สูงสุด 8 ชม.)':'')+'</h3><div class="card" style="display:inline-block;text-align:left;line-height:1.9">'+lines.join('<br>')+'</div><div class="info">ได้ผลตอบแทน 50% ของตอนเล่นอยู่</div><button class="btn" data-act="closem">รับรางวัล</button>';
  $('modal').classList.add('on');
}
var hiddenAt=0;
document.addEventListener('visibilitychange',function(){
  if(document.hidden){hiddenAt=Date.now();save()}
  else if(hiddenAt){applyOffline((Date.now()-hiddenAt)/1000);hiddenAt=0;last=performance.now();dailyCheck();refreshUI()}
});

