'use strict';
// Game data: layout constants, zones, heroes, gear, elements, pets, dungeons, quests
var W=800,H=360,GY=288,HX=200,MX=585;

// ================= DATA =================
var ZONES=[
 {n:'ป่าเขียว',adj:'ป่า',sky:['#6fbfff','#e2f6ff'],far:'#79b595',mid:'#2f7a4a',ground:['#4b8a3a','#2c5a26'],top:'#86dc5e',deco:'trees',mote:'#f0ff9a',night:false},
 {n:'ถ้ำมืด',adj:'ถ้ำ',sky:['#140f24','#2b2048'],far:'#2f2750',mid:'#3d3466',ground:['#3b3454','#211c33'],top:'#6a5d9e',deco:'cave',mote:'#a496ff',night:true},
 {n:'ทะเลทราย',adj:'ทราย',sky:['#ffa85c','#ffeab5'],far:'#e3a063',mid:'#c9823f',ground:['#e5bd6c','#b98a3e'],top:'#f6dc90',deco:'cactus',mote:'#fff3cc',night:false},
 {n:'ภูเขาไฟ',adj:'เพลิง',sky:['#2c0808','#a83a14'],far:'#4f1b14',mid:'#2b0f0c',ground:['#3d1b14','#1b0a07'],top:'#ff6a2a',deco:'lava',mote:'#ffb04a',night:false},
 {n:'ดินแดนน้ำแข็ง',adj:'น้ำแข็ง',sky:['#8ccfff','#effaff'],far:'#a0c6e3',mid:'#7fb4de',ground:['#e3f5ff','#a6cfec'],top:'#ffffff',deco:'ice',mote:'#ffffff',night:false},
 {n:'สุสานอาถรรพ์',adj:'อาถรรพ์',sky:['#150c2b','#4b2b65'],far:'#34244f',mid:'#241838',ground:['#2e2742','#15101f'],top:'#7e62b6',deco:'tomb',mote:'#8affc9',night:true},
 {n:'มิติว่างเปล่า',adj:'ว่างเปล่า',sky:['#04010d','#1d0b3c'],far:'#2c1860',mid:'#40227f',ground:['#1f1144','#0a051d'],top:'#b682ff',deco:'void',mote:'#dcb0ff',night:true}
];
var KINDS=['slime','bat','goblin','skeleton','ghost','golem'];
var KNAME={slime:'สไลม์',bat:'ค้างคาว',goblin:'ก๊อบลิน',skeleton:'โครงกระดูก',ghost:'วิญญาณ',golem:'โกเลม'};
// each zone has its own monsters (sprites in monsters.js): [monster A, monster B, boss] by zone index % 7
var ZONE_MON=[['leafslime','shroom','treant'],['cavebat','spider','crysgolem'],['scorpion','cactus','pharaoh'],
 ['imp','salamander','lavagolem'],['penguin','snowman','yeti'],['skull','spirit','lich'],['voideye','shade','voidlord']];
var MNAME={leafslime:'สไลม์ใบไม้',shroom:'เห็ดพิษ',treant:'พฤกษายักษ์',cavebat:'ค้างคาวถ้ำ',spider:'แมงมุมคริสตัล',crysgolem:'โกเลมคริสตัล',scorpion:'แมงป่องทราย',cactus:'กระบองเพชรเดินได้',pharaoh:'มัมมี่ฟาโรห์',imp:'อิมป์เพลิง',salamander:'ซาลาแมนเดอร์',lavagolem:'โกเลมลาวา',penguin:'เพนกวินนักรบ',snowman:'มนุษย์หิมะ',yeti:'เยติ',skull:'โครงกระดูกนักดาบ',spirit:'วิญญาณพเนจร',lich:'ลิชผู้คุมสุสาน',voideye:'ดวงตามิติ',shade:'ปีศาจเงา',voidlord:'จอมมารมิติ'};
// flying monsters: heroes with melee weapons (swing/thrust) only deal FLY_MELEE of their damage, ranged class +FLY_RANGED
var FLY={cavebat:1,spirit:1,voideye:1},FLY_MELEE=.5,FLY_RANGED=.3;
function heroReach(id){var st=STYLE[HEROES[id].wp.k];return st==='swing'||st==='thrust'?'melee':'ranged'}
function zoneMon(z,boss,r){var m=ZONE_MON[z%7];return boss?m[2]:m[r<.5?0:1]}
var KHUE={slime:120,bat:270,goblin:95,skeleton:45,ghost:190,golem:25};

