'use strict';
// ================= STAGE DETAIL POPUP =================
// The battle tab has one "เลือกด่าน" button: it opens the stage list (zones → stages), and a
// stage opens the detail popup with a confirm button. Numbers come from stageInfo() in systems.js.
var stgPopN=1,stgFromList=false,monCache={};
var VERDICT=[['ง่าย','#5df2a0'],['พอไหว','#ffd24d'],['ยาก','#ff9a3a'],['อันตราย','#ff6b8a']];
var MONICON={slime:'🟢',bat:'🦇',goblin:'👺',skeleton:'💀',ghost:'👻',golem:'🗿'};
function monThumb(kind,hue,boss){
  var key=kind+hue+(boss?'B':'');if(monCache[key])return monCache[key];
  var url='';
  try{
    var c=document.createElement('canvas');c.width=120;c.height=110;
    var save=ctx;ctx=c.getContext('2d');
    try{
      ctx.translate(60,100);var sc=boss?.85:.95;ctx.scale(sc,sc);
      var top=DRAW[kind](1,hue);
      if(boss){ctx.fillStyle='#ffd24d';ctx.beginPath();var cy=-top+4;ctx.moveTo(-14,cy);ctx.lineTo(-14,cy-14);ctx.lineTo(-7,cy-6);ctx.lineTo(0,cy-18);ctx.lineTo(7,cy-6);ctx.lineTo(14,cy-14);ctx.lineTo(14,cy);ctx.closePath();ctx.fill()}
      url=c.toDataURL();
    }finally{ctx=save}
  }catch(e){url=''}
  monCache[key]=url;return url;
}
function monCard(kind,hue,name,boss,note){
  var src=monThumb(kind,hue,boss);
  return '<div class="spmon'+(boss?' boss':'')+(note?' next':'')+'">'+(src?'<img src="'+src+'" alt="">':'<div class="smic">'+(MONICON[kind]||'👾')+'</div>')+'<div>'+(boss?'👑 ':'')+(FLY[kind]?'🪽 ':'')+name+'</div>'+(note?'<small>'+note+'</small>':'')+'</div>';
}
function zoneLabel(z){var c=Math.floor(z/7);return ZONES[z%7].n+(c?' '+['','II','III','IV','V','VI','VII','VIII','IX','X'][Math.min(c,9)]+(c>9?'+':''):'')}
function openStageList(z){
  var maxZ=zoneOf(S.runMax);if(z===undefined)z=zoneOf(S.stage);z=clamp(z,0,maxZ);
  var zn=ZONES[z%7],ze=ELEMS[ZONE_EL[z%7]],inDg=G.mode==='dungeon';
  var h='<div class="sl"><div class="slhead"><h3>🗺️ เลือกด่าน</h3><div class="info">ไปได้ไกลสุด ด่าน <b>'+S.runMax+'</b> · ตอนนี้อยู่ด่าน <b>'+S.stage+'</b></div>'+
    '<div class="row" style="justify-content:center;margin-top:6px"><button class="btn sm blue" data-act="stgpick" data-n="'+S.runMax+'">⏩ ด่านไกลสุด</button><button class="btn sm" data-act="stgpick" data-n="'+S.stage+'">📍 ด่านปัจจุบัน</button></div></div>';
  // zone chips (newest last), scrolls sideways when there are many
  h+='<div class="slzones" id="slZones">';
  for(var i=0;i<=maxZ;i++){var e=ELEMS[ZONE_EL[i%7]];h+='<button class="slz'+(i===z?' on':'')+'" data-act="stglist" data-z="'+i+'" style="--c:'+e.c+'"><b>'+e.ic+' '+zoneLabel(i)+'</b><small>'+(i*10+1)+'–'+(i*10+10)+'</small></button>'}
  h+='</div>';
  h+='<div class="slzone" style="background:linear-gradient(180deg,'+zn.sky[0]+','+zn.ground[1]+')"><b>เขต '+zoneLabel(z)+'</b> · ธาตุมอนหลัก <b style="color:'+ze.c+'">'+ze.ic+' '+ze.n+'</b></div>';
  h+='<div class="slgrid">';
  for(var n=z*10+1;n<=z*10+10;n++){
    var lock=n>S.runMax,cur=n===S.stage,boss=isBoss(n),v=lock?null:VERDICT[stageInfo(n).verdict];
    h+='<button class="slst'+(lock?' no lk':'')+(cur?' cur':'')+(boss?' boss':'')+'"'+(lock?'':' data-act="stgpick" data-n="'+n+'"')+(v?' style="--v:'+v[1]+'"':'')+'>'+
      '<span class="sln">'+(boss?'👑':'')+n+'</span><small>'+(lock?'🔒':(cur?'📍 อยู่ที่นี่':v[0]))+'</small></button>';
  }
  h+='</div>'+(inDg?'<div class="info" style="text-align:center">กำลังอยู่ในดันเจี้ยน — ดูรายละเอียดได้ แต่ย้ายด่านไม่ได้</div>':'')+
    '<div class="row" style="justify-content:center;margin-top:10px"><button class="btn blue" data-act="closem">ปิด</button></div></div>';
  $('mbox').innerHTML=h;$('modal').classList.add('on');
  var on=document.querySelector('#slZones .slz.on');if(on&&on.scrollIntoView)on.scrollIntoView({block:'nearest',inline:'center'});
}
function openStagePop(n,fromList){
  n=clamp(Math.round(n),1,S.runMax);stgPopN=n;if(fromList!==undefined)stgFromList=!!fromList;
  var I=stageInfo(n),ze=ELEMS[I.el],zn=I.zone,v=VERDICT[I.verdict],inDg=G.mode==='dungeon';
  var h='<div class="sp"><div class="sphead" style="background:linear-gradient(180deg,'+zn.sky[0]+','+zn.ground[1]+')">'+
    '<div class="spnav"><button class="btn sm" data-act="stgpd" data-d="-10">-10</button><button class="btn sm" data-act="stgpd" data-d="-1">◀</button>'+
    '<div class="spttl"><b>'+(I.boss?'👑 ':'')+'ด่าน '+n+'</b><small>/ '+S.runMax+'</small></div>'+
    '<button class="btn sm" data-act="stgpd" data-d="1">▶</button><button class="btn sm" data-act="stgpd" data-d="10">+10</button></div>'+
    '<div class="spzone">เขต <b>'+zn.n+'</b> · ธาตุมอนหลัก <b style="color:'+ze.c+'">'+ze.ic+' '+ze.n+'</b>'+(I.current?' · <span class="up2">📍 อยู่ด่านนี้</span>':'')+'</div></div>';
  // enemies
  h+='<div class="spsec"><h4>'+(I.boss?'👑 บอสประจำด่าน':'👾 มอนที่จะเจอ')+'</h4><div class="spmons">'+
    I.mons.map(function(m){return monCard(m.kind,m.hue,m.name,m.boss)}).join('')+
    (I.boss?'':monCard(I.bossKind,I.bossHue,I.bossName,true,'รออยู่ที่ด่าน '+I.bossN))+
    '</div>'+(I.fly?'<div class="spfly'+(I.teamRanged?'':' warn')+'">🪽 มีมอนบิน: ตัวตีใกล้ทำดาเมจได้แค่ครึ่งเดียว'+(I.teamRanged?' · ทีมคุณมีตัวตีไกลแล้ว 👍':' · ⚠️ ทีมคุณยังไม่มีตัวตีไกล')+'</div>':'')+'<div class="spgrid"><div>❤️ HP มอน<b>'+fmt(I.hp)+'</b></div><div>⚔️ พลังโจมตีมอน<b>'+fmt(I.atk)+'</b></div>'+
    '<div>🔥 ธาตุ<b>'+ze.ic+' '+ze.n+' (70%)</b></div><div>⚖️ ธาตุของคุณ<b>'+(I.adv>1?'<span class="up2">▲ ได้เปรียบ</span>':(I.adv<1?'<span class="dn">▼ เสียเปรียบ</span>':'เท่ากัน'))+'</b></div></div></div>';
  // rewards
  var w=I.weapon;
  h+='<div class="spsec"><h4>🎁 รางวัลต่อตัว</h4><div class="spgrid"><div>🪙 ทอง<b>'+fmt(I.gold)+'</b></div><div>📈 EXP<b>'+fmt(I.exp)+'</b></div>'+
    '<div>💎 เพชร<b>'+(I.boss?I.gems+(I.firstBoss?' (ผ่านครั้งแรก!)':''):'2 (โอกาส 4%)')+'</b></div><div>🎒 อุปกรณ์<b>'+(I.boss?'ดรอปแน่นอน':'โอกาส '+I.gearChance+'%')+'</b></div></div>'+
    '<div class="spweap" style="border-color:'+GCOL[w.r]+'">🌟 อาวุธเฉพาะด่าน: <b style="color:'+GCOL[w.r]+'">'+w.nm+'</b><br><span>✨'+STL[w.sp.s]+' +'+fmtS(w.sp.s,w.sp.v)+' · โอกาสดรอป '+I.weaponChance+'% ต่อมอน</span></div></div>';
  // recommended power
  var pc=Math.min(100,I.ratio/1.5*100);
  h+='<div class="spsec"><h4>💪 พลังแนะนำ</h4><div class="sppow"><div>แนะนำ<b>'+fmt(I.rec)+'</b></div><div>พลังของคุณ<b>'+fmt(I.power)+'</b></div><div>ประเมิน<b style="color:'+v[1]+'">'+v[0]+'</b></div></div>'+
    '<div class="bar sppbar"><i style="width:'+pc+'%;background:'+v[1]+'"></i></div><div class="info">คิดจากดาเมจ/วิและ HP ของตัวละครในสนาม รวมผลธาตุแล้ว (ประมาณการ)</div></div>';
  h+='<div class="row" style="justify-content:center;margin-top:10px">'+
    (inDg?'<button class="btn no">อยู่ในดันเจี้ยน</button>':'<button class="btn" data-act="stggo">⚔️ '+(I.current?'เริ่มด่านนี้ใหม่':'ไปด่านนี้')+(n<S.runMax?' (ฟาร์ม)':'')+'</button>')+
    (stgFromList?'<button class="btn blue" data-act="stglist" data-z="'+zoneOf(n)+'">◀ กลับไปรายการด่าน</button>':'<button class="btn blue" data-act="closem">ยกเลิก</button>')+'</div></div>';
  $('mbox').innerHTML=h;$('modal').classList.add('on');
}
