'use strict';
var KEY='idle-hero-knight-v2';
var SAVE_VERSION=4; // see 'save format' below
var STARTING_GEMS=480; // 3 single hero pulls (160 each)

// ================= STATE =================
var SO=SLOTS;
function fresh(){return {v:SAVE_VERSION,gold:0,gems:STARTING_GEMS,souls:0,stage:1,runMax:1,best:1,bossGem:0,lv:{atk:0,spd:0,hp:0,crit:0,cdmg:0,gold:0},
 farm:false,auto:false,kills:0,gps:0,last:Date.now(),pity:0,pulls:0,
 heroes:{0:{lv:1,exp:0,star:1,sig:1,sk:[1,1,1]}},active:0,sel:0,team:[0],
 inv:[],nid:1,autoSell:1,autoEquip:true,
 stones:0,prot:0,pets:{},petActive:-1,petSel:0,ppity:0,ppulls:0,st:{},ach:{},day:'',dq:null,shop:null,tix:5,dtier:1,autoSellWeak:true,protOn:true,spd:1}}
var S=fresh();
// ---- save format ----
// KEY stays 'idle-hero-knight-v2' so existing saves keep loading.
// S.v is the save schema version. Saves written before versioning have no v
// and are treated as version 1. To change the save format: bump SAVE_VERSION
// and add MIGRATIONS[old] that turns a version-old save into version old+1.
var MIGRATIONS={
  // 1 -> 2: version field introduced; data layout unchanged
  1:function(d){return d},
  // 2 -> 3: battle team of up to 3 heroes; old saves start with the active hero plus the
  // two strongest other owned heroes, so players see the team right away
  2:function(d){
    var act=+d.active||0,own=Object.keys(d.heroes||{}).map(Number).filter(function(id){return id!==act&&HEROES[id]});
    own.sort(function(a,b){return (HEROES[b].r-HEROES[a].r)||((d.heroes[b].lv||1)-(d.heroes[a].lv||1))});
    d.team=[act].concat(own.slice(0,TEAM_MAX-1));return d},
  // 3 -> 4: gear is per hero (S.heroes[id].eq); the old shared set goes to the team leader
  3:function(d){
    var lead=Array.isArray(d.team)&&d.heroes&&d.heroes[d.team[0]]?d.team[0]:d.active;
    if(d.eq&&d.heroes&&d.heroes[lead])d.heroes[lead].eq=d.eq;
    delete d.eq;return d}
};
function migrate(d){
  var v=+d.v||1;
  while(v<SAVE_VERSION){if(MIGRATIONS[v])d=MIGRATIONS[v](d)||d;v++}
  d.v=Math.max(v,+d.v||1);
  return d;
}
// raw JSON string -> complete state object, or null if unusable
function parseSave(raw){
  try{
    var d=JSON.parse(raw);
    if(!d||typeof d!=='object'||Array.isArray(d))return null;
    d=migrate(d);
    var f=fresh();
    for(var k in f){if(d[k]!==undefined)f[k]=d[k]}
    for(var j in fresh().lv){if(!f.lv[j])f.lv[j]=0}
    if(!f.heroes||typeof f.heroes!=='object')f.heroes={};
    if(!f.heroes[0]&&Object.keys(f.heroes).length===0)f.heroes[0]=fresh().heroes[0];
    if(!f.heroes[f.active])f.active=+Object.keys(f.heroes)[0];
    fixTeam(f);
    return f;
  }catch(e){return null}
}
function load(){
  try{
    var raw=localStorage.getItem(KEY);if(!raw)return false;
    var f=parseSave(raw);if(!f)return false;
    S=f;return true;
  }catch(e){return false}
}
function save(){S.last=Date.now();S.v=SAVE_VERSION;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}

// ---- export / import as text ----
var EXPORT_PREFIX='IDLEHERO1:';
function b64enc(str){return btoa(unescape(encodeURIComponent(str)))}
function b64dec(str){return decodeURIComponent(escape(atob(str)))}
function exportSave(){S.last=Date.now();S.v=SAVE_VERSION;return EXPORT_PREFIX+b64enc(JSON.stringify(S))}
// text -> state object or null. Accepts the exported code or plain JSON.
function decodeSave(text){
  text=String(text||'').trim();if(!text)return null;
  var raw=text;
  if(text.indexOf(EXPORT_PREFIX)===0){try{raw=b64dec(text.slice(EXPORT_PREFIX.length).replace(/\s+/g,''))}catch(e){return null}}
  var f=parseSave(raw);
  if(!f||!raw||raw.indexOf('"heroes"')<0)return null;
  return f;
}