var RN=['N','R','SR','SSR','UR'],RCOL=['#9aa4c4','#5fd0ff','#b57cff','#ffb84d','#ff5a7a'];
var RSCALE=[1,1.25,1.6,2.1,3.0],RW=[45,30,17,6.5,1.5];
// ---- hero classes (สาย): base stat multipliers [atk, hp, spd] + a battle job (see combat.js) ----
var CLS={
 tank:{n:'แท้งค์',ic:'🛡️',c:'#7fb2ff',st:[.85,1.5,.9],d:'มอนจะตีแท้งค์ก่อนเสมอ · รับดาเมจ -30%'},
 melee:{n:'ประชิด',ic:'⚔️',c:'#ff8a5c',st:[1.2,.95,1.05],d:'ดาเมจ +15% · ฟันปกติดูดเลือด 8%'},
 ranged:{n:'ระยะไกล',ic:'🏹',c:'#ffd24d',st:[1.25,.8,1.05],d:'อยู่แถวหลัง (ไม่ใช่ตัวที่โดนตี) ดาเมจ +25% · ตีมอนบินแรงขึ้น 30%'},
 sup:{n:'ซัพพอร์ต',ic:'💚',c:'#5df2a0',st:[.85,1.2,1.0],d:'ฮีลเพื่อนที่เลือดน้อยสุด 12% ทุก 8 วิ · สกิลฮีล/โล่ +30%'},
 buff:{n:'บัฟเฟอร์',ic:'✨',c:'#ffb3f0',st:[.9,1.1,1.0],d:'ทั้งทีมพลังโจมตี +15% · บัฟจากสกิลแรงขึ้น 25% นานขึ้น 50%'},
 ctrl:{n:'ควบคุม',ic:'🌀',c:'#b57cff',st:[1.1,.95,.95],d:'มอนตีเบาลง 15% และโดนแรงขึ้น 10% · สตันนานขึ้น 40%'}
};
var CLS_ORDER=['tank','melee','ranged','sup','buff','ctrl'];
var TEAM_SYN={n:3,atk:.1,hp:.1}; // 3 different classes in the team: +10% ATK/HP to everyone
var UNLOCK=[1,12,30],KEYS=['Q','W','E','A','S','D','Z','X','C']; // 3 skills per team slot
var STYLE={blade:'swing',dagger:'swing',axe:'swing',hammer:'swing',scythe:'swing',wrench:'swing',spear:'thrust',trident:'thrust',fist:'thrust',staff:'cast',orb:'cast',tome:'cast',hourglass:'cast',lute:'cast',bow:'shoot',gun:'shoot'};
var SPEC={hp:{n:'HP',v:.3},crit:{n:'คริติคอล',v:.05},spd:{n:'ความเร็วฟัน',v:.12},gold:{n:'ทองที่ได้',v:.25},skill:{n:'ดาเมจสกิล',v:.3}};
var BUFFN={atk:'พลังโจมตี',spd:'ความเร็วฟัน',crit:'โอกาสคริติคอล',cdmg:'ความแรงคริติคอล'};

