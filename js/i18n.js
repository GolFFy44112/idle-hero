'use strict';
// ================= LANGUAGE: Thai (default) / English =================
// The game is written in Thai. In English mode this file translates text as it reaches the
// screen, so the other files need no changes:
//   - DOM text nodes and title/placeholder attributes (a MutationObserver catches every update)
//   - canvas text (fillText / strokeText are wrapped)
// Translation = 1) TPL regex templates for sentences with numbers, then 2) the EN phrase
// table, longest phrase first. Names built at runtime (monster/zone/weapon/item names) are
// generated from data.js the first time they are needed (see buildCompounds).
// The choice is kept in localStorage under LANG_KEY. tests/i18n.test.js checks that every
// Thai phrase in index.html and js/*.js has an English translation.
var LANG_KEY='idle-hero-lang';
var LANG=(function(){try{return localStorage.getItem(LANG_KEY)==='en'?'en':'th'}catch(e){return 'th'}})();
var TH_RE=/[฀-๿]/;

// ---- sentence templates (applied first, in order). $n groups are translated afterwards. ----
var TPL=[
 [/ส่ง (.+?) ลงสนาม/g,'$1 enters the field'],
 [/↩️ (.+?) ออกจากทีม/g,'↩️ $1 left the team'],
 [/ขายแล้วได้ (\S+) ทอง/g,'Sold for $1 gold'],
 [/ได้วิญญาณ (\S+) ดวง/g,'gained $1 Souls'],
 [/ปราบมอน ~(\S+) ตัว/g,'Defeated ~$1 monsters'],
 [/อุปกรณ์ (\d+) ชิ้น/g,'Gear x$1'],
 [/ได้ผลตอบแทน (\S+) ของตอนเล่นอยู่/g,'You earn $1 of your active rate'],
 [/รับรางวัลทั้งหมด (\d+) รายการ/g,'Claimed $1 rewards'],
 [/^🎁 รับ (?=\d)/g,'🎁 Got '],
 [/การันตี (\S+) ขึ้นไปทุก (\d+) ครั้ง/g,'Guaranteed $1+ every $2 pulls'],
 [/สุ่ม (\d+) ครั้งการันตี (\S+) ขึ้นไป/g,'a $1-pull guarantees $2+'],
 [/สุ่มตัวละครจาก (\d+) อาชีพ/g,'Summon from $1 classes'],
 [/\(สะสม $/g,'(pity '],
 [/ทุก (\d+) เลเวลปลดบัฟพิเศษ/g,'every $1 levels unlocks a bonus'],
 [/ทุก (\d+(?:\.\d+)?) วิ:/g,'Every $1s:'],
 [/โจมตี (\d+%) ของพลังโจมตี/g,'strike for $1 of ATK'],
 [/พิษ (\d+%) ของพลังโจมตี นาน/g,'poison for $1 of ATK over'],
 [/เก็บทอง x(\S+) ของมอน/g,'collect x$1 monster gold'],
 [/รีเซ็ตเป็น (\d+) ทุกวัน/g,'resets to $1 daily'],
 [/ต้องเคยไปถึงด่าน (\d+)/g,'requires reaching stage $1'],
 [/มีเวลา (\d+) วิต่อบอส/g,'$1s per boss'],
 [/ต้องไปถึงด่าน (\d+) ก่อน/g,'Reach stage $1 first'],
 [/ปลดล็อกเมื่อไปถึงด่าน (\d+)/g,'Unlocks at stage $1'],
 [/ความเร็ว x(\d)/g,'Speed x$1'],
 [/^🏰 เข้า /g,'🏰 Entering '],
 [/ไปด่าน (\d+)/g,'Going to stage $1'],
 [/โอกาสดรอป (\S+) ต่อมอน/g,'$1 drop chance per monster'],
 [/สำเร็จ! เป็น/g,'Success! Now'],
 [/อุปกรณ์ "(.+)" แตก!/g,'"$1" broke!'],
 [/แยกชิ้นส่วนได้หินตีบวก (\d+)/g,'Dismantled for $1 Enhance Stones'],
 [/^🐾 (.+) เป็นคู่ใจแล้ว$/g,'🐾 $1 is now your companion'],
 [/ปราบบอสด่าน (\d+) สำเร็จ!/g,'Stage $1 boss defeated!'],
 [/รออยู่ที่ด่าน (\d+)/g,'waiting at stage $1'],
 [/สุ่ม x(\d+)/g,'Pull x$1'],
 [/\(\+(\d+) เลเวล\)/g,'(+$1 levels)'],
 [/ ×(\d+) ครั้ง/g,' ×$1 hits'],
 [/ธาตุ(ไฟ|น้ำ|ลม|ดิน|แสง|มืด)/g,'$1 element'],
 [/(\d+) ชม\./g,'$1h'],
 [/(\d+) นาที/g,'$1 min'],
 [/(\d) เท่า/g,'$1x'],
 [/(\d+(?:\.\d+)?) วิ(?![฀-๿])/g,'$1s'],
 [/HP พื้นฐาน/g,'Base HP'],
 [/^⚔️ อัศวิน$/g,'⚔️ Knight '],
 [/^(\d+(?:\.\d+)?) ตัว$/g,'$1'],
];

// ---- phrase table (Thai -> English) ----
var EN={
 // title, top bar, tabs
 'อัศวินตีมอน':'Knight Smash','ตีมอน':'Smash','อัศวิน':'Knight','วิญญาณ':'Souls',
 'ด่าน':'Stage','เพชร':'Gems','และ':'and',
 'ต่อสู้':'Battle','ตัวละคร':'Heroes','สัตว์เลี้ยง':'Pets','กาชา':'Gacha','อุปกรณ์':'Gear','ดันเจี้ยน':'Dungeon','เควสต์':'Quests','ร้านค้า':'Shop','เกิดใหม่':'Rebirth',
 'เปลี่ยนภาษา':'Change language',
 'ความเร็วการต่อสู้':'Battle speed','ปลดล็อกเมื่อไปถึงด่าน':'Unlocks at stage',
 // battle tab
 'ฝึกฝนทีม (ใช้ทอง)':'Train team (gold)','ฝึกฝนทีม':'Train team','ใช้ทอง':'uses gold','สูงสุด':'Max',
 'เลือกด่านไปฟาร์ม':'Pick a stage to farm','ดูรายละเอียดด่าน':'View stage details','ตารางธาตุ':'Element chart',
 'ไฟ ชนะ':'Fire beats','ลม ชนะ':'Wind beats','ดิน ชนะ':'Earth beats','น้ำ ชนะ':'Water beats','มืด ชนะกันและกัน':'Dark beat each other',
 'ธาตุได้เปรียบ: ดาเมจ x1.5 (+โบนัสธาตุ)':'Element advantage: damage x1.5 (+element bonus)',
 'ถูกสู้ธาตุเหนือกว่า: ดาเมจที่รับ x1.25':'Facing a stronger element: damage taken x1.25',
 'ธาตุได้เปรียบ':'Element advantage','ถูกสู้ธาตุเหนือกว่า':'Facing a stronger element','ดาเมจที่รับ':'damage taken',
 'ตัวละครแต่ละตัวมีธาตุประจำ ดูได้ในแท็บตัวละคร':'Each hero has an element, shown in the Heroes tab',
 'ค่าสถานะ':'Stats',
 'ดาเมจพื้นฐาน':'Base damage','ความเร็วฟัน':'Attack speed','พลังชีวิต':'Health','โอกาสคริติคอล':'Crit chance','ความแรงคริติคอล':'Crit damage','โชคลาภ (ทอง)':'Fortune (gold)','โชคลาภ':'Fortune','พื้นฐาน':'base',
 'ตัวละครในสนาม':'Active hero','ดาเมจ/วิ (เฉลี่ย ไม่รวมสกิล)':'DPS (average, excluding skills)','เฉลี่ย ไม่รวมสกิล':'average, excluding skills',
 'HP สูงสุด':'Max HP','มอนที่ปราบทั้งหมด':'Monsters defeated',
 'สกิลออโต้':'Auto skills','ฟาร์มด่านนี้':'Farm this stage',
 // rebirth tab
 'รีเซ็ตทอง การฝึกฝนทีม และด่าน แต่ได้':'Resets gold, team training and stage, but you gain',
 'วิญญาณแต่ละดวงเพิ่มพลังโจมตี เลือด และทอง':'each Soul adds Attack, HP and gold',
 'ถาวร':'permanently','ตอนนี้':'now',
 'ตัวละคร เลเวล อุปกรณ์ และเพชรจะ':'Heroes, levels, gear and gems are ',
 'ไม่หาย':'kept.','ปลดล็อกเมื่อผ่านด่าน':'Unlocks after clearing stage','ในรอบนี้':'in this run',
 'เซฟ':'Save','ส่งออกเซฟ':'Export save','นำเข้าเซฟ':'Import save','ลบเซฟทั้งหมด':'Delete all data',
 'วิธีเล่นย่อ':'Quick guide',
 'อัศวินสู้เองอัตโนมัติ ฆ่ามอนได้ทอง':'Your knight fights automatically. Monsters give gold,',
 'และบางครั้งดรอปอุปกรณ์':'and sometimes drop gear',
 'ตัวละครทุกตัวมีสกิล':'Every hero has','อัน':'skills','ปลดล็อกที่เลเวล':'unlocked at level',
 'อาวุธประจำตัว':'Signature weapon','อัปเกรดได้ด้วยทอง':'upgraded with gold',
 'ตัวที่ไม่ได้อยู่ในสนามจะได้':'Heroes off the field get',
 'จึงไล่เลเวลทัน':'so they keep up',
 'กาชาเจอตัวซ้ำ':'Gacha duplicates','เพิ่มดาว':'+1 star','ได้ค่าสถานะ':'giving stats',
 'ต่อดาวและเพดานเลเวลสูงขึ้น':'per star and a higher level cap',
 'เลือกด่านที่เคยผ่านเพื่อกลับไปฟาร์ม':'Pick any cleared stage to farm it again',
 'แต่ละด่านมี':'each stage has a','อาวุธเฉพาะด่าน':'stage weapon',
 'ที่ดรอปเฉพาะด่านนั้นพร้อมสเตตัสพิเศษ':'that only drops there, with a special stat',
 'ตีบวกด้วยหินตีบวก':'Enhance with Enhance Stones','ทอง ตั้งแต่':'gold. From',
 'ถ้าพลาดอุปกรณ์จะแตก ใช้ผ้ากันแตก':'a failure breaks the item; a Protection Scroll',
 'ป้องกันได้':'prevents it',
 'สุ่มด้วยทอง':'pulled with gold','ดันเจี้ยนบอสธาตุ':'Elemental boss dungeons',
 'เควสต์รายวัน':'Daily quests','ความสำเร็จ':'Achievements','ร้านค้ารายวัน':'Daily shop',
 'ปิดเกมไว้ก็ยังฟาร์มต่อ':'Keeps farming while closed','ได้ทอง':'earn gold',
 'อุปกรณ์ และหินตีบวก':'gear and Enhance Stones','ของตอนเล่น':'of your active rate','ชม':'h',
 'ส่งออก':'Export','นำเข้าเซฟเป็นโค้ดได้ ย้ายเครื่องหรือสำรองไว้กันหาย':'import your save as a code to move devices or keep a backup',
 'ปุ่มลัด':'Shortcuts',
 // combat, toasts, canvas
 'สกิล':'Skill','ราชา':'King','ปลดล็อกสกิลใหม่':'New skill unlocked','ได้อาวุธเฉพาะด่าน':'Got a stage weapon',
 'ปราบบอสด่าน':'Defeated the boss of stage','สำเร็จ':'Success','ไปต่อเขต':'On to','พ่ายแพ้':'Defeated','กำลังถอยกลับ':'retreating',
 'เปิดโหมดฟาร์มให้อัตโนมัติ':'Farm mode turned on automatically','เก่งขึ้นแล้วค่อยปิดเพื่อไปต่อ':'turn it off once you are stronger',
 'บอสปรากฏ':'Boss incoming','ฟาร์ม':'Farm',
 // zones
 'ป่าเขียว':'Green Forest','ป่า':'Forest','ถ้ำมืด':'Dark Cave','ถ้ำ':'Cave','ทะเลทราย':'Desert','ทราย':'Sand','ภูเขาไฟ':'Volcano','เพลิง':'Flame',
 'ดินแดนน้ำแข็ง':'Frozen Lands','น้ำแข็ง':'Frost','สุสานอาถรรพ์':'Cursed Graveyard','อาถรรพ์':'Cursed','มิติว่างเปล่า':'Void Dimension','ว่างเปล่า':'Empty',
 // monsters
 'สไลม์':'Slime','ค้างคาว':'Bat','ก๊อบลิน':'Goblin','โครงกระดูก':'Skeleton','โกเลม':'Golem',
 // stats
 'คริติคอล':'Crit','ทองที่ได้':'Gold gain','ดาเมจสกิล':'Skill damage','พลังโจมตี':'Attack',
 'โจมตี':'Attack','ความเร็ว':'Speed','คริดาเมจ':'Crit damage','ทอง':'Gold',
 'ดาเมจใส่บอส':'Boss damage','โบนัสธาตุ':'Element bonus','อัตราดรอป':'Drop rate','เพชรดรอป':'Gem drops','ลดคูลดาวน์':'Cooldown reduction','ดูดเลือด':'Lifesteal','ฟื้น HP/วิ':'HP regen/s',
 // elements
 'ไฟ':'Fire','น้ำ':'Water','ลม':'Wind','ดิน':'Earth','แสง':'Light','มืด':'Dark',
 // heroes: name, class, signature weapon, skills
 'ไลโอเนล':'Lionel','อัศวินฝึกหัด':'Squire','ดาบเหล็กกล้าไลโอเนล':"Lionel's Steel Sword",'ฟันกวาด':'Sweeping Slash','ตั้งการ์ด':'Guard Up','ฟันสะท้านฟ้า':'Sky-Shaking Slash',
 'มิรา':'Mira','นักธนูป่า':'Forest Archer','ธนูพฤกษามิรา':"Mira's Grove Bow",'ยิงเร็ว':'Quick Shot','ลูกศรพิษ':'Poison Arrow','ห่าฝนลูกศร':'Arrow Rain',
 'โทรีน':'Torin','นักรบขวาน':'Axe Warrior','ขวานคลั่งโทรีน':"Torin's Berserk Axe",'ผ่ากะโหลก':'Skull Splitter','คำรามกึกก้อง':'Thunderous Roar','พายุขวาน':'Axe Storm',
 'เอลา':'Ela','นักบวชฝึกหัด':'Acolyte','คทาแสงเอลา':"Ela's Light Mace",'ตีแสง':'Light Strike','แสงรักษา':'Healing Light','พรศักดิ์สิทธิ์':'Holy Blessing',
 'เคน':'Ken','นักเลงหมัด':'Brawler','ถุงมือเหล็กเคน':"Ken's Iron Gauntlets",'หมัดคู่':'Double Punch','ตั้งท่าลมหมัด':'Wind Fist Stance','หมัดมังกร':'Dragon Fist',
 'พิม':'Pim','นักเวทฝึกหัด':'Apprentice Mage','คทาไฟพิม':"Pim's Fire Staff",'ลูกไฟ':'Fireball','ประกายเวท':'Arcane Sparks','ระเบิดมานา':'Mana Burst',
 'ซีรัส':'Cyrus','นักฆ่ามีดสั้น':'Dagger Assassin','มีดพิษซีรัส':"Cyrus's Venom Dagger",'แทงทะลวง':'Piercing Stab','ม่านควัน':'Smoke Screen','พิฆาตเงียบ':'Silent Kill',
 'ฟรายา':'Freya','จอมเวทน้ำแข็ง':'Frost Mage','คทาน้ำแข็งนิรันดร์':'Eternal Frost Staff','ศรน้ำแข็ง':'Ice Shard','พายุหิมะ':'Blizzard','ยุคน้ำแข็ง':'Ice Age',
 'โอเรน':'Oren','ดรูอิด':'Druid','ไม้เท้าโลกาโอเรน':"Oren's World Staff",'เถาวัลย์รัด':'Binding Vines','ฟื้นฟูธรรมชาติ':"Nature's Renewal",'เสียงเรียกป่า':'Call of the Wild',
 'ฮานาโกะ':'Hanako','ซามูไร':'Samurai','คาตานะโฮชิ':'Hoshi Katana','ฟันเดี่ยว':'Single Cut','ชักดาบสายฟ้า':'Lightning Draw','พันดาบไร้เงา':'Thousand Shadowless Cuts',
 'ไวโอเล็ต':'Violet','จอมเวทสายฟ้า':'Storm Mage','ลูกแก้วฟ้าผ่า':'Thunder Orb','ฟ้าผ่า':'Lightning Bolt','โซ่สายฟ้า':'Chain Lightning','พายุฟ้าคะนอง':'Thunderstorm',
 'บรูโน':'Bruno','มือปืน':'Gunslinger','ปืนคาบศิลาบรูโน':"Bruno's Musket",'ยิงรัว':'Rapid Fire','ระเบิดมือ':'Grenade','ยิงกราด':'Strafe',
 'ลุค':'Luke','โจรสลัด':'Pirate','กระบี่โจรสลัดลุค':"Luke's Cutlass",'ฟันกวาดทะเล':'Tidal Sweep','ปล้นสะดม':'Plunder','ปืนใหญ่เรือ':'Ship Cannon',
 'อิซา':'Isa','ช่างกล':'Mechanic','ประแจยักษ์อิซา':"Isa's Giant Wrench",'ประแจฟาด':'Wrench Smack','เกราะเหล็กกล':'Mech Armor','เครื่องจักรสังหาร':'Killing Machine',
 'ไคโตะ':'Kaito','นินจา':'Ninja','คุไนวายุไคโตะ':"Kaito's Gale Kunai",'ชูริเคนพายุ':'Shuriken Storm','แยกเงา':'Shadow Clone','สังหารเงียบ':'Silent Slaughter',
 'เซเลน':'Selene','นักบวชจันทรา':'Moon Priestess','คทาจันทราเซเลน':"Selene's Moon Staff",'ลำแสงจันทร์':'Moonbeam','แสงจันทราฟื้นฟู':'Moonlight Renewal','ราตรีบริสุทธิ์':'Pure Night',
 'กรอส':'Gros','พาลาดิน':'Paladin','ค้อนพิพากษากรอส':"Gros's Judgment Hammer",'ค้อนพิพากษา':'Judgment Hammer','ปราการศักดิ์สิทธิ์':'Holy Bulwark','ค้อนสวรรค์ผ่าฟ้า':'Heavenly Sky-Splitter',
 'ลิลิธ':'Lilith','จอมคาถามนต์มืด':'Warlock','คัมภีร์ต้องห้ามลิลิธ':"Lilith's Forbidden Tome",'ลูกไฟนรก':'Hellfire','ดูดวิญญาณ':'Soul Drain','ข้อตกลงปีศาจ':'Demon Pact',
 'ริวเซอิ':'Ryusei','จอมยุทธ์กระบี่':'Sword Master','กระบี่ลมปราณริวเซอิ':"Ryusei's Qi Blade",'กระบี่ลม':'Wind Blade','ลมปราณหมุนเวียน':'Flowing Qi','กระบี่ล่องหนพันลี้':'Invisible Thousand-Mile Blade',
 'ธอร์ซ':'Thors','อัศวินมังกร':'Dragon Knight','หอกมังกรไฟธอร์ซ':"Thors's Fire Dragon Lance",'แทงทะลวงเกล็ด':'Scale Piercer','โถมมังกร':'Dragon Charge','มังกรเพลิงถล่ม':'Fire Dragon Crash',
 'มารีน':'Marine','กวีพเนจร':'Wandering Bard','พิณทองมารีน':"Marine's Golden Lute",'ท่วงทำนองกล้า':'Brave Melody','เพลงกล่อมมอน':'Monster Lullaby','ซิมโฟนีอวสาน':'Final Symphony',
 'ครอนอส':'Kronos','จอมเวทกาลเวลา':'Chronomancer','นาฬิกาทรายกาลเวลา':'Hourglass of Time','ฟองเวลา':'Time Bubble','หยุดเวลา':'Time Stop','ย้อนเวลา':'Rewind',
 'อเล็กซานดรา':'Alexandra','เทพธิดาวัลคิรี':'Valkyrie Goddess','หอกสวรรค์วัลคิรี':'Valkyrie Sky Spear','หอกสวรรค์':'Heaven Spear','ปีกคุ้มครอง':'Guardian Wings','พิพากษาสวรรค์':'Heavenly Judgment',
 'ดาร์เรียน':'Darian','นักล่าปีศาจ':'Demon Hunter','เคียวล่าปีศาจดาร์เรียน':"Darian's Demon-Hunting Scythe",'ล่าปีศาจ':'Demon Hunt','โซ่ศักดิ์สิทธิ์':'Holy Chains','พิฆาตอสูร':'Demon Slayer',
 'ไนต์':'Nite','จอมเรียกวิญญาณ':'Necromancer','คทากะโหลกไนต์':"Nite's Skull Staff",'เรียกโครงกระดูก':'Raise Skeleton','ตลาดวิญญาณ':'Soul Market','กองทัพมรณะ':'Army of the Dead',
 'ยูกิ':'Yuki','จอมเวทเงา':'Shadow Mage','ดาบเงายูกิ':"Yuki's Shadow Blade",'ก้าวเงา':'Shadow Step','ม่านเงาห่อหุ้ม':'Shadow Veil','ตัดเงามรณะ':'Deadly Shadow Cut',
 'เซียวหลง':'Xiaolong','พระยุทธมังกร':'Dragon Monk','ถุงมือมังกรทอง':'Golden Dragon Gauntlets','หมัดมังกรคำราม':'Roaring Dragon Fist','ตั้งสมาธิ':'Meditate','หมัดสะท้านฟ้า':'Sky-Shaking Fist',
 'เอมเมอรัลด์':'Emerald','จอมปราชญ์ดวงดาว':'Star Sage','ตำราดารากาศ':'Astral Codex','ดาวตก':'Meteor','พลังดารา':'Star Power','กาแล็กซีแตกสลาย':'Shattered Galaxy',
 'ลูซิเฟอร์':'Lucifer','ราชาอสูร':'Demon King','ตรีศูลนรกลูซิเฟอร์':"Lucifer's Infernal Trident",'ตรีศูลนรก':'Infernal Trident','บัลลังก์อสูร':'Demon Throne','อวสานจักรวาล':'End of the Universe',
 'ซูริ':'Suri','ผู้เก็บเกี่ยววิญญาณ':'Soul Reaper','เคียวเก็บวิญญาณซูริ':"Suri's Soul Scythe",'เกี่ยววิญญาณ':'Reap Soul','ม่านมรณะ':'Death Veil','วันพิพากษา':'Judgment Day',
 // gear
 'อาวุธเสริม':'Off-hand','หมวก':'Helm','เกราะ':'Armor','รองเท้า':'Boots','เครื่องประดับ':'Accessory',
 'ธรรมดา':'Common','ดี':'Good','หายาก':'Rare','เอพิก':'Epic','ตำนาน':'Legendary','เทพเจ้า':'Divine',
 'ดาบสั้น':'Short Sword','มีดพก':'Pocket Knife','ขวานมือ':'Hand Axe','คทาไม้':'Wooden Staff','ธนูสำรอง':'Spare Bow','ค้อนเล็ก':'Small Hammer',
 'หมวกหนัง':'Leather Cap','หมวกเหล็ก':'Iron Helm','มงกุฎ':'Crown','ผ้าโพกหัว':'Headband',
 'เสื้อผ้าหนา':'Padded Coat','เกราะอก':'Breastplate','ชุดคลุม':'Robe','เกราะเกล็ด':'Scale Mail',
 'รองเท้าผ้า':'Cloth Shoes','บู๊ตหนัง':'Leather Boots','รองเท้าลม':'Wind Boots','บู๊ตเหล็ก':'Iron Boots',
 'แหวนทองแดง':'Copper Ring','สร้อยคอ':'Necklace','เครื่องราง':'Charm','แหวนมณี':'Jewel Ring',
 'ดาบ':'Sword','ขวาน':'Axe','หอก':'Spear','คทา':'Staff','ธนู':'Bow','ค้อน':'Hammer','มีด':'Knife','เคียว':'Scythe','แห่ง':'of the',
 // pets: name and skill
 'มีวมีว':'Meow-Meow','เล็บแมวสะกิด':'Cat Scratch','โบ้':'Bo','เห่าปลอบใจ':'Comforting Bark','ฟลัฟฟี่':'Fluffy','กระโดดสปีด':'Speed Hop',
 'เจี๊ยบ':'Peep','ขุดหาเมล็ดทอง':'Dig for Gold','กบจิ๋ว':'Tiny Frog','ลิ้นพุ่งตรึง':'Sticky Tongue','เต่าทอง':'Golden Turtle','กระดองศักดิ์สิทธิ์':'Sacred Shell',
 'จิ้งจอกเงิน':'Silver Fox','ไฟจิ้งจอก':'Foxfire','หมาป่าพเนจร':'Wandering Wolf','กัดพิษ':'Venom Bite','ฮูกปราชญ์':'Sage Owl','ตาแห่งปัญญา':'Eye of Wisdom',
 'หมีน้อยใจดี':'Kind Little Bear','กอดหมี':'Bear Hug','แพนด้าหาทอง':'Gold-Digger Panda','เคี้ยวไผ่ทอง':'Golden Bamboo Munch','หมูป่าบุก':'Charging Boar','พุ่งชนสะท้าน':'Stunning Charge',
 'เป็ดวิเศษ':'Magic Duck','ไข่เป็ดฟื้นฟู':'Healing Egg','ผึ้งนักรบ':'Warrior Bee','เหล็กในรัว':'Stinger Flurry',
 'กวางแสงจันทร์':'Moonlight Deer','เสียงกวางเยียวยา':'Soothing Call','เสือเขี้ยวดาบ':'Sabertooth Tiger','ตะปบเสือ':'Tiger Pounce','สิงโตราชา':'Regal Lion','คำรามราชสีห์':'Lion Roar',
 'อินทรีสายฟ้า':'Thunder Eagle','โฉบสายฟ้า':'Lightning Dive','หมึกจักรวาล':'Cosmic Octopus','หมึกพรางตา':'Ink Cloud','ฉลามผู้ล่า':'Hunter Shark','กัดเลือดไหล':'Bleeding Bite',
 'งูพิษราตรี':'Night Viper','พิษงูเขียว':'Green Venom','ค้างคาวคริสตัล':'Crystal Bat','เสียงสะท้อนคริสตัล':'Crystal Echo',
 'ยูนิคอร์นแสงดาว':'Starlight Unicorn','แสงรักษาจากเขา':'Horn of Healing','มังกรน้อยเพลิง':'Little Fire Dragon','ลมหายใจเพลิง':'Fire Breath','นกยูงทองคำ':'Golden Peacock','ขนทองร่วงหล่น':'Falling Gold Feathers',
 'หงส์ขาวบริสุทธิ์':'Pure White Swan','ปีกหงส์ปกป้อง':'Swan Wing Guard','กิ้งก่ามังกร':'Dragon Lizard','เกล็ดคลั่ง':'Frenzy Scales','แมงป่องทอง':'Golden Scorpion','เหล็กในอาถรรพ์':'Cursed Stinger',
 'ผีเสื้อกาลเวลา':'Time Butterfly','ปีกหยุดเวลา':'Time-Stop Wings','ช้างเทพไอยรา':'Divine Elephant Airavata','งวงฟาดสะท้านฟ้า':'Sky-Shaking Trunk',
 // dungeons
 'วิหารเพลิงนรก':'Hellfire Temple','ราชาเพลิงอิกนิส':'Ignis the Flame King','ถ้ำสมุทรลึก':'Deep Sea Cave','เทพสมุทรทิดัส':'Tidas the Sea God',
 'หอคอยพายุ':'Storm Tower','ราชันพายุซีเฟียร์':'Zephyr the Storm Lord','เหมืองศิลาโบราณ':'Ancient Stone Mine','จอมมารศิลาเกีย':'Gaia the Stone Fiend',
 'อาสนะแห่งแสง':'Throne of Light','เทวทูตลูมินา':'Lumina the Archangel','สุสานจันทรามืด':'Dark Moon Crypt','อัศวินอเวจีโนกซ์':'Nox the Abyss Knight',
 'ง่าย':'Easy','ปกติ':'Normal','ยาก':'Hard','นรก':'Hell',
 // quests and achievements
 'ปราบมอน':'Defeat monsters','ปราบบอส':'Defeat bosses','ใช้สกิล':'Use skills','สุ่มอุปกรณ์ที่ตู้':'Forge gear','ตีบวกอุปกรณ์':'Enhance gear','สุ่มกาชาตัวละคร':'Summon heroes',
 'สุ่มสัตว์เลี้ยง':'Summon pets','ผ่านดันเจี้ยน':'Clear dungeons','ผ่านด่านใหม่':'Clear new stages',
 'นักล่ามอน':'Monster Hunter','ปราบมอนสะสม':'Total monsters defeated','นักผจญภัย':'Adventurer','ไปถึงด่าน':'Reach stage','ผู้พิชิตบอส':'Boss Conqueror','ปราบบอสสะสม':'Total bosses defeated',
 'นักสะสมวีรบุรุษ':'Hero Collector','ตัวละครที่มี':'Heroes owned','โชคชะตาเข้าข้าง':'Fortune Favors You','ที่มี':'owned','เพื่อนสี่ขา':'Four-Legged Friends','สัตว์เลี้ยงที่มี':'Pets owned',
 'ช่างตีบวก':'Blacksmith','ระดับตีบวกสูงสุด':'Highest enhance level','แตกก็คือแตก':'Broken Is Broken','อุปกรณ์แตกสะสม':'Total gear broken',
 'นักบุกดันเจี้ยน':'Dungeon Raider','ผ่านดันเจี้ยนสะสม':'Total dungeons cleared','เศรษฐีกาชา':'Gacha Tycoon','สุ่มตัวละครสะสม':'Total hero pulls',
 'นักล่าของหายาก':'Treasure Hunter','ได้อาวุธเฉพาะด่านสะสม':'Total stage weapons found','จอมเวท':'Archmage','ใช้สกิลสะสม':'Total skills used',
 'เกิดใหม่ไม่รู้จบ':'Endless Rebirth','วิญญาณสะสม':'Total Souls',
 // developer panel
 'แผงผู้พัฒนา':'Developer panel','เครื่องมือทดสอบ':'Testing tools','ใช้แล้วเซฟจะถูกติดป้าย':'using them tags the save as','ทรัพยากร':'Resources',
 'ของด่าน':'of stage','ตั๋ว':'tickets','วาร์ปไปด่านนี้':'Warp to stage','ฆ่ามอนตัวนี้':'Kill this monster','ปลดล็อกตัวละครทั้งหมด':'Unlock all heroes',
 'ตัวในสนาม':'Active hero','เลเวลเต็ม':'max level','ปลดล็อกสัตว์เลี้ยงทั้งหมด':'Unlock all pets','การันตีครั้งถัดไป':'Next pull guaranteed',
 'อื่น ๆ':'Other','อมตะ':'God mode','เปิด':'ON','ปิด':'OFF','จำลองออฟไลน์':'Simulate offline','รีเซ็ตวันใหม่':'Reset day','ดูอนิเมชันสุ่ม':'Preview summon animation',
 'ยังไม่มีมอนให้ตี':'No monster to hit yet',
 // gear toasts
 'สวมใส่อัตโนมัติ':'Auto-equipped','ได้':'Got','เพชรไม่พอ':'Not enough gems','ปราบบอสเพื่อรับเพชรเพิ่ม':'defeat bosses for more gems',
 // stage popup
 'พอไหว':'Manageable','อันตราย':'Dangerous','เขต':'Zone','ธาตุมอนหลัก':'Main enemy element','อยู่ด่านนี้':'You are here',
 'บอสประจำด่าน':'Stage boss','มอนที่จะเจอ':'Monsters here','รออยู่ที่ด่าน':'waiting at stage','มอน':'Monster','HP มอน':'Monster HP','พลังโจมตีมอน':'Monster attack',
 'ธาตุ':'Element','ธาตุของคุณ':'Your element','ได้เปรียบ':'Advantage','เสียเปรียบ':'Disadvantage','เท่ากัน':'Neutral',
 'รางวัลต่อตัว':'Rewards per monster','ผ่านครั้งแรก':'first clear','โอกาส':'chance','ดรอปแน่นอน':'guaranteed drop','โอกาสดรอป':'drop chance','ต่อมอน':'per monster',
 'พลังแนะนำ':'Recommended power','แนะนำ':'Recommended','พลังของคุณ':'Your power','ประเมิน':'Rating',
 'คิดจากดาเมจ/วิและ HP ของตัวละครในสนาม รวมผลธาตุแล้ว (ประมาณการ)':"Based on your active hero's DPS and HP, including elements (estimate)",
 'คิดจากดาเมจ':'Based on damage','วิและ':'/s and','ของตัวละครในสนาม รวมผลธาตุแล้ว':'of the active hero, including elements','ประมาณการ':'estimate',
 'เลือกด่าน':'Choose stage','ไปได้ไกลสุด ด่าน':'Furthest reached: stage','ตอนนี้อยู่ด่าน':'now on stage','ด่านไกลสุด':'Furthest stage','ด่านปัจจุบัน':'Current stage','อยู่ที่นี่':'You are here',
 'ดูรายละเอียดได้ แต่ย้ายด่านไม่ได้':'you can view details but not change stage','กลับไปรายการด่าน':'Back to stage list',
 'อยู่ในดันเจี้ยน':'In a dungeon','เริ่มด่านนี้ใหม่':'Restart this stage','ไปด่านนี้':'Go to this stage','ยกเลิก':'Cancel',
 // summon screen
 'ข้าม':'Skip','ขายอัตโนมัติ':'Auto-sold','เข้าคลัง':'To bag','คลังเต็ม':'Bag full','ขาย':'Sell','ดาว':'Stars','ซ้ำสูงสุด':'Maxed duplicate',
 'เปิด/ปิดเสียง':'Sound on/off','ปิดเสียง':'Mute','ตกลง':'OK','ข้ามอนิเมชันทุกครั้ง':'Always skip the animation',
 'ผลสุ่มสัตว์เลี้ยง':'Pet summon results','ผลกาชา':'Gacha results','ผลสุ่มอุปกรณ์':'Forge results',
 // daily, quests, shop
 'วันใหม่! เควสต์ ร้านค้า และตั๋วดันเจี้ยนรีเซ็ตแล้ว':'New day! Quests, shop and dungeon tickets have reset',
 'วันใหม่':'New day','เควสต์ ร้านค้า และตั๋วดันเจี้ยนรีเซ็ตแล้ว':'quests, shop and dungeon tickets have reset',
 'รับรางวัล':'Claim reward','ยังไม่มีรางวัลให้รับ':'Nothing to claim yet','รับรางวัลทั้งหมด':'Claim all rewards','รายการ':'rewards',
 'เควสต์รายวัน ความสำเร็จ และของขวัญฟรีในร้านค้า ในครั้งเดียว':'Daily quests, achievements and the free shop gift, all at once',
 'รับทั้งหมด':'Claim all','รีเซ็ตทุกเที่ยงคืน':'resets at midnight','รางวัล':'Rewards','รับแล้ว':'Claimed','รับ':'Claim','ยังไม่ครบ':'In progress',
 'ระดับ':'Tier','ครบแล้ว':'Complete',
 'ของขวัญรายวัน':'Daily gift','หินตีบวก':'Enhance Stones','ผ้ากันแตก':'Protection Scroll','ใช้ตีบวกอุปกรณ์':'Used to enhance gear',
 'กันอุปกรณ์แตกเมื่อตีบวกพลาดที่':'Stops gear breaking on a failed enhance at','ขึ้นไป':'or higher',
 'หีบอุปกรณ์เอพิกขึ้นไป':'Epic+ gear chest','ได้อุปกรณ์สุ่ม':'Get','ชิ้น':'random piece','หีบอาวุธเฉพาะด่าน':'Stage weapon chest',
 'สุ่มอาวุธเฉพาะด่านจากด่านที่เคยไปถึง':'A random stage weapon from stages you have reached',
 'ตั๋วดันเจี้ยน':'Dungeon tickets','เข้าดันเจี้ยนบอสเพิ่ม':'More boss dungeon runs','ยา':'Potion','ให้ตัวละครในสนามได้':'Gives the active hero',
 'เท่ากับ':'worth','เลเวล':'Level','หีบสัตว์เลี้ยง':'Pet chest','ได้สัตว์เลี้ยงระดับ':'Get a pet of rank','หีบอุปกรณ์':'Gear chest',
 'เพิ่ม':'Added','แล้ว':'','สต็อกรีเซ็ตทุกเที่ยงคืน':'stock resets at midnight','ฟรี':'Free','เหลือ':'Left','วันนี้':'today','หมดแล้ว':'Sold out',
 'ทองไม่พอ':'Not enough gold',
 // pets
 'ทุก':'Every','ของพลังโจมตี':'of Attack','พิษ':'Poison','ของพลังโจมตี นาน':'of Attack over','สตัน':'Stun','บอสครึ่งหนึ่ง':'half on bosses',
 'เก็บทอง':'Collect gold','ของมอน':'from monsters','นาน':'for','โล่':'Shield',
 'อัญเชิญสัตว์เลี้ยง':'Summon Pets','ใช้ทองในเกมสุ่ม':'Pulled with in-game gold','สัตว์เลี้ยงทุกตัวมีสกิลติดตัว':'every pet has a skill',
 'โบนัสถาวร':'permanent bonus','สกิลอัตโนมัติ':'auto skill','เจอซ้ำ':'Duplicate','การันตี':'Guaranteed','ขึ้นไปทุก':'or better every',
 'ครั้ง':'times','สะสม':'total','ซ้ำสูงสุดแล้วได้':'Maxed duplicates give','สุ่ม':'Pull','เลือกได้':'Pick','ตัวเป็นคู่ใจ':'as your companion',
 'ยังไม่ได้สัตว์เลี้ยงตัวนี้':"You don't have this pet yet",'ลองสุ่มดู':'try a pull','ต่อเลเวล':'per level','ต่อดาว':'per star',
 'ติดตามอยู่':'Following','ตั้งเป็นคู่ใจ':'Set as companion','ให้อาหาร':'Feed','โบนัสติดตัว':'Passive bonus','ใช้ได้เมื่อเป็นคู่ใจ':'while companion',
 'สกิลติดตัว':'Pet skill',
 // dungeon tab
 'ตั๋วที่เหลือ':'Tickets left','รีเซ็ตเป็น':'resets to','ทุกวัน':'daily','ต้องเคยไปถึงด่าน':'requires reaching stage','มีเวลา':'time limit','วิต่อบอส':'s per boss',
 'ผ้ากันแตก อุปกรณ์เกรดสูงพร้อมสเตตัสธาตุ และโอกาสได้อาวุธเฉพาะด่าน':'Protection Scrolls, high-grade gear with element stats, and a chance at stage weapons',
 'บอส':'Boss','ธาตุที่ได้เปรียบ':'Strong element','ตัวละครตอนนี้':'Your hero','บุก':'Raid','ต้องไปถึงด่าน':'Reach stage','ก่อน':'first',
 'ตั๋วหมดแล้ว':'Out of tickets','ซื้อเพิ่มที่ร้านค้า':'buy more in the shop','เข้า':'Entering','ล้มเหลว':'Failed','อุปกรณ์ที่ได้':'Gear obtained',
 'ถ้าเปิดขายอัตโนมัติ ชิ้นที่อ่อนกว่าที่สวมจะถูกขายให้':'with auto-sell on, pieces weaker than your equipped gear are sold',
 'ฮีโร่ล้มลงในดันเจี้ยน':'Your hero fell in the dungeon','หมดเวลา':"Time's up",'ตั๋วถูกใช้ไปแล้ว':'The ticket was used',
 'เสริมความแข็งแกร่งหรือเลือกธาตุที่ได้เปรียบแล้วลองใหม่':'get stronger or pick an advantaged element and try again',
 'กำลังอยู่ในดันเจี้ยน':'You are in a dungeon','ไปด่าน':'Going to stage','โหมดฟาร์ม':'farm mode','ดรอปเฉพาะด่านนี้':'Exclusive drop',
 // enhance
 'หลัก':'(main)','โอกาสสำเร็จ':'Success chance','ใช้':'Cost','มี':'have','ตั้งแต่':'From',
 'ตั้งแต่ +10 ขึ้นไป ถ้าพลาดอุปกรณ์จะ':'From +10, a failed attempt will','ขึ้นไป ถ้าพลาดอุปกรณ์จะ':'and up, a failure will','แตก':'break',
 'เว้นแต่ใช้ผ้ากันแตก':'the item unless a Protection Scroll is used','ต่ำกว่า':'Below',
 'ต่ำกว่า +10 พลาดแล้วไม่แตกและไม่ลดเลเวล':'Below +10, a failure never breaks or downgrades the item','พลาดแล้วไม่แตกและไม่ลดเลเวล':'failures never break or downgrade',
 'ใช้ผ้ากันแตก':'Use Protection Scroll','ตีบวก':'Enhance','MAX แล้ว':'MAX reached','ทรัพยากรไม่พอ':'Not enough resources','เป็น':'now',
 'พลาด':'Failed','แต่ผ้ากันแตกปกป้องไว้':'but the Protection Scroll saved it','ยัง':'still','ระดับไม่ลด':'level kept','แยกชิ้นส่วนได้หินตีบวก':'Dismantled for Enhance Stones',
 'เป็นคู่ใจแล้ว':'is now your companion',
 'ดีกว่า':'Better','ด้อยกว่า':'Worse','ช่องว่าง':'Empty slot','สวมใส่':'Equip','แยก':'Dismantle',
 'อุปกรณ์ที่สวมอยู่':'Equipped gear','ว่าง':'Empty','ตู้สุ่มอุปกรณ์':'Gear forge','ตั้งค่า':'settings',
 'ของที่อ่อนกว่าที่สวม':'weaker than equipped','สวมใส่ของดีกว่าอัตโนมัติ':'Auto-equip better gear','ขายของในคลังที่ไม่ดีกว่าที่สวม':'Sell bag items not better than equipped',
 'คลัง':'Bag','ปราบมอนเพื่อรับของดรอป หรือใช้ตู้สุ่ม':'Empty. Defeat monsters for drops or use the forge',
 'ว่างเปล่า — ปราบมอนเพื่อรับของดรอป หรือใช้ตู้สุ่ม':'Empty. Defeat monsters for drops or use the forge',
 // heroes tab, skills text
 'เท่า':'x','ถ้ามอน':'if enemy','เผาต่อเนื่อง':'Burn','ใน':'over','ปล้นทอง':'Plunder gold','ดาเมจ':'Damage',
 'ฟื้น HP':'Heal HP','ฟื้น':'Heal',
 'แตะเพื่อดูรายละเอียดและอัปเกรด':'tap for details and upgrades','ใช้ร่วมกันทั้งทีม':'shared by the whole team','จัดการ':'Manage','แตะเพื่อดูรายละเอียด':'tap for details','ยังไม่ได้ตัวละครนี้':"You don't have this hero yet",'ลองสุ่มกาชา':'try the gacha','อาชีพ':'Class',
 'เต็ม':'Max','เพิ่มดาวเพื่อขยาย':'add stars to raise the cap','พลังพื้นฐาน':'Base power','อยู่ในสนามแล้ว':'On the field','ส่งลงสนาม':'Send to field',
 'เลเวลปลดบัฟพิเศษ':'levels unlocks a bonus','เรืองแสงมากขึ้นตามเลเวล':'glows brighter with level','คูลดาวน์':'Cooldown','ปลดล็อกที่เลเวลตัวละคร':'Unlocks at hero level',
 'อัญเชิญวีรบุรุษ':'Summon Heroes','สุ่มตัวละครจาก':'Summon from','ครั้งการันตี':'pulls guarantee','สุ่มทั้งหมด':'Total pulls',
 'ได้เพชรจากการปราบบอส (บอสด่านใหม่ได้เยอะ) และมอนทั่วไปมีโอกาสดรอป':'Gems come from bosses (lots from new-stage bosses), and normal monsters can drop them',
 'ได้เพชรจากการปราบบอส':'Gems come from bosses','บอสด่านใหม่ได้เยอะ':'lots from new-stage bosses','และมอนทั่วไปมีโอกาสดรอป':'and normal monsters can drop them',
 'ส่ง':'Send','ลงสนาม':'to the field','ขายแล้วได้':'Sold for',
 'กดอีกครั้งเพื่อยืนยัน':'Tap again to confirm','ได้วิญญาณ':'gained Souls','ดวง':'',
 'ลบทั้งหมดจริง? กดอีกครั้ง':'Really delete everything? Tap again','ลบทั้งหมดจริง':'Really delete everything','กดอีกครั้ง':'tap again',
 'เริ่มเกมใหม่แล้ว':'Started a new game','เซฟแล้ว':'Saved',
 'คัดลอกโค้ดนี้เก็บไว้ แล้วนำไปวางที่':'Copy this code and paste it into','บนเครื่องหรือเบราว์เซอร์อื่นได้':'on another device or browser',
 'คัดลอก':'Copy','คัดลอกโค้ดเซฟแล้ว':'Save code copied','วางโค้ดเซฟที่ส่งออกไว้':'Paste a save code you exported.',
 'ความคืบหน้าปัจจุบันจะถูกแทนที่ทั้งหมด':'Your current progress will be fully replaced','นำเข้า':'Import',
 'แทนที่เซฟปัจจุบัน? กดอีกครั้ง':'Replace current save? Tap again','แทนที่เซฟปัจจุบัน':'Replace current save',
 'โค้ดเซฟไม่ถูกต้อง':'Invalid save code','นำเข้าเซฟเรียบร้อย':'Save imported',
 'เลเวลอัป':'level up','ดีสุด':'best','ระหว่างที่ไม่อยู่':'While you were away','นาที':'min','ได้ผลตอบแทน':'You earn','ของตอนเล่นอยู่':'of your active rate',
 'ตัว':'','วิ':'s','/วิ':'/s','ดาเมจ/วิ':'DPS',
 // battle team
 'ส่งตัวละครลงสนามได้':'Send heroes to the field:','ทีมละ':'teams of','ทุกตัวตีพร้อมกัน':'all attack together','จัดทีมได้ในแท็บตัวละคร':'set the team in the Heroes tab','สกิลของตัวที่':'skills of hero','ในทีม':'in the team',
 'อุปกรณ์ของ':'Gear of','ทีมตอนนี้':'Your team','ทีมต่อสู้':'Battle team','หน้า':'Front','กลาง':'Middle','หลัง':'Back','แตะตัวละครด้านล่าง':'tap a hero below','พลังทีม':'Team power',
 // hero classes / flying monsters
 'ค่าเริ่มต้น':'Default','พลัง':'Power','ทั้งหมด':'All','เรียง':'Sort','ไม่มีตัวละครที่ตรงกับตัวกรอง':'No heroes match the filter',
 'แท้งค์':'Tank','ประชิด':'Melee','ระยะไกล':'Ranged','ซัพพอร์ต':'Support','บัฟเฟอร์':'Buffer','ควบคุม':'Control','สาย':'Class',
 'มอนจะตีแท้งค์ก่อนเสมอ':'Monsters always hit the tank first','รับดาเมจ':'damage taken','ฟันปกติดูดเลือด':'basic attacks lifesteal',
 'อยู่แถวหลัง':'From the back row','ไม่ใช่ตัวที่โดนตี':'not the one being hit','ตีมอนบินแรงขึ้น':'flying monsters take more',
 'ฮีลเพื่อนที่เลือดน้อยสุด':'Heals the lowest-HP ally','สกิลฮีล':'heal skills','บัฟจากสกิลแรงขึ้น':'skill buffs stronger','นานขึ้น':'longer',
 'มอนตีเบาลง':'Monster deals less','และโดนแรงขึ้น':'and takes more','โดนแรงขึ้น':'takes more','สตันนานขึ้น':'stuns last longer',
 'มีมอนบิน':'Flying monsters','ตัวตีใกล้ทำดาเมจได้แค่ครึ่งเดียว':'melee heroes deal only half damage','ทีมคุณมีตัวตีไกลแล้ว':'your team has a ranged hero',
 'ทีมคุณยังไม่มีตัวตีไกล':'your team has no ranged hero','แท้งค์โดนมอนตีก่อน':'the tank is hit first','ไม่มีแท้งค์':'no tank',
 'โบนัสทีม':'Team bonus','จัด':'Field','สายไม่ซ้ำกันเพื่อรับโบนัส':'different classes for a bonus of','ไม่มีตัวตีไกล':'No ranged hero',
 'มอนบินจะโดนดาเมจแค่ครึ่งเดียว':'flying monsters take only half damage','มอนบินโดนครึ่งเดียว':'half damage to flyers',
 'ตีใกล้':'Melee reach','ตีไกล':'Ranged reach','ตีมอนบินได้เต็ม':'full damage to flyers','ตัวหน้ารับดาเมจเต็ม':'the front hero takes full damage',
 'ตัวหน้าโดนมอนตีก่อน':'the front hero is hit first','ตัวในทีมได้':'team members get','จัดทีมอัตโนมัติ':'Auto team','อยู่ในทีม':'In team','ใส่ทีม':'Put in team',
 'ออกจากทีม':'Leave team','คริ':'Crit','ทั้งทีม':'whole team','รวม':'total','จัดทีมที่แข็งที่สุดแล้ว':'Strongest team set',
};

// ---- English names for names built at runtime from data.js ----
var EN_KIND={slime:'Slime',bat:'Bat',goblin:'Goblin',skeleton:'Skeleton',ghost:'Ghost',golem:'Golem'};
var EN_MON={leafslime:'Leaf Slime',shroom:'Toxic Shroom',treant:'Elder Treant',cavebat:'Cave Bat',spider:'Crystal Spider',crysgolem:'Crystal Golem',scorpion:'Sand Scorpion',cactus:'Walking Cactus',pharaoh:'Mummy Pharaoh',imp:'Fire Imp',salamander:'Salamander',lavagolem:'Lava Golem',penguin:'Penguin Warrior',snowman:'Frost Snowman',yeti:'Yeti',skull:'Skeleton Swordsman',spirit:'Wandering Spirit',lich:'Grave Lich',voideye:'Void Eye',shade:'Void Shade',voidlord:'Void Overlord'};
var EN_ADJ=['Forest','Cave','Sand','Flame','Frost','Cursed','Void'];
var EN_ZONE=['Green Forest','Dark Cave','Desert','Volcano','Frozen Lands','Cursed Graveyard','Void Dimension'];
var EN_SWN=['Sword','Axe','Spear','Staff','Bow','Hammer','Knife','Scythe'];
var EN_GRN=['Common','Good','Rare','Epic','Legendary','Divine'];
var EN_NOUN={weapon:['Short Sword','Pocket Knife','Hand Axe','Wooden Staff','Spare Bow','Small Hammer'],helm:['Leather Cap','Iron Helm','Crown','Headband'],armor:['Padded Coat','Breastplate','Robe','Scale Mail'],boots:['Cloth Shoes','Leather Boots','Wind Boots','Iron Boots'],ring:['Copper Ring','Necklace','Charm','Jewel Ring']};
function buildCompounds(){
  // "สไลม์ป่า" = Forest Slime, "ราชาสไลม์ป่า" = Forest Slime King
  if(typeof KNAME!=='undefined'&&typeof ZONES!=='undefined'){
    for(var k in KNAME){if(!EN_KIND[k])continue;
      ZONES.forEach(function(z,i){if(!EN_ADJ[i])return;var e=EN_ADJ[i]+' '+EN_KIND[k];EN[KNAME[k]+z.adj]=e;EN['ราชา'+KNAME[k]+z.adj]=e+' King'})}
  }
  if(typeof MNAME!=='undefined')for(var mk in MNAME)if(EN_MON[mk])EN[MNAME[mk]]=EN_MON[mk];
  // stage weapons: "ดาบแห่งป่าเขียว" = Sword of the Green Forest
  if(typeof SWN!=='undefined'&&typeof ZONES!=='undefined'){
    SWN.forEach(function(w,i){ZONES.forEach(function(z,j){if(EN_SWN[i]&&EN_ZONE[j])EN[w+'แห่ง'+z.n]=EN_SWN[i]+' of the '+EN_ZONE[j]})});
  }
  // random gear: "ดาบสั้น ตำนาน" = Legendary Short Sword
  if(typeof NOUN!=='undefined'&&typeof GRN!=='undefined'){
    for(var s in NOUN)NOUN[s].forEach(function(nn,i){GRN.forEach(function(g,r){var en=EN_NOUN[s]&&EN_NOUN[s][i];if(en&&EN_GRN[r])EN[nn+' '+g]=EN_GRN[r]+' '+en})});
  }
}

// ---- translation ----
var trRe=null,trCache={},trCacheN=0;
function trInit(){
  buildCompounds();
  var keys=Object.keys(EN).sort(function(a,b){return b.length-a.length});
  trRe=new RegExp(keys.map(function(k){return k.replace(/[.*+?^${}()|[\]\\\/]/g,'\\$&')}).join('|'),'g');
}
var WORDCH=/[A-Za-z0-9]/,AFTERCH=/[A-Za-z0-9(฀-๿]/;
function trPhrases(s){
  return s.replace(trRe,function(m,off,str){
    var e=EN[m];if(!e)return e;
    var b=str.charAt(off-1),a=str.charAt(off+m.length);
    if(b&&/[A-Za-z0-9%)]/.test(b)&&WORDCH.test(e.charAt(0)))e=' '+e;
    if(a&&AFTERCH.test(a)&&/[A-Za-z0-9)']/.test(e.charAt(e.length-1)))e=e+' ';
    return e;
  });
}
// Thai -> English for one piece of text; returns s unchanged if there is no Thai in it
function tr(s){
  if(!s||!TH_RE.test(s))return s;
  if(trCache.hasOwnProperty(s))return trCache[s];
  if(!trRe)trInit();
  var out=s;
  for(var i=0;i<TPL.length;i++){TPL[i][0].lastIndex=0;out=out.replace(TPL[i][0],TPL[i][1])}
  out=trPhrases(out).replace(/  +/g,' ');
  if(++trCacheN>5000){trCache={};trCacheN=0}
  trCache[s]=out;return out;
}
function T(s){return LANG==='en'?tr(s):s}

// ---- DOM: translate text nodes and attributes as they change ----
var I18N_ATTRS=['title','placeholder'];
var i18nSrc=typeof WeakMap!=='undefined'?new WeakMap():null; // node -> {o:original,t:translated}
function i18nText(n){
  var rec=i18nSrc.get(n),cur=n.data;
  if(rec&&cur===rec.t){if(LANG!=='en'){i18nSrc.delete(n);n.data=rec.o}return}
  if(LANG!=='en'||!TH_RE.test(cur))return;
  var t=tr(cur);if(t!==cur){i18nSrc.set(n,{o:cur,t:t});n.data=t}
}
function i18nAttr(el,a){
  if(!el.getAttribute)return;
  var v=el.getAttribute(a);if(v==null)return;
  var recs=i18nSrc.get(el)||{},rec=recs[a];
  if(rec&&v===rec.t){if(LANG!=='en'){delete recs[a];el.setAttribute(a,rec.o)}return}
  if(LANG!=='en'||!TH_RE.test(v))return;
  var t=tr(v);if(t!==v){recs[a]={o:v,t:t};i18nSrc.set(el,recs);el.setAttribute(a,t)}
}
function i18nWalk(root){
  if(root.nodeType===3){i18nText(root);return}
  if(root.nodeType!==1&&root.nodeType!==9)return;
  if(root.nodeType===1){if(root.tagName==='SCRIPT'||root.tagName==='STYLE')return;I18N_ATTRS.forEach(function(a){i18nAttr(root,a)})}
  var els=root.querySelectorAll?root.querySelectorAll('[title],[placeholder]'):[];
  for(var i=0;i<els.length;i++)I18N_ATTRS.forEach(function(a){i18nAttr(els[i],a)});
  var w=document.createTreeWalker(root,4,null),n,list=[];
  while((n=w.nextNode()))list.push(n);
  list.forEach(i18nText);
}
var i18nObs=null,i18nTitle=null;
function applyLang(){
  if(typeof document==='undefined'||!document.body)return;
  document.documentElement.lang=LANG;
  if(i18nTitle===null)i18nTitle=document.title;
  document.title=T(i18nTitle);
  if(i18nObs){i18nObs.disconnect();i18nObs=null}
  i18nWalk(document.body);
  if(LANG==='en'&&typeof MutationObserver!=='undefined'){
    i18nObs=new MutationObserver(function(muts){
      for(var i=0;i<muts.length;i++){var m=muts[i];
        if(m.type==='characterData')i18nText(m.target);
        else if(m.type==='attributes')i18nAttr(m.target,m.attributeName);
        else for(var j=0;j<m.addedNodes.length;j++)i18nWalk(m.addedNodes[j]);
      }
    });
    i18nObs.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:I18N_ATTRS});
  }
  var b=document.getElementById('langBtn');if(b)b.textContent='🌐 '+(LANG==='en'?'EN':'TH');
}
function setLang(l){
  LANG=l==='en'?'en':'th';
  try{localStorage.setItem(LANG_KEY,LANG)}catch(e){}
  applyLang();
}

// ---- canvas text ----
if(typeof CanvasRenderingContext2D!=='undefined'){
  ['fillText','strokeText','measureText'].forEach(function(fn){
    var orig=CanvasRenderingContext2D.prototype[fn];
    CanvasRenderingContext2D.prototype[fn]=function(t){
      if(LANG==='en'&&typeof t==='string'){var a=[].slice.call(arguments);a[0]=tr(t);return orig.apply(this,a)}
      return orig.apply(this,arguments);
    };
  });
}

// ---- toggle button in the top bar ----
if(typeof document!=='undefined'&&document.body){
  (function(){
    var top=document.querySelector('.top');
    if(top&&!document.getElementById('langBtn')){
      var b=document.createElement('button');b.id='langBtn';b.className='chip langbtn';b.type='button';
      b.title='เปลี่ยนภาษา';b.style.cursor='pointer';b.style.font='inherit';b.style.color='inherit';
      b.addEventListener('click',function(){setLang(LANG==='en'?'th':'en')});
      top.appendChild(b);
    }
    applyLang();
  })();
}