// ================= HELPERS =================
var SUF=['','K','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc'];
function fmt(n){
  if(!isFinite(n))return '∞';
  if(n<1000)return n<10?(Math.round(n*10)/10).toString():Math.floor(n).toString();
  var i=Math.min(Math.floor(Math.log10(n)/3),SUF.length-1),v=n/Math.pow(10,i*3);
  return v.toFixed(v<10?2:v<100?1:0)+SUF[i];
}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function lerp(a,b,t){return a+(b-a)*t}
function ease(t){t=clamp(t,0,1);return t*t*(3-2*t)}
function hsl(h,s,l,a){return 'hsla('+(((h%360)+360)%360)+','+s+'%,'+l+'%,'+(a===undefined?1:a)+')'}
function rnd(i){var x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath()}
function toast(msg){var t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(toast._t);toast._t=setTimeout(function(){t.classList.remove('show')},3000)}
function zoneOf(n){return Math.floor((n-1)/10)}
function isBoss(n){return n%10===0}
// HD()/HS() = the team leader (front slot); pass an id for any other hero
function HD(id){return HEROES[id===undefined?S.active:id]}
function HS(id){return S.heroes[id===undefined?S.active:id]}

// ================= TEAM =================
// S.team: ids of the heroes in battle, front first (front takes the monster's hits), 1..TEAM_MAX,
// no gaps. S.active always mirrors S.team[0] (the leader) for code that wants a single hero.
var TEAM_MAX=3;
function fixTeam(st){
  st=st||S;var t=[];
  (Array.isArray(st.team)?st.team:[]).forEach(function(id){id=+id;if(st.heroes[id]&&HEROES[id]&&t.indexOf(id)<0&&t.length<TEAM_MAX)t.push(id)});
  if(!t.length)t.push(st.heroes[st.active]?+st.active:+Object.keys(st.heroes)[0]);
  st.team=t;st.active=t[0];return t;
}
function teamIds(){return fixTeam()}
// ---- equipment: every hero has their own 5 slots ----
function emptyEq(){return {weapon:null,helm:null,armor:null,boots:null,ring:null}}
function EQ(id){var hs=S.heroes[id===undefined?S.active:id];if(!hs)return emptyEq();if(!hs.eq||typeof hs.eq!=='object')hs.eq=emptyEq();SO.forEach(function(sl){if(hs.eq[sl]===undefined)hs.eq[sl]=null});return hs.eq}
function inTeam(id){return S.team.indexOf(+id)>=0}
// put hero id into slot: swaps if already in the team, appends if slot is past the end, else replaces
function teamPut(id,slot){
  id=+id;if(!S.heroes[id])return false;
  var t=fixTeam().slice(),cur=t.indexOf(id);slot=clamp(+slot||0,0,TEAM_MAX-1);
  if(cur>=0){if(slot>=t.length)slot=t.length-1;t[cur]=t[slot];t[slot]=id}
  else if(slot>=t.length)t.push(id);
  else t[slot]=id;
  S.team=t;fixTeam();markDirty();return true;
}
function teamRemove(id){
  var t=fixTeam(),i=t.indexOf(+id);if(i<0||t.length<=1)return false;
  t.splice(i,1);fixTeam();markDirty();return true;
}
// strongest owned heroes; a tank (else the one with the most HP) stands in front
function autoTeam(){
  var ids=Object.keys(S.heroes).map(Number).filter(function(id){return HEROES[id]});
  var pw=function(id){var s=stats(id);return powerOf(heroDps(s),s.hp)};
  ids.sort(function(a,b){return pw(b)-pw(a)});
  var t=ids.slice(0,TEAM_MAX),tk=function(id){return HEROES[id].cls==='tank'?1:0};
  t.sort(function(a,b){return tk(b)-tk(a)||stats(b).hp-stats(a).hp});
  S.team=t;fixTeam();markDirty();return t;
}
// ---- roster filter/sort (hero tab). f={cls:''|class, el:-1|element, sort:'def'|'rar'|'lv'|'pow'} ----
var RSORT=[['def','ค่าเริ่มต้น'],['rar','ระดับ'],['lv','เลเวล'],['pow','พลัง']];
function rosterList(f){
  f=f||{};var ids=[];
  HEROES.forEach(function(hd,i){if(f.cls&&hd.cls!==f.cls)return;if(f.el>=0&&hd.el!==f.el)return;ids.push(i)});
  var own=function(i){return S.heroes[i]?1:0},key;
  if(f.sort==='rar')key=function(i){return HEROES[i].r*10+(S.heroes[i]?S.heroes[i].star:0)};
  else if(f.sort==='lv')key=function(i){return S.heroes[i]?S.heroes[i].lv:-1};
  else if(f.sort==='pow')key=function(i){if(!S.heroes[i])return -1;var s=stats(i);return powerOf(heroDps(s),s.hp)};
  if(key)ids.sort(function(a,b){return own(b)-own(a)||key(b)-key(a)||a-b});
  return ids;
}
function powerOf(dps,hp){return Math.round(Math.sqrt(Math.max(0,dps)*Math.max(0,hp))*10)}
function heroDps(s){return s.atk*s.spd*(1+s.crit*(s.cd-1))}
function scl(){return Math.pow(1.1,S.best*0.55)}
function stars(n){var s='';for(var i=0;i<5;i++)s+=i<n?'★':'<span style="opacity:.3">★</span>';return s}
function lvCap(h){return 50+10*(h.star-1)}
function expNeed(L){return 20*Math.pow(1.2,L-1)}