function K(n,ic,cd,fx,col,e){return {n:n,ic:ic,cd:cd,fx:fx,col:col,e:e}}
function P(a,b,c,h){return {a:a,b:b,c:c,h:h,s:'#f3cca4'}}
var HEROES=[
// ---- N ----
{n:'ไลโอเนล',c:'อัศวินฝึกหัด',r:0,wp:{k:'blade',c:'#d4dbe8',len:54},sig:{n:'ดาบเหล็กกล้าไลโอเนล',sp:'hp'},pal:P('#7b97ee','#4560c4','#c4344f','#b8c2dd'),head:'helm',cape:true,
 sk:[K('ฟันกวาด','🗡️',6,'slash','#cfe8ff',{d:2.2}),K('ตั้งการ์ด','🛡️',14,'aura','#7fb2ff',{sh:.3,sht:6}),K('ฟันสะท้านฟ้า','💥',24,'burst','#ffd24d',{d:5,st:1.5})]},
{n:'มิรา',c:'นักธนูป่า',r:0,wp:{k:'bow',c:'#a8742f'},sig:{n:'ธนูพฤกษามิรา',sp:'crit'},pal:P('#4f9a5a','#2f6b3b','#7a4d2a','#2f6b3b'),head:'hood',cape:true,
 sk:[K('ยิงเร็ว','🏹',5,'proj','#c9e8a0',{d:.9,h:3}),K('ลูกศรพิษ','☠️',13,'proj','#7bd35a',{d:1,dot:3,dt:6}),K('ห่าฝนลูกศร','🌧️',24,'rain','#c9e8a0',{d:1.1,h:8})]},
{n:'โทรีน',c:'นักรบขวาน',r:0,wp:{k:'axe',c:'#b9c1d6'},sig:{n:'ขวานคลั่งโทรีน',sp:'spd'},pal:P('#a8623a','#6e3d22','#8a2f2f','#d98c3a'),head:'band',cape:false,
 sk:[K('ผ่ากะโหลก','🪓',6,'slash','#ffb36b',{d:2.6}),K('คำรามกึกก้อง','🗣️',15,'aura','#ff6b4a',{b:'atk',bv:.5,bt:8}),K('พายุขวาน','🌀',25,'slash','#ffb36b',{d:1.3,h:5})]},
{n:'เอลา',c:'นักบวชฝึกหัด',r:0,wp:{k:'hammer',v:'mace',c:'#ffe9a0'},sig:{n:'คทาแสงเอลา',sp:'hp'},pal:P('#f2f2fa','#c9cde0','#7fb2ff','#8b5a2b'),head:'hair',cape:true,
 sk:[K('ตีแสง','✨',6,'proj','#fff3b0',{d:1.8}),K('แสงรักษา','💚',13,'aura','#5df2a0',{hl:.35}),K('พรศักดิ์สิทธิ์','🙏',26,'aura','#fff3b0',{sh:.4,sht:8,hl:.2})]},
{n:'เคน',c:'นักเลงหมัด',r:0,wp:{k:'fist',c:'#e0b86b'},sig:{n:'ถุงมือเหล็กเคน',sp:'crit'},pal:P('#d65a3a','#8a2f1c','#ffd24d','#2a2a35'),head:'band',cape:false,
 sk:[K('หมัดคู่','👊',5,'slash','#ffd7a0',{d:.9,h:2}),K('ตั้งท่าลมหมัด','🥋',14,'aura','#ffd24d',{b:'spd',bv:.5,bt:8}),K('หมัดมังกร','🐉',24,'burst','#ff9a3a',{d:6})]},
{n:'พิม',c:'นักเวทฝึกหัด',r:0,wp:{k:'staff',v:'orb',c:'#ff7a3a'},sig:{n:'คทาไฟพิม',sp:'skill'},pal:P('#8a6fe0','#5a46b0','#ffd24d','#7a4fd0'),head:'witch',robe:true,cape:false,
 sk:[K('ลูกไฟ','🔥',6,'proj','#ff7a3a',{d:2.3}),K('ประกายเวท','✨',13,'proj','#ffd24d',{d:.8,h:4}),K('ระเบิดมานา','💫',25,'burst','#a98bff',{d:6.5})]},
// ---- R ----
{n:'ซีรัส',c:'นักฆ่ามีดสั้น',r:1,wp:{k:'dagger',c:'#c8d0e0',len:30},sig:{n:'มีดพิษซีรัส',sp:'crit'},pal:P('#3a3f56','#22253a','#7a2f4f','#c8c8d8'),head:'mask',cape:true,
 sk:[K('แทงทะลวง','🗡️',5,'slash','#c8d0e0',{d:1.4,h:2}),K('ม่านควัน','💨',14,'aura','#9aa4c4',{b:'crit',bv:.35,bt:8}),K('พิฆาตเงียบ','☠️',22,'slash','#ff4a5e',{d:4,ex:2.5})]},
{n:'ฟรายา',c:'จอมเวทน้ำแข็ง',r:1,wp:{k:'staff',v:'crystal',c:'#8fe0ff'},sig:{n:'คทาน้ำแข็งนิรันดร์',sp:'skill'},pal:P('#bfe6ff','#7fb4de','#4a7fd0','#e8f6ff'),head:'hair',robe:true,cape:false,
 sk:[K('ศรน้ำแข็ง','❄️',6,'proj','#8fe0ff',{d:2.2,st:.8}),K('พายุหิมะ','🌨️',14,'rain','#e8f6ff',{d:.9,h:6,dot:1.5,dt:5}),K('ยุคน้ำแข็ง','🧊',26,'burst','#8fe0ff',{d:7,st:3.5})]},
{n:'โอเรน',c:'ดรูอิด',r:1,wp:{k:'staff',v:'leaf',c:'#7bd35a'},sig:{n:'ไม้เท้าโลกาโอเรน',sp:'hp'},pal:P('#6fa05a','#4a7a3a','#a8742f','#8a5a2b'),head:'hair',robe:true,cape:false,
 sk:[K('เถาวัลย์รัด','🌿',6,'beam','#7bd35a',{d:1.2,st:1.5,dot:1.5,dt:4}),K('ฟื้นฟูธรรมชาติ','🍃',14,'aura','#5df2a0',{hl:.4}),K('เสียงเรียกป่า','🌳',25,'rain','#7bd35a',{d:1.4,h:7})]},
{n:'ฮานาโกะ',c:'ซามูไร',r:1,wp:{k:'blade',c:'#e8f0ff',len:62,w:5,cv:6},sig:{n:'คาตานะโฮชิ',sp:'crit'},pal:P('#c43a4f','#7a1f30','#ffffff','#1e1e2a'),head:'hair',cape:false,
 sk:[K('ฟันเดี่ยว','⚔️',6,'slash','#ffffff',{d:3}),K('ชักดาบสายฟ้า','⚡',13,'slash','#fff3b0',{d:1.5,h:2}),K('พันดาบไร้เงา','🌸',24,'slash','#ffb3c8',{d:.9,h:12})]},
{n:'ไวโอเล็ต',c:'จอมเวทสายฟ้า',r:1,wp:{k:'orb',c:'#ffe14a'},sig:{n:'ลูกแก้วฟ้าผ่า',sp:'spd'},pal:P('#6a4fd0','#3f2f90','#ffe14a','#d0a8ff'),head:'hair',robe:true,cape:false,
 sk:[K('ฟ้าผ่า','⚡',6,'beam','#ffe14a',{d:2.2,st:.8}),K('โซ่สายฟ้า','🔗',13,'beam','#ffe14a',{d:.8,h:5}),K('พายุฟ้าคะนอง','🌩️',25,'rain','#ffe14a',{d:1.3,h:9,st:2})]},
{n:'บรูโน',c:'มือปืน',r:1,wp:{k:'gun',c:'#ffd24d'},sig:{n:'ปืนคาบศิลาบรูโน',sp:'crit'},pal:P('#7a5a3a','#4a3622','#2f4a7a','#4a3622'),head:'hair',cape:true,
 sk:[K('ยิงรัว','🔫',5,'proj','#ffd24d',{d:.8,h:4}),K('ระเบิดมือ','💣',14,'burst','#ff9a3a',{d:3,st:1.2}),K('ยิงกราด','💥',24,'proj','#ffd24d',{d:.7,h:14})]},
{n:'ลุค',c:'โจรสลัด',r:1,wp:{k:'blade',c:'#d0d8e8',len:48,w:7,cv:9},sig:{n:'กระบี่โจรสลัดลุค',sp:'gold'},pal:P('#2f6fa8','#1d4a78','#d03a3a','#d03a3a'),head:'band',cape:true,
 sk:[K('ฟันกวาดทะเล','🌊',6,'slash','#8fe0ff',{d:2.3}),K('ปล้นสะดม','💰',14,'slash','#ffd24d',{d:1.2,gd:6}),K('ปืนใหญ่เรือ','🏴‍☠️',25,'burst','#ff9a3a',{d:6,st:1.5})]},
{n:'อิซา',c:'ช่างกล',r:1,wp:{k:'wrench',c:'#c9a24a'},sig:{n:'ประแจยักษ์อิซา',sp:'hp'},pal:P('#d6a23a','#8a6a1f','#4a4a58','#8a5a2b'),head:'hair',cape:false,
 sk:[K('ประแจฟาด','🔧',6,'slash','#c9a24a',{d:2.2}),K('เกราะเหล็กกล','🛡️',14,'aura','#c9a24a',{sh:.4,sht:7}),K('เครื่องจักรสังหาร','⚙️',25,'rain','#c9a24a',{d:1.2,h:6,dot:2,dt:6})]},
// ---- SR ----
{n:'ไคโตะ',c:'นินจา',r:2,wp:{k:'dagger',c:'#aab4c8',len:34},sig:{n:'คุไนวายุไคโตะ',sp:'spd'},pal:P('#2b2f3f','#1a1c28','#d03a3a','#2b2f3f'),head:'mask',cape:true,
 sk:[K('ชูริเคนพายุ','⭐',5,'proj','#cfd8e8',{d:.8,h:5}),K('แยกเงา','👥',13,'aura','#9aa4c4',{b:'spd',bv:.7,bt:8}),K('สังหารเงียบ','🌑',22,'slash','#ff4a5e',{d:5,ex:3})]},
{n:'เซเลน',c:'นักบวชจันทรา',r:2,wp:{k:'staff',v:'crescent',c:'#cfd8ff'},sig:{n:'คทาจันทราเซเลน',sp:'hp'},pal:P('#c8d0ff','#7f8ad0','#4a5ab0','#f0f0ff'),head:'hair',robe:true,cape:false,
 sk:[K('ลำแสงจันทร์','🌙',6,'beam','#cfd8ff',{d:2.4,dr:.5}),K('แสงจันทราฟื้นฟู','💙',13,'aura','#5df2a0',{hl:.45,b:'crit',bv:.15,bt:8}),K('ราตรีบริสุทธิ์','🌌',26,'aura','#cfd8ff',{sh:.6,sht:9,hl:.3})]},
{n:'กรอส',c:'พาลาดิน',r:2,wp:{k:'hammer',c:'#ffe9a0'},sig:{n:'ค้อนพิพากษากรอส',sp:'hp'},pal:P('#e8d27a','#b09a3a','#3a5ab0','#d8d8e8'),head:'helm',cape:true,
 sk:[K('ค้อนพิพากษา','🔨',6,'burst','#ffe9a0',{d:3,st:1.2}),K('ปราการศักดิ์สิทธิ์','🏰',14,'aura','#ffe9a0',{sh:.55,sht:8}),K('ค้อนสวรรค์ผ่าฟ้า','☀️',26,'burst','#fff3b0',{d:8,st:2.5})]},
{n:'ลิลิธ',c:'จอมคาถามนต์มืด',r:2,wp:{k:'tome',c:'#a84fd0'},sig:{n:'คัมภีร์ต้องห้ามลิลิธ',sp:'skill'},pal:P('#5a2a7a','#3a1a52','#d03a8a','#d03a8a'),head:'horns',robe:true,cape:false,
 sk:[K('ลูกไฟนรก','🔥',6,'proj','#d03a8a',{d:1.2,dot:3.5,dt:5}),K('ดูดวิญญาณ','🩸',13,'beam','#a84fd0',{d:2.4,dr:.8}),K('ข้อตกลงปีศาจ','😈',26,'aura','#d03a8a',{b:'atk',bv:.9,bt:10,hl:.25})]},
{n:'ริวเซอิ',c:'จอมยุทธ์กระบี่',r:2,wp:{k:'blade',c:'#cfe8ff',len:66,w:4},sig:{n:'กระบี่ลมปราณริวเซอิ',sp:'spd'},pal:P('#e8f0ff','#9fb4d8','#4a8fd0','#2a2a3a'),head:'hair',cape:true,
 sk:[K('กระบี่ลม','🍃',5,'slash','#cfe8ff',{d:1.1,h:3}),K('ลมปราณหมุนเวียน','🌀',14,'aura','#8fe0ff',{b:'spd',bv:.5,bt:8,hl:.15}),K('กระบี่ล่องหนพันลี้','🗡️',24,'slash','#cfe8ff',{d:.9,h:10})]},
{n:'ธอร์ซ',c:'อัศวินมังกร',r:2,wp:{k:'spear',c:'#ff7a5a'},sig:{n:'หอกมังกรไฟธอร์ซ',sp:'crit'},pal:P('#c0392b','#7a1f18','#ffd24d','#d8d8e8'),head:'helm',cape:true,
 sk:[K('แทงทะลวงเกล็ด','🔱',6,'slash','#ff7a5a',{d:2.8}),K('โถมมังกร','🐲',14,'burst','#ff7a5a',{d:3.5,st:1.5}),K('มังกรเพลิงถล่ม','🔥',25,'rain','#ff7a3a',{d:1.4,h:8,dot:2,dt:5})]},
{n:'มารีน',c:'กวีพเนจร',r:2,wp:{k:'lute',c:'#d08a4a'},sig:{n:'พิณทองมารีน',sp:'gold'},pal:P('#c75a8a','#8a2f5a','#ffd24d','#7a3a1f'),head:'hair',cape:true,
 sk:[K('ท่วงทำนองกล้า','🎵',6,'proj','#ffd24d',{d:1.8}),K('เพลงกล่อมมอน','🎶',14,'aura','#ffb3c8',{st:2.5,hl:.25}),K('ซิมโฟนีอวสาน','🎼',26,'rain','#ffd24d',{d:1.2,h:10,b:'atk',bv:.4,bt:8})]},
{n:'ครอนอส',c:'จอมเวทกาลเวลา',r:2,wp:{k:'hourglass',c:'#8fd0ff'},sig:{n:'นาฬิกาทรายกาลเวลา',sp:'skill'},pal:P('#2a3a6a','#1a2448','#8fd0ff','#8fd0ff'),head:'witch',robe:true,cape:false,
 sk:[K('ฟองเวลา','⏳',6,'proj','#8fd0ff',{d:2.4,st:.8}),K('หยุดเวลา','⏸️',14,'burst','#ffffff',{d:2,st:4}),K('ย้อนเวลา','⏪',26,'burst','#8fd0ff',{d:5,hl:.5})]},
// ---- SSR ----
{n:'อเล็กซานดรา',c:'เทพธิดาวัลคิรี',r:3,wp:{k:'spear',v:'valk',c:'#fff3b0'},sig:{n:'หอกสวรรค์วัลคิรี',sp:'crit'},pal:P('#f0f4ff','#b0bce8','#ffd24d','#ffd24d'),head:'halo',cape:false,wings:'#ffffff',
 sk:[K('หอกสวรรค์','🔱',5,'proj','#fff3b0',{d:3.2}),K('ปีกคุ้มครอง','🪽',14,'aura','#fff3b0',{sh:.5,sht:8,hl:.3,b:'atk',bv:.3,bt:8}),K('พิพากษาสวรรค์','☀️',24,'beam','#fff3b0',{d:11,st:2})]},
{n:'ดาร์เรียน',c:'นักล่าปีศาจ',r:3,wp:{k:'scythe',c:'#c0c8e0'},sig:{n:'เคียวล่าปีศาจดาร์เรียน',sp:'skill'},pal:P('#3a2f4a','#241c30','#d03a3a','#d8d8e8'),head:'hood',cape:true,
 sk:[K('ล่าปีศาจ','🗡️',5,'slash','#ff4a5e',{d:3,ex:2}),K('โซ่ศักดิ์สิทธิ์','⛓️',13,'beam','#fff3b0',{d:1.5,st:2.5,dot:3,dt:5}),K('พิฆาตอสูร','☠️',24,'slash','#ff4a5e',{d:7,ex:3})]},
{n:'ไนต์',c:'จอมเรียกวิญญาณ',r:3,wp:{k:'staff',v:'skull',c:'#7affc9'},sig:{n:'คทากะโหลกไนต์',sp:'hp'},pal:P('#2a2a3a','#16161f','#7affc9','#c8c8d8'),head:'hood',robe:true,cape:false,
 sk:[K('เรียกโครงกระดูก','💀',6,'proj','#7affc9',{d:1.5,dot:4,dt:6}),K('ตลาดวิญญาณ','👻',13,'beam','#7affc9',{d:3,dr:1.0}),K('กองทัพมรณะ','⚰️',25,'rain','#7affc9',{d:1.5,h:12,dr:.2})]},
{n:'ยูกิ',c:'จอมเวทเงา',r:3,wp:{k:'blade',c:'#8a5fd0',len:58,w:6},sig:{n:'ดาบเงายูกิ',sp:'spd'},pal:P('#2f2347','#1c1430','#8a5fd0','#8a5fd0'),head:'hair',cape:true,
 sk:[K('ก้าวเงา','🌑',5,'slash','#8a5fd0',{d:1.6,h:3}),K('ม่านเงาห่อหุ้ม','🕶️',13,'aura','#8a5fd0',{sh:.4,sht:7,b:'spd',bv:.5,bt:7}),K('ตัดเงามรณะ','⚫',22,'slash','#d0a8ff',{d:6,ex:3.5,h:2})]},
{n:'เซียวหลง',c:'พระยุทธมังกร',r:3,wp:{k:'fist',c:'#ffb84d'},sig:{n:'ถุงมือมังกรทอง',sp:'crit'},pal:P('#e8a03a','#a0661f','#ff7a3a','#2a2a35'),head:'band',cape:false,
 sk:[K('หมัดมังกรคำราม','🐲',5,'slash','#ffb84d',{d:1.4,h:3}),K('ตั้งสมาธิ','🧘',13,'aura','#ffb84d',{hl:.35,b:'crit',bv:.3,bt:9}),K('หมัดสะท้านฟ้า','👊',24,'burst','#ffb84d',{d:10,st:2})]},
{n:'เอมเมอรัลด์',c:'จอมปราชญ์ดวงดาว',r:3,wp:{k:'tome',c:'#7ad0ff'},sig:{n:'ตำราดารากาศ',sp:'skill'},pal:P('#1f2a5a','#121a3a','#ffd24d','#e8e8ff'),head:'witch',robe:true,cape:false,
 sk:[K('ดาวตก','☄️',5,'rain','#ffd24d',{d:1.8,h:3}),K('พลังดารา','🌟',14,'aura','#ffd24d',{b:'atk',bv:.8,bt:10}),K('กาแล็กซีแตกสลาย','🌌',25,'burst','#a98bff',{d:14,st:2})]},
// ---- UR ----
{n:'ลูซิเฟอร์',c:'ราชาอสูร',r:4,wp:{k:'trident',c:'#ff4a2a'},sig:{n:'ตรีศูลนรกลูซิเฟอร์',sp:'skill'},pal:P('#4a1a1a','#2a0f0f','#ff4a2a','#ff4a2a'),head:'horns',cape:true,wings:'#6a1010',
 sk:[K('ตรีศูลนรก','🔱',5,'proj','#ff4a2a',{d:3,dot:4,dt:5}),K('บัลลังก์อสูร','👑',13,'aura','#ff4a2a',{b:'atk',bv:1.0,bt:10,hl:.3}),K('อวสานจักรวาล','🌋',24,'rain','#ff4a2a',{d:2.5,h:10,st:3})]},
{n:'ซูริ',c:'ผู้เก็บเกี่ยววิญญาณ',r:4,wp:{k:'scythe',c:'#cfd8ff'},sig:{n:'เคียวเก็บวิญญาณซูริ',sp:'crit'},pal:P('#1a1a28','#0a0a14','#6a4fd0','#e8e8ff'),head:'hood',cape:true,
 sk:[K('เกี่ยววิญญาณ','🌑',5,'slash','#cfd8ff',{d:3.5,ex:2.5}),K('ม่านมรณะ','🕯️',13,'aura','#6a4fd0',{sh:.6,sht:9,b:'crit',bv:.3,bt:9}),K('วันพิพากษา','⚖️',24,'slash','#ff4a5e',{d:14,ex:4,dr:.3})]}
];

