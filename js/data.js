'use strict';
// ============================================================
//  Data: elements, moves, spirits, items, landmark lore
//  All text in Egyptian Arabic (عامية مصرية)
// ============================================================
(function () {
  const D = G.data = {};

  // -------- elements (عناصر) --------
  // cycle: شمس > ضل > نيل > رمل > شمس ; حكاية = محايد
  D.types = {
    sun: { name: 'شمس', css: 'el-sun', beats: 'shadow' },
    shadow: { name: 'ضل', css: 'el-shadow', beats: 'nile' },
    nile: { name: 'نيل', css: 'el-nile', beats: 'sand' },
    sand: { name: 'رمل', css: 'el-sand', beats: 'sun' },
    tale: { name: 'حكاية', css: 'el-tale', beats: null },
  };
  D.eff = function (atk, def) {
    if (atk === 'tale' || def === 'tale') return 1;
    if (D.types[atk].beats === def) return 2;
    if (D.types[def].beats === atk) return 0.5;
    return 1;
  };

  // -------- moves --------
  // kind: dmg | heal | buff | debuff ; stat: atk/def/acc/spd ; stages
  D.moves = {
    // --- player ---
    eye_ray: { name: 'شعاع العين', type: 'sun', pow: 40, acc: 100, kind: 'dmg', fx: 'sun', desc: 'شعاع دهبي طالع من تميمة عين حورس.' },
    joke: { name: 'إفيه', type: 'tale', pow: 0, acc: 95, kind: 'debuff', stat: 'atk', st: -1, fx: 'tale', desc: 'إفيه مصري أصلي.. الروح تضحك وتنسى تضرب جامد.' },
    nile_splash: { name: 'رشة مية النيل', type: 'nile', pow: 45, acc: 100, kind: 'dmg', fx: 'nile', desc: 'رشة من مية النيل.. "اللي يشرب من النيل لازم يرجعله".' },
    khamaseen: { name: 'عاصفة خماسين', type: 'sand', pow: 55, acc: 95, kind: 'dmg', fx: 'sand', desc: 'ريح الخماسين الحامية اللي بتيجي في الربيع.' },
    shadow_veil: { name: 'تعويذة الضل', type: 'shadow', pow: 50, acc: 100, kind: 'dmg', fx: 'shadow', desc: 'تعويذة قديمة من بردية منسية.' },
    ankh: { name: 'نفَس العنخ', type: 'tale', pow: 0, acc: 100, kind: 'heal', amt: .45, fx: 'heal', desc: 'مفتاح الحياة.. يرجّعلك ٤٥٪ من صحتك.' },
    scarab_shield: { name: 'درع الجعران', type: 'tale', pow: 0, acc: 100, kind: 'buff', stat: 'def', st: 2, fx: 'buff', desc: 'الجعران بيحميك.. دفاعك يعلى درجتين.' },
    sphinx_roar: { name: 'زئير أبو الهول', type: 'sun', pow: 75, acc: 90, kind: 'dmg', fx: 'sun', desc: 'زئير الحارس اللي بيبص ناحية الشروق من ٤٥٠٠ سنة.' },
    mirage: { name: 'سراب سيوة', type: 'sand', pow: 40, acc: 100, kind: 'dmg', side: { stat: 'acc', st: -1 }, fx: 'sand', desc: 'سراب يلخبط عين الخصم.. دقته تقل.' },
    pharos_light: { name: 'نور الفنار', type: 'sun', pow: 80, acc: 95, kind: 'dmg', fx: 'sun', desc: 'نور فنار إسكندرية، عجيبة من عجايب الدنيا السبع.' },
    anfoushi_wave: { name: 'موج الأنفوشي', type: 'nile', pow: 80, acc: 95, kind: 'dmg', fx: 'nile', desc: 'موجة من بحر إسكندرية في نوة الشتا.' },
    thebes_curse: { name: 'لعنة طيبة', type: 'shadow', pow: 85, acc: 90, kind: 'dmg', fx: 'shadow', desc: 'لعنة من مقابر وادي الملوك.. محدش بيلمسها وبيسلم.' },
    isis_wings: { name: 'جناحات إيزيس', type: 'tale', pow: 0, acc: 100, kind: 'heal', amt: .7, fx: 'heal', desc: 'إيزيس فردت جناحاتها عليك.. ترجعلك ٧٠٪.' },
    nubian_drum: { name: 'طبلة النوبة', type: 'tale', pow: 0, acc: 100, kind: 'buff', stat: 'atk', st: 2, fx: 'buff', desc: 'إيقاع نوبي يشعللك.. هجومك يعلى درجتين.' },
    sinai_rock: { name: 'صخرة الجبل', type: 'sand', pow: 95, acc: 85, kind: 'dmg', fx: 'sand', desc: 'صخرة جرانيت من جبل موسى.' },
    maat_feather: { name: 'ريشة ماعت', type: 'tale', pow: 100, acc: 100, kind: 'dmg', fx: 'tale', desc: 'ريشة العدل والحق.. محدش يقدر يقف قصادها.' },
    ra_disk: { name: 'قرص رع', type: 'sun', pow: 130, acc: 90, kind: 'dmg', fx: 'sun', desc: 'الشمس كلها في إيدك. الحركة الأخيرة.' },
    // --- spirits ---
    scratch: { name: 'خربشة', type: 'tale', pow: 35, acc: 100, kind: 'dmg', fx: 'hit' },
    dark_bite: { name: 'عضة الضلمة', type: 'shadow', pow: 40, acc: 100, kind: 'dmg', fx: 'shadow' },
    scare: { name: 'تخويفة', type: 'tale', pow: 0, acc: 95, kind: 'debuff', stat: 'def', st: -1, fx: 'shadow' },
    sand_throw: { name: 'رش رمل', type: 'sand', pow: 30, acc: 100, kind: 'dmg', side: { stat: 'acc', st: -1 }, fx: 'sand' },
    sting: { name: 'لدغة', type: 'sand', pow: 50, acc: 95, kind: 'dmg', fx: 'hit' },
    wail: { name: 'صرخة', type: 'shadow', pow: 50, acc: 95, kind: 'dmg', fx: 'shadow' },
    wave: { name: 'موجة', type: 'nile', pow: 50, acc: 100, kind: 'dmg', fx: 'nile' },
    call: { name: 'نداء النداهة', type: 'shadow', pow: 55, acc: 95, kind: 'dmg', side: { stat: 'atk', st: -1 }, fx: 'shadow' },
    flare: { name: 'وهج', type: 'sun', pow: 50, acc: 100, kind: 'dmg', fx: 'sun' },
    spear: { name: 'طعنة رمح', type: 'sand', pow: 60, acc: 95, kind: 'dmg', fx: 'hit' },
    curse: { name: 'لعنة', type: 'shadow', pow: 65, acc: 90, kind: 'dmg', fx: 'shadow' },
    croc_bite: { name: 'عضة تمساح', type: 'nile', pow: 65, acc: 95, kind: 'dmg', fx: 'hit' },
    sandstorm: { name: 'زعابيب', type: 'sand', pow: 70, acc: 90, kind: 'dmg', fx: 'sand' },
    tidal: { name: 'نوة', type: 'nile', pow: 80, acc: 90, kind: 'dmg', fx: 'nile' },
    eclipse_beam: { name: 'شعاع الكسوف', type: 'shadow', pow: 90, acc: 90, kind: 'dmg', fx: 'shadow' },
    coil: { name: 'لفّة التعبان', type: 'shadow', pow: 75, acc: 95, kind: 'dmg', side: { stat: 'spd', st: -1 }, fx: 'shadow' },
    swallow_sun: { name: 'بلع الشمس', type: 'shadow', pow: 110, acc: 85, kind: 'dmg', fx: 'shadow' },
    gust: { name: 'هبّة ريح', type: 'tale', pow: 45, acc: 100, kind: 'dmg', fx: 'sand' },
    rock_throw: { name: 'رمية حجر', type: 'sand', pow: 60, acc: 90, kind: 'dmg', fx: 'hit' },
    drain: { name: 'مص الطاقة', type: 'shadow', pow: 45, acc: 100, kind: 'dmg', drain: .5, fx: 'shadow' },
    wing: { name: 'ضربة جناح', type: 'tale', pow: 50, acc: 100, kind: 'dmg', fx: 'hit' },
    laser: { name: 'ليزر', type: 'sun', pow: 60, acc: 95, kind: 'dmg', fx: 'sun' },
    howl: { name: 'عوا', type: 'tale', pow: 0, acc: 100, kind: 'buff', stat: 'atk', st: 1, fx: 'buff' },
    harden: { name: 'تحجّر', type: 'tale', pow: 0, acc: 100, kind: 'buff', stat: 'def', st: 1, fx: 'buff' },
    riddle: { name: 'فزورة', type: 'tale', pow: 0, acc: 100, kind: 'debuff', stat: 'spd', st: -1, fx: 'tale' },
    sun_flare_big: { name: 'شمس الضهرية', type: 'sun', pow: 75, acc: 95, kind: 'dmg', fx: 'sun' },
  };

  // -------- player progression --------
  D.learn = { // level → move
    5: 'nile_splash', 8: 'scarab_shield', 12: 'khamaseen', 16: 'shadow_veil', 20: 'pharos_light', 26: 'nubian_drum', 33: 'maat_feather',
  };
  D.sealMoves = ['ankh', 'sphinx_roar', 'anfoushi_wave', 'mirage', 'thebes_curse', 'isis_wings', 'sinai_rock'];
  D.sealNames = ['ختم زويلة', 'ختم الشمس', 'ختم الفنار', 'ختم السراب', 'ختم طيبة', 'ختم إيزيس', 'ختم الجبل'];
  D.sealPlaces = ['باب زويلة — القاهرة', 'الهرم الأكبر — الجيزة', 'قلعة قايتباي — إسكندرية', 'بحر الرمال — سيوة', 'وادي الملوك — الأقصر', 'معبد فيلة — أسوان', 'البلو هول — سيناء'];
  D.stats = L => ({ hp: 18 + L * 5, atk: 5 + L * 2, def: 5 + L * 1.8, spd: 5 + L * 1.6 });
  D.xpNeed = L => Math.round(4 * Math.pow(L, 1.8) + 20);

  // -------- spirits (أرواح) --------
  // b = base % of a same-level hero; boss multiplies hp
  D.spirits = {
    ifrit: { name: 'عفريت حواري', type: 'shadow', b: [90, 90, 85, 100], moves: ['dark_bite', 'scare', 'scratch'], xp: 30, money: 12,
      lore: 'العفاريت في الحكايات الشعبية من الجن، وأشهرهم اللي بيسكنوا البيوت المهجورة والحواري الضلمة. الجدات بتقول "بسم الله" وهي بتدلق مية سخنة عشان ماتلسعش عفريت.' },
    blackcat: { name: 'قطة سودا', type: 'shadow', b: [80, 85, 80, 130], moves: ['scratch', 'dark_bite'], xp: 26, money: 8,
      lore: 'زمان المصريين القدما كانوا بيقدّسوا القطط، ومن يقتل قطة كان ممكن يتعدم! النهارده في ناس بتتشائم من القطة السودا.. بس هي ملهاش ذنب خالص.' },
    abuRigl: { name: 'أبو رجل مسلوخة', type: 'shadow', b: [110, 105, 90, 70], moves: ['scare', 'wail', 'scratch'], xp: 40, money: 20,
      lore: 'البعبع اللي الأمهات بيخوّفوا بيه العيال: "نام بدري لأحسن أبو رجل مسلوخة ييجي ياخدك". فيه ناس بتقول إن حكايته ممكن تكون جاية من "بس" إله الحماية القديم.' },
    umGhoula: { name: 'أمنا الغولة', type: 'shadow', b: [125, 100, 100, 60], moves: ['dark_bite', 'scare', 'drain'], xp: 48, money: 25,
      lore: 'أمنا الغولة في الحواديت بتخطف العيال بالليل. وفي حدوتة "الشاطر حسن" هي اللي بتفرّقه عن حبيبته بالسحر.' },
    tramGhost: { name: 'شبح الترام', type: 'tale', b: [95, 90, 95, 110], moves: ['gust', 'scare', 'scratch'], xp: 34, money: 15,
      lore: 'ترام القاهرة اشتغل سنة ١٨٩٦ وبطّل في وسط البلد من سنين. بيقولوا إن عربية قديمة لسه بتلف الساعة ٣ الفجر في شارع الأزهر.. ورنّة جرسها تسمعها ومتشوفهاش.' },
    scorpion: { name: 'عقرب دهبي', type: 'sand', b: [85, 110, 100, 95], moves: ['sting', 'sand_throw'], xp: 34, money: 14,
      lore: 'الإلهة "سركت" كانت إلهة العقارب، وكانت بتحمي من سمّها. صورتها ست فوق راسها عقرب.' },
    mummy: { name: 'مومياء صغيرة', type: 'shadow', b: [115, 95, 110, 60], moves: ['curse', 'scare', 'drain'], xp: 42, money: 22,
      lore: 'التحنيط عند المصريين القدما كان بياخد ٧٠ يوم. كانوا بيشيلوا الأعضاء ويحطّوها في أواني كانوبية، ويلفّوا الجسم في كتان مكتوب عليه تعاويذ.' },
    ghostCamel: { name: 'جمل شبح', type: 'sand', b: [120, 95, 95, 70], moves: ['sand_throw', 'gust', 'harden'], xp: 40, money: 18,
      lore: 'من سنين وسنين الجمال بتلف حوالين الهرم بالسياح. الجمل ده تايه من قافلة قديمة كانت رايحة سوق برقاش.' },
    seaSpirit: { name: 'طيف البحر', type: 'nile', b: [100, 100, 95, 100], moves: ['wave', 'scare'], xp: 40, money: 18,
      lore: 'في قاع الميناء الشرقي في إسكندرية لسه في تماثيل وأعمدة من قصر كليوباترا ومن الفنار، الغطاسين لقوها في التسعينات.' },
    gull: { name: 'نورس مسحور', type: 'tale', b: [85, 100, 80, 140], moves: ['wing', 'gust'], xp: 36, money: 14,
      lore: 'نوارس الكورنيش.. بتخطف الدرة المشوي من إيدك لو مش واخد بالك. ده بالذات مسحور.' },
    sandSoldier: { name: 'جندي قمبيز', type: 'sand', b: [105, 115, 110, 80], moves: ['spear', 'sand_throw', 'harden'], xp: 50, money: 26,
      lore: 'المؤرخ هيرودوت حكى إن الملك الفارسي قمبيز بعت جيش من ٥٠ ألف عسكري يهدّ معبد آمون في سيوة سنة ٥٢٤ قبل الميلاد.. وعاصفة رملية بلعتهم كلهم ومحدش لقاهم لحد النهارده.' },
    mirage: { name: 'طيف السراب', type: 'sand', b: [90, 95, 90, 120], moves: ['sand_throw', 'riddle', 'drain'], xp: 44, money: 20,
      lore: 'السراب بيحصل لما الهوا السخن فوق الرمل يكسر النور، فتشوف "مية" مش موجودة. المسافرين في الصحرا ياما اتخدعوا بيه.' },
    fennec: { name: 'فنك', type: 'sun', b: [80, 95, 80, 150], moves: ['flare', 'scratch'], xp: 40, money: 16,
      lore: 'تعلب الفنك أصغر تعلب في الدنيا، ودانه الكبيرة بتطلّع الحرارة من جسمه عشان يستحمل حر الصحرا الغربية.' },
    naddaha: { name: 'النداهة', type: 'shadow', b: [110, 115, 95, 105], moves: ['call', 'wail', 'drain'], xp: 56, money: 30,
      lore: 'النداهة ست جميلة بتطلع عند الترعة أو النيل بالليل وتنادي الراجل باسمه.. واللي يرد عليها ويمشي وراها ميرجعش. يوسف إدريس كتب عنها قصة مشهورة.' },
    scarab: { name: 'جعران', type: 'sun', b: [95, 100, 120, 80], moves: ['flare', 'harden', 'sun_flare_big'], xp: 50, money: 24,
      lore: 'المصريين القدما شافوا الجعران وهو بيزق كورة الطين، فتخيّلوا الإله "خبري" بيزق قرص الشمس كل يوم الصبح.' },
    jackal: { name: 'ابن آوى', type: 'shadow', b: [95, 115, 90, 120], moves: ['dark_bite', 'howl', 'scratch'], xp: 50, money: 24,
      lore: 'ابن آوى كان بيلف حوالين المقابر، فالمصريين القدما خلّوا "أنوبيس" — إله التحنيط وحارس الجبّانة — راسه راس ابن آوى.' },
    croc: { name: 'تمساح النيل', type: 'nile', b: [120, 120, 110, 70], moves: ['croc_bite', 'wave', 'harden'], xp: 58, money: 30,
      lore: 'في معبد كوم امبو لقوا مومياوات تماسيح كتير! كانوا بيتعبدوا "سوبك". النهارده التماسيح عايشة في بحيرة ناصر جنوب السد العالي.' },
    reedSpirit: { name: 'روح البردي', type: 'nile', b: [100, 95, 100, 100], moves: ['wave', 'drain', 'gust'], xp: 52, money: 24,
      lore: 'من نبات البردي المصريين عملوا أول ورق في التاريخ، ومنه جت كلمة "Paper". والبردي كان رمز الوجه البحري.' },
    wolf: { name: 'ديب الجبل', type: 'shadow', b: [105, 120, 95, 115], moves: ['dark_bite', 'howl', 'scratch'], xp: 60, money: 30,
      lore: 'في جبال سيناء العالية كان فيه ديابة عربي ونمور، والبدو كانوا بيحرسوا الغنم بالليل حوالين النار.' },
    eagle: { name: 'عُقاب سينا', type: 'tale', b: [95, 115, 90, 140], moves: ['wing', 'gust', 'howl'], xp: 60, money: 30,
      lore: 'سيناء ممر لملايين الطيور المهاجرة كل خريف وربيع، والعُقاب بيحوم فوق قمم جبل كاترين — أعلى جبل في مصر (حوالي ٢٦٣٠ متر).' },
    reefSpirit: { name: 'طيف الشعاب', type: 'nile', b: [100, 105, 100, 110], moves: ['wave', 'drain', 'tidal'], xp: 62, money: 32,
      lore: 'الشعاب المرجانية في البحر الأحمر من أجمل شعاب الدنيا. المرجان ده حيوان مش حجر، وبيكبر أقل من سنتيمتر في السنة.' },
    drone: { name: 'درون مسحور', type: 'sun', b: [100, 115, 115, 110], moves: ['laser', 'harden', 'flare'], xp: 66, money: 40,
      lore: 'درون من شركة "أفق" بتاعة عزّام. عليه علامة الكسوف ونور بمبي بيلف.' },
    smokeSerpent: { name: 'دخان عبيب', type: 'shadow', b: [110, 120, 100, 105], moves: ['coil', 'drain', 'curse'], xp: 70, money: 42,
      lore: 'حتة من "عبيب" (أبوفيس) — التعبان العملاق اللي المصريين القدما كانوا شايفين إنه بيحاول يبلع مركب رع كل ليلة.' },
    // ---------- bosses ----------
    zuweilaIfrit: { name: 'عفريت باب زويلة', type: 'shadow', boss: true, sprite: 'zuweilaIfrit', b: [240, 105, 100, 90], moves: ['dark_bite', 'scare', 'wail'], xp: 110, money: 120,
      lore: 'باب زويلة بناه الفاطميين سنة ١٠٩٢. اتشنق عليه طومان باي آخر سلاطين المماليك سنة ١٥١٧، والناس بتقول إن "متولي" الباب كان بيحرس سر.. والعفريت ده نايم في المدنة من ساعتها.' },
    pyramidPriest: { name: 'حارس الهرم', type: 'shadow', boss: true, sprite: 'priest', b: [250, 110, 110, 70], moves: ['curse', 'drain', 'riddle', 'harden'], xp: 170, money: 200,
      lore: 'كاهن قديم من أيام خوفو. الهرم الأكبر اتبنى في حوالي ٢٠ سنة، وفضل أطول مبنى في العالم حوالي ٣٨٠٠ سنة.' },
    mermaid: { name: 'عروس البحر', type: 'nile', boss: true, sprite: 'mermaid', b: [250, 115, 105, 100], moves: ['tidal', 'wave', 'call', 'harden'], xp: 220, money: 260,
      lore: 'إسكندرية اسمها "عروس البحر المتوسط". العروس دي اتسحرت بالكسوف وبقت بتغرّق المراكب جنب قلعة قايتباي.' },
    cambyses: { name: 'قائد جيش قمبيز', type: 'sand', boss: true, sprite: 'cambyses', b: [260, 120, 115, 85], moves: ['sandstorm', 'spear', 'harden', 'sand_throw'], xp: 280, money: 320,
      lore: 'قائد الجيش الضايع. صحي من تحت الرمل بعد ٢٥٠٠ سنة لما الكسوف كسر ختم السراب.' },
    anubisShadow: { name: 'ضل أنوبيس', type: 'shadow', boss: true, sprite: 'anubis', b: [270, 125, 115, 100], moves: ['curse', 'eclipse_beam', 'drain', 'howl'], xp: 340, money: 380,
      lore: 'ده مش أنوبيس نفسه — ده ضله اللي جماعة الكسوف سرقوه من مقبرة في وادي الملوك. أنوبيس الحقيقي كان بيوزن قلب الميت قصاد ريشة ماعت.' },
    sobek: { name: 'سوبك الغضبان', type: 'nile', boss: true, sprite: 'sobek', b: [280, 125, 125, 85], moves: ['croc_bite', 'tidal', 'harden', 'wave'], xp: 400, money: 450,
      lore: 'سوبك إله النيل والخصوبة، معبده في كوم امبو. الكسوف خلّاه ينسى إنه حامي النيل وبقى عايز يغرّق أسوان.' },
    blueDjinn: { name: 'جني البلو هول', type: 'nile', boss: true, sprite: 'blueDjinn', b: [290, 130, 120, 110], moves: ['tidal', 'drain', 'eclipse_beam', 'harden'], xp: 470, money: 520,
      lore: 'البلو هول في دهب حفرة في الشعاب عمقها أكتر من ١٠٠ متر. البدو بيحكوا عن جني ساكن تحت "القوس" — النفق اللي في عمق ٥٥ متر.' },
    azzam: { name: 'عزّام الشرقاوي', type: 'shadow', boss: true, sprite: 'azzam', b: [300, 135, 125, 115], moves: ['eclipse_beam', 'curse', 'drain', 'scare'], xp: 600, money: 1000,
      lore: 'صاحب شركة "أفق". من نسل كهنة اتطردوا من معبد آمون من ٣٠٠٠ سنة لأنهم عبدوا الفوضى. عايز يرجّع أبوفيس ويبقى "فرعون الضلمة".' },
    apophis: { name: 'أبوفيس', type: 'shadow', boss: true, sprite: 'apophis', b: [420, 140, 130, 100], moves: ['swallow_sun', 'coil', 'eclipse_beam', 'drain'], xp: 0, money: 0,
      lore: 'عبيب، أبوفيس، تعبان الفوضى العملاق. كل ليلة كان بيحاول يبلع مركب رع في العالم السفلي، وكل فجر رع كان بيغلبه.. والشمس تطلع.' },
  };

  // -------- spirit friends: what a freed spirit does when you call it (once per battle) --------
  // dot = hurts the foe every turn · sleep = foe loses turns · shield = you take half damage
  D.calls = {
    ifrit: { name: 'نار العفريت', type: 'shadow', pow: 40, dot: ['burn', 3], fx: 'shadow', desc: 'ضربة ضل، والروح تفضل تتحرق ٣ أدوار.' },
    blackcat: { name: 'عين القطة', type: 'shadow', pow: 30, foe: ['acc', -2], fx: 'shadow', desc: 'ضربة خفيفة، ودقة الروح تقع درجتين.' },
    abuRigl: { name: 'خضّة نص الليل', sleep: 1, foe: ['atk', -1], fx: 'debuff', desc: 'الروح تتجمد دور من الخضة، وهجومها يقل.' },
    umGhoula: { name: 'حضن الغولة', type: 'shadow', pow: 70, drain: .5, fx: 'shadow', desc: 'ضربة ضل جامدة، ونص الضرر يرجعلك صحة.' },
    tramGhost: { name: 'آخر ترام', type: 'tale', pow: 70, fx: 'hit', desc: 'الترام القديم يعدي فوق أي حد. ضربة قوية على كل العناصر.' },
    scorpion: { name: 'لدغة سركت', type: 'sand', pow: 35, dot: ['poison', 3], fx: 'sand', desc: 'ضربة رمل، والسم يشتغل ٣ أدوار.' },
    mummy: { name: 'لعنة المقبرة', dot: ['curse', 3], foe: ['def', -1], fx: 'shadow', desc: 'لعنة ٣ أدوار، ودفاع الروح يقل.' },
    ghostCamel: { name: 'ضهر الجمل', shield: 3, fx: 'buff', desc: 'يقف قدامك: نص الضرر بس يوصلك ٣ أدوار.' },
    seaSpirit: { name: 'موجة الكورنيش', type: 'nile', pow: 65, foe: ['spd', -1], fx: 'nile', desc: 'ضربة مية، وسرعة الروح تقل.' },
    gull: { name: 'خطفة نورس', type: 'tale', pow: 45, foe: ['def', -1], fx: 'hit', desc: 'ضربة سريعة، ودفاع الروح يقل.' },
    sandSoldier: { name: 'حربة الجيش الضايع', type: 'sand', pow: 80, fx: 'sand', desc: 'ضربة رمل جامدة.' },
    mirage: { name: 'واحة مش موجودة', foe: ['acc', -2], shield: 1, fx: 'sand', desc: 'الروح تتوه: دقتها تقع درجتين، وأول ضربة توصلك نصها.' },
    fennec: { name: 'جري الفنك', me: [['spd', 2], ['atk', 1]], fx: 'buff', desc: 'سرعتك تعلى درجتين، وهجومك درجة.' },
    naddaha: { name: 'نداء النيل', sleep: 2, fx: 'tale', desc: 'تنادي الروح باسمها.. فتنام دورين.' },
    scarab: { name: 'درع خبري', me: [['def', 2]], fx: 'buff', desc: 'دفاعك يعلى درجتين.' },
    jackal: { name: 'حارس الجبانة', type: 'shadow', pow: 85, fx: 'shadow', desc: 'ضربة ضل جامدة.' },
    croc: { name: 'فك التمساح', type: 'nile', pow: 90, fx: 'nile', desc: 'ضربة نيل جامدة.' },
    reedSpirit: { name: 'بردية الشفا', heal: .5, fx: 'heal', desc: 'ترجّعلك نص صحتك.' },
    wolf: { name: 'عوا الجبل', me: [['atk', 2]], fx: 'buff', desc: 'هجومك يعلى درجتين.' },
    eagle: { name: 'انقضاض سينا', type: 'tale', pow: 90, fx: 'hit', desc: 'ضربة قوية على كل العناصر.' },
    reefSpirit: { name: 'تيار الشعاب', type: 'nile', pow: 70, drain: .4, fx: 'nile', desc: 'ضربة نيل، وجزء من الضرر يرجعلك صحة.' },
    drone: { name: 'ليزر معكوس', type: 'sun', pow: 95, fx: 'sun', desc: 'ضربة شمس جامدة.. أحسن حاجة ضد الضل.' },
    smokeSerpent: { name: 'سحابة دخان', type: 'shadow', pow: 75, foe: ['acc', -1], fx: 'shadow', desc: 'ضربة ضل، ودقة الروح تقل.' },
  };
  D.dots = { burn: { name: 'محروق', frac: .08 }, poison: { name: 'مسموم', frac: .08 }, curse: { name: 'ملعون', frac: .1 } };

  // -------- items --------
  D.items = {
    bread: { name: 'رغيف عيش بلدي', icon: 'bread', price: 10, heal: 25, desc: 'سخن وطالع من الفرن. يرجّع ٢٥ صحة.' },
    taameya: { name: 'ساندوتش طعمية', icon: 'taameya', price: 25, heal: 60, desc: 'طعمية سخنة بالسلطة والطحينة. يرجّع ٦٠ صحة.' },
    koshari: { name: 'طبق كشري', icon: 'koshari', price: 60, heal: 9999, desc: 'كشري بالصلصة والدقة والبصل المحمّر. يرجّع الصحة كلها!' },
    karkade: { name: 'كركديه ساقع', icon: 'karkade', price: 30, heal: 40, cure: true, desc: 'يرجّع ٤٠ صحة ويرجّع كل حالاتك طبيعي.' },
    erk: { name: 'عرقسوس', icon: 'erk', price: 40, battle: { stat: 'atk', st: 2 }, desc: '"شفا وخمير يا عرقسوس".. هجومك يعلى درجتين في الخناقة.' },
    yansoon: { name: 'كوباية ينسون', icon: 'yansoon', price: 40, battle: { stat: 'def', st: 2 }, desc: 'يهدّي الأعصاب.. دفاعك يعلى درجتين في الخناقة.' },
    bead: { name: 'خرزة زرقا', icon: 'bead', price: 50, repel: 120, desc: 'تمنع العين والأرواح الضعيفة ١٢٠ خطوة.. "عين الحسود فيها عود".' },
  };

  // -------- shops by region --------
  D.shops = {
    cairo: ['bread', 'taameya', 'karkade', 'bead'],
    giza: ['bread', 'taameya', 'karkade', 'erk', 'bead'],
    alex: ['taameya', 'koshari', 'karkade', 'erk', 'yansoon', 'bead'],
    siwa: ['taameya', 'koshari', 'karkade', 'erk', 'yansoon', 'bead'],
    luxor: ['taameya', 'koshari', 'karkade', 'erk', 'yansoon', 'bead'],
    aswan: ['taameya', 'koshari', 'karkade', 'erk', 'yansoon', 'bead'],
    sinai: ['koshari', 'karkade', 'erk', 'yansoon', 'bead'],
    capital: ['koshari', 'karkade', 'erk', 'yansoon', 'bead'],
  };

  // -------- encounter tables --------
  D.encounters = {
    cairo: { lv: [2, 5], list: [['ifrit', 4], ['blackcat', 4], ['tramGhost', 2], ['abuRigl', 1]] },
    giza: { lv: [6, 9], list: [['scorpion', 4], ['ghostCamel', 3], ['mummy', 2], ['blackcat', 1]] },
    pyramid: { lv: [8, 11], list: [['mummy', 4], ['scorpion', 3], ['ifrit', 2]] },
    alex: { lv: [10, 13], list: [['seaSpirit', 4], ['gull', 4], ['tramGhost', 2]] },
    siwa: { lv: [14, 17], list: [['sandSoldier', 3], ['mirage', 3], ['fennec', 3], ['scorpion', 1]] },
    luxor: { lv: [18, 21], list: [['scarab', 3], ['jackal', 3], ['naddaha', 2], ['mummy', 2]] },
    tomb: { lv: [20, 23], list: [['mummy', 3], ['jackal', 3], ['scarab', 2], ['umGhoula', 1]] },
    aswan: { lv: [22, 25], list: [['croc', 3], ['reedSpirit', 4], ['naddaha', 2], ['scarab', 1]] },
    sinai: { lv: [26, 29], list: [['wolf', 3], ['eagle', 3], ['reefSpirit', 3], ['umGhoula', 1]] },
    capital: { lv: [30, 34], list: [['drone', 4], ['smokeSerpent', 3], ['umGhoula', 1], ['abuRigl', 1]] },
  };

  // -------- landmark lore (real history + the game's legend) --------
  D.lore = {
    khan: { title: 'خان الخليلي', region: 'القاهرة', hist: 'سوق اتبنى سنة ١٣٨٢ على إيد الأمير جهاركس الخليلي، أيام المماليك، مكان مقابر الفاطميين. من ساعتها وهو سوق النحاس والفضة والعطارة والفوانيس.', myth: 'جدو بيقول إن في دكانة في الخان عمرها ٦٠٠ سنة.. وإن أصحابها من جيل لجيل حرّاس "الأختام السبعة".' },
    muizz: { title: 'شارع المعز', region: 'القاهرة', hist: 'الشارع الرئيسي للقاهرة الفاطمية من سنة ٩٦٩م، من باب الفتوح لباب زويلة. فيه أكبر تجمع لآثار إسلامية في العالم.', myth: 'بالليل، لما الفوانيس تنور، الأرواح القديمة بتتمشى فيه وبتتفرج على الناس.' },
    zuweila: { title: 'باب زويلة', region: 'القاهرة', hist: 'آخر باب جنوبي باقي من أسوار القاهرة الفاطمية، اتبنى سنة ١٠٩٢. فوقه مدنتين جامع المؤيد شيخ. واتشنق عليه طومان باي سنة ١٥١٧.', myth: 'الناس كانت بتسمّيه "بوابة المتولي". واحنا بنقول: هنا ختم الحكاية الأول.' },
    azhar: { title: 'جامع الأزهر', region: 'القاهرة', hist: 'اتبنى سنة ٩٧٠م وبقى من أقدم الجامعات في العالم اللي لسه شغالة. طلاب من الدنيا كلها بييجوا يدرسوا فيه.', myth: '' },
    fishawy: { title: 'قهوة الفيشاوي', region: 'القاهرة', hist: 'قهوة في الخان عمرها أكتر من ٢٥٠ سنة. نجيب محفوظ — أول عربي ياخد نوبل في الأدب (١٩٨٨) — كان بيقعد فيها.', myth: 'المعلم بيقول إن الشاي بتاعه بيرجّع الروح.. وده حقيقي في اللعبة دي.' },
    pyramids: { title: 'أهرامات الجيزة', region: 'الجيزة', hist: 'خوفو وخفرع ومنقرع، من الأسرة الرابعة (حوالي ٢٥٦٠ ق.م). الهرم الأكبر آخر عجيبة من عجايب الدنيا السبع القديمة اللي لسه واقفة.', myth: 'جوة الهرم الأكبر في أوضة محدش لقاها.. فيها ختم الشمس.' },
    sphinx: { title: 'أبو الهول', region: 'الجيزة', hist: 'تمثال جسم أسد وراس إنسان، منحوت في صخرة واحدة، طوله ٧٣ متر. بيبص ناحية الشرق، ناحية شروق الشمس. اتقال إن مناخيره اتكسرت قبل ما نابليون ييجي بكتير.', myth: 'أبو الهول بيسأل فزورة لكل اللي عايز يدخل الهرم.. واللي يغلط يترمي في الرملة.' },
    gem: { title: 'المتحف المصري الكبير', region: 'الجيزة', hist: 'أكبر متحف في العالم لحضارة واحدة، جنب الأهرامات. اتفتح رسمي في نوفمبر ٢٠٢٥. فيه كنوز توت عنخ آمون كلها لأول مرة في مكان واحد، وتمثال رمسيس التاني العملاق (حوالي ١١ متر) في البهو.', myth: 'لما نقلوا رمسيس للمتحف، الحراس بيقولوا إنه ابتسم.' },
    parade: { title: 'موكب المومياوات الملكية', region: 'القاهرة', hist: 'في أبريل ٢٠٢١، ٢٢ مومياء ملكية اتنقلت في موكب دهبي من المتحف المصري في التحرير لمتحف الحضارة في الفسطاط. الدنيا كلها اتفرجت.', myth: 'في الليلة دي، الملوك شافوا القاهرة الجديدة.. وعجبتهم.' },
    qaitbay: { title: 'قلعة قايتباي', region: 'إسكندرية', hist: 'بناها السلطان الأشرف قايتباي سنة ١٤٧٧ في نفس مكان فنار إسكندرية القديم، واستخدم من حجارته. الفنار كان طوله أكتر من ١٠٠ متر ووقع من الزلازل.', myth: 'لسه في ليالي الشتا، الصيادين بيشوفوا نور الفنار القديم لحظة ويختفي.' },
    biblio: { title: 'مكتبة الإسكندرية', region: 'إسكندرية', hist: 'المكتبة القديمة أسسها البطالمة حوالي ٣٠٠ ق.م وكانت أكبر مكتبة في الدنيا. المكتبة الجديدة اتفتحت سنة ٢٠٠٢، وسطحها شكل قرص شمس مايل، وحيطانها عليها حروف من لغات العالم كله.', myth: 'روح "هيباتيا" — العالمة اللي كانت بتدرّس الرياضة والفلك في إسكندرية — لسه بتحرس الكتب.' },
    corniche: { title: 'كورنيش إسكندرية', region: 'إسكندرية', hist: 'من أطول كورنيشات العالم، حوالي ١٥ كيلو على البحر. والترام الأزرق والأصفر بتاع إسكندرية شغال من سنة ١٨٦٠ — من أقدم الترامات في أفريقيا.', myth: '' },
    shali: { title: 'قلعة شالي', region: 'سيوة', hist: 'قلعة مبنية من "الكرشيف" — طين مخلوط بملح — حوالي سنة ١٢٠٣. سنة ١٩٢٦ مطرت تلات أيام ورا بعض فالقلعة "سالت" وبقت بالشكل ده.', myth: '' },
    oracle: { title: 'معبد الوحي', region: 'سيوة', hist: 'معبد وحي آمون في أغورمي. الإسكندر الأكبر جه هنا سنة ٣٣١ ق.م، والكهنة قالوله إنه ابن آمون.', myth: 'الوحي لسه بيتكلم.. بس مع اللي معاه ختمين على الأقل.' },
    cleopatra: { title: 'عين كليوباترا', region: 'سيوة', hist: 'عين مية طبيعية دافية، اسمها القديم "عين الشمس". هيرودوت كتب عنها. الحكاية بتقول إن كليوباترا عامت فيها، بس محدش متأكد.', myth: '' },
    karnak: { title: 'معبد الكرنك', region: 'الأقصر', hist: 'أكبر مجمع معابد في العالم، اتبنى على مدى ٢٠٠٠ سنة تقريباً. صالة الأعمدة الكبرى فيها ١٣٤ عمود.', myth: 'الأعمدة بتهمس بالليل بأسامي الملوك اللي بنوها.' },
    sphinxes: { title: 'طريق الكباش', region: 'الأقصر', hist: 'طريق طوله حوالي ٢.٧ كيلو بيربط الكرنك بمعبد الأقصر، على جنبه تماثيل أبو الهول وكباش. اتفتح بعد ترميمه في احتفال كبير في نوفمبر ٢٠٢١.', myth: '' },
    valley: { title: 'وادي الملوك', region: 'الأقصر', hist: 'جبّانة ملوك الدولة الحديثة على البر الغربي. هوارد كارتر لقى مقبرة توت عنخ آمون (KV62) سليمة سنة ١٩٢٢.', myth: '"لعنة الفراعنة" اتكلموا عنها في الجرايد بعد موت اللورد كارنارفون.. واحنا هنا هنشوف بنفسنا.' },
    balloons: { title: 'بلالين الأقصر', region: 'الأقصر', hist: 'كل يوم الفجر، عشرات البلالين بتطير فوق البر الغربي ومعبد حتشبسوت ووادي الملوك.', myth: '' },
    nubia: { title: 'قرية غرب سهيل', region: 'أسوان', hist: 'قرية نوبية ملونة على النيل. النوبيين اتهجّروا من أرضهم لما اتبنى السد العالي وبحيرة ناصر في الستينات، بس حافظوا على لغتهم وألوانهم وأغانيهم.', myth: '' },
    philae: { title: 'معبد فيلة', region: 'أسوان', hist: 'معبد إيزيس. لما الميّة كانت هتغرّقه بعد بناء السد، اليونسكو فكّته حتة حتة ونقلته لجزيرة أجيلكيا (١٩٧٧–١٩٨٠). من آخر الأماكن اللي اتكتبت فيها الهيروغليفي.', myth: '' },
    abusimbel: { title: 'معبد أبو سمبل', region: 'أسوان', hist: 'بناه رمسيس التاني منحوت في الجبل. اتنقل كله في الستينات عشان ميغرقش. مرتين في السنة (حوالي ٢٢ فبراير و٢٢ أكتوبر) الشمس بتدخل لحد قدس الأقداس وتنوّر التماثيل.', myth: 'في الشروق ده، الختم السادس بيصحى.' },
    highdam: { title: 'السد العالي', region: 'أسوان', hist: 'اتبنى من ١٩٦٠ لـ ١٩٧٠. وقّف فيضان النيل وولّد كهربا لمصر كلها، وعمل بحيرة ناصر — من أكبر البحيرات الصناعية في العالم.', myth: '' },
    catherine: { title: 'دير سانت كاترين', region: 'سيناء', hist: 'من أقدم الأديرة اللي لسه شغالة في العالم، بناه الإمبراطور جستنيان في القرن السادس. جواه "العليقة المشتعلة" وجامع فاطمي صغير. مكتبته فيها مخطوطات نادرة جداً.', myth: '' },
    mtsinai: { title: 'جبل موسى', region: 'سيناء', hist: 'جبل طوله حوالي ٢٢٨٥ متر. الناس بتطلعه بالليل عشان تشوف الشروق من فوق. فيه ٣٧٥٠ سلمة اسمها "سلالم التوبة".', myth: '' },
    bluehole: { title: 'البلو هول — دهب', region: 'سيناء', hist: 'حفرة في الشعاب المرجانية عمقها أكتر من ١٠٠ متر، من أشهر أماكن الغطس في العالم وأخطرها.', myth: 'البدو بيقولوا إن تحت "القوس" ساكن جني بيحرس كنز.' },
    iconic: { title: 'البرج الأيقوني', region: 'العاصمة الإدارية', hist: 'أطول برج في أفريقيا، حوالي ٣٩٤ متر و٧٧ دور، في حي المال والأعمال في العاصمة الإدارية الجديدة. تصميمه مستوحى من المسلّة الفرعونية.', myth: 'عزّام بيقول إنه "المسلة الأخيرة".. وإنه هيوجّه منها الكسوف على مصر كلها.' },
    capital: { title: 'العاصمة الإدارية الجديدة', region: 'العاصمة الإدارية', hist: 'مدينة جديدة شرق القاهرة. فيها مسجد الفتاح العليم وكاتدرائية ميلاد المسيح — من أكبر المساجد والكنايس في المنطقة — اتفتحوا مع بعض في يناير ٢٠١٩.', myth: '' },
  };
})();