// ================= STATS =================
function atkOf(L){return (5+1.6*L)*Math.pow(1.045,L)*(1+0.1*S.souls)}
function spdOf(L){return Math.min(3.5,1+0.03*L)}
function hpOf(L){return (60+12*L)*Math.pow(1.04,L)*(1+0.1*S.souls)}
function critOf(L){return Math.min(0.8,0.05+0.008*L)}
function cdOf(L){return 1.8+0.05*L}
function gmOf(L){return (1+0.08*L)*(1+0.1*S.souls)}
function sigSp(hd,hs){var sp=SPEC[hd.sig.sp];return sp.v*Math.floor(hs.sig/5)}
// gear of hero id + the pet (the pet helps the whole team). Loot stats (gold/exp/drop/gem)
// on any team member's gear count for the team, since rewards are shared.
var TEAM_LOOT={gold:1,exp:1,drop:1,gem:1};
function gearSum(id){
  var g={atk:0,hp:0,spd:0,crit:0,cdmg:0,gold:0,boss:0,elem:0,skill:0,exp:0,drop:0,gem:0,cdr:0,ls:0,regen:0};
  if(id===undefined)id=S.active;
  function add(eq,loot){SO.forEach(function(sl){var it=eq[sl];if(!it)return;
    var put=function(s,v){if(!loot||TEAM_LOOT[s])g[s]+=v};
    put(it.main.s,it.main.v*(1+0.1*it.enh));it.af.forEach(function(a){put(a.s,a.v)});if(it.sp)put(it.sp.s,it.sp.v)})}
  add(EQ(id),false);
  (S.team||[]).forEach(function(o){if(+o!==+id&&S.heroes[o])add(EQ(o),true)});
  var p=pet();if(p)g[p.d.p.k]+=p.d.p.v*petMul(p.s);
  return g;
}
// ---- class team bonuses ----
// members counted for auras: standing members in battle (G.tm), or the saved team outside of it
function teamClsCount(cls,alive){
  var n=0;
  if(alive&&typeof G!=='undefined'&&G.tm&&G.tm.length){G.tm.forEach(function(mb){if(!mb.dead&&HEROES[mb.id].cls===cls)n++});return n}
  (S.team||[]).forEach(function(id){if(HEROES[id]&&HEROES[id].cls===cls)n++});return n;
}
function teamClsSet(){var o={};(S.team||[]).forEach(function(id){if(HEROES[id])o[HEROES[id].cls]=1});return Object.keys(o)}
function teamSynergy(){return teamClsSet().length>=TEAM_SYN.n}
// buffer aura (+15%, +5% per extra buffer) and the 3-class synergy
function teamBonus(){
  var b=teamClsCount('buff',true),syn=teamSynergy();
  return {atk:(b?.15+.05*(b-1):0)+(syn?TEAM_SYN.atk:0),hp:syn?TEAM_SYN.hp:0,buff:b,syn:syn};
}
var dirty=true,stc={};
function markDirty(){dirty=true}
// stats of one hero (default: the leader). Team upgrades, gear, pet and buffs apply to every hero.
function stats(id){
  if(id===undefined||!S.heroes[id])id=S.active;
  if(dirty){stc={};dirty=false}
  if(stc[id])return stc[id];
  var hd=HEROES[id],hs=S.heroes[id],l=S.lv,g=gearSum(id),R=CLS[hd.cls].st,rs=RSCALE[hd.r],tb=teamBonus();
  var lvM=Math.pow(1.045,hs.lv-1)*(1+0.15*(hs.star-1));
  var sp=hd.sig.sp,spv=sigSp(hd,hs);
  var B=G.buffs;
  var atk=atkOf(l.atk)*R[0]*rs*lvM*(1+g.atk+0.15*hs.sig)*(1+(B.atk?B.atk.v:0)+tb.atk);
  var hp=hpOf(l.hp)*R[1]*rs*lvM*(1+g.hp+(sp==='hp'?spv:0))*(1+tb.hp);
  var spd=Math.min(5,spdOf(l.spd)*R[2]*(1+0.04*hd.r)*(1+g.spd+(sp==='spd'?spv:0)+(B.spd?B.spd.v:0)));
  var crit=Math.min(.9,critOf(l.crit)+g.crit+(sp==='crit'?spv:0)+(B.crit?B.crit.v:0));
  var cd=cdOf(l.cdmg)+g.cdmg+(B.cdmg?B.cdmg.v:0);
  var gm=gmOf(l.gold)*(1+g.gold+(sp==='gold'?spv:0));
  return stc[id]={atk:atk,hp:hp,spd:spd,crit:crit,cd:cd,gm:gm,skill:(1+(sp==='skill'?spv:0))*(1+g.skill),boss:g.boss,elem:g.elem,exp:g.exp,drop:g.drop,gem:g.gem,cdr:g.cdr,ls:g.ls,regen:g.regen};
}