// ---- gear data ----
var SLOTS=['weapon','helm','armor','boots','ring'];
var SLOTN={weapon:'อาวุธเสริม',helm:'หมวก',armor:'เกราะ',boots:'รองเท้า',ring:'เครื่องประดับ'};
var SLOTI={weapon:'🗡️',helm:'⛑️',armor:'🥋',boots:'👢',ring:'💍'};
var MAINST={weapon:'atk',helm:'cdmg',armor:'hp',boots:'spd',ring:'crit'};
var RBASE={weapon:[.08,.16,.30,.52,.85,1.4],helm:[.10,.20,.35,.55,.85,1.3],armor:[.10,.20,.36,.60,1.0,1.6],boots:[.04,.08,.14,.22,.34,.5],ring:[.02,.04,.07,.11,.17,.25]};
var AFB={atk:.06,hp:.06,spd:.03,crit:.015,cdmg:.08,gold:.08};
var NAFF=[0,1,2,2,3,4];
var STL={atk:'โจมตี',hp:'HP',spd:'ความเร็ว',crit:'คริติคอล',cdmg:'คริดาเมจ',gold:'ทอง'};
var SW={atk:1,hp:.7,spd:1.5,crit:2.2,cdmg:.8,gold:.35};
var GRN=['ธรรมดา','ดี','หายาก','เอพิก','ตำนาน','เทพเจ้า'],GCOL=['#b7bfd6','#6be28d','#5fb8ff','#c27cff','#ffb84d','#ff5a7a'];
var NOUN={weapon:['ดาบสั้น','มีดพก','ขวานมือ','คทาไม้','ธนูสำรอง','ค้อนเล็ก'],helm:['หมวกหนัง','หมวกเหล็ก','มงกุฎ','ผ้าโพกหัว'],armor:['เสื้อผ้าหนา','เกราะอก','ชุดคลุม','เกราะเกล็ด'],boots:['รองเท้าผ้า','บู๊ตหนัง','รองเท้าลม','บู๊ตเหล็ก'],ring:['แหวนทองแดง','สร้อยคอ','เครื่องราง','แหวนมณี']};
var ENHMAX=20,ENH_RATE=[100,100,100,100,100,85,75,65,55,45,35,28,22,16,12,8,6,4,3,2];
// ---- elements ----
var ELEMS=[{n:'ไฟ',ic:'🔥',c:'#ff7a3a'},{n:'น้ำ',ic:'💧',c:'#4aa8ff'},{n:'ลม',ic:'🌪️',c:'#7ad9a0'},{n:'ดิน',ic:'🪨',c:'#c9a24a'},{n:'แสง',ic:'✨',c:'#fff3b0'},{n:'มืด',ic:'🌑',c:'#a07bff'}];
// ไฟ>ลม>ดิน>น้ำ>ไฟ , แสง<->มืด
var BEATS=[2,0,3,1,5,4];
var ZONE_EL=[3,5,2,0,1,5,4];
var HEL=[4,2,3,4,0,0,5,1,3,2,2,0,1,3,3,4,4,5,2,0,1,1,4,5,5,5,0,4,5,5];
var HCLS=['tank','ranged','buff','sup','melee','ranged','melee','ctrl','sup','melee','ctrl','ranged','melee','tank',
 'melee','sup','tank','ranged','melee','melee','buff','ctrl','tank','ctrl','ranged','melee','melee','buff','melee','melee'];
