/* =========================================================
   story-net.js — 故事三《两半的网》· 林向北 / 曲海生 + 接网玩法
   ========================================================= */
'use strict';

(function () {
  var css = ''
    + '.net-wrap{position:absolute;inset:0;background:rgba(8,20,24,.55);display:flex;flex-direction:column;align-items:center;justify-content:center;}'
    + '.net-board{position:relative;width:86%;max-width:420px;aspect-ratio:1/1;'
    + 'background:url("assets/img/scene/scene_net.webp") center/cover no-repeat;border-radius:14px;'
    + 'box-shadow:0 18px 44px rgba(0,0,0,.5),0 0 0 1px rgba(232,194,122,.22);}'
    + '.net-knot{position:absolute;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;'
    + 'border:2px solid rgba(232,214,180,.5);background:rgba(20,34,38,.35);display:flex;align-items:center;justify-content:center;'
    + 'color:#F0E2C8;font-size:12px;}'
    + '.net-knot.on{border-color:#E8C27A;background:rgba(232,194,122,.9);color:#22343A;font-weight:700;box-shadow:0 0 14px rgba(232,194,122,.6);}'
    + '.net-tip{margin-top:14px;font-size:13px;color:#E8DCC0;letter-spacing:1px;}'
    + '.net-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;}';

  var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);

  var T1 = [
    ['林向北', '请问……这儿以前是不是有个姓曲的老渔民？'],
    ['你', '曲伯？他跟我爷爷一辈。去年冬天走的。'],
    ['林向北', '那我这半张网，送不出去了。'],
    ['你', '什么网？'],
    ['林向北', '这个。'],
    ['你', '……半张？'],
    ['林向北', '我爸是霞浦的。八几年，他跟曲伯在对船上一起出海。'],
    ['你', '对船？'],
    ['林向北', '一条船下网，一条船收。风浪来了，谁离得近谁去救。'],
    ['林向北', '那时候，命是绑在一张网上的。'],
    ['林向北', '后来散了。为一次风浪——我爸说该收，曲伯说该等。'],
    ['林向北', '等到第三网，浪打上来，差点没了人。'],
    ['林向北', '回去就吵翻了。我爸回了福建，再没来过。']
  ];
  var C1 = [
    { tag: 'last', label: '“您父亲……最后说什么了？”', reply: [
      ['林向北', '他说，网眼一样大。人不一样，网是一样的。'],
      ['林向北', '他还说，别去。人家恨我们。']
    ]},
    { tag: 'how', label: '“您怎么找到这儿的？”', reply: [
      ['林向北', '我爸的本子上记着“乳山，曲”。我查了三年。'],
      ['林向北', '他烧了半本。我抢下来的。']
    ]},
    { tag: 'open', label: '（不问，先把网摊开在案上，看看断口）', reply: [
      ['林向北', '你这人……不急着问。'],
      ['林向北', '我爸也是。他到最后都没问过一句“他还好吗”。']
    ]}
  ];
  var T2 = [
    ['曲海生', '你就是那个福建来的？'],
    ['林向北', '我是。'],
    ['曲海生', '你来干什么。'],
    ['林向北', '我爸留了半张网。我想接上。'],
    ['曲海生', '接上？'],
    ['曲海生', '接什么接。人都没了。'],
    ['曲海生', '我爸断三根手指那年，你爸在哪儿？'],
    ['曲海生', '他在福建，数钱。'],
    ['林向北', '……我不知道。'],
    ['曲海生', '你当然不知道。']
  ];
  var C2 = [
    { tag: 'defend', label: '“他不知道。他父亲到死都没让他来。”' },
    { tag: 'lay', label: '（不劝，把两半网并排铺在案上，退开一步）' },
    { tag: 'ask', label: '“您父亲断指那天，说过什么？”' }
  ];
  var T3 = [
    ['曲海生', '……你怎么知道他说过话。'],
    ['你', '他一定说过。'],
    ['曲海生', '他说，那网还得有人接。'],
    ['曲海生', '他说完这句，就没再提过。']
  ];
  var END = {
    mended: [
      ['曲海生', '……这样？'],
      ['林向北', '再紧一点。你爸的结，比我爸紧。'],
      ['曲海生', '废话。我爸那人，什么都不肯松。'],
      ['旁白', '那张网挂在了小铺墙上。没下过海。可比下过海的都结实。']
    ],
    side: [
      ['曲海生', '挂着吧。别接。'],
      ['你', '为什么？'],
      ['曲海生', '接上了，就得一起出海。我们两家，出不了。'],
      ['曲海生', '并排放着。谁也不欠谁。'],
      ['旁白', '那道缝一直在。每年台风季，两家人都会来铺子里看一眼。']
    ],
    half: [
      ['曲海生', '我爸那半张，放你这儿。'],
      ['你', '那这半张呢？'],
      ['曲海生', '他要是想接，让他自己来。'],
      ['曲海生', '……你告诉他，我不恨他了。'],
      ['旁白', '林向北第二天就走了。走之前，他在铺子里坐了一下午，什么也没说。'],
      ['旁白', '三年后，他带着儿子来过一次。']
    ]
  };

  function ep4() { if (!S.ep4) S.ep4 = { opened: false, c1: null, c2: null, c3: null, endingId: null, done: false }; return S.ep4; }

  function talkHost(id) {
    var el = document.getElementById(id);
    var scene = el.querySelector('.scene');
    var dlg = el.querySelector('.dlg');
    var box = el.querySelector('.dlg-box');
    var tap = el.querySelector('.tapwrap');
    var ch = el.querySelector('.choices');
    return {
      scene: scene, dlg: dlg, box: box, tap: tap, ch: ch,
      talk: function (lines, done) {
        ch.hidden = true; tap.hidden = false; dlg.hidden = false;
        runLines(scene, lines, { onDone: function () { tap.hidden = true; done(); } });
      },
      choose: function (options, cb) {
        tap.hidden = true; dlg.hidden = true; ch.hidden = false;
        ch.innerHTML = options.map(function (o, i) {
          return '<button class="choice" type="button" data-i="' + i + '">' +
            '<span class="ch-i">' + ['甲', '乙', '丙'][i] + '</span><span class="ch-x">' + esc(o.label) + '</span></button>';
        }).join('');
        Array.prototype.forEach.call(ch.querySelectorAll('.choice'), function (b) {
          b.addEventListener('click', function () { Snd.tap(); cb(options[Number(b.getAttribute('data-i'))]); });
        });
      }
    };
  }

  function renderStory4() {
    var e = ep4();
    if (e.done && e.endingId) return go('netEnd');
    var el = document.getElementById('scr-story4');
    el.innerHTML =
      '<div class="scene">' +
        '<img class="bg" src="assets/img/scene/scene_net.webp" alt="">' +
        '<div class="shade top"></div>' +
        '<div class="goal">故事 ·《两半的网》</div>' +
        '<div class="tapwrap" hidden></div>' +
        '<div class="dlg"><div class="dlg-box"></div></div>' +
        '<div class="choices" hidden></div>' +
      '</div>';
    var h = talkHost('scr-story4');

    h.talk(T1, function () {
      h.choose(C1, function (o) {
        e.c1 = o.tag; save();
        h.talk(o.reply, function () {
          h.talk(T2, function () {
            h.choose(C2, function (o2) {
              e.c2 = o2.tag; save();
              if (o2.tag === 'ask') {
                h.talk(T3, function () {
                  e.endingId = 'half'; e.done = true; save();
                  h.talk(END.half, function () { go('shop'); });
                });
              } else {
                go('netGame');
              }
            });
          });
        });
      });
    });
  }

  /* ---------- 接网（重做：看松紧 → 穿扣 → 收紧） ---------- */
  function renderNetGame() {
    var el = document.getElementById('scr-netGame');
    /* 3 处断线（松紧不同，必须先解最松的）+ 3 个扣眼 */
    var P = {
      loose: [
        { x: 24, y: 30, tight: 3 },
        { x: 52, y: 22, tight: 2 },
        { x: 76, y: 34, tight: 1 }
      ],
      eyes: [
        { x: 28, y: 62 }, { x: 54, y: 58 }, { x: 78, y: 64 }
      ]
    };
    el.innerHTML =
      '<div class="net-wrap">' +
        '<div class="net-board" id="netBoard">' +
          '<svg class="net-svg" id="netSvg" viewBox="0 0 100 100" preserveAspectRatio="none"></svg>' +
          P.loose.map(function (p, i) {
            return '<button class="net-knot loose" type="button" data-i="' + i + '" style="left:' + p.x + '%;top:' + p.y + '%;">' +
              '<i class="nl-wave"></i><span>松' + (3 - i) + '</span></button>';
          }).join('') +
          P.eyes.map(function (p, i) {
            return '<span class="net-eye" data-i="' + i + '" style="left:' + p.x + '%;top:' + p.y + '%;">扣' + (i + 1) + '</span>';
          }).join('') +
        '</div>' +
        '<div class="net-tip" id="netTip">先看哪根线松，点它；再点对应的扣眼穿过去；最后收紧。</div>' +
      '</div>';

    var board = document.getElementById('netBoard');
    var svg = document.getElementById('netSvg');
    var tip = document.getElementById('netTip');
    var done = 0, hold = -1;
    var order = [0, 1, 2];   /* 松 3 → 松 2 → 松 1 */

    function setTip(t) { tip.textContent = t; }

    board.querySelectorAll('.net-knot.loose').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = Number(b.getAttribute('data-i'));
        if (b.classList.contains('done')) return;
        if (hold === i) {
          hold = -1; b.classList.remove('held');
          setTip('先看哪根线松，点它；再点对应的扣眼穿过去；最后收紧。');
          return;
        }
        if (i !== order[done]) {
          Snd.soft && Snd.soft();
          setTip('这根还绷着，硬拉会断。先解更松的那一根。');
          return;
        }
        hold = i;
        board.querySelectorAll('.net-knot.loose').forEach(function (x) { x.classList.remove('held'); });
        b.classList.add('held');
        Snd.tap && Snd.tap();
        setTip('拿起了第 ' + (done + 1) + ' 根松线，去点它的扣眼（扣' + (i + 1) + '）。');
      });
    });

    board.querySelectorAll('.net-eye').forEach(function (e2) {
      e2.addEventListener('click', function () {
        var j = Number(e2.getAttribute('data-i'));
        if (e2.classList.contains('done')) return;
        if (hold < 0) { Snd.soft && Snd.soft(); setTip('先点最松的那根线头，再穿扣眼。'); return; }
        if (j !== hold) { Snd.soft && Snd.soft(); setTip('扣眼不对——看清线头往哪边走，再试。不扣材料。'); return; }
        var a = P.loose[j], b = P.eyes[j];
        var ln = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        ln.setAttribute('x1', a.x); ln.setAttribute('y1', a.y);
        ln.setAttribute('x2', b.x); ln.setAttribute('y2', b.y);
        ln.setAttribute('stroke', 'rgba(232,194,122,.9)');
        ln.setAttribute('stroke-width', '1.2');
        svg.appendChild(ln);
        requestAnimationFrame(function () { ln.setAttribute('stroke-width', '2.2'); });
        e2.classList.add('done');
        var knot = board.querySelector('.net-knot.loose[data-i="' + j + '"]');
        if (knot) { knot.classList.add('done'); knot.classList.remove('held'); }
        Snd.thread && Snd.thread();
        hold = -1; done++;
        if (done >= 3) {
          setTip('三处都收住了。两半的网眼，严丝合缝。');
          Snd.paper && Snd.paper();
          setTimeout(function () { go('netEnd'); }, 1200);
        } else {
          setTip('收住了 ' + done + ' 处，还剩 ' + (3 - done) + ' 处。');
        }
      });
    });
  }

  /* ---------- 结局 ---------- */
  function renderNetEnd() {
    var e = ep4();
    var el = document.getElementById('scr-netEnd');
    el.innerHTML =
      '<div class="scene">' +
        '<img class="bg" src="assets/img/scene/scene_net.webp" alt="">' +
        '<div class="shade top"></div>' +
        '<div class="goal" id="netGoal">这半张网，怎么办？</div>' +
        '<div class="tapwrap" hidden></div>' +
        '<div class="dlg"><div class="dlg-box"></div></div>' +
        '<div class="choices" hidden></div>' +
      '</div>';
    var h = talkHost('scr-netEnd');
    if (e.endingId) {
      h.talk(END[e.endingId] || END.side, function () { go('shop'); });
      return;
    }
    h.choose([
      { tag: 'mend', label: '接成一张——把网补全。' },
      { tag: 'side', label: '并排放着，中间留一道缝。' }
    ], function (o) {
      e.c3 = o.tag;
      e.endingId = o.tag === 'mend' ? 'mended' : 'side';
      e.done = true;
      S.ledger = S.ledger || [];
      S.ledger.push({
        id: 'net', title: '两半的网', teller: '林向北', theme: '对船',
        from: '第三封故事', endingId: e.endingId, signed: true
      });
      save();
      renderNetEnd();
    });
  }

  /* ---------- 铺内第三封入口 ---------- */
  var _rs = renderShop;
  renderShop = function () {
    _rs();
    var host = document.getElementById('scr-shop');
    if (!host) return;
    if (host.querySelector('.v8-letter3')) return;
    var ep3 = S.ep3 || {}, e4 = ep4();
    if (!ep3.done) return;
    var box = document.createElement('div');
    box.className = 'v8-letter3';
    if (!e4.done) {
      box.innerHTML = '<button class="letter" type="button" id="shLetter3">' +
        '<span class="lt-top">新到的故事信</span>' +
        '<span class="lt-title">《两半的网》</span>' +
        '<span class="lt-sub">林向北 · 背包里揣着半张旧网</span>' +
        '<span class="lt-seal">拆</span></button>';
      host.appendChild(box);
      document.getElementById('shLetter3').addEventListener('click', function () {
        Snd.paper(); e4.opened = true; save(); go('story4');
      });
    }
  };

  /* ---------- 路由 ---------- */
  (function () {
    ['story4', 'netGame', 'netEnd'].forEach(function (k) { if (SCREENS.indexOf(k) < 0) SCREENS.push(k); });
    var _go = go;
    go = function (id) {
      if (id === 'story4' || id === 'netGame' || id === 'netEnd') {
        if (typeof clearTimers === 'function') clearTimers();
        Voice.stop();
        if (typeof closeModal === 'function') closeModal();
        if (typeof closeSheet === 'function') closeSheet();
        SCREENS.forEach(function (s) {
          var el = document.getElementById('scr-' + s);
          if (el) el.classList.toggle('active', s === id);
        });
        S.stage = id; save();
        if (id === 'story4') renderStory4();
        else if (id === 'netGame') renderNetGame();
        else renderNetEnd();
        if (typeof syncMute === 'function') syncMute();
        Music.sync();
        return;
      }
      return _go.call(null, id);
    };
  })();
})();
