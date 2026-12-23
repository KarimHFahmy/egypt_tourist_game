'use strict';
// ============================================================
//  Maps of Egypt — built with the world builder API
//  (coordinates are tiles; props are placed by their top-left)
// ============================================================
(function () {
  const L = G.L = { // character looks
    jiddo: { age: 'old', skin: 'c', hair: '#e6e2da', style: 'bald', head: 'taqiya', top: '#5a4a7a', stripe: '#7d6ba3', robe: true, beard: '#f2efe8', beardStyle: 'long', mustache: '#f2efe8', brow: 1.7, nose: 'round', glasses: '#8a6a2a', sash: '#e8b64c', trim: '#e8b64c', hold: 'cane' },
    laila: { skin: 'a', head: 'hijab', scarf: '#3f6fbf', pat: 'flowers', pat2: '#dfeaff', eyes: 'big', eye: '#4a6a2f', lash: true, lips: '#c2505a', build: 'slim', top: '#e8dcc0', wear: 'coat', inner: '#3f6fbf', bottom: '#6b4a3a', glasses: '#7a3f22', bag: '#8b5a33', satchel: true, hold: 'papyrus' },
    cult: { skin: 'b', head: 'hood', scarf: '#2b1f45', top: '#2b1f45', robe: true, trim: '#8a6a2a', emblem: '#e8b64c' },
    cult2: { skin: 'c', head: 'hood', scarf: '#4a2270', build: 'slim', top: '#4a2270', robe: true, trim: '#c97ad0', emblem: '#e8b64c' },
    kamal: { skin: 'c', hair: '#15121a', style: 'slick', build: 'broad', eyes: 'narrow', brow: 1.9, nose: 'hook', scar: true, shades: true, top: '#2a2530', wear: 'jacket', inner: '#8a2a2a', trim: '#e8b64c', bottom: '#1d1a26', mustache: true, beard: '#15121a', beardStyle: 'stubble' },
    soha: { skin: 'a', hair: '#8a1f30', style: 'wavy', build: 'slim', eyes: 'big', eye: '#7a3aa0', lash: true, lips: '#a81f3a', brow: 1, top: '#3a1d5a', wear: 'coat', inner: '#e0c8f0', bottom: '#1d1a26', cape: '#2a1445', trim: '#e8b64c', emblem: '#e8b64c', earring: true },
    sohaGood: { skin: 'a', hair: '#8a1f30', style: 'wavy', build: 'slim', eyes: 'big', eye: '#7a3aa0', lash: true, lips: '#c2505a', brow: 1, top: '#e8dcc0', wear: 'jacket', inner: '#2fa08a', bottom: '#3a5068', earring: true },
    azzam: { skin: 'b', hair: '#23202a', style: 'slick', build: 'tall', eyes: 'narrow', eye: '#8a3a6a', brow: 1.7, nose: 'long', temples: '#c9c9cf', top: '#1d1a26', wear: 'suit', tie: '#7a1a2a', bottom: '#1d1a26', beard: '#3a3640', beardStyle: 'goatee', mustache: '#3a3640', stache: 'thin', cape: '#3a1236', trim: '#e8b64c', hold: 'staff' },
    cafe: { skin: 'c', hair: '#222222', style: 'bald', build: 'stout', nose: 'round', brow: 1.7, top: '#f4f1e6', stripe: '#d6cbb0', robe: true, mustache: true, stache: 'curl', sash: '#7a4a2a', hold: 'tray' },
    vendor: { skin: 'd', head: 'turban', turban: '#e9dcc0', nose: 'long', brow: 1.5, top: '#7a5a3a', stripe: '#96744e', robe: true, mustache: true, beard: '#2a2220', beardStyle: 'stubble', vest: '#4a6a5a' },
    tarboush: { age: 'old', skin: 'b', head: 'tarboush', hair: '#cccccc', nose: 'long', top: '#3a3a4a', wear: 'suit', tie: '#a8392b', bottom: '#3a3a4a', mustache: '#e6e6e6', stache: 'curl', glasses: '#8a6a2a', hold: 'cane' },
    kid: { age: 'kid', skin: 'b', hair: '#2a1a12', style: 'curly', blush: true, top: '#f2c230', stripe: '#d9402f', bottom: '#3a6ea5', shoes: '#f4f4f0' },
    kid2: { age: 'kid', skin: 'c', hair: '#1a1008', style: 'braids', blush: true, lash: true, top: '#e84a7f', bottom: '#5a3a7a', skirt: '#e84a7f', tieCol: '#f2c230' },
    tourist: { skin: 'a', hair: '#f2d06b', style: 'long', head: 'cap', cap: '#ffffff', eyes: 'big', eye: '#3a7ab0', lash: true, lips: '#e0607a', blush: true, top: '#ff7eb6', bottom: '#e8dcc0', bag: '#4a8fc4', hold: 'phone' },
    tourist2: { skin: 'a', hair: '#c96a3a', style: 'short', head: 'cap', cap: '#2fa08a', build: 'stout', nose: 'round', eye: '#4a8a5a', blush: true, top: '#f4f4f0', wear: 'shirt', bottom: '#6b8a5a', glasses: true, camera: true },
    fisher: { age: 'old', skin: 'd', head: 'cap', cap: '#2c4fa8', hair: '#8a8580', nose: 'round', top: '#5a8ac0', stripe: '#e8f0f8', bottom: '#3a3a3a', beard: '#a39d96', hold: 'rod' },
    driver: { skin: 'c', hair: '#222222', style: 'side', build: 'broad', nose: 'long', brow: 1.6, top: '#7a8a9a', wear: 'shirt', bottom: '#3a3a4a', mustache: true, beard: '#222222', beardStyle: 'stubble' },
    umm: { skin: 'c', head: 'hijab', scarf: '#9b2a6a', pat: 'dots', build: 'stout', lash: true, lips: '#a8404a', top: '#2a4a6a', robe: true, trim: '#c9a24a', hold: 'basket' },
    umm2: { age: 'old', skin: 'b', head: 'hijab', scarf: '#e8853c', pat: 'flowers', pat2: '#fff0c8', build: 'broad', lips: '#a8504a', top: '#3a5a3a', robe: true, trim: '#e8b64c' },
    siwan: { skin: 'c', head: 'emma', build: 'slim', nose: 'long', top: '#e8e0d0', robe: true, trim: '#a8392b', beard: '#444444', beardStyle: 'long' },
    siwanW: { skin: 'b', head: 'niqab', scarf: '#2c4fa8', pat: 'checks', pat2: '#8fb0f0', eyes: 'big', lash: true, top: '#2c4fa8', robe: true, trim: '#e8b64c' },
    saidi: { skin: 'd', head: 'emma', build: 'broad', nose: 'hook', brow: 1.7, top: '#6b5a4a', stripe: '#83705c', robe: true, mustache: true, stache: 'curl', hold: 'cane' },
    saidi2: { age: 'old', skin: 'd', head: 'emma', nose: 'long', top: '#3a4a5a', robe: true, trim: '#8fa3b5', hair: '#bdb8b0', mustache: '#d9d5cd', beard: '#d9d5cd' },
    nubianM: { skin: 'e', head: 'emma', build: 'slim', nose: 'round', top: '#f4f4f0', robe: true, trim: '#2f7fd0', mustache: true },
    nubianW: { age: 'old', skin: 'e', head: 'hijab', scarf: '#f2c230', pat: 'checks', pat2: '#c0392b', build: 'broad', lips: '#a0404a', top: '#1d1a26', robe: true, trim: '#f2c230', earring: true },
    bedouin: { age: 'old', skin: 'd', head: 'shemagh', scarf: '#c0392b', nose: 'hook', brow: 1.8, top: '#e8e0d0', vest: '#5a4636', robe: true, hair: '#4a4540', beard: '#5a544e', beardStyle: 'long', mustache: '#5a544e', hold: 'cane' },
    monk: { skin: 'b', head: 'hood', open: true, scarf: '#17141c', top: '#17141c', robe: true, beard: '#6a625a', beardStyle: 'long', mustache: '#6a625a', nose: 'long', build: 'slim', hold: 'book' },
    diver: { skin: 'c', hair: '#3a2a1a', style: 'side', build: 'broad', top: '#2a3a5a', stripe: '#3fc1b0', bottom: '#2a3a5a', beard: '#2a1e16', beardStyle: 'stubble', glasses: '#3fc1b0' },
    police: { skin: 'c', head: 'cap', cap: '#1d1a26', badge: '#e8b64c', build: 'broad', brow: 1.6, top: '#f4f4f0', wear: 'shirt', trim: '#e8b64c', bottom: '#1d1a26', mustache: true },
    suit: { skin: 'b', hair: '#222222', style: 'side', build: 'slim', nose: 'long', top: '#3a4a6a', wear: 'suit', tie: '#2fa08a', bottom: '#3a4a6a', glasses: true, hold: 'phone' },
    robber: { skin: 'd', head: 'turban', turban: '#7a6a5a', build: 'slim', eyes: 'narrow', nose: 'hook', scar: true, brow: 1.7, top: '#5a4a3a', stripe: '#44372b', robe: true, beard: '#2a2a2a', beardStyle: 'stubble', mustache: '#2a2a2a', bag: '#6b4a2f', satchel: true },
    hypatia: { skin: 'a', hair: '#4a3420', style: 'bun', head: 'laurel', build: 'slim', eyes: 'big', eye: '#3a6a9a', lash: true, lips: '#c2606a', tieCol: '#e8b64c', top: '#eef4ff', robe: true, outline: '#4a7ab0', sash: '#e8b64c', trim: '#e8b64c', earring: true, hold: 'papyrus' },
    guide: { skin: 'c', hair: '#222222', style: 'curly', nose: 'round', top: '#e8b64c', wear: 'shirt', bottom: '#3a3a4a', bag: '#6b4226', glasses: true, camera: true },
  };
  const say = (who, ...t) => t.map(x => [who, x]);
  const M = G.maps = {};
  const seal = i => G.state.seals.includes(i);
  const f = k => G.flag(k);

  // ======================================================== HOME
  M.home = {
    name: 'بازار الحاج حسن', sub: 'خان الخليلي — القاهرة', w: 12, h: 10, base: 'wood', music: 'cairo', region: 'cairo', light: 'warm', bg: '#1a1008',
    onEnter: 'homeEnter',
    build(B) {
      B.rect(0, 0, 12, 2, 'I'); B.rect(0, 2, 1, 7, 'I'); B.rect(11, 2, 1, 7, 'I'); B.rect(0, 9, 12, 1, 'x');
      B.set(5, 8, 'M'); B.set(6, 8, 'M');
      B.prop('shelf', 1, 0, { seed: 1 }).prop('shelf', 3, 0, { seed: 3 }).prop('statuette', 6, 0).prop('shelf', 8, 0, { seed: 2 });
      B.prop('rug', 4, 5).prop('counter', 4, 3).prop('table', 1, 6).prop('plant', 10, 5).prop('bed', 10, 2);
      B.npc({ id: 'jiddo', x: 5, y: 2, look: L.jiddo, talk: 'jiddo' });
      B.npc({ id: 'meshmesh', x: 8, y: 5, sprite: 'sleepcat', talk: 'catSleep', if: () => !f('cat') });
      B.warp(5, 8, 'cairo', 11, 15, 0); B.warp(6, 8, 'cairo', 11, 15, 0);
      B.hot(1, 1, say('', 'رفوف مليانة فوانيس نحاس وبرديات وتماثيل صغيرة.')); B.hot(3, 1, say('', 'تماثيل باستت وحورس.. وكتاب قديم اسمه "الأختام السبعة".'));
      B.hot(6, 1, say('', 'تمثال القطة باستت. جدو بيقول إنه عمره ٣٠٠٠ سنة.. ومحدش مصدقه.'));
    },
  };

  // ======================================================== CAIRO
  M.cairo = {
    name: 'القاهرة', sub: 'شارع المعز وخان الخليلي', w: 40, h: 34, base: 'sidewalk', music: 'cairo', region: 'cairo', enc: 'cairo',
    light: 'warm', ambient: 'dust', clouds: true, birds: true, arrive: { x: 33, y: 30, dir: 1 },
    build(B) {
      B.rect(17, 0, 6, 34, 'o');
      B.rect(0, 0, 16, 10, ','); B.rect(2, 2, 5, 3, 'g'); B.rect(9, 1, 5, 3, 'g'); B.rect(2, 6, 8, 2, 'g'); B.rect(12, 7, 3, 2, 'f');
      B.rect(0, 10, 16, 1, '%'); B.set(7, 10, '_'); B.set(8, 10, '_');
      B.rect(24, 10, 16, 3, 'o'); B.rect(29, 11, 3, 1, 'c');
      B.rect(0, 21, 13, 13, 'o'); B.rect(1, 22, 4, 4, 'a'); B.rect(6, 26, 5, 3, 'a'); B.rect(1, 29, 3, 4, 'a'); B.rect(8, 31, 4, 2, 'a');
      // buildings
      B.prop('house', 1, 11, { seed: 1 }).prop('house', 4, 11, { seed: 2, sign: '#2c4fa8' }).prop('house', 10, 11, { seed: 3, color: '#c99466', sign: '#7a1a2a' }).prop('house', 13, 11, { seed: 4 });
      B.prop('house', 1, 17, { seed: 5 }).prop('house', 4, 17, { seed: 6 }).prop('tower_block', 8, 16, { seed: 7 }).prop('house', 12, 17, { seed: 8, color: '#e3c79a' });
      B.prop('house', 0, 21, { seed: 9, door: false, color: '#b9875e' }).prop('house', 9, 21, { seed: 10, door: false });
      B.prop('mosque', 32, 0, { style: 'azhar' }); B.lore(31, 5, 'azhar');
      for (const x of [24, 26, 28, 30, 32, 34, 36, 38]) B.prop('stall', x, 8, { goods: ['lamps', 'spice', 'cloth', 'papyrus'][x % 4], color: ['#c0392b', '#1f7a5a', '#2c4fa8', '#8e3b6e'][(x / 2) % 4] });
      for (const x of [24, 27, 30, 33, 36]) B.prop('stall', x, 13, { goods: ['papyrus', 'spice', 'lamps', 'cloth', 'spice'][(x - 24) / 3], color: ['#e8853c', '#c0392b', '#1f7a5a', '#2c4fa8', '#8e3b6e'][(x - 24) / 3] });
      B.prop('ahwa', 25, 17).prop('kiosk', 25, 22).prop('cart', 13, 22).prop('microbus', 32, 27).prop('tuktuk', 26, 30);
      B.prop('babzuweila', 17, 23);
      B.prop('altar', 19, 30, { seal: 0, if: () => !seal(0) }).prop('altar', 19, 30, { empty: true, if: () => seal(0) });
      for (const y of [1, 7, 15]) B.prop('fanous', 16, y);
      for (const y of [1, 6, 15, 20]) B.prop('fanous', 23, y);
      B.prop('tree', 11, 4).prop('palm', 14, 0).prop('palm', 0, 3).prop('palm', 38, 18).prop('tree', 36, 16).prop('bench', 3, 8).prop('palm', 28, 31).prop('palm', 14, 30);
      B.lore(23, 11, 'khan').lore(16, 11, 'muizz').lore(16, 26, 'zuweila').lore(24, 20, 'fishawy').lore(24, 30, 'parade');
      // npcs
      B.npc({ id: 'oldman', x: 8, y: 15, look: L.tarboush, move: 'look', talk: 'oldman' });
      B.npc({ id: 'kid1', x: 20, y: 5, look: L.kid, move: 'wander', talk: 'kid1' });
      B.npc({ id: 'tourist', x: 31, y: 11, look: L.tourist, move: 'wander', talk: 'tourist' });
      B.npc({ id: 'umm', x: 3, y: 15, look: L.umm, move: 'wander', talk: say('أم حمادة', 'شفت حمادة ابني؟ نزل يلعب كورة في جنينة الأزهر ومارجعش.. الدنيا ضلمت فجأة الصبح وقلبي اتقبض.') });
      B.npc({ id: 'saber', x: 29, y: 19, look: L.cafe, talk: 'saber' });
      B.npc({ id: 'hasanein', x: 15, y: 23, look: L.vendor, dir: 2, talk: 'shopFoul' });
      B.npc({ id: 'kioskman', x: 27, y: 23, look: L.driver, dir: 2, talk: 'shopKiosk' });
      B.npc({ id: 'ramadan', x: 35, y: 28, look: L.driver, dir: 2, talk: 'driver' });
      B.npc({ id: 'kid2', x: 34, y: 16, look: L.kid2, move: 'wander', talk: say('سلمى', 'أنا شفت قطتك بتتكلم! ماتنكرش!', 'ماما بتقول القطط بتشوف العفاريت.. عشان كده بتبص في الفراغ كده فجأة.') });
      B.npc({ id: 't1', x: 18, y: 17, look: L.cult, dir: 1, range: 4, trainer: { flag: 't_cai1', name: 'تابع الكسوف', team: [['ifrit', 4]], money: 60, before: say('تابع الكسوف', 'إنت يا ولا! معاك ريحة الختم.. الدكتور عزّام عايزه!'), after: say('تابع الكسوف', 'ماشي.. المرة الجاية مش هتعدي بسهولة كده. الكسوف جاي جاي!') } });
      B.npc({ id: 't2', x: 6, y: 24, look: L.cult2, dir: 3, range: 4, trainer: { flag: 't_cai2', name: 'تابعة الكسوف', team: [['blackcat', 4], ['ifrit', 5]], money: 80, before: say('تابعة الكسوف', 'الحواري دي بتاعتنا دلوقتي. العفاريت بتسمع كلامنا!'), after: say('تابعة الكسوف', 'إزاي؟! إنت بتتكلم مع القطة دي وهي بترد عليك؟') } });
      B.npc({ id: 't3', x: 22, y: 20, look: L.cult, dir: 2, range: 5, trainer: { flag: 't_cai3', name: 'تابع الكسوف', team: [['tramGhost', 5], ['abuRigl', 5]], money: 90, before: say('تابع الكسوف', 'باب زويلة مقفول! الختم بتاعنا!'), after: say('تابع الكسوف', 'روح.. روح.. العفريت اللي جوة هيبلعك.') } });
      B.npc({ id: 'zboss', x: 19, y: 26, sprite: 'spirit', spirit: 'zuweilaIfrit', scale: .42, if: () => !f('boss1'), talk: 'boss1' });
      B.npc({ id: 'zblock', x: 20, y: 26, sprite: 'none', if: () => !f('boss1'), talk: 'boss1' });
      B.npc({ id: 'laila', x: 21, y: 30, look: L.laila, dir: 2, if: () => f('boss1') && !f('giza_done'), talk: 'lailaCairo' });
      B.trig(19, 27, 2, 1, 'boss1', { if: () => !f('boss1') });
      B.warp(11, 14, 'home', 5, 7, 1);
    },
  };

  // ======================================================== GIZA
  M.giza = {
    name: 'الجيزة', sub: 'هضبة الأهرامات', w: 46, h: 36, base: 'sand', music: 'desert', region: 'giza', enc: 'giza',
    light: 'warm', ambient: 'sand', clouds: true, birds: true, arrive: { x: 19, y: 29, dir: 0 },
    build(B) {
      B.rect(38, 0, 8, 20, ':'); B.rect(0, 12, 3, 9, ':');
      B.rect(0, 21, 46, 1, '_'); B.rect(0, 22, 46, 1, 'h'); B.rect(0, 23, 46, 1, '='); B.rect(0, 24, 46, 1, '_'); B.rect(25, 22, 2, 2, 'z');
      B.rect(28, 25, 18, 11, 'q'); B.rect(29, 31, 16, 3, 'n');
      B.rect(3, 13, 8, 3, ';'); B.rect(38, 8, 6, 6, ';'); B.rect(14, 13, 6, 3, ';'); B.rect(11, 27, 6, 4, ';'); B.rect(22, 30, 5, 4, ';');
      B.prop('pyramidL', 3, 2, { door: true }).prop('pyramidM', 18, 1, { cap: true }).prop('pyramidS', 31, 4).prop('pyramidS', 33, 8, { lit: '#e2bd7a', dark: '#b08248' });
      B.prop('sphinx', 22, 13).prop('gem', 31, 25);
      B.prop('camel', 4, 17).prop('camel', 9, 17).prop('horse', 13, 18);
      B.prop('house', 1, 26, { color: '#d7a184' }).prop('house', 5, 26, { color: '#e3c79a' }).prop('house', 1, 31, { color: '#c99466' }).prop('ahwa', 5, 31).prop('kiosk', 10, 32);
      B.prop('microbus', 18, 26).prop('palm', 0, 19).prop('palm', 21, 30).prop('palm', 26, 26).prop('palm', 17, 33).prop('palm', 27, 33);
      B.lore(16, 11, 'pyramids').lore(30, 17, 'sphinx').lore(30, 29, 'gem');
      B.hot(28, 15, 'sphinx'); B.hot(28, 16, 'sphinx');
      B.hot(36, 28, 'gemInside'); B.hot(37, 28, 'gemInside');
      B.warp(9, 9, 'pyramid', 10, 16, 1, { locked: () => !f('riddle') || !f('kamal1'), lockedMsg: 'pyrLocked' });
      B.npc({ id: 'gomaa', x: 7, y: 18, look: L.saidi, talk: 'gomaa' });
      B.npc({ id: 'guide', x: 35, y: 30, look: L.guide, move: 'look', talk: 'guideGem' });
      B.npc({ id: 'tour2', x: 30, y: 20, look: L.tourist2, move: 'wander', talk: say('سايح', 'Wow! أهرامات! Amazing!.. إنت عارف هي اتبنت إزاي؟', 'أنا كنت فاكر الفضائيين اللي بنوها.. بس المرشد قال إن العمال المصريين كانوا بياخدوا مرتب وبياكلوا عيش وبصل وكانوا ساكنين في قرية جنب الهرم! لقوا مقابرهم كمان.') });
      B.npc({ id: 'police', x: 16, y: 20, look: L.police, dir: 0, talk: say('عسكري السياحة', 'أهلاً يا كابتن. الهضبة فيها حاجات غريبة النهارده من ساعة الكسوف.. خد بالك من نفسك.', 'وبلاش تشتري من اللي بيقولك "خد صورة ببلاش".. مافيش حاجة ببلاش يا حبيبي.') });
      B.npc({ id: 'papyrusKid', x: 25, y: 20, look: L.kid, move: 'look', talk: say('بتاع البردي', 'بردي أصلي يا باشا! بعشرة جنيه بس!', '...ماشي ماشي، هو ورق موز. بس الرسمة حلوة!') });
      B.npc({ id: 'cafeG', x: 9, y: 33, look: L.cafe, talk: 'saber' });
      B.npc({ id: 'kioskG', x: 12, y: 34, look: L.vendor, dir: 2, talk: 'shopKiosk' });
      B.npc({ id: 'driverG', x: 21, y: 27, look: L.driver, dir: 2, talk: 'driver' });
      B.npc({ id: 'kamal1', x: 9, y: 10, look: L.kamal, dir: 0, if: () => f('riddle') && !f('kamal1'), trainer: { flag: 'kamal1', noSight: true, name: 'كمال الضبع', bossMusic: true, team: [['scorpion', 9], ['mummy', 10]], money: 300,
        before: say('كمال الضبع', 'أهلاً بالشاطر.. أنا كمال، الدراع اليمين للدكتور عزّام.', 'أبو الهول فتحلك؟ ماشي. بس مش هتدخل الهرم غير على جثة عقربي الدهبي!'),
        after: say('كمال الضبع', 'بس.. بس كده؟! خلاص، ادخل. بس الكاهن اللي جوة صاحي من ٤٥٠٠ سنة وجعان!', 'وعلى فكرة.. الكسوف الكبير جاي. عزّام هيلم الأختام كلها.') } });
      B.npc({ id: 'tg1', x: 20, y: 10, look: L.cult, dir: 2, range: 4, trainer: { flag: 't_giz1', name: 'تابع الكسوف', team: [['scorpion', 7], ['ghostCamel', 7]], money: 110, before: say('تابع الكسوف', 'الهرم ده بتاع الدكتور عزّام دلوقتي!'), after: say('تابع الكسوف', 'هرمي.. قصدي هرمه.. قصدي.. خلاص.') } });
      B.npc({ id: 'tg2', x: 36, y: 15, look: L.cult2, dir: 0, range: 4, trainer: { flag: 't_giz2', name: 'تابعة الكسوف', team: [['mummy', 8]], money: 110, before: say('تابعة الكسوف', 'المومياوات دي بتسمع كلامي!'), after: say('تابعة الكسوف', 'المومياء بتاعتي اتكسفت.. حرفياً.') } });
      B.npc({ id: 'robber', x: 13, y: 14, look: L.robber, dir: 3, range: 4, trainer: { flag: 't_giz3', name: 'حرامي آثار', team: [['ghostCamel', 7], ['scorpion', 8]], money: 150, before: say('حرامي آثار', 'شوف يا حبيبي.. أنا مش حرامي. أنا "جامع تحف مستقل".'), after: say('حرامي آثار', 'خلاص يا عم! هسلّم نفسي لعسكري السياحة.. الآثار دي بتاعة كل المصريين.') } });
    },
  };

  // ======================================================== PYRAMID (inside)
  M.pyramid = {
    name: 'جوة الهرم الأكبر', sub: 'البهو الكبير', w: 22, h: 18, base: 'wall', music: 'tomb', region: 'tomb', enc: 'pyramid', encAll: true,
    dark: .93, ambient: 'embers', bg: '#07040d',
    build(B) {
      B.rect(10, 11, 2, 7, 'F'); B.rect(3, 12, 6, 4, 'F'); B.set(9, 13, 'F');
      B.rect(10, 4, 2, 7, 'e'); B.rect(4, 1, 14, 3, 'F');
      B.rect(12, 7, 6, 1, 'F'); B.rect(16, 7, 2, 6, 'F'); B.rect(14, 12, 5, 3, 'F');
      B.rect(4, 0, 14, 1, 'H');
      B.prop('torch', 9, 11).prop('torch', 12, 11).prop('torch', 3, 10).prop('torch', 8, 10).prop('torch', 13, 5).prop('torch', 19, 11);
      B.prop('sarcophagus', 6, 1).prop('altar', 14, 0, { seal: 1, if: () => !seal(1) }).prop('altar', 14, 0, { empty: true, if: () => seal(1) });
      B.npc({ id: 'pboss', x: 11, y: 2, sprite: 'spirit', spirit: 'priest', scale: .4, glow: 30, if: () => !f('boss2'), talk: 'boss2' });
      B.trig(4, 3, 14, 1, 'boss2', { if: () => !f('boss2') });
      B.npc({ id: 'it1', x: 4, y: 13, sprite: 'item', glow: 20, if: () => !f('it_pyr1'), talk: () => G.S.pickup('it_pyr1', 'koshari') });
      B.npc({ id: 'it2', x: 17, y: 13, sprite: 'item', glow: 20, if: () => !f('it_pyr2'), talk: () => G.S.pickup('it_pyr2', 'erk', 2) });
      B.warp(10, 17, 'giza', 9, 10, 0, { banner: true }); B.warp(11, 17, 'giza', 9, 10, 0, { banner: true });
      B.hot(10, 0, say('', 'نقوش على الحيطة: "خوفو".. وتحتها رسمة سبع أختام حوالين تعبان مربوط.'));
    },
  };

  // ======================================================== ALEXANDRIA
  M.alex = {
    name: 'إسكندرية', sub: 'عروس البحر المتوسط', w: 46, h: 32, base: 'sidewalk', music: 'sea', region: 'alex', enc: 'alex',
    light: 'sea', ambient: 'sea', clouds: true, birds: true, arrive: { x: 39, y: 29, dir: 1 },
    build(B) {
      B.rect(0, 0, 46, 10, 'S');
      B.rect(1, 1, 13, 10, 'p'); B.rect(0, 10, 14, 1, 'K'); B.set(7, 10, 'p');
      B.rect(14, 6, 20, 4, 'b'); B.rect(15, 7, 6, 2, 'u'); B.rect(24, 6, 6, 2, 'u'); B.rect(28, 8, 4, 2, 'u');
      B.rect(14, 10, 32, 1, 'K'); B.set(22, 10, 'e');
      B.rect(0, 13, 46, 1, 'h'); B.rect(0, 14, 46, 1, '='); B.rect(0, 15, 46, 1, 'l'); B.rect(24, 13, 2, 3, 'z');
      B.rect(1, 24, 12, 7, ','); B.rect(2, 25, 5, 3, 'g'); B.rect(7, 27, 5, 3, 'g'); B.rect(1, 31, 12, 1, '%');
      B.prop('qaitbay', 3, 1).prop('biblio', 33, 17);
      B.prop('altar', 9, 7, { seal: 2, if: () => !seal(2) }).prop('altar', 9, 7, { empty: true, if: () => seal(2) });
      for (const [x, c] of [[1, '#e8d3b0'], [4, '#c9a483'], [7, '#d9c0a0'], [14, '#e3c79a'], [17, '#c99466'], [20, '#d8b890'], [27, '#e8d3b0'], [30, '#c9a483']]) B.prop('tower_block', x, 17, { color: c, seed: x });
      B.prop('tram', 4, 14).prop('tram', 32, 14, { color: '#3d8fe0' });
      B.prop('umbrella', 17, 6, { color: '#e74c3c' }).prop('umbrella', 26, 8, { color: '#2c4fa8' }).prop('umbrella', 31, 6, { color: '#f2c230' });
      B.prop('lamp', 18, 10).prop('lamp', 29, 10).prop('lamp', 39, 10);
      B.prop('felucca', 20, 1, { flag: true }).prop('felucca', 37, 3).prop('felucca', 30, 0);
      B.prop('ahwa', 16, 24).prop('kiosk', 24, 24).prop('microbus', 38, 27).prop('palm', 14, 26).prop('palm', 28, 25).prop('palm', 34, 25).prop('tree', 10, 22);
      B.lore(12, 7, 'qaitbay').lore(32, 21, 'biblio').lore(14, 11, 'corniche');
      B.npc({ id: 'guardA', x: 7, y: 10, look: L.police, dir: 0, if: () => !f('hypatia'), talk: say('عسكري', 'ممنوع الدخول للقلعة النهارده يا ابني. في حاجة بتطلع من البحر وبتغرّق المراكب.', 'لو عايز تعدي.. روح المكتبة الأول، الناس بتقول في "ست غريبة" هناك تعرف كل حاجة.') });
      B.npc({ id: 'fisher', x: 2, y: 8, look: L.fisher, dir: 1, talk: 'fisher' });
      B.npc({ id: 'hypatia', x: 38, y: 21, look: L.hypatia, dir: 0, glow: 30, talk: 'hypatia' });
      B.npc({ id: 'corn', x: 26, y: 11, look: L.vendor, dir: 0, talk: say('بتاع الدرة', 'درة مشوي! درة مشوي على البحر!', 'زمان كانت الدرة بقرش صاغ.. دلوقتي بقت بعشرين جنيه. بس الهوا هو هو، ببلاش.') });
      B.npc({ id: 'kidA', x: 24, y: 20, look: L.kid, move: 'wander', talk: say('أحمد', 'الترام الأصفر ده أقدم من جدي وجد جدي! بيقولوا إنه من سنة ١٨٦٠.', 'أنا بحب أركبه لحد المنشية وأتفرج على البحر من الشباك.') });
      B.npc({ id: 'auntie', x: 36, y: 12, look: L.umm2, move: 'wander', talk: say('طنط سعاد', 'يا حبيبي الواد ده وشه نور! انت مش من إسكندرية صح؟ باين عليك قاهري.', 'لما تزهق من زحمة مصر، تعالى هنا.. الهوا بتاعنا يرد الروح. وكُل سمك في بحري!') });
      B.npc({ id: 'cafeA', x: 20, y: 25, look: L.cafe, talk: 'saber' });
      B.npc({ id: 'kioskA', x: 26, y: 25, look: L.driver, dir: 2, talk: 'shopKiosk' });
      B.npc({ id: 'driverA', x: 41, y: 28, look: L.driver, dir: 2, talk: 'driver' });
      B.npc({ id: 'soha1', x: 5, y: 8, look: L.soha, dir: 0, if: () => !f('boss3'), talk: 'boss3', trainer: { flag: 'soha1', noSight: true, name: 'سُهى', bossMusic: true, team: [['seaSpirit', 12], ['gull', 12], ['tramGhost', 13]], money: 400,
        before: say('سُهى', 'إنت بقى اللي بهدلت كمال؟ ظريف.', 'أنا سُهى. وعروس البحر دي بتسمع كلامي أنا. ابعد عن الفنار!'),
        after: say('سُهى', '...مستحيل.', 'ماشي. اتفضل قابل العروس بنفسك!'), onWin: 'boss3' } });
      B.npc({ id: 'ta1', x: 30, y: 12, look: L.cult, dir: 2, range: 5, trainer: { flag: 't_alx1', name: 'تابع الكسوف', team: [['seaSpirit', 11], ['gull', 11]], money: 140, before: say('تابع الكسوف', 'الكورنيش ده بتاعنا النهارده!'), after: say('تابع الكسوف', 'الهوا هنا حلو بصراحة.. يمكن أسيب الجماعة وأفتح محل فيشار.') } });
      B.npc({ id: 'ta2', x: 9, y: 24, look: L.cult2, dir: 0, range: 4, trainer: { flag: 't_alx2', name: 'تابعة الكسوف', team: [['gull', 11], ['tramGhost', 12]], money: 140, before: say('تابعة الكسوف', 'الجنينة دي مسكونة!'), after: say('تابعة الكسوف', 'طب على الأقل الزرع جميل.') } });
      B.npc({ id: 'ta3', x: 25, y: 7, look: L.cult, dir: 2, range: 4, trainer: { flag: 't_alx3', name: 'تابع الكسوف', team: [['seaSpirit', 12]], money: 140, before: say('تابع الكسوف', 'إنت داخل البلاج بالجزمة؟!'), after: say('تابع الكسوف', 'أنا كمان كنت داخل بالجزمة.. اتعادلنا.') } });
      B.trig(7, 9, 1, 1, () => G.flag('qaitbay_seen') ? null : G.S.lines(say('مشمش', 'البحر مش طبيعي النهارده.. شامم ريحة سحر.')).then(() => G.flag('qaitbay_seen', true)));
    },
  };

  // ======================================================== SIWA
  M.siwa = {
    name: 'واحة سيوة', sub: 'الصحرا الغربية', w: 42, h: 34, base: 'sand', music: 'desert', region: 'siwa', enc: 'siwa',
    light: 'warm', ambient: 'sand', clouds: false, birds: true, arrive: { x: 18, y: 26, dir: 1 },
    build(B) {
      B.rect(10, 0, 22, 17, 'm'); B.rect(34, 0, 8, 20, ':'); B.rect(0, 0, 9, 9, ',');
      B.rect(35, 10, 6, 5, ';'); B.rect(2, 10, 6, 4, ';'); B.rect(7, 23, 7, 3, ';'); B.rect(24, 23, 6, 3, ';');
      B.rect(0, 27, 42, 7, 's'); B.rect(4, 29, 12, 4, 'r'); B.rect(22, 30, 16, 4, 'r');
      B.prop('shali', 15, 2).prop('oracle', 2, 17).prop('spring', 29, 19);
      B.prop('house', 11, 10, { color: '#c9a070', seed: 11, mud: true }).prop('house', 25, 10, { color: '#c49565', seed: 12, mud: true }).prop('house', 28, 10, { color: '#d0a878', seed: 13, mud: true });
      B.prop('ahwa', 22, 14).prop('kiosk', 12, 15).prop('microbus', 17, 24);
      for (const [x, y] of [[1, 0], [3, 2], [5, 0], [7, 2], [0, 5], [2, 5], [4, 6], [6, 5], [8, 6], [1, 8], [27, 17], [33, 17], [10, 18], [14, 20], [26, 20], [20, 19], [8, 15]]) B.prop('palm', x, y);
      B.prop('rockb', 36, 16, { color: '#d4a272' }).prop('rockb', 39, 21, { color: '#c49565' });
      B.prop('altar', 38, 2, { seal: 3, if: () => !seal(3) }).prop('altar', 38, 2, { empty: true, if: () => seal(3) });
      B.lore(14, 8, 'shali').lore(8, 21, 'oracle').lore(28, 22, 'cleopatra');
      B.hot(4, 21, 'oracle'); B.hot(5, 21, 'oracle');
      B.hot(30, 22, say('', 'المية صافية ودافية.. وفي فقاقيع طالعة من تحت. عين كليوباترا.'));
      B.npc({ id: 'amin', x: 20, y: 9, look: L.siwan, talk: 'amin' });
      B.npc({ id: 'siwanW', x: 26, y: 17, look: L.siwanW, move: 'wander', talk: say('ست سيوية', 'أهلاً بيك في سيوة. هنا بنتكلم سيوي — لغة أمازيغية قديمة جداً.', 'العباية الزرقا دي اسمها "تَرفوتِت". كل ست هنا بتلبسها.') });
      B.npc({ id: 'dates', x: 12, y: 18, look: L.kid, move: 'look', talk: say('بياع البلح', 'بلح سيوي! أحلى بلح في الدنيا! عندنا أكتر من ٣٠٠ ألف نخلة!', 'وزيت الزيتون بتاعنا كمان.. جرّب وادعيلي.') });
      B.npc({ id: 'cafeS', x: 26, y: 15, look: L.siwan, talk: 'saber' });
      B.npc({ id: 'kioskS', x: 14, y: 16, look: L.vendor, dir: 2, talk: 'shopKiosk' });
      B.npc({ id: 'driverS', x: 20, y: 25, look: L.driver, dir: 2, talk: 'driver' });
      B.npc({ id: 'kamal2', x: 5, y: 23, look: L.kamal, dir: 0, if: () => !f('kamal2'), trainer: { flag: 'kamal2', noSight: true, name: 'كمال الضبع', bossMusic: true, team: [['sandSoldier', 16], ['mirage', 16], ['fennec', 17]], money: 500,
        before: say('كمال الضبع', 'تاني؟! إنت بتتبعني ولا إيه؟', 'الوحي ده هيقول لعزّام فين الختم. ومحدش هيسمعه غيري!'),
        after: say('كمال الضبع', 'الرمل ده بيكرهني.. والشمس كمان.', 'خلاص. اسأل الوحي. بس متصدقش كل اللي يقوله.') } });
      B.npc({ id: 'ts1', x: 36, y: 12, look: L.cult, dir: 2, range: 4, trainer: { flag: 't_siw1', name: 'تابع الكسوف', team: [['sandSoldier', 15], ['mirage', 15]], money: 180, before: say('تابع الكسوف', 'الجيش الضايع صاحي.. وإحنا قادته!'), after: say('تابع الكسوف', 'قادته اللي اتهزموا.. ماشي.') } });
      B.npc({ id: 'ts2', x: 6, y: 13, look: L.cult2, dir: 0, range: 4, trainer: { flag: 't_siw2', name: 'تابعة الكسوف', team: [['fennec', 15], ['scorpion', 15]], money: 180, before: say('تابعة الكسوف', 'الفنك ده لطيف.. بس بيعض!'), after: say('تابعة الكسوف', 'هو اللي عضني أنا.') } });
      B.npc({ id: 'cboss', x: 38, y: 6, sprite: 'spirit', spirit: 'cambyses', scale: .42, if: () => f('oracle') && !f('boss4'), talk: 'boss4' });
      B.trig(36, 7, 5, 2, 'boss4', { if: () => f('oracle') && !f('boss4') });
    },
  };

  // ======================================================== LUXOR
  M.luxor = {
    name: 'الأقصر', sub: 'طيبة — مدينة المية باب', w: 46, h: 36, base: 'sand', music: 'nile', region: 'luxor', enc: 'luxor',
    light: 'dusk', ambient: 'fireflies', clouds: false, birds: true, arrive: { x: 41, y: 34, dir: 1 },
    build(B) {
      B.rect(18, 0, 9, 36, 'w'); B.rect(16, 0, 2, 36, '"'); B.rect(27, 0, 2, 36, '"');
      B.rect(16, 18, 3, 1, 'B'); B.rect(26, 18, 3, 1, 'B');
      B.rect(0, 0, 16, 11, 'R'); B.rect(5, 11, 3, 1, 'sand');
      B.rect(2, 13, 6, 4, ';');
      B.rect(29, 0, 17, 12, 'p'); B.rect(33, 18, 4, 18, 'p');
      for (const x of [30, 32, 38, 40, 42, 44]) for (const y of [0, 5]) B.prop('column', x, y, { seed: x + y });
      B.prop('pylon', 30, 12).prop('obelisk', 41, 11);
      for (let y = 18; y < 35; y += 2) { B.prop('ramsphinx', 32, y); B.prop('ramsphinx', 37, y); }
      B.prop('tombdoor', 5, 9).prop('colossus', 1, 20).prop('colossus', 6, 20);
      B.prop('balloon', 2, 12, { color: '#e74c3c' }).prop('balloon', 10, 1, { color: '#2c4fa8', color2: '#ffffff' }).prop('balloon', 12, 24, { color: '#9b59b6', color2: '#f1c40f' }).prop('balloon', 40, 26, { color: '#27ae60', color2: '#f1c40f' });
      B.prop('ahwa', 9, 28).prop('kiosk', 40, 27).prop('microbus', 40, 32).prop('cruise', 19, 26).prop('felucca', 20, 7, { flag: true }).prop('felucca', 22, 14);
      B.prop('house', 40, 21, { color: '#d4b386', seed: 21 }).prop('house', 43, 21, { color: '#c9a473', seed: 22 }).prop('house', 1, 30, { color: '#d4b386', seed: 23 });
      for (const [x, y] of [[14, 13], [12, 17], [2, 26], [14, 33], [6, 33], [43, 30], [44, 18]]) B.prop('palm', x, y);
      B.lore(9, 12, 'valley').lore(40, 18, 'karnak').lore(31, 24, 'sphinxes').lore(14, 20, 'balloons');
      B.warp(6, 11, 'tomb', 11, 18, 1, { banner: true });
      B.npc({ id: 'abdo', x: 26, y: 18, look: L.saidi, dir: 3, talk: 'ferryLuxorE' });
      B.npc({ id: 'abdo2', x: 18, y: 18, look: L.saidi2, dir: 2, talk: 'ferryLuxorW' });
      B.npc({ id: 'lailaL', x: 35, y: 8, look: L.laila, dir: 0, talk: 'lailaLuxor' });
      B.npc({ id: 'pilot', x: 3, y: 18, look: L.guide, move: 'look', talk: 'pilot' });
      B.npc({ id: 'saidiA', x: 38, y: 23, look: L.saidi2, move: 'wander', talk: say('عم الطيب', 'منور يا ولدي. الأقصر فيها تلت آثار الدنيا، تعرف؟ ده اللي بيقولوه.', 'إحنا هنا بنصحى الفجر نشوف البلالين.. وننام بدري.. إلا لو في فرح!') });
      B.npc({ id: 'cafeL', x: 13, y: 29, look: L.saidi, talk: 'saber' });
      B.npc({ id: 'kioskL', x: 42, y: 28, look: L.vendor, dir: 2, talk: 'shopKiosk' });
      B.npc({ id: 'driverL', x: 43, y: 33, look: L.driver, dir: 2, talk: 'driver' });
      B.npc({ id: 'tl1', x: 35, y: 22, look: L.cult, dir: 0, range: 5, trainer: { flag: 't_lux1', name: 'تابع الكسوف', team: [['scarab', 19], ['jackal', 19]], money: 220, before: say('تابع الكسوف', 'طريق الكباش ده هيوصلنا للكرنك.. وللسلطة!'), after: say('تابع الكسوف', 'طب ممكن صورة مع الكباش طيب؟') } });
      B.npc({ id: 'tl2', x: 8, y: 15, look: L.cult2, dir: 3, range: 5, trainer: { flag: 't_lux2', name: 'تابعة الكسوف', team: [['jackal', 19], ['mummy', 20]], money: 220, before: say('تابعة الكسوف', 'وادي الملوك مقفول للزيارة!'), after: say('تابعة الكسوف', 'افتح.. افتح.. خلاص.') } });
      B.npc({ id: 'tl3', x: 12, y: 25, look: L.cult, dir: 1, range: 4, trainer: { flag: 't_lux3', name: 'تابع الكسوف', team: [['naddaha', 20]], money: 240, before: say('تابع الكسوف', 'النداهة نادت عليّ.. وأنا رحت!'), after: say('تابع الكسوف', 'المفروض ماكنتش أرد عليها.') } });
      B.npc({ id: 'nadd', x: 16, y: 31, sprite: 'spirit', spirit: 'naddaha', scale: .45, if: () => !f('naddaha'), talk: 'naddaha' });
      B.trig(13, 30, 4, 3, 'naddaha', { if: () => !f('naddaha') });
    },
  };

  // ======================================================== TOMB
  M.tomb = {
    name: 'وادي الملوك', sub: 'مقبرة منسية', w: 24, h: 20, base: 'wall', music: 'tomb', region: 'tomb', enc: 'tomb', encAll: true,
    dark: .94, ambient: 'embers', bg: '#07040d',
    build(B) {
      B.rect(11, 15, 2, 5, 'F'); B.rect(11, 10, 2, 5, 'e'); B.rect(5, 5, 14, 5, 'F'); B.rect(2, 6, 3, 3, 'F'); B.rect(19, 6, 3, 3, 'F');
      B.rect(8, 1, 8, 3, 'F'); B.rect(11, 4, 2, 1, 'F');
      const m = B.m; for (let y = 0; y < m.h - 1; y++) for (let x = 0; x < m.w; x++) if (B.get(x, y) === 'wall' && B.get(x, y + 1) && !['wall', 'hiero'].includes(B.get(x, y + 1))) B.set(x, y, 'H');
      B.prop('torch', 10, 13).prop('torch', 13, 13).prop('torch', 6, 3).prop('torch', 17, 3).prop('torch', 7, 0).prop('torch', 16, 0);
      B.prop('column', 8, 4, { seed: 3 }).prop('column', 15, 4, { seed: 4 });
      B.prop('sarcophagus', 9, 1).prop('altar', 14, 0, { seal: 4, if: () => !seal(4) }).prop('altar', 14, 0, { empty: true, if: () => seal(4) });
      B.npc({ id: 'aboss', x: 12, y: 2, sprite: 'spirit', spirit: 'anubis', scale: .4, glow: 30, if: () => !f('boss5'), talk: 'boss5' });
      B.trig(8, 3, 8, 1, 'boss5', { if: () => !f('boss5') });
      B.npc({ id: 'kamal3', x: 11, y: 9, look: L.kamal, dir: 0, if: () => !f('kamal3'), trainer: { flag: 'kamal3', noSight: true, name: 'كمال الضبع', bossMusic: true, team: [['jackal', 21], ['mummy', 21], ['scarab', 22]], money: 650,
        before: say('كمال الضبع', 'إنت تاني! يا أخي اتنيل!', 'أنا سرقت ضل أنوبيس بإيدي دي. هو دلوقتي بيحرس الختم لعزّام.', 'ولو عديت مني.. هيوزن قلبك قصاد الريشة. وقلبك تقيل يا حبيبي!'),
        after: say('كمال الضبع', 'أنا.. أنا تعبت.', 'عزّام عمره ما قالي شكراً. ولا مرة.', 'روح.. روح خلّص على الضل ده. أنا مروّح.'), onWin: () => G.flag('kamal3b', true) } });
      B.npc({ id: 'kamalHelp', x: 12, y: 9, look: L.cult, dir: 0, if: () => !f('t_tomb1'), trainer: { flag: 't_tomb1', noSight: true, name: 'تابع الكسوف', team: [['mummy', 20], ['umGhoula', 21]], money: 260, before: say('تابع الكسوف', 'أنا الحارس الشخصي للأستاذ كمال!'), after: say('تابع الكسوف', 'الأستاذ كمال هيزعل مني..') } });
      B.npc({ id: 'it3', x: 3, y: 7, sprite: 'item', glow: 20, if: () => !f('it_tmb1'), talk: () => G.S.pickup('it_tmb1', 'koshari', 2) });
      B.npc({ id: 'it4', x: 20, y: 7, sprite: 'item', glow: 20, if: () => !f('it_tmb2'), talk: () => G.S.pickup('it_tmb2', 'yansoon', 2) });
      B.warp(11, 19, 'luxor', 6, 12, 0, { banner: true }); B.warp(12, 19, 'luxor', 6, 12, 0, { banner: true });
    },
  };

  // ======================================================== ASWAN
  M.aswan = {
    name: 'أسوان والنوبة', sub: 'بلد الدهب', w: 46, h: 36, base: 'sand', music: 'nile', region: 'aswan', enc: 'aswan',
    light: 'day', ambient: 'dust', clouds: true, birds: true, arrive: { x: 40, y: 33, dir: 1 },
    build(B) {
      B.rect(14, 0, 18, 36, 'w'); B.rect(12, 0, 2, 36, '"');
      B.rect(18, 21, 10, 10, 'p'); B.frame(18, 21, 10, 10, '"'); B.rect(19, 27, 8, 3, 'p');
      B.rect(12, 16, 3, 1, 'B'); B.rect(31, 16, 3, 1, 'B'); B.rect(31, 26, 3, 1, 'B');
      B.rect(33, 0, 2, 36, '_'); B.rect(35, 0, 1, 36, 'v'); B.rect(36, 0, 1, 36, '='); B.rect(37, 0, 9, 36, '_');
      B.rect(1, 27, 10, 5, ';'); B.rect(38, 12, 7, 3, 'f');
      B.prop('abusimbel', 0, 0).prop('philae', 19, 22);
      B.prop('nubian', 0, 12, { color: '#f4efe4', acc: '#2f7fd0', acc2: '#f2c230' }).prop('nubian', 4, 12, { color: '#f2d06b', acc: '#c0392b', acc2: '#2f7fd0' }).prop('nubian', 8, 12, { color: '#9fd8ff', acc: '#e8853c', acc2: '#ffffff' });
      B.prop('nubian', 1, 18, { color: '#ffd0e0', acc: '#2fa08a', acc2: '#f2c230' }).prop('nubian', 6, 18, { color: '#e8f4e0', acc: '#9a5ad8', acc2: '#f2c230' });
      B.prop('camel', 2, 24).prop('camel', 7, 25).prop('kiosk', 9, 22);
      B.prop('tower_block', 38, 1, { color: '#e8d3b0', seed: 31 }).prop('tower_block', 41, 1, { color: '#d9c0a0', seed: 32 }).prop('house', 38, 7, { color: '#e3c79a', seed: 33 }).prop('house', 42, 7, { seed: 34 });
      B.prop('kiosk', 38, 20).prop('microbus', 39, 30).prop('felucca', 16, 4, { flag: true }).prop('felucca', 25, 11).prop('felucca', 16, 31).prop('cruise', 22, 2);
      for (const [x, y] of [[11, 10], [3, 9], [10, 20], [0, 22], [44, 16], [38, 25], [44, 28]]) B.prop('palm', x, y);
      B.prop('altar', 24, 26, { seal: 5, if: () => !seal(5) }).prop('altar', 24, 26, { empty: true, if: () => seal(5) });
      B.npc({ id: 'boatI2', x: 26, y: 29, look: L.saidi, dir: 2, talk: 'ferryIslandBack' });
      B.lore(8, 7, 'abusimbel').lore(11, 16, 'nubia').lore(23, 28, 'philae').lore(37, 26, 'highdam');
      B.hot(5, 3, 'abuSimbelSun'); B.hot(6, 3, 'abuSimbelSun');
      B.npc({ id: 'fatma', x: 5, y: 21, look: L.nubianW, talk: 'fatma' });
      B.npc({ id: 'nubKid', x: 8, y: 17, look: L.kid, move: 'wander', talk: say('ماجد', '"إسكي يا"! يعني أهلاً بالنوبي.', 'جدي بيحكي إن قريتنا القديمة غرقت تحت بحيرة ناصر.. بس إحنا جبنا الألوان معانا.') });
      B.npc({ id: 'nubMan', x: 3, y: 16, look: L.nubianM, move: 'look', talk: say('عم إدريس', 'شايف التمساح المتعلق على الباب؟ ده عشان يحمي البيت من العين.', 'زمان كان في تماسيح في النيل هنا. دلوقتي بس ورا السد.') });
      B.npc({ id: 'kioskN', x: 11, y: 23, look: L.nubianM, dir: 2, talk: 'shopKiosk' });
      B.npc({ id: 'boatW', x: 14, y: 16, look: L.nubianM, dir: 3, talk: 'ferryAswanW' });
      B.npc({ id: 'boatE', x: 31, y: 16, look: L.nubianM, dir: 2, talk: 'ferryAswanE' });
      B.npc({ id: 'boatI', x: 31, y: 26, look: L.saidi, dir: 2, talk: 'ferryIsland' });
      B.npc({ id: 'lailaA', x: 38, y: 16, look: L.laila, dir: 2, talk: 'lailaAswan' });
      B.npc({ id: 'kioskE', x: 40, y: 21, look: L.vendor, dir: 2, talk: 'shopKiosk' });
      B.npc({ id: 'driverN', x: 42, y: 31, look: L.driver, dir: 2, talk: 'driver' });
      B.npc({ id: 'tn1', x: 3, y: 7, look: L.cult, dir: 3, range: 5, trainer: { flag: 't_asw1', name: 'تابع الكسوف', team: [['croc', 23], ['reedSpirit', 23]], money: 260, before: say('تابع الكسوف', 'أبو سمبل ده هيبقى أبو كسوف!'), after: say('تابع الكسوف', 'الاسم وحش أصلاً.. أنا آسف.') } });
      B.npc({ id: 'tn2', x: 40, y: 11, look: L.cult2, dir: 0, range: 4, trainer: { flag: 't_asw2', name: 'تابعة الكسوف', team: [['naddaha', 23], ['croc', 24]], money: 260, before: say('تابعة الكسوف', 'النيل هيقف عن الجريان لما أبوفيس يصحى!'), after: say('تابعة الكسوف', 'النيل بيجري من ملايين السنين.. يمكن أنا اللي غلطانة.') } });
      B.npc({ id: 'tn3', x: 20, y: 28, look: L.cult, dir: 3, range: 4, trainer: { flag: 't_asw3', name: 'تابع الكسوف', team: [['reedSpirit', 24], ['scarab', 24], ['croc', 24]], money: 300, before: say('تابع الكسوف', 'الجزيرة دي مقفولة! سوبك صاحي!'), after: say('تابع الكسوف', 'هو صاحي فعلاً.. خلي بالك.') } });
      B.npc({ id: 'sboss', x: 22, y: 27, sprite: 'spirit', spirit: 'sobek', scale: .42, if: () => !f('boss6'), talk: 'boss6' });
      B.trig(19, 28, 8, 1, 'boss6', { if: () => !f('boss6') && f('t_asw3') });
    },
  };

  // ======================================================== SINAI
  M.sinai = {
    name: 'سيناء', sub: 'سانت كاترين ودهب', w: 46, h: 36, base: 'gravel', music: 'mountain', region: 'sinai', enc: 'sinai',
    light: 'warm', ambient: 'dust', clouds: true, birds: true, arrive: { x: 17, y: 34, dir: 1 },
    build(B) {
      B.rect(0, 0, 46, 6, 'X'); B.rect(3, 1, 6, 3, 'j'); B.rect(5, 4, 2, 2, 'e');
      B.rect(0, 6, 3, 30, 'X'); B.rect(9, 15, 4, 5, 'X'); B.rect(27, 6, 3, 6, 'X'); B.rect(14, 19, 3, 3, 'X');
      B.rect(30, 6, 16, 2, 'X');
      B.rect(31, 8, 4, 28, 'b'); B.rect(35, 8, 11, 28, 'r'); B.circle(40, 20, 3, 'd');
      B.rect(3, 22, 6, 6, 'y'); B.rect(17, 27, 6, 4, 'y'); B.rect(22, 14, 4, 4, 'y'); B.rect(4, 8, 4, 5, 'y');
      B.prop('monastery', 15, 6);
      B.prop('tent', 19, 21).prop('tent', 25, 24).prop('ahwa', 30, 28).prop('kiosk', 27, 30).prop('microbus', 16, 32);
      B.prop('rockb', 6, 30, { color: '#b25a3e' }).prop('rockb', 24, 9, { color: '#a8564a' }).prop('rockb', 12, 25, { color: '#b25a3e' }).prop('tree', 21, 12).prop('tree', 7, 17);
      B.prop('camel', 23, 27).prop('palm', 32, 14).prop('palm', 33, 25).prop('palm', 31, 32);
      B.lore(14, 12, 'catherine').lore(8, 2, 'mtsinai').lore(33, 17, 'bluehole');
      B.npc({ id: 'salem', x: 23, y: 23, look: L.bedouin, talk: 'salem' });
      B.npc({ id: 'monk', x: 20, y: 12, look: L.monk, talk: 'monk' });
      B.npc({ id: 'pilgrim', x: 4, y: 2, look: L.tourist2, dir: 1, talk: say('واحد طالع الجبل', 'طلعت ٣٧٥٠ سلمة عشان أشوف الشروق!', 'رجلي ماتت.. بس الشروق من هنا يستاهل. السما بتبقى بمبي ودهبي.') });
      B.npc({ id: 'it5', x: 7, y: 1, sprite: 'item', if: () => !f('it_sin1'), talk: () => G.S.pickup('it_sin1', 'bead', 3) });
      B.npc({ id: 'sherif', x: 33, y: 21, look: L.diver, dir: 3, talk: 'sherif' });
      B.npc({ id: 'cafeD', x: 34, y: 29, look: L.cafe, talk: 'saber' });
      B.npc({ id: 'kioskD', x: 29, y: 31, look: L.bedouin, dir: 2, talk: 'shopKiosk' });
      B.npc({ id: 'driverD', x: 19, y: 33, look: L.driver, dir: 2, talk: 'driver' });
      B.npc({ id: 'bedKid', x: 26, y: 27, look: L.kid, move: 'wander', talk: say('سليمان', 'أنا بعرف أعدّ النجوم كلها! أبويا علمني أعرف الطريق بالنجوم.', 'النجمة دي اسمها "الجدي"، دايماً في الشمال.') });
      B.npc({ id: 'soha2', x: 34, y: 19, look: L.soha, dir: 3, if: () => !f('soha2'), trainer: { flag: 'soha2', noSight: true, name: 'سُهى', bossMusic: true, team: [['reefSpirit', 27], ['eagle', 27], ['wolf', 28]], money: 800,
        before: say('سُهى', 'وصلت لحد هنا؟', 'عزّام وعدني إن لما أبوفيس يصحى، هيرجّعلي كل اللي خسرته.', 'متقفش في طريقي!'),
        after: say('سُهى', '...', 'يمكن.. يمكن هو كان بيكدب عليّ من الأول.'), onWin: 'sohaTurn' } });
      B.npc({ id: 'tsn1', x: 10, y: 11, look: L.cult, dir: 3, range: 5, trainer: { flag: 't_sin1', name: 'تابع الكسوف', team: [['wolf', 26], ['eagle', 27]], money: 320, before: say('تابع الكسوف', 'الجبل ده عالي.. وإحنا أعلى!'), after: say('تابع الكسوف', 'أنا عندي رهاب المرتفعات أصلاً.') } });
      B.npc({ id: 'tsn2', x: 29, y: 16, look: L.cult2, dir: 2, range: 4, trainer: { flag: 't_sin2', name: 'تابعة الكسوف', team: [['reefSpirit', 27], ['umGhoula', 27]], money: 320, before: say('تابعة الكسوف', 'البلو هول هيبقى بوابة الضلمة!'), after: say('تابعة الكسوف', 'هو أصلاً بوابة للغطاسين.. خلاص.') } });
      B.npc({ id: 'tsn3', x: 20, y: 30, look: L.cult, dir: 1, range: 4, trainer: { flag: 't_sin3', name: 'تابع الكسوف', team: [['wolf', 27], ['eagle', 27], ['reefSpirit', 28]], money: 340, before: say('تابع الكسوف', 'الخيمة دي هتبقى مقر الجماعة!'), after: say('تابع الكسوف', 'الشيخ سالم هيضربني بالشبشب..') } });
      B.npc({ id: 'dboss', x: 35, y: 21, sprite: 'spirit', spirit: 'blueDjinn', scale: .42, if: () => f('soha2') && !f('boss7'), talk: 'sohaTurn' });
    },
  };

  // ======================================================== NEW CAPITAL
  M.capital = {
    name: 'العاصمة الإدارية', sub: 'حي المال والأعمال', w: 44, h: 40, base: 'plaza', music: 'city', region: 'capital', enc: 'capital',
    light: 'dusk', ambient: 'eclipse', clouds: false, birds: false, arrive: { x: 6, y: 37, dir: 1 },
    build(B) {
      B.rect(0, 18, 44, 1, 'h'); B.rect(0, 19, 44, 1, '='); B.rect(30, 0, 1, 40, 'v'); B.rect(31, 0, 1, 40, '='); B.rect(20, 18, 2, 2, 'z'); B.rect(30, 24, 2, 1, 'z');
      B.rect(11, 11, 10, 6, 'n'); B.rect(15, 17, 2, 1, 'q');
      B.rect(0, 28, 30, 3, 'n'); B.rect(32, 28, 12, 3, 'n'); B.rect(0, 31, 30, 2, 'w'); B.rect(32, 31, 12, 2, 'w'); B.rect(20, 31, 2, 2, 'B'); B.rect(37, 31, 2, 2, 'B');
      B.rect(0, 33, 30, 7, 'n'); B.rect(32, 33, 12, 7, 'n');
      B.rect(2, 28, 8, 2, 'g'); B.rect(24, 33, 6, 4, 'g'); B.rect(33, 34, 8, 3, 'g');
      B.prop('iconic', 14, 2);
      for (const [x, y, c, t] of [[3, 5, '#3d6a8a', 10], [6, 3, '#4a5a7a', 4], [9, 6, '#2f5a7a', 14], [20, 4, '#5a6a8a', 16], [23, 2, '#3a4a6a', 6], [26, 5, '#4f6a8a', 12], [33, 2, '#3d5a7a', 8], [36, 5, '#5a6a8a', 14], [39, 1, '#2f4a6a', 4], [42, 6, '#4a5a7a', 12]]) B.prop('glass', x, y, { color: c, top: t, seed: x });
      B.prop('mosque', 2, 21, { style: 'capital' }).prop('cathedral', 36, 21).prop('fountain', 20, 22).prop('flagpole', 12, 22).prop('flagpole', 28, 22);
      B.prop('microbus', 5, 35).prop('ahwa', 12, 34).prop('kiosk', 33, 37);
      for (const [x, y] of [[1, 33], [10, 36], [19, 35], [29, 34], [43, 34], [11, 26], [27, 26]]) B.prop('palm', x, y);
      for (const x of [9, 22, 25, 34, 40]) B.prop('lamp', x, 15);
      B.lore(18, 17, 'iconic').lore(9, 27, 'capital');
      B.warp(15, 16, 'towertop', 9, 12, 1, { banner: true, locked: () => G.state.seals.length < 7, lockedMsg: 'towerLocked' });
      B.npc({ id: 'lailaC', x: 19, y: 25, look: L.laila, dir: 0, talk: 'lailaCapital' });
      B.npc({ id: 'sohaC', x: 24, y: 25, look: L.sohaGood, dir: 2, if: () => f('sohaTurn'), talk: 'sohaCapital' });
      B.npc({ id: 'kamalC', x: 15, y: 17, look: L.kamal, dir: 0, if: () => !f('kamal4'), trainer: { flag: 'kamal4', noSight: true, name: 'كمال الضبع', bossMusic: true, team: [['drone', 31], ['smokeSerpent', 32], ['anubisShadow', 30]], money: 1200,
        before: say('كمال الضبع', 'أنا قلت هروّح.. بس عزّام اتصل بيّ.', 'قالي لو مسكتك هيدّيني البرج كله. أنا آسف يا شاطر. ده آخر ماتش.'),
        after: say('كمال الضبع', 'تمام. أنا كده خلصت.', 'اطلع يا بطل. ورّيه إن مصر مش هتضلم.'), onWin: 'kamalEnd' } });
      B.npc({ id: 'biz', x: 28, y: 16, look: L.suit, move: 'look', talk: say('موظف', 'أنا بشتغل في البرج ده من سنة.. من ساعة الكسوف الأولاني والأسانسير بيطلع لوحده للدور ٧٧!', 'وفي صوت تعبان بيفح من التكييف.. ده مش طبيعي، صح؟') });
      B.npc({ id: 'guardC', x: 8, y: 20, look: L.police, dir: 0, talk: say('أمن', 'العاصمة فيها مسجد الفتاح العليم وكاتدرائية ميلاد المسيح.. اتفتحوا في نفس اليوم سنة ٢٠١٩.', 'جنب بعض كده.. زي مصر طول عمرها.') });
      B.npc({ id: 'kidC', x: 23, y: 36, look: L.kid2, move: 'wander', talk: say('ليلى الصغيرة', 'السما لونها بمبي غامق ليه؟ ماما قالت ده كسوف.. بس الشمس مش باينة خالص!') });
      B.npc({ id: 'cafeC', x: 16, y: 35, look: L.cafe, talk: 'saber' });
      B.npc({ id: 'kioskC', x: 35, y: 38, look: L.suit, dir: 2, talk: 'shopKiosk' });
      B.npc({ id: 'driverC', x: 8, y: 36, look: L.driver, dir: 2, talk: 'driver' });
      B.npc({ id: 'tc1', x: 12, y: 20, look: L.cult, dir: 3, range: 6, trainer: { flag: 't_cap1', name: 'نخبة الكسوف', team: [['drone', 31], ['smokeSerpent', 31]], money: 420, before: say('نخبة الكسوف', 'إحنا النخبة! مش زي التبّاعين الغلابة اللي قابلتهم!'), after: say('نخبة الكسوف', 'طلعنا غلابة برضه.') } });
      B.npc({ id: 'tc2', x: 26, y: 20, look: L.cult2, dir: 2, range: 6, trainer: { flag: 't_cap2', name: 'نخبة الكسوف', team: [['umGhoula', 31], ['drone', 32]], money: 420, before: say('نخبة الكسوف', 'البرج بيشحن.. فاضل دقايق على الكسوف الكبير!'), after: say('نخبة الكسوف', 'الدقايق دي طويلة أوي فجأة.') } });
      B.npc({ id: 'tc3', x: 33, y: 26, look: L.cult, dir: 2, range: 5, trainer: { flag: 't_cap3', name: 'نخبة الكسوف', team: [['smokeSerpent', 32], ['abuRigl', 32], ['drone', 33]], money: 450, before: say('نخبة الكسوف', 'أبو رجل مسلوخة بقى عضو في الجماعة!'), after: say('نخبة الكسوف', 'ورجله التانية اتسلخت كمان.') } });
    },
  };

  // ======================================================== TOWER TOP
  M.towertop = {
    name: 'سطح البرج الأيقوني', sub: 'الدور ٧٧ — تحت الكسوف', w: 18, h: 14, base: 'plaza', music: 'tomb', region: 'eclipse', noEnc: true,
    light: 'eclipse', ambient: 'eclipse', bg: '#050210',
    build(B) {
      B.frame(0, 0, 18, 14, ' '); B.rect(1, 0, 16, 1, ' ');
      for (let i = 0; i < 7; i++) B.prop('altar', 1 + i * 2 + (i > 3 ? 1 : 0), 1, { seal: i, empty: !G.flag('placed'), color: G.SEAL_COLORS[i], if: () => true });
      B.npc({ id: 'azzam', x: 9, y: 6, look: L.azzam, dir: 0, if: () => !f('boss8'), talk: 'finale' });
      B.npc({ id: 'apo', x: 9, y: 4, sprite: 'spirit', spirit: 'apophis', scale: .5, if: () => f('apophisShown') && !f('boss9') });
      B.trig(1, 8, 16, 1, 'finale', { if: () => !f('boss9') });
    },
  };
})();
