/* بنك الحظ — محرك اللعبة (من غير أي اتصال بالنت) */
(function (root) {
  'use strict';

  var AR_DIGITS = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
  function ar(v) {
    return String(v).replace(/[0-9]/g, function (d) { return AR_DIGITS[+d]; }).replace(/\./g, '٫');
  }
  function fmtM(v) {
    var s = (Math.round(v * 100) / 100).toString();
    if (s.indexOf('.') > -1) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return ar(s);
  }
  // الوحدة = ٠٫٠١ مليون (يعني 1500 = ١٥ مليون)
  function money(u) {
    if (u === 0) return 'صفر';
    var sign = u < 0 ? '-' : '';
    u = Math.abs(u);
    if (u >= 100) return sign + fmtM(u / 100) + ' مليون';
    return sign + ar(u * 10) + ' ألف';
  }

  var G = [
    { key: 'brown', name: 'بني', color: '#8d5524' },
    { key: 'sky', name: 'سماوي', color: '#7ec8e3' },
    { key: 'pink', name: 'بمبي', color: '#d84f9e' },
    { key: 'orange', name: 'برتقالي', color: '#e8892b' },
    { key: 'red', name: 'أحمر', color: '#d63b3b' },
    { key: 'yellow', name: 'أصفر', color: '#e6c229' },
    { key: 'green', name: 'أخضر', color: '#2f9e57' },
    { key: 'navy', name: 'كحلي', color: '#2a4b8d' }
  ];

  function P(name, short, grp, price, rents, house) {
    return { t: 'prop', name: name, short: short, grp: grp, price: price, rents: rents, house: house };
  }
  function S(name, short) { return { t: 'airport', name: name, short: short, price: 200 }; }
  function C(name, short, deck) { return { t: deck, name: name, short: short }; }

  // ٤٠ خانة على ترتيب طبعة بنك الحظ المصرية (شوارع ومحطات القاهرة).
  // الوحدة = ٠٫٠١ مليون
  var BOARD = [
    { t: 'go', name: 'البداية', short: 'البداية' },
    P('شارع الملك فيصل', 'فيصل', 0, 60, [2, 10, 30, 90, 160, 250], 50),
    C('بريد مصر', 'بريد مصر', 'community'),
    P('شارع الهرم', 'الهرم', 0, 60, [4, 20, 60, 180, 320, 450], 50),
    { t: 'tax', name: 'ضريبة الدخل', short: 'الضرايب', amount: 200 },
    S('محطة الجيزة', 'محطة الجيزة'),
    P('شارع ١٣', 'شارع ١٣', 1, 100, [6, 30, 90, 270, 400, 550], 50),
    C('اجتماعية', 'اجتماعية', 'chance'),
    P('شارع ١٥', 'شارع ١٥', 1, 100, [6, 30, 90, 270, 400, 550], 50),
    P('شارع ٩', 'شارع ٩', 1, 120, [8, 40, 100, 300, 450, 600], 50),
    { t: 'jail', name: 'السجن', short: 'السجن' },
    P('شارع نوال', 'نوال', 2, 140, [10, 50, 150, 450, 625, 750], 100),
    { t: 'util', name: 'شركة الكهرباء', short: 'الكهرباء', price: 150 },
    P('شارع محيي الدين أبو العز', 'محيي الدين', 2, 140, [10, 50, 150, 450, 625, 750], 100),
    P('شارع مصدق', 'مصدق', 2, 160, [12, 60, 180, 500, 700, 900], 100),
    S('محطة كوبري اللمون', 'كوبري اللمون'),
    P('شارع شجرة الدر', 'شجرة الدر', 3, 180, [14, 70, 200, 550, 750, 950], 100),
    C('بريد مصر', 'بريد مصر', 'community'),
    P('شارع أبو الفدا', 'أبو الفدا', 3, 180, [14, 70, 200, 550, 750, 950], 100),
    P('شارع حسن صبري', 'حسن صبري', 3, 200, [16, 80, 220, 600, 800, 1000], 100),
    { t: 'parking', name: 'جراج وانتظار مجاني', short: 'الجراج' },
    P('شارع شهاب', 'شهاب', 4, 220, [18, 90, 250, 700, 875, 1050], 150),
    C('اجتماعية', 'اجتماعية', 'chance'),
    P('شارع البطل أحمد عبد العزيز', 'البطل', 4, 220, [18, 90, 250, 700, 875, 1050], 150),
    P('شارع جامعة الدول العربية', 'جامعة الدول', 4, 240, [20, 100, 300, 750, 925, 1100], 150),
    S('محطة مصر', 'محطة مصر'),
    P('شارع الحجاز', 'الحجاز', 5, 260, [22, 110, 330, 800, 975, 1150], 150),
    P('شارع النزهة', 'النزهة', 5, 260, [22, 110, 330, 800, 975, 1150], 150),
    { t: 'util', name: 'شركة المياه', short: 'المياه', price: 150 },
    P('شارع المرغني', 'المرغني', 5, 280, [24, 120, 360, 850, 1025, 1200], 150),
    { t: 'gotojail', name: 'روح السجن', short: 'روح السجن' },
    P('شارع شريف', 'شريف', 6, 300, [26, 130, 390, 900, 1100, 1275], 200),
    P('شارع ٢٦ يوليو', '٢٦ يوليو', 6, 300, [26, 130, 390, 900, 1100, 1275], 200),
    C('بريد مصر', 'بريد مصر', 'community'),
    P('شارع البستان', 'البستان', 6, 320, [28, 150, 450, 1000, 1200, 1400], 200),
    S('محطة باب اللوق', 'باب اللوق'),
    C('اجتماعية', 'اجتماعية', 'chance'),
    P('شارع سليمان باشا', 'سليمان باشا', 7, 350, [35, 175, 500, 1100, 1300, 1500], 200),
    { t: 'tax', name: 'ضريبة الترفيه', short: 'الترفيه', amount: 100 },
    P('شارع قصر النيل', 'قصر النيل', 7, 400, [50, 200, 600, 1400, 1700, 2000], 200)
  ];
  root.__BOARD_LEN_CHECK = BOARD.length;

  // ---------- كروت الحظ والمجتمع ----------
  var CHANCE = [
    { text: 'روح البداية وخد ٢ مليون', act: { type: 'move', to: 0, collect: true } },
    { text: 'روح السجن على طول، من غير ما تعدي البداية', act: { type: 'jail' } },
    { text: 'رجعت ٣ شوارع لورا، نسيت الموبايل في البيت', act: { type: 'back', n: 3 } },
    { text: 'مخالفة مرور: ادفع ١ مليون', act: { type: 'pay', amount: 100 } },
    { text: 'كسبت القضية: اقبض ١ مليون', act: { type: 'collect', amount: 100 } },
    { text: 'روح شارع قصر النيل، ولو عليها حد ادفعله الإيجار', act: { type: 'move', to: 39, collect: true } },
    { text: 'روح شارع شريف', act: { type: 'move', to: 31, collect: true } },
    { text: 'عيد ميلادك النهاردة: كل لاعب يدفعلك ٥٠٠ ألف', act: { type: 'fromEach', amount: 50 } },
    { text: 'كارت خروج من السجن — احتفظ بيه', act: { type: 'jailcard' } },
    { text: 'عزومة على حسابك: ادفع لكل لاعب ٥٠٠ ألف', act: { type: 'toEach', amount: 50 } },
    { text: 'روح أقرب محطة وادفع ضعف الإيجار', act: { type: 'nearest', kind: 'airport' } },
    { text: 'روح أقرب شركة مرافق وادفع ١٠ أضعاف النرد', act: { type: 'nearest', kind: 'util' } },
    { text: 'صيانة الشقة: ادفع ٢٥٠ ألف لكل بيت ومليون لكل فندق', act: { type: 'repairs', perHouse: 25, perHotel: 100 } },
    { text: 'ورثت من عمتك: اقبض ٢ مليون', act: { type: 'collect', amount: 200 } },
    { text: 'اتخدت مخالفة على الدائري: ادفع ٥٠٠ ألف', act: { type: 'pay', amount: 50 } }
  ];
  var COMMUNITY = [
    { text: 'الچيك نزل: اقبض ٢ مليون', act: { type: 'collect', amount: 200 } },
    { text: 'البنك غلط في حسابك لصالحك: اقبض ٢ مليون', act: { type: 'collect', amount: 200 } },
    { text: 'الجيران زنقوك على السلم، ادفع ٣٠٠ ألف', act: { type: 'pay', amount: 30 } },
    { text: 'فاتورة الدكتور: ادفع ٥٠٠ ألف', act: { type: 'pay', amount: 50 } },
    { text: 'كارت خروج من السجن — خدت حقك منه', act: { type: 'jailcard' } },
    { text: 'البواب بلّغ عنك: روح السجن', act: { type: 'jail' } },
    { text: 'الجمعية لفت: كل لاعب يدفعلك ٥٠٠ ألف', act: { type: 'fromEach', amount: 50 } },
    { text: 'مصاريف المدرسة: ادفع ١ مليون', act: { type: 'pay', amount: 100 } },
    { text: 'استرداد ضريبة: اقبض ٥٠٠ ألف', act: { type: 'collect', amount: 50 } },
    { text: 'صيانة العمارة: ادفع ٢٥٠ ألف لكل بيت ومليون لكل فندق', act: { type: 'repairs', perHouse: 25, perHotel: 100 } },
    { text: 'بيعت العفش القديم: اقبض ١ مليون', act: { type: 'collect', amount: 100 } },
    { text: 'روح البداية وخد ٢ مليون', act: { type: 'move', to: 0, collect: true } }
  ];

  var COLORS = ['#d63b3b', '#2a6fdb', '#2f9e57', '#e8892b'];
  var JAIL = 10, GO = 0, FREE = 20, GOJAIL = 30;

  var DEFAULTS = {
    cash: 1500,        // ١٥ مليون
    passGo: 200,       // ٢ مليون
    jailFine: 50,      // ٥٠٠ ألف
    roundLimit: 20,    // أقصى عدد جولات قبل حسم اللعبة بالثروة
    maxDoubles: 3
  };

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function newGame(names, opts) {
    opts = opts || {};
    var cfg = {};
    for (var k in DEFAULTS) cfg[k] = (opts[k] !== undefined ? opts[k] : DEFAULTS[k]);
    var rng = opts.rng || Math.random;
    var players = names.map(function (n, i) {
      return {
        id: i, name: n, color: COLORS[i % 4], cash: cfg.cash, pos: 0,
        inJail: false, jailTurns: 0, jailCards: 0, bankrupt: false, props: []
      };
    });
    var st = {
      cfg: cfg,
      players: players,
      current: 0,
      round: 1,
      phase: 'roll',
      dice: [1, 1],
      doubles: 0,
      log: [],
      pending: null,
      owners: {},
      chance: shuffle(CHANCE.slice(), rng),
      community: shuffle(COMMUNITY.slice(), rng),
      ci: 0, mi: 0,
      over: null,
      seedRng: rng,
      seq: 0
    };
    log(st, 'يالله بينا! ' + players.map(function (p) { return p.name; }).join(' ضد ') + '.');
    return st;
  }

  function shuffle(a, rng) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function log(st, msg) {
    st.seq++;
    st.log.push({ n: st.seq, msg: msg, player: st.current });
    if (st.log.length > 120) st.log.shift();
  }

  function cur(st) { return st.players[st.current]; }
  function alive(st) { return st.players.filter(function (p) { return !p.bankrupt; }); }
  function sq(i) { return BOARD[((i % 40) + 40) % 40]; }
  function own(st, i) { return st.owners[i] || null; }

  function rollDie(rng) { return 1 + Math.floor(rng() * 6); }

  function moveTo(st, p, to, collect) {
    var from = p.pos;
    p.pos = ((to % 40) + 40) % 40;
    if (collect && p.pos < from) {
      p.cash += st.cfg.passGo;
      log(st, p.name + ' عدّى البداية وخد ' + money(st.cfg.passGo));
    }
    return p.pos;
  }

  function moveBy(st, p, n) {
    var from = p.pos;
    var to = from + n;
    if (n > 0 && to >= 40) {
      p.cash += st.cfg.passGo;
      log(st, p.name + ' عدّى البداية وخد ' + money(st.cfg.passGo));
    }
    p.pos = ((to % 40) + 40) % 40;
    return p.pos;
  }

  function countGroup(st, p, grp) {
    var n = 0;
    for (var i = 0; i < 40; i++) {
      var s = BOARD[i], o = st.owners[i];
      if (s.t === 'prop' && s.grp === grp && o && o.owner === p.id) n++;
    }
    return n;
  }
  function groupSize(grp) {
    var n = 0;
    for (var i = 0; i < 40; i++) if (BOARD[i].t === 'prop' && BOARD[i].grp === grp) n++;
    return n;
  }
  function countType(st, p, t) {
    var n = 0;
    for (var i = 0; i < 40; i++) {
      var o = st.owners[i];
      if (BOARD[i].t === t && o && o.owner === p.id && !o.mortgaged) n++;
    }
    return n;
  }

  function calcRent(st, i, diceSum, mods) {
    mods = mods || {};
    var s = BOARD[i], o = st.owners[i];
    if (!o || o.mortgaged) return 0;
    var owner = st.players[o.owner];
    if (s.t === 'prop') {
      var base = s.rents[o.houses];
      if (o.houses === 0 && countGroup(st, owner, s.grp) === groupSize(s.grp)) base = base * 2;
      return base;
    }
    if (s.t === 'airport') {
      var n = countType(st, owner, 'airport');
      var rent = 25 * Math.pow(2, Math.max(0, n - 1));
      return mods.airportDouble ? rent * 2 : rent;
    }
    if (s.t === 'util') {
      var u = countType(st, owner, 'util');
      var mult = (mods.utilTen || u >= 2) ? 10 : 4;
      return mult * diceSum;
    }
    return 0;
  }

  // ---------- فلوس وإفلاس ----------
  function raiseCash(st, p, need) {
    var guard = 0;
    while (p.cash < need && guard++ < 80) {
      var sold = false;
      // ١) بيع بيوت من أغلى مجموعة
      var best = null;
      for (var k = 0; k < p.props.length; k++) {
        var i = p.props[k], o = st.owners[i], s = BOARD[i];
        if (o && o.houses > 0 && (!best || s.house > BOARD[best].house)) best = i;
      }
      if (best !== null) {
        var o2 = st.owners[best], s2 = BOARD[best];
        o2.houses--;
        p.cash += Math.floor(s2.house / 2);
        log(st, p.name + ' باع بيت في ' + s2.name + ' بـ' + money(Math.floor(s2.house / 2)));
        sold = true;
      }
      if (!sold) {
        // ٢) رهن عقار
        var target = null;
        for (var j = 0; j < p.props.length; j++) {
          var ii = p.props[j], oo = st.owners[ii];
          if (oo && !oo.mortgaged && oo.houses === 0) { target = ii; break; }
        }
        if (target !== null) {
          var o3 = st.owners[target], s3 = BOARD[target];
          o3.mortgaged = true;
          var v = Math.floor(s3.price / 2);
          p.cash += v;
          log(st, p.name + ' رهن ' + s3.name + ' بـ' + money(v));
          sold = true;
        }
      }
      if (!sold) break;
    }
  }

  function checkWin(st) {
    var a = alive(st);
    if (a.length === 1 && !st.over) {
      st.over = { winnerId: a[0].id, reason: 'bankruptcy' };
      st.phase = 'over';
      log(st, 'خلصت! ' + a[0].name + ' آخر واحد واقف وكسب.');
    }
  }

  function goBankrupt(st, p, creditor) {
    log(st, '💥 ' + p.name + ' أفلس وطلع من اللعبة.');
    if (creditor && !creditor.bankrupt) {
      creditor.cash += Math.max(0, p.cash);
      p.cash = 0;
      p.props.forEach(function (i) {
        var o = st.owners[i];
        if (!o) return;
        o.owner = creditor.id;
        o.houses = 0;
        if (creditor.props.indexOf(i) === -1) creditor.props.push(i);
      });
    } else {
      p.props.forEach(function (i) { delete st.owners[i]; });
    }
    p.props = [];
    p.cash = 0;
    p.bankrupt = true;
    p.inJail = false;
    if (st.pending) st.pending = null;
    checkWin(st);
  }

  function charge(st, p, amount, creditor, reason) {
    amount = Math.max(0, Math.round(amount));
    if (amount === 0) return true;
    if (p.cash < amount) raiseCash(st, p, amount);
    if (p.cash < amount) {
      if (creditor) creditor.cash += p.cash;
      log(st, p.name + ' مش لاحق يدفع ' + money(amount) + ' (' + reason + ')');
      goBankrupt(st, p, creditor);
      return false;
    }
    p.cash -= amount;
    if (creditor) {
      creditor.cash += amount;
      log(st, p.name + ' دفع ' + money(amount) + ' لـ' + creditor.name + ' — ' + reason);
    } else {
      log(st, p.name + ' دفع ' + money(amount) + ' للبنك — ' + reason);
    }
    return true;
  }

  function collect(st, p, amount, reason) {
    p.cash += amount;
    log(st, p.name + ' قبض ' + money(amount) + ' — ' + reason);
  }

  function sendToJail(st, p, why) {
    p.pos = JAIL;
    p.inJail = true;
    p.jailTurns = 0;
    st.doubles = 0;
    st.again = false;
    log(st, p.name + ' دخل السجن' + (why ? ' — ' + why : ''));
  }

  function resolveLanding(st, p, mods) {
    mods = mods || {};
    var i = p.pos, s = BOARD[i];
    st.phase = 'end';
    if (s.t === 'prop' || s.t === 'airport' || s.t === 'util') {
      var o = st.owners[i];
      if (!o) {
        if (p.cash >= s.price) {
          st.pending = { type: 'buy', square: i };
          st.phase = 'buy';
          log(st, s.name + ' فاضية بـ' + money(s.price) + '.');
        } else {
          log(st, s.name + ' فاضية بـ' + money(s.price) + ' — معاكش كفاية.');
        }
        return;
      }
      if (o.owner === p.id) { log(st, s.name + ' بتاعتك.'); return; }
      if (o.mortgaged) { log(st, s.name + ' مرهونة عند ' + st.players[o.owner].name + ' — مفيش إيجار.'); return; }
      var owner = st.players[o.owner];
      var rent = calcRent(st, i, st.dice[0] + st.dice[1], mods);
      charge(st, p, rent, owner, 'إيجار ' + s.name);
      return;
    }
    if (s.t === 'tax') { charge(st, p, s.amount, null, s.name); return; }
    if (s.t === 'chance') { drawCard(st, p, 'chance'); return; }
    if (s.t === 'community') { drawCard(st, p, 'community'); return; }
    if (s.t === 'gotojail') { sendToJail(st, p, 'خانة السجن'); return; }
    if (s.t === 'go') { log(st, p.name + ' واقف على البداية.'); return; }
    if (s.t === 'jail') { log(st, p.name + ' زائر في السجن، مش مسجون.'); return; }
    if (s.t === 'parking') { log(st, p.name + ' ارتاح في الجراج.'); return; }
  }

  function drawCard(st, p, deck) {
    var cards = deck === 'chance' ? st.chance : st.community;
    var idx = deck === 'chance' ? st.ci : st.mi;
    var c = cards[idx % cards.length];
    if (deck === 'chance') st.ci++; else st.mi++;
    st.lastCard = { deck: deck, text: c.text, n: (st.lastCard ? st.lastCard.n + 1 : 1) };
    log(st, (deck === 'chance' ? '🃏 حظ: ' : '🃏 مجتمع: ') + c.text);
    applyCard(st, p, c.act);
  }

  function applyCard(st, p, act) {
    var i;
    switch (act.type) {
      case 'collect': collect(st, p, act.amount, 'كارت'); break;
      case 'pay': charge(st, p, act.amount, null, 'كارت'); break;
      case 'jail': sendToJail(st, p, 'كارت'); break;
      case 'jailcard':
        p.jailCards++;
        log(st, p.name + ' معاه كارت خروج من السجن.');
        break;
      case 'move':
        moveTo(st, p, act.to, true);
        log(st, p.name + ' راح على ' + BOARD[p.pos].name + '.');
        if (!p.bankrupt) resolveLanding(st, p, {});
        break;
      case 'back':
        moveBy(st, p, -act.n);
        log(st, p.name + ' رجع لـ' + BOARD[p.pos].name + '.');
        if (!p.bankrupt) resolveLanding(st, p, {});
        break;
      case 'nearest':
        var want = act.kind === 'airport' ? 'airport' : 'util';
        var found = -1;
        for (var k = 1; k <= 40; k++) {
          var j = (p.pos + k) % 40;
          if (BOARD[j].t === want) { found = j; break; }
        }
        if (found < 0) break;
        moveTo(st, p, found, true);
        log(st, p.name + ' راح على ' + BOARD[found].name + '.');
        if (!p.bankrupt) resolveLanding(st, p, want === 'airport' ? { airportDouble: true } : { utilTen: true });
        break;
      case 'fromEach':
        alive(st).forEach(function (q) {
          if (q.id === p.id) return;
          charge(st, q, act.amount, p, 'كارت لصالح ' + p.name);
        });
        break;
      case 'toEach':
        alive(st).forEach(function (q) {
          if (q.id === p.id) return;
          charge(st, p, act.amount, q, 'كارت لكل اللاعبين');
        });
        break;
      case 'repairs':
        var houses = 0, hotels = 0;
        p.props.forEach(function (idx) {
          var o = st.owners[idx];
          if (!o) return;
          if (o.houses >= 5) hotels++; else houses += o.houses;
        });
        charge(st, p, houses * act.perHouse + hotels * act.perHotel, null, 'صيانة');
        break;
    }
  }

  function roll(st) {
    if (st.over) return null;
    if (st.phase !== 'roll') return null;
    var p = cur(st);
    var d1 = rollDie(st.seedRng), d2 = rollDie(st.seedRng);
    st.dice = [d1, d2];
    var dbl = d1 === d2;
    log(st, '🎲 ' + p.name + ': ' + ar(d1) + ' + ' + ar(d2) + ' = ' + ar(d1 + d2) + (dbl ? ' (دبل)' : ''));
    if (dbl) st.doubles++; else st.doubles = 0;
    if (dbl && st.doubles >= st.cfg.maxDoubles) {
      log(st, 'تلات دبل ورا بعض!');
      sendToJail(st, p, 'تلات دبل');
      st.phase = 'end';
      return { d1: d1, d2: d2, doubles: dbl };
    }
    moveBy(st, p, d1 + d2);
    resolveLanding(st, p, {});
    if (!st.over && dbl && !p.inJail && st.phase !== 'buy') st.again = true;
    return { d1: d1, d2: d2, doubles: dbl };
  }

  function buy(st) {
    if (st.phase !== 'buy' || !st.pending) return false;
    var i = st.pending.square, s = BOARD[i], p = cur(st);
    if (p.cash < s.price) { log(st, 'مش معاك كفاية لـ' + s.name + '.'); return false; }
    p.cash -= s.price;
    st.owners[i] = { owner: p.id, houses: 0, mortgaged: false };
    p.props.push(i);
    log(st, '✅ ' + p.name + ' اشترى ' + s.name + ' بـ' + money(s.price) + '.');
    st.pending = null;
    st.phase = 'end';
    return true;
  }

  function declineBuy(st) {
    if (st.phase !== 'buy') return false;
    log(st, cur(st).name + ' قال مش عايز ' + BOARD[st.pending.square].name + '.');
    st.pending = null;
    st.phase = 'end';
    return true;
  }

  // ---------- السجن ----------
  function payJail(st) {
    if (st.phase !== 'jail') return false;
    var p = cur(st);
    if (!charge(st, p, st.cfg.jailFine, null, 'غرامة الخروج من السجن')) { st.phase = 'end'; return false; }
    p.inJail = false; p.jailTurns = 0; st.phase = 'roll';
    log(st, p.name + ' دفع الغرامة وطلع من السجن.');
    return true;
  }

  function useJailCard(st) {
    if (st.phase !== 'jail') return false;
    var p = cur(st);
    if (p.jailCards <= 0) return false;
    p.jailCards--; p.inJail = false; p.jailTurns = 0; st.phase = 'roll';
    log(st, p.name + ' طلع من السجن بكارت الخروج.');
    return true;
  }

  function rollJail(st) {
    if (st.phase !== 'jail') return null;
    var p = cur(st);
    var d1 = rollDie(st.seedRng), d2 = rollDie(st.seedRng);
    st.dice = [d1, d2];
    log(st, '🎲 ' + p.name + ' في السجن: ' + ar(d1) + ' + ' + ar(d2));
    if (d1 === d2) {
      p.inJail = false; p.jailTurns = 0;
      log(st, 'دبل! ' + p.name + ' خرج من السجن.');
      moveBy(st, p, d1 + d2);
      resolveLanding(st, p, {});
      if (st.phase !== 'buy' && !st.over) st.phase = 'end';
      return { d1: d1, d2: d2, doubles: true };
    }
    p.jailTurns++;
    if (p.jailTurns >= 3) {
      log(st, 'تالت محاولة فاشلة — لازم يدفع الغرامة.');
      if (charge(st, p, st.cfg.jailFine, null, 'غرامة بعد ٣ محاولات')) {
        p.inJail = false; p.jailTurns = 0;
        moveBy(st, p, d1 + d2);
        resolveLanding(st, p, {});
        if (st.phase !== 'buy' && !st.over) st.phase = 'end';
      } else { st.phase = 'end'; }
    } else {
      log(st, 'مفيش دبل، ' + p.name + ' قعد في السجن.');
      st.phase = 'end';
    }
    return { d1: d1, d2: d2, doubles: false };
  }

  // ---------- البناء والرهن ----------
  function groupProps(grp) {
    var out = [];
    for (var i = 0; i < 40; i++) if (BOARD[i].t === 'prop' && BOARD[i].grp === grp) out.push(i);
    return out;
  }

  function canBuild(st, i) {
    var s = BOARD[i], o = st.owners[i];
    if (!s || s.t !== 'prop') return { ok: false, why: 'الخانة دي مش عقار' };
    if (!o) return { ok: false, why: 'مش مملوكة لحد' };
    var p = st.players[o.owner], gp = groupProps(s.grp);
    var mine = gp.filter(function (k) { return st.owners[k] && st.owners[k].owner === o.owner; });
    if (mine.length !== gp.length) return { ok: false, why: 'محتاج كل ألوان المجموعة' };
    if (gp.some(function (k) { return st.owners[k].mortgaged; })) return { ok: false, why: 'في عقار مرهون في المجموعة' };
    if (o.houses >= 5) return { ok: false, why: 'عليها فندق خلاص' };
    var min = Math.min.apply(null, gp.map(function (k) { return st.owners[k].houses; }));
    if (o.houses > min) return { ok: false, why: 'لازم تبني بالتساوي على المجموعة' };
    if (p.cash < s.house) return { ok: false, why: 'مش معاك كفاية' };
    return { ok: true, cost: s.house };
  }

  function build(st, i) {
    var c = canBuild(st, i);
    if (!c.ok) { log(st, 'مش هينفع تبني: ' + c.why); return false; }
    var o = st.owners[i], s = BOARD[i], p = st.players[o.owner];
    p.cash -= c.cost;
    o.houses++;
    log(st, '🏠 ' + p.name + ' بنى ' + (o.houses === 5 ? 'فندق' : 'بيت ' + ar(o.houses)) + ' في ' + s.name + ' بـ' + money(c.cost));
    return true;
  }

  function sellHouse(st, i) {
    var o = st.owners[i], s = BOARD[i];
    if (!o || o.houses <= 0) return false;
    var p = st.players[o.owner], gp = groupProps(s.grp);
    var max = Math.max.apply(null, gp.map(function (k) { return st.owners[k].houses; }));
    if (o.houses < max) { log(st, 'لازم تبيع بالتساوي.'); return false; }
    o.houses--;
    var back = Math.floor(s.house / 2);
    p.cash += back;
    log(st, p.name + ' باع بناء في ' + s.name + ' بـ' + money(back));
    return true;
  }

  function mortgage(st, i) {
    var o = st.owners[i], s = BOARD[i];
    if (!o || o.mortgaged || o.houses > 0) return false;
    o.mortgaged = true;
    var v = Math.floor(s.price / 2);
    st.players[o.owner].cash += v;
    log(st, st.players[o.owner].name + ' رهن ' + s.name + ' بـ' + money(v));
    return true;
  }

  function unmortgage(st, i) {
    var o = st.owners[i], s = BOARD[i];
    if (!o || !o.mortgaged) return false;
    var cost = Math.ceil(s.price * 0.55);
    var p = st.players[o.owner];
    if (p.cash < cost) { log(st, 'مش معاك كفاية لفك الرهن (' + money(cost) + ').'); return false; }
    p.cash -= cost;
    o.mortgaged = false;
    log(st, p.name + ' فك رهن ' + s.name + ' بـ' + money(cost));
    return true;
  }

  // ---------- الثروة ونهاية الدور ----------
  function netWorth(st, p) {
    var v = p.cash;
    p.props.forEach(function (i) {
      var s = BOARD[i], o = st.owners[i];
      if (!o) return;
      if (o.mortgaged) { v += Math.floor(s.price / 2); return; }
      v += s.price + o.houses * (s.house || 0);
    });
    return v;
  }

  function finishByWealth(st) {
    if (st.over) return;
    var a = alive(st);
    var best = a[0];
    a.forEach(function (p) { if (netWorth(st, p) > netWorth(st, best)) best = p; });
    st.over = { winnerId: best.id, reason: 'wealth', round: st.round };
    st.phase = 'over';
    log(st, 'خلصت الجولات! ' + best.name + ' أغنى واحد وكسب.');
  }

  function endTurn(st) {
    if (st.over) return;
    var p = cur(st);
    if (!p.bankrupt && st.again && !p.inJail && st.phase !== 'buy') {
      st.again = false; st.phase = 'roll';
      log(st, p.name + ' معاه دبل، يرمي تاني.');
      return;
    }
    st.again = false; st.doubles = 0; st.pending = null;
    var n = st.current, guard = 0;
    do { n = (n + 1) % st.players.length; guard++; } while (st.players[n].bankrupt && guard < 12);
    if (n <= st.current) st.round++;
    st.current = n;
    st.phase = 'roll';
    var q = cur(st);
    if (q.inJail) {
      st.phase = 'jail';
      log(st, q.name + ' في السجن: يدفع، يرمي دبل، أو يستخدم كارت.');
    }
    if (st.round > st.cfg.roundLimit) finishByWealth(st);
  }

  var api = {
    BOARD: BOARD, GROUPS: G, CHANCE: CHANCE, COMMUNITY: COMMUNITY, COLORS: COLORS,
    ar: ar, money: money, newGame: newGame, roll: roll, buy: buy, declineBuy: declineBuy,
    endTurn: endTurn, payJail: payJail, useJailCard: useJailCard, rollJail: rollJail,
    canBuild: canBuild, build: build, sellHouse: sellHouse, mortgage: mortgage,
    unmortgage: unmortgage, netWorth: netWorth, calcRent: calcRent, groupProps: groupProps,
    countGroup: countGroup, groupSize: groupSize, mulberry32: mulberry32, log: log,
    sq: function (i) { return BOARD[i]; },
    resolveLanding: resolveLanding, drawCard: drawCard, applyCard: applyCard, charge: charge
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.BankGame = api;
})(typeof window !== 'undefined' ? window : globalThis);
