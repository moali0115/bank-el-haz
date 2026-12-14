(function () {
  'use strict';
  var G = window.BankGame;
  var SAVE = 'bank-el-haz-v1';
  var st = null;
  var shownCard = 0;
  var lastHit = -1;

  function $(s) { return document.querySelector(s); }
  function h(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  function edgeClass(i) {
    if (i === 0 || i === 10 || i === 20 || i === 30) return 'corner';
    if (i < 10) return 'e-bottom';
    if (i < 20) return 'e-left';
    if (i < 30) return 'e-top';
    return 'e-right';
  }
  function gridPos(i) {
    if (i === 0) return [11, 11];
    if (i < 10) return [11, 11 - i];
    if (i === 10) return [11, 1];
    if (i < 20) return [21 - i, 1];
    if (i === 20) return [1, 1];
    if (i < 30) return [1, i - 19];
    if (i === 30) return [1, 11];
    return [i - 29, 11];
  }
  function shortMoney(u) {
    if (u >= 100) { var m = Math.round(u / 100 * 10) / 10; return G.ar(String(m).replace(/\.0$/, '')); }
    return G.ar(Math.round(u * 10)) + ' ألف';
  }

  // ---------- بناء اللوحة ----------
  var cellEls = {};
  function buildBoard() {
    var board = $('#board');
    board.innerHTML = '';
    cellEls = {};
    for (var i = 0; i < 40; i++) {
      var gp = gridPos(i);
      var c = h('div', 'cell ' + edgeClass(i));
      c.style.gridRow = gp[0];
      c.style.gridColumn = gp[1];
      c.dataset.i = i;
      c.addEventListener('click', onCellTap);
      board.appendChild(c);
      cellEls[i] = c;
    }
    var center = h('div', 'center');
    center.innerHTML =
      '<div class="logo">بنك الحظ<span>شوارع القاهرة · ٤٠ خانة</span></div>' +
      '<div class="dice"><div class="die" id="d1">؟</div><div class="die" id="d2">؟</div></div>' +
      '<div class="turnline" id="turnline"></div>' +
      '<button class="primary" id="actBtn">ارمي النرد</button>' +
      '<div class="centerbtns"><button class="primary ghost" id="rulesBtn">القواعد</button>' +
      '<button class="primary ghost" id="logBtn">السجل</button></div>';
    center.style.gridArea = '2 / 2 / 11 / 11';
    board.appendChild(center);
    $('#actBtn').addEventListener('click', act);
    $('#rulesBtn').addEventListener('click', openRules);
    $('#logBtn').addEventListener('click', openLog);
  }

  function housesHTML(o, i) {
    if (!o || !o.houses) return '';
    var s = G.BOARD[i];
    if (s.t !== 'prop') return '';
    if (o.houses >= 5) return '<div class="houses"><span class="hs hotel"></span></div>';
    var out = '<div class="houses">';
    for (var k = 0; k < o.houses; k++) out += '<span class="hs"></span>';
    return out + '</div>';
  }

  function renderCells() {
    for (var i = 0; i < 40; i++) {
      var s = G.BOARD[i], o = st.owners[i], c = cellEls[i];
      var cls = 'cell ' + edgeClass(i);
      var inner = '';
      if (s.t === 'prop') {
        inner = '<div class="band" style="--c:' + G.GROUPS[s.grp].color + '"></div>' +
          '<div class="cname">' + esc(s.short || s.name) + '</div>' + housesHTML(o, i);
      } else if (s.t === 'airport') {
        cls += ' airport';
        inner = '<div class="band" style="--c:#6b7280"></div><div class="cname">' + esc(s.short || s.name) + '</div>';
      } else if (s.t === 'util') {
        cls += ' util';
        inner = '<div class="band" style="--c:#0ea5a5"></div><div class="cname">' + esc(s.short || s.name) + '</div>';
      } else if (s.t === 'go') { cls += ' corner go'; inner = '<div class="ctxt">البداية</div>'; }
      else if (s.t === 'jail') { cls += ' corner jailc'; inner = '<div class="ctxt">السجن<br>زيارة</div>'; }
      else if (s.t === 'parking') { cls += ' corner free'; inner = '<div class="ctxt">الجراج<br>انتظار مجاني</div>'; }
      else if (s.t === 'gotojail') { cls += ' corner gojail'; inner = '<div class="ctxt">روح<br>السجن</div>'; }
      else if (s.t === 'chance') { cls += ' chance'; inner = '<div class="cname">' + esc(s.short) + '</div>'; }
      else if (s.t === 'community') { cls += ' community'; inner = '<div class="cname">' + esc(s.short) + '</div>'; }
      else if (s.t === 'tax') { cls += ' taxc'; inner = '<div class="cname">' + esc(s.short || s.name) + '</div>'; }

      if (o) {
        cls += ' owned';
        if (o.mortgaged) cls += ' mort';
        c.style.setProperty('--own', G.COLORS[o.owner]);
      } else {
        c.style.removeProperty('--own');
      }
      if (i === lastHit) cls += ' hit';
      c.className = cls;
      c.innerHTML = inner;

      var here = st.players.filter(function (p) { return !p.bankrupt && p.pos === i; });
      if (here.length) {
        var tk = h('div', 'tokens');
        here.forEach(function (p) {
          var d = h('span', 'tok', G.ar(p.id + 1));
          d.style.background = p.color;
          tk.appendChild(d);
        });
        c.appendChild(tk);
      }
    }
  }

  // ---------- اللوحة السفلية والوسط ----------
  function renderPanel() {
    var wrap = $('#players');
    wrap.innerHTML = '';
    st.players.forEach(function (p, idx) {
      var chip = h('div', 'pchip' + (idx === st.current && !st.over ? ' active' : '') + (p.bankrupt ? ' dead' : ''));
      var name = h('div', 'pname');
      var dot = h('span', 'pdot');
      dot.style.background = p.color;
      name.appendChild(dot);
      name.appendChild(document.createTextNode(p.name));
      chip.appendChild(name);
      chip.appendChild(h('div', 'pcash', G.money(p.cash)));
      var meta = p.bankrupt ? 'أفلس' : (p.inJail ? 'في السجن' : G.ar(p.props.length) + ' عقار');
      if (!p.bankrupt && p.jailCards > 0) meta += ' · كارت خروج';
      chip.appendChild(h('div', 'pmeta', meta));
      wrap.appendChild(chip);
    });
    var logEl = $('#log');
    logEl.innerHTML = '';
    st.log.slice(-20).forEach(function (l) { logEl.appendChild(h('div', '', esc(l.msg))); });
  }

  function renderHoldings() {
    var box = $('#holdings');
    if (!box) return;
    box.innerHTML = '';
    var p = st.over ? st.players[st.over.winnerId] : st.players[st.current];
    box.appendChild(h('span', 'holdtitle', (st.over ? 'عقارات ' : 'عقارات ') + esc(p.name)));
    if (!p.props.length) { box.appendChild(h('span', 'hold', 'لسه مفيش')); return; }
    p.props.slice().sort(function (a, b) { return a - b; }).forEach(function (i) {
      var s = G.BOARD[i], o = st.owners[i];
      if (!o) return;
      var pill = h('span', 'hold' + (o.mortgaged ? ' mort' : ''));
      var d = h('span', 'hd');
      d.style.background = s.t === 'prop' ? G.GROUPS[s.grp].color : (s.t === 'airport' ? '#6b7280' : '#0ea5a5');
      pill.appendChild(d);
      pill.appendChild(document.createTextNode(s.name));
      if (o.houses) pill.appendChild(h('span', 'hh', housesText(o.houses)));
      pill.addEventListener('click', function () { openDetail(i); });
      box.appendChild(pill);
    });
  }

  function renderCenter() {
    var d1 = $('#d1'), d2 = $('#d2');
    d1.textContent = G.ar(st.dice[0]);
    d2.textContent = G.ar(st.dice[1]);
    var p = st.players[st.current];
    var tl = $('#turnline');
    var btn = $('#actBtn');
    if (st.over) {
      tl.innerHTML = 'خلصت اللعبة';
      btn.textContent = 'النتيجة';
      return;
    }
    tl.innerHTML = 'دور <b>' + esc(p.name) + '</b> · ' + G.money(p.cash);
    if (st.phase === 'roll') btn.textContent = st.again ? 'ارمي تاني' : 'ارمي النرد';
    else if (st.phase === 'buy') btn.textContent = 'قرار الشراء';
    else if (st.phase === 'jail') btn.textContent = 'قرار السجن';
    else btn.textContent = 'إنهاء الدور';
  }

  function render() {
    if (!st) return;
    renderCells();
    renderPanel();
    renderHoldings();
    renderCenter();
    var badge = $('#roundBadge');
    badge.textContent = st.over ? 'خلصت' : 'جولة ' + G.ar(st.round) + ' / ' + G.ar(st.cfg.roundLimit);
  }

  function save() {
    try {
      var copy = JSON.parse(JSON.stringify(st, function (k, v) { return k === 'seedRng' ? undefined : v; }));
      localStorage.setItem(SAVE, JSON.stringify(copy));
    } catch (e) { /* التخزين مش متاح */ }
  }

  function load() {
    try {
      var raw = localStorage.getItem(SAVE);
      if (!raw) return null;
      var s = JSON.parse(raw);
      if (!s || !s.players || !s.players.length) return null;
      s.seedRng = Math.random;
      return s;
    } catch (e) { return null; }
  }

  function clearSave() { try { localStorage.removeItem(SAVE); } catch (e) {} }

  function sync(opts) {
    opts = opts || {};
    save();
    render();
    if (st.over) { showOver(); return; }
    if (st.lastCard && st.lastCard.n !== shownCard) {
      shownCard = st.lastCard.n;
      openCard();
      return;
    }
    if (st.phase === 'buy' && !opts.silentBuy) openBuy();
  }

  function act() {
    if (!st) return;
    if (st.over) { showOver(); return; }
    if (st.phase === 'roll') {
      var dice = document.querySelectorAll('.die');
      dice.forEach(function (d) { d.classList.add('rolling'); });
      setTimeout(function () {
        dice.forEach(function (d) { d.classList.remove('rolling'); });
        G.roll(st);
        lastHit = st.players[st.current].pos;
        sync();
        setTimeout(function () { lastHit = -1; renderCells(); }, 750);
      }, 260);
      return;
    }
    if (st.phase === 'end') { G.endTurn(st); sync(); return; }
    if (st.phase === 'buy') { openBuy(); return; }
    if (st.phase === 'jail') { openJail(); return; }
  }

  // ---------- الشيتات ----------
  function openSheet(html) {
    var sh = $('#sheet');
    sh.innerHTML = '<div class="grab"></div>' + html;
    $('#backdrop').classList.add('show');
    sh.scrollTop = 0;
  }
  function closeSheet() {
    var bd = $('#backdrop');
    bd.classList.remove('show');
    setTimeout(function () {
      if (!bd.classList.contains('show')) $('#sheet').innerHTML = '';
    }, 220);
  }
  function sheetOpen() { return $('#backdrop').classList.contains('show'); }

  function rentRows(i) {
    var s = G.BOARD[i], out = [];
    if (s.t === 'prop') {
      out.push(['إيجار الأساس', G.money(s.rents[0])]);
      out.push(['لو المجموعة كاملة', G.money(s.rents[0] * 2)]);
      out.push(['بيت ١', G.money(s.rents[1])]);
      out.push(['بيت ٢', G.money(s.rents[2])]);
      out.push(['بيت ٣', G.money(s.rents[3])]);
      out.push(['بيت ٤', G.money(s.rents[4])]);
      out.push(['فندق', G.money(s.rents[5])]);
      out.push(['سعر البيت', G.money(s.house)]);
    } else if (s.t === 'airport') {
      out.push(['محطة واحدة', G.money(25)]);
      out.push(['اتنين محطات', G.money(50)]);
      out.push(['تلات محطات', G.money(100)]);
      out.push(['أربع محطات', G.money(200)]);
    } else if (s.t === 'util') {
      out.push(['شركة واحدة', '٤ × مجموع النرد']);
      out.push(['الاتنين مع بعض', '١٠ × مجموع النرد']);
    }
    return out;
  }

  function rowsHTML(rows) {
    return '<div class="renttable">' + rows.map(function (r) {
      return '<div class="row"><span class="k">' + r[0] + '</span><span class="v">' + r[1] + '</span></div>';
    }).join('') + '</div>';
  }

  function openBuy() {
    if (!st.pending) return;
    var i = st.pending.square, s = G.BOARD[i], p = st.players[st.current];
    var kind = s.t === 'prop' ? 'مجموعة ' + G.GROUPS[s.grp].name : (s.t === 'airport' ? 'محطة' : 'شركة مرافق');
    var html = '<h3>' + esc(s.name) + '</h3><div class="sub">' + kind + ' · سعرها ' + G.money(s.price) + '</div>';
    html += rowsHTML(rentRows(i));
    html += '<div class="row" style="margin-top:8px"><span class="k">معاك دلوقتي</span><span class="v">' + G.money(p.cash) + '</span></div>';
    html += '<div class="btnrow">' +
      '<button class="btn gold" id="doBuy">اشتري بـ' + G.money(s.price) + '</button>' +
      '<button class="btn" id="doSkip">سيبها</button></div>';
    html += '<div class="note">لو سبتها، حد تاني ممكن يشتريها في دوره.</div>';
    openSheet(html);
    $('#doBuy').addEventListener('click', function () { G.buy(st); closeSheet(); sync(); });
    $('#doSkip').addEventListener('click', function () { G.declineBuy(st); closeSheet(); sync(); });
  }

  function openCard() {
    var c = st.lastCard;
    var title = c.deck === 'chance' ? 'كارت اجتماعية' : 'كارت بريد مصر';
    var html = '<h3>' + title + '</h3><div class="sub">' + esc(st.players[st.current].name) + '</div>';
    html += '<div style="font-size:15px;line-height:1.6;padding:14px 12px;background:#171410;border-radius:12px;border:1px solid #3a3226;margin:6px 0">' + esc(c.text) + '</div>';
    html += '<div class="btnrow"><button class="btn gold" id="cardOk">تمام</button></div>';
    openSheet(html);
    $('#cardOk').addEventListener('click', function () {
      closeSheet();
      if (st.over) { showOver(); return; }
      if (st.phase === 'buy') openBuy();
    });
  }

  function openJail() {
    var p = st.players[st.current];
    var html = '<h3>أنت في السجن</h3><div class="sub">' + esc(p.name) + ' · محاولة ' + G.ar(p.jailTurns + 1) + ' من ٣</div>';
    html += '<div class="note" style="margin:0 0 6px">اختار: تدفع الغرامة وتخرج، أو ترمي دبل. لو جبت دبل هتخرج وتمشي. بعد ٣ محاولات فاشلة لازم تدفع.</div>';
    html += '<div class="btnrow"><button class="btn gold" id="jPay">ادفع ' + G.money(st.cfg.jailFine) + '</button>' +
      '<button class="btn" id="jRoll">ارمي دبل</button></div>';
    if (p.jailCards > 0) html += '<div class="btnrow"><button class="btn" id="jCard">استخدم كارت الخروج (' + G.ar(p.jailCards) + ')</button></div>';
    openSheet(html);
    $('#jPay').addEventListener('click', function () { G.payJail(st); closeSheet(); sync(); });
    $('#jRoll').addEventListener('click', function () { G.rollJail(st); closeSheet(); sync(); });
    if (p.jailCards > 0) $('#jCard').addEventListener('click', function () { G.useJailCard(st); closeSheet(); sync(); });
  }

  function housesText(n) {
    if (n >= 5) return 'فندق';
    if (n === 1) return 'بيت واحد';
    if (n === 2) return 'بيتين';
    return G.ar(n) + ' بيوت';
  }

  function onCellTap(e) {
    if (!st) return;
    openDetail(+e.currentTarget.dataset.i);
  }

  function rowHTML(k, v, hi) {
    return '<div class="row' + (hi ? ' hi' : '') + '"><span class="k">' + k + '</span><span class="v">' + v + '</span></div>';
  }

  function openDetail(i) {
    var s = G.BOARD[i], o = st.owners[i];
    var html = '';
    if (s.t === 'prop' || s.t === 'airport' || s.t === 'util') {
      var kind = s.t === 'prop' ? 'مجموعة ' + G.GROUPS[s.grp].name : (s.t === 'airport' ? 'محطة' : 'شركة مرافق');
      html += '<h3>' + esc(s.name) + '</h3><div class="sub">' + kind + ' · سعرها ' + G.money(s.price) + '</div>';
      if (o) {
        var owner = st.players[o.owner];
        html += rowHTML('المالك', '<span style="color:' + owner.color + '">●</span> ' + esc(owner.name));
        if (s.t === 'prop') html += rowHTML('الحالة', o.mortgaged ? 'مرهونة' : (o.houses > 0 ? housesText(o.houses) : 'من غير بناء'));
        if (!o.mortgaged) html += rowHTML('الإيجار الحالي', G.money(G.calcRent(st, i, 7, {})), true);
      } else {
        html += rowHTML('الحالة', 'فاضية للبيع', true);
      }
      html += rowsHTML(rentRows(i));
      var me = st.players[st.current];
      if (o && o.owner === me.id && !st.over && (st.phase === 'roll' || st.phase === 'end')) {
        var btns = '';
        var cb = G.canBuild(st, i);
        if (cb.ok) btns += '<button class="btn gold small" id="dBuild">' + (o.houses === 4 ? 'ابني فندق' : 'ابني بيت') + ' (' + G.money(cb.cost) + ')</button>';
        if (o.houses > 0) btns += '<button class="btn small" id="dSell">بيع بناء (+' + G.money(Math.floor(s.house / 2)) + ')</button>';
        if (!o.mortgaged && o.houses === 0) btns += '<button class="btn small" id="dMort">ارتهن (+' + G.money(Math.floor(s.price / 2)) + ')</button>';
        if (o.mortgaged) btns += '<button class="btn small" id="dUnmort">افك الرهن (-' + G.money(Math.ceil(s.price * 0.55)) + ')</button>';
        if (btns) {
          html += '<div class="btnrow" style="flex-wrap:wrap">' + btns + '</div>';
          if (!cb.ok && cb.why) html += '<div class="note">' + cb.why + '</div>';
        }
      }
      html += '<div class="btnrow"><button class="btn" id="dClose">إغلاق</button></div>';
      openSheet(html);
      var after = function () { closeSheet(); render(); save(); openDetail(i); };
      if ($('#dBuild')) $('#dBuild').addEventListener('click', function () { G.build(st, i); after(); });
      if ($('#dSell')) $('#dSell').addEventListener('click', function () { G.sellHouse(st, i); after(); });
      if ($('#dMort')) $('#dMort').addEventListener('click', function () { G.mortgage(st, i); after(); });
      if ($('#dUnmort')) $('#dUnmort').addEventListener('click', function () { G.unmortgage(st, i); after(); });
      $('#dClose').addEventListener('click', function () { closeSheet(); render(); });
      return;
    }
    var desc = {
      go: 'البداية. كل مرة تعدي عليها بتقبض ٢ مليون.',
      jail: 'السجن. لو وقفت هنا زائر مفيش حاجة عليك، ولو مسجون بتطلع بالغرامة أو دبل أو كارت.',
      parking: 'الجراج والانتظار المجاني: مفيش دفع ولا قبض، ارتاح دور.',
      gotojail: 'روح السجن على طول، من غير ما تعدي البداية ولا تقبض حاجة.',
      chance: 'كارت اجتماعية: فلوس، سجن، حركة على اللوحة.',
      community: 'كارت بريد مصر: فلوس، سجن، حركة على اللوحة.',
      tax: 'خانة ضريبة، تدفع للبنك.'
    }[s.t] || '';
    html = '<h3>' + esc(s.name) + '</h3><div class="sub">' + desc + '</div>';
    if (s.t === 'tax') html += rowHTML('المبلغ', G.money(s.amount), true);
    html += '<div class="btnrow"><button class="btn" id="dClose">إغلاق</button></div>';
    openSheet(html);
    $('#dClose').addEventListener('click', function () { closeSheet(); });
  }

  function openLog() {
    var html = '<h3>السجل</h3><div class="sub">آخر أحداث اللعبة</div><div class="renttable" style="max-height:56dvh;overflow:auto">';
    st.log.slice(-60).reverse().forEach(function (l) {
      html += '<div class="row"><span class="k" style="font-size:11px">' + esc(l.msg) + '</span></div>';
    });
    html += '</div><div class="btnrow"><button class="btn" id="lClose">إغلاق</button></div>';
    openSheet(html);
    $('#lClose').addEventListener('click', closeSheet);
  }

  function openRules() {
    var html = '<h3>قواعد بنك الحظ</h3><div class="sub">شوارع القاهرة · ٢ لـ٤ لاعبين على نفس الموبايل</div>' +
      '<div class="note" style="font-size:12px;color:#cfc6b4">' +
      '• كل واحد يبدأ بـ' + G.money(1500) + '. اللي يعدي البداية يقبض ' + G.money(200) + '.<br><br>' +
      '• ارمي النرد وامشي. وقفت على شارع فاضي؟ تقدر تشتريه. عليه حد؟ تدفعله الإيجار.<br><br>' +
      '• لو معاك كل شوارع مجموعة واحدة، الإيجار بيتضاعف وتقدر تبني بيوت (٤ بالكتير) وبعدها فندق. البناء لازم يكون بالتساوي على المجموعة.<br><br>' +
      '• المحطات: الإيجار بيزيد كل ما معاك محطة أكتر. الكهرباء والمياه: ٤× النرد لو معاك شركة، و١٠× لو معاك الاتنين.<br><br>' +
      '• الرهن: ترتهن أي شارع بنص سعره، وفك الرهن بـ٥٥٪. الشارع المرهون مفيش عليه إيجار.<br><br>' +
      '• السجن: تدفع ' + G.money(50) + '، أو ترمي دبل (٣ محاولات)، أو تستخدم كارت خروج.<br><br>' +
      '• مش لاحق تدفع؟ البنك بيبيع بيوتك ويرتهن شوارعك لوحده. لسه مش مكفي؟ بتفلس وتطلع، وكل حاجة تروح للي معاه الفلوس.<br><br>' +
      '• <b>نهاية اللعبة:</b> آخر واحد واقف، أو بعد ' + G.ar(st.cfg.roundLimit) + ' جولة واللي ثروته أعلى (الكاش + قيمة الشوارع والبناء).<br><br>' +
      '• دبل = ترمي تاني. تلات دبل ورا بعض = السجن.<br><br>' +
      '• اللعبة بتتحفظ لوحدها على الموبايل، وتقدر تكمل من نفس المكان.' +
      '</div><div class="btnrow"><button class="btn" id="rClose">تمام</button></div>';
    openSheet(html);
    $('#rClose').addEventListener('click', closeSheet);
  }

  function openNewGame(firstRun) {
    var count = 2;
    var html = '<h3>لعبة جديدة</h3><div class="sub">٢ لـ٤ لاعبين على نفس الموبايل</div>' +
      '<div class="pick" id="pickCount"><button data-n="2" class="on">٢</button><button data-n="3">٣</button><button data-n="4">٤</button></div>' +
      '<div id="names"></div>' +
      '<div class="btnrow"><button class="btn gold" id="startBtn">ابدأ اللعب</button></div>' +
      (firstRun ? '' : '<div class="btnrow"><button class="btn" id="ngCancel">إلغاء</button></div>') +
      '<div class="note">اللعبة بتتحفظ تلقائيًا على الموبايل، وتقدر تكمل من نفس المكان.</div>';
    openSheet(html);
    function renderNames(n) {
      var box = $('#names');
      box.innerHTML = '';
      var defaults = ['لاعب ١', 'لاعب ٢', 'لاعب ٣', 'لاعب ٤'];
      for (var k = 0; k < n; k++) {
        var inp = document.createElement('input');
        inp.type = 'text';
        inp.value = defaults[k];
        inp.maxLength = 14;
        inp.dataset.k = k;
        inp.style.borderRight = '5px solid ' + G.COLORS[k];
        box.appendChild(inp);
      }
    }
    renderNames(count);
    $('#pickCount').addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      count = +b.dataset.n;
      Array.prototype.forEach.call(this.children, function (c) { c.classList.toggle('on', c === b); });
      renderNames(count);
    });
    $('#startBtn').addEventListener('click', function () {
      var names = [];
      Array.prototype.forEach.call(document.querySelectorAll('#names input'), function (inp, k) {
        var v = inp.value.trim();
        names.push(v || 'لاعب ' + G.ar(k + 1));
      });
      st = G.newGame(names);
      shownCard = 0;
      lastHit = -1;
      clearSave();
      closeSheet();
      save();
      render();
    });
    if ($('#ngCancel')) $('#ngCancel').addEventListener('click', closeSheet);
  }

  function openMenu() {
    var html = '<h3>القائمة</h3><div class="sub">بنك الحظ</div>' +
      '<div class="btnrow"><button class="btn gold" id="mNew">لعبة جديدة</button></div>' +
      '<div class="btnrow"><button class="btn" id="mRules">القواعد</button><button class="btn" id="mLog">السجل</button></div>' +
      '<div class="btnrow"><button class="btn" id="mClose">إغلاق</button></div>';
    openSheet(html);
    $('#mNew').addEventListener('click', function () { closeSheet(); openNewGame(false); });
    $('#mRules').addEventListener('click', openRules);
    $('#mLog').addEventListener('click', openLog);
    $('#mClose').addEventListener('click', closeSheet);
  }

  function showOver() {
    var ov = $('#overlay');
    if (!st || !st.over) { ov.classList.remove('show'); return; }
    var w = st.players[st.over.winnerId];
    var sorted = st.players.slice().sort(function (a, b) { return G.netWorth(st, b) - G.netWorth(st, a); });
    var html = '<div class="trophy">🏆</div><h2>' + esc(w.name) + ' كسب!</h2>' +
      '<p>' + (st.over.reason === 'bankruptcy'
        ? 'آخر واحد واقف في اللعبة.'
        : 'أعلى ثروة بعد ' + G.ar(st.cfg.roundLimit) + ' جولة.') + '</p>' +
      '<div class="standings">' + sorted.map(function (p) {
        return '<div class="row"><span class="k"><span style="color:' + p.color + '">●</span> ' + esc(p.name) +
          (p.bankrupt ? ' (أفلس)' : '') + '</span><span class="v">' + G.money(G.netWorth(st, p)) + '</span></div>';
      }).join('') + '</div>' +
      '<div class="btnrow" style="width:100%;max-width:320px"><button class="btn gold" id="oNew">لعبة جديدة</button>' +
      '<button class="btn" id="oClose">شوف اللوحة</button></div>';
    ov.innerHTML = html;
    ov.classList.add('show');
    $('#oNew').addEventListener('click', function () { ov.classList.remove('show'); openNewGame(false); });
    $('#oClose').addEventListener('click', function () { ov.classList.remove('show'); });
  }

  // ---------- التشغيل ----------
  function init() {
    buildBoard();
    $('#menuBtn').addEventListener('click', openMenu);
    $('#backdrop').addEventListener('click', function (e) {
      if (e.target.id === 'backdrop' && !$('#backdrop').dataset.locked) closeSheet();
    });
    var saved = load();
    if (saved) {
      st = saved;
      shownCard = st.lastCard ? st.lastCard.n : 0;
      render();
      if (st.over) showOver();
      else if (st.phase === 'buy') openBuy();
      else if (st.phase === 'jail') openJail();
    } else {
      st = G.newGame(['لاعب ١', 'لاعب ٢']);
      render();
      openNewGame(true);
    }
  }
  document.addEventListener('DOMContentLoaded', init);
  if (document.readyState !== 'loading') init();
})();