HEROES.forEach(function(h,i){h.el=HEL[i];h.cls=HCLS[i]});
function elemMult(a,d,b){if(BEATS[a]===d)return 1.5+(b||0);if(BEATS[d]===a)return .75;return 1}
function elemIn(m,h){if(BEATS[m]===h)return 1.25;if(BEATS[h]===m)return .85;return 1}

// ---- extra stat labels ----
var SPLN={boss:'ดาเมจใส่บอส',elem:'โบนัสธาตุ',skill:'ดาเมจสกิล',exp:'EXP',drop:'อัตราดรอป',gem:'เพชรดรอป',cdr:'ลดคูลดาวน์',ls:'ดูดเลือด',regen:'ฟื้น HP/วิ'};
for(var kk in SPLN)STL[kk]=SPLN[kk];
SW.boss=.8;SW.elem=.8;SW.skill=.7;SW.exp=.3;SW.drop=.4;SW.gem=.4;SW.cdr=1.5;SW.ls=2;SW.regen=60;

// ---- stage-specific weapons ----
var SWN=['ดาบ','ขวาน','หอก','คทา','ธนู','ค้อน','มีด','เคียว'];
var SPL=[['boss',.25],['elem',.25],['skill',.3],['exp',.3],['drop',.25],['gem',.25],['cdr',.12],['ls',.06],['crit',.07],['gold',.3]];
function stageWeaponInfo(n){
  var z=zoneOf(n),r=Math.min(5,3+Math.floor(n/45)),sp=SPL[(n*7+3)%SPL.length];
  return {n:n,r:r,sp:{s:sp[0],v:sp[1]*(1+n/30)},nm:SWN[(n*3)%8]+'แห่ง'+ZONES[z%7].n+' ด่าน '+n};
}
function genStageWeapon(n){
  var inf=stageWeaponInfo(n),it=genItem(inf.r,'weapon');
  it.main.v*=1.3;it.stg=n;it.nm=inf.nm;it.sp={s:inf.sp.s,v:inf.sp.v*(.95+Math.random()*.1)};return it;
}

// ---- pets ----
var PK={atk:['พลังโจมตี',.08],hp:['HP',.1],spd:['ความเร็วฟัน',.05],crit:['คริติคอล',.03],cdmg:['คริดาเมจ',.15],gold:['ทอง',.12],exp:['EXP',.12],drop:['อัตราดรอป',.1],gem:['เพชรดรอป',.1],cdr:['ลดคูลดาวน์',.06],ls:['ดูดเลือด',.03],boss:['ดาเมจใส่บอส',.1],elem:['โบนัสธาตุ',.1],skill:['ดาเมจสกิล',.1],regen:['ฟื้น HP/วิ',.004]};
var PRM=[1,1.5,2.2,3.2,4.5];
var AV={strike:[1.5,2.5,4,6,10],heal:[.06,.08,.1,.14,.2],shield:[.1,.14,.2,.28,.4],gold:[1,2,4,8,15],stun:[1,1.3,1.6,2,2.5],buff:[.15,.2,.3,.4,.6],dot:[2,3,4.5,7,12]};
function PT(n,e,r,k,a,cd,nm){return {n:n,e:e,r:r,p:{k:k,v:PK[k][1]*PRM[r]},a:{t:a,cd:cd,v:AV[a][r]},an:nm}}
var PETS=[
 PT('มีวมีว','🐱',0,'atk','strike',10,'เล็บแมวสะกิด'),PT('โบ้','🐶',0,'hp','heal',14,'เห่าปลอบใจ'),PT('ฟลัฟฟี่','🐰',0,'spd','buff',16,'กระโดดสปีด'),
 PT('เจี๊ยบ','🐥',0,'gold','gold',14,'ขุดหาเมล็ดทอง'),PT('กบจิ๋ว','🐸',0,'exp','stun',16,'ลิ้นพุ่งตรึง'),PT('เต่าทอง','🐢',0,'hp','shield',16,'กระดองศักดิ์สิทธิ์'),
 PT('จิ้งจอกเงิน','🦊',1,'crit','strike',10,'ไฟจิ้งจอก'),PT('หมาป่าพเนจร','🐺',1,'atk','dot',14,'กัดพิษ'),PT('ฮูกปราชญ์','🦉',1,'exp','buff',16,'ตาแห่งปัญญา'),
 PT('หมีน้อยใจดี','🐻',1,'hp','shield',16,'กอดหมี'),PT('แพนด้าหาทอง','🐼',1,'gold','gold',13,'เคี้ยวไผ่ทอง'),PT('หมูป่าบุก','🐗',1,'boss','stun',15,'พุ่งชนสะท้าน'),
 PT('เป็ดวิเศษ','🦆',1,'drop','heal',14,'ไข่เป็ดฟื้นฟู'),PT('ผึ้งนักรบ','🐝',1,'spd','strike',9,'เหล็กในรัว'),
 PT('กวางแสงจันทร์','🦌',2,'regen','heal',15,'เสียงกวางเยียวยา'),PT('เสือเขี้ยวดาบ','🐯',2,'cdmg','strike',10,'ตะปบเสือ'),PT('สิงโตราชา','🦁',2,'atk','buff',16,'คำรามราชสีห์'),
 PT('อินทรีสายฟ้า','🦅',2,'crit','strike',9,'โฉบสายฟ้า'),PT('หมึกจักรวาล','🐙',2,'skill','stun',15,'หมึกพรางตา'),PT('ฉลามผู้ล่า','🦈',2,'boss','dot',14,'กัดเลือดไหล'),
 PT('งูพิษราตรี','🐍',2,'ls','dot',13,'พิษงูเขียว'),PT('ค้างคาวคริสตัล','🦇',2,'gem','strike',10,'เสียงสะท้อนคริสตัล'),
 PT('ยูนิคอร์นแสงดาว','🦄',3,'cdr','heal',16,'แสงรักษาจากเขา'),PT('มังกรน้อยเพลิง','🐉',3,'elem','strike',10,'ลมหายใจเพลิง'),PT('นกยูงทองคำ','🦚',3,'gold','gold',12,'ขนทองร่วงหล่น'),
 PT('หงส์ขาวบริสุทธิ์','🦢',3,'hp','shield',16,'ปีกหงส์ปกป้อง'),PT('กิ้งก่ามังกร','🦎',3,'atk','buff',15,'เกล็ดคลั่ง'),PT('แมงป่องทอง','🦂',3,'boss','dot',13,'เหล็กในอาถรรพ์'),
 PT('ผีเสื้อกาลเวลา','🦋',4,'cdr','buff',14,'ปีกหยุดเวลา'),PT('ช้างเทพไอยรา','🐘',4,'atk','strike',9,'งวงฟาดสะท้านฟ้า')
];
var PETMAX=30;

// ---- dungeons ----
var DUN=[
 {el:0,n:'วิหารเพลิงนรก',boss:'ราชาเพลิงอิกนิส',kind:'golem',hue:15},
 {el:1,n:'ถ้ำสมุทรลึก',boss:'เทพสมุทรทิดัส',kind:'slime',hue:205},
 {el:2,n:'หอคอยพายุ',boss:'ราชันพายุซีเฟียร์',kind:'bat',hue:150},
 {el:3,n:'เหมืองศิลาโบราณ',boss:'จอมมารศิลาเกีย',kind:'goblin',hue:35},
 {el:4,n:'อาสนะแห่งแสง',boss:'เทวทูตลูมินา',kind:'ghost',hue:55},
 {el:5,n:'สุสานจันทรามืด',boss:'อัศวินอเวจีโนกซ์',kind:'skeleton',hue:280}
];
var DTIER=['ง่าย','ปกติ','ยาก','นรก'];

// ---- quests & achievements ----
var DQP=[
 {id:'kills',txt:'ปราบมอน',n:[40,80,150],rw:{gems:15,stones:2}},
 {id:'bosses',txt:'ปราบบอส',n:[2,3,5],rw:{gems:20,stones:3}},
 {id:'casts',txt:'ใช้สกิล',n:[20,40,70],rw:{gems:15,stones:2}},
 {id:'forges',txt:'สุ่มอุปกรณ์ที่ตู้',n:[2,4,6],rw:{gems:15,gold:1}},
 {id:'enh',txt:'ตีบวกอุปกรณ์',n:[2,4,6],rw:{gems:20,stones:3}},
 {id:'pulls',txt:'สุ่มกาชาตัวละคร',n:[1,3,5],rw:{gems:30}},
 {id:'ppulls',txt:'สุ่มสัตว์เลี้ยง',n:[2,4,6],rw:{gems:20,stones:2}},
 {id:'dungeon',txt:'ผ่านดันเจี้ยน',n:[1,2,3],rw:{gems:30,prot:1}},
 {id:'stages',txt:'ผ่านด่านใหม่',n:[5,10,20],rw:{gems:15,gold:1}}
];
function cntHeroes(r){var c=0;for(var id in S.heroes)if(HEROES[id].r>=r)c++;return c}
var ACH=[
 {id:'kills',ic:'⚔️',n:'นักล่ามอน',desc:'ปราบมอนสะสม',th:[100,1000,10000,100000],rw:[20,50,120,300],val:function(){return S.st.kills||0}},
 {id:'stage',ic:'🗺️',n:'นักผจญภัย',desc:'ไปถึงด่าน',th:[10,25,50,100,150],rw:[20,40,80,150,300],val:function(){return S.best}},
 {id:'boss',ic:'👑',n:'ผู้พิชิตบอส',desc:'ปราบบอสสะสม',th:[5,25,100,500],rw:[20,50,120,300],val:function(){return S.st.bosses||0}},
 {id:'heroes',ic:'🧑‍🤝‍🧑',n:'นักสะสมวีรบุรุษ',desc:'ตัวละครที่มี',th:[5,10,20,30],rw:[30,60,150,400],val:function(){return Object.keys(S.heroes).length}},
 {id:'ssr',ic:'🌟',n:'โชคชะตาเข้าข้าง',desc:'ตัวละคร SSR/UR ที่มี',th:[1,3,6,8],rw:[40,80,150,300],val:function(){return cntHeroes(3)}},
 {id:'pets',ic:'🐾',n:'เพื่อนสี่ขา',desc:'สัตว์เลี้ยงที่มี',th:[5,10,20,30],rw:[30,60,150,400],val:function(){return Object.keys(S.pets).length}},
 {id:'enh',ic:'🔨',n:'ช่างตีบวก',desc:'ระดับตีบวกสูงสุด',th:[5,10,15,20],rw:[20,50,120,400],val:function(){return S.st.enhMax||0}},
 {id:'broke',ic:'💥',n:'แตกก็คือแตก',desc:'อุปกรณ์แตกสะสม',th:[1,5,20],rw:[20,40,100],val:function(){return S.st.broke||0}},
 {id:'dungeon',ic:'🏰',n:'นักบุกดันเจี้ยน',desc:'ผ่านดันเจี้ยนสะสม',th:[1,10,50,200],rw:[30,60,150,400],val:function(){return S.st.dungeon||0}},
 {id:'pulls',ic:'🎰',n:'เศรษฐีกาชา',desc:'สุ่มตัวละครสะสม',th:[10,50,200,500],rw:[30,60,150,400],val:function(){return S.st.pulls||0}},
 {id:'stageW',ic:'🌠',n:'นักล่าของหายาก',desc:'ได้อาวุธเฉพาะด่านสะสม',th:[1,5,20,50],rw:[30,60,150,300],val:function(){return S.st.stageW||0}},
 {id:'casts',ic:'✨',n:'จอมเวท',desc:'ใช้สกิลสะสม',th:[50,500,5000],rw:[20,60,200],val:function(){return S.st.casts||0}},
 {id:'souls',ic:'♻️',n:'เกิดใหม่ไม่รู้จบ',desc:'วิญญาณสะสม',th:[1,5,20,50],rw:[40,80,200,400],val:function(){return S.souls}}
];

