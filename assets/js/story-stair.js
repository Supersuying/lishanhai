/* =========================================================
   story-stair.js — 故事二《第七道石阶》· 陈阿婆
   ========================================================= */
'use strict';

(function () {
  /* ---------- 台词（情绪标签仅用于配音清单，界面不显示） ---------- */
  var T1 = [
    ['陈阿婆', '听说这儿……收故事？'],
    ['你', '收。'],
    ['陈阿婆', '我没故事。'],
    ['你', '那您来做什么？'],
    ['陈阿婆', '我来还个东西。'],
    ['你', '还？'],
    ['陈阿婆', '这壳，是你爷爷画的。四十年前。'],
    ['陈阿婆', '他画完说，等我男人回来，再给我添一笔。'],
    ['陈阿婆', '他没回来。你爷爷也没添。'],
    ['陈阿婆', '我们那儿看潮，不看钟。'],
    ['陈阿婆', '看码头那七道石阶。水涨到第几道，就知道什么时候收网，什么时候船该回。'],
    ['你', '七道？'],
    ['陈阿婆', '七道。'],
    ['陈阿婆', '他走那天，水刚漫到第七道。'],
    ['陈阿婆', '他说，水到第七道，我就回来。']
  ];
  var C1 = [
    { tag: 'ask', label: '“第七道石阶，现在还在吗？”', reply: [
      ['陈阿婆', '码头修过两回。石阶填了。'],
      ['陈阿婆', '可位置我记得。闭着眼也找得着。']
    ]},
    { tag: 'send', label: '“他走那天，您送了吗？”', reply: [
      ['陈阿婆', '没送。那天我在补网。网补完了，船也出湾了。']
    ]},
    { tag: 'silent', label: '（不说话，把她带来的旧壳擦了擦，放回她手边）', reply: [
      ['陈阿婆', '你这孩子……{TA}一样，话少。'],
      ['陈阿婆', '{TA}也不送。每次出海，都不让我送。']
    ]}
  ];
  var T2 = [
    ['陈阿婆', '那年台风。船没回来。'],
    ['陈阿婆', '后来队上的人说，他们那船，在东北边……找着了。'],
    ['陈阿婆', '我没哭。'],
    ['陈阿婆', '我就想，水到第七道，他怎么就不回来了呢。'],
    ['陈阿婆', '这四十年，我每年都去数。数到第七道，就站一会儿。']
  ];
  var T3 = [
    ['儿子', '妈。'],
    ['儿子', '我说过多少回了。那码头没了。石阶没了。'],
    ['儿子', '您天天去站，人家以为您糊涂了。'],
    ['陈阿婆', '我没糊涂。'],
    ['儿子', '您就是糊涂！'],
    ['儿子', '……妈，回家。我车在门口。']
  ];
  var C2 = [
    { tag: 'home', label: '“阿婆，您先跟他回去。这枚我替您画完。”' },
    { tag: 'finish', label: '“让她画完。就这一回。”' },
    { tag: 'come', label: '“你进来看看。你妈画的这个，是哪儿？”' }
  ];

  var END = {
    unfinished: [
      ['陈阿婆', '……那我明天再来。'],
      ['儿子', '妈，走了。'],
      ['旁白', '走到门口，儿子回头，看了一眼案上那枚画到一半的壳。'],
      ['儿子', '……这是哪儿？'],
      ['你', '第七道石阶。'],
      ['旁白', '第二天，他没让她来。他自己来了一趟，站在门口问：那道石阶，是往上数，还是往下数。']
    ],
    together: [
      ['儿子', '……这是码头。'],
      ['儿子', '第七道……是在这儿吗？'],
      ['陈阿婆', '你还记得？'],
      ['儿子', '我小时候，您抱着我数的。'],
      ['儿子', '妈，我陪您去。明天。'],
      ['陈阿婆', '……码头没了。'],
      ['儿子', '没了，我也陪您站一会儿。'],
      ['旁白', '那枚壳，后来挂在了他们家堂屋。母子俩谁也没再提“糊涂”两个字。']
    ],
    forever: [
      ['陈阿婆', '那我明年还来数。'],
      ['旁白', '她走的时候，把那枚旧壳留在了窗边。']
    ],
    passed: [
      ['陈阿婆', '漫过去了啊。'],
      ['旁白', '她看着壳很久，笑了一下，眼泪才下来。'],
      ['旁白', '第二年清早，码头边没人再数石阶。']
    ]
  };

  function ensureEp3() {
    if (!S.ep3) S.ep3 = { opened: false, c1: null, c2: null, c3: null, endingId: null, done: false };
    return S.ep3;
  }

  /* ---------- 故事界面 ---------- */
  function renderStory3() {
    var el = document.getElementById('scr-story3');
    var ep = ensureEp3();
    if (ep.done && ep.endingId) return go('stairEnd');
    if (ep.done) return go('stairEnd');

    el.innerHTML =
      '<div class="scene" id="s3Scene">' +
        '<img class="bg" src="assets/img/scene/scene_stair.webp" alt="">' +
        '<div class="shade top"></div>' +
        '<div class="goal" id="s3Goal">故事 ·《第七道石阶》</div>' +
        '<div class="tapwrap" id="s3Tap" hidden></div>' +
        '<div class="dlg" id="s3Dlg"><div class="dlg-box"></div></div>' +
        '<div class="choices" id="s3Choices" hidden></div>' +
      '</div>';

    var scene = document.getElementById('s3Scene');
    var dlg = document.getElementById('s3Dlg');
    var box = dlg.querySelector('.dlg-box');
    var tap = document.getElementById('s3Tap');
    var ch = document.getElementById('s3Choices');
    var goal = document.getElementById('s3Goal');

    function talk(lines, done) {
      ch.hidden = true; tap.hidden = false; dlg.hidden = false;
      runLines(scene, lines, { onDone: function () { tap.hidden = true; done(); } });
    }
    function choose(options, cb) {
      tap.hidden = true; dlg.hidden = true; ch.hidden = false;
      ch.innerHTML = options.map(function (o, i) {
        return '<button class="choice" type="button" data-i="' + i + '">' +
          '<span class="ch-i">' + ['甲', '乙', '丙'][i] + '</span>' +
          '<span class="ch-x">' + esc(o.label) + '</span></button>';
      }).join('');
      Array.prototype.forEach.call(ch.querySelectorAll('.choice'), function (b) {
        b.addEventListener('click', function () {
          Snd.tap();
          cb(options[Number(b.getAttribute('data-i'))]);
        });
      });
    }

    function afterC1(tag) {
      ep.c1 = tag; save();
      talk(T2, function () {
        goal.textContent = '故事 ·《第七道石阶》';
        talk(T3, function () {
          choose(C2, function (o) {
            ep.c2 = o.tag; save();
            if (o.tag === 'home') {
              ep.endingId = 'unfinished'; ep.done = true; save();
              talk(END.unfinished, function () { go('stairEnd'); });
            } else if (o.tag === 'come') {
              ep.endingId = 'together'; ep.done = true; save();
              talk(END.together, function () { go('stairEnd'); });
            } else {
              // 让她画完：进画台
              S.outerMode = 'stair';
              go('outer');
            }
          });
        });
      });
    }

    // 开场
    talk(T1, function () {
      choose(C1, function (o) {
        talk(o.reply, function () { afterC1(o.tag); });
      });
    });
  }

  /* ---------- 结局 / 潮位选择 ---------- */
  function renderStairEnd() {
    var el = document.getElementById('scr-stairEnd');
    var ep = ensureEp3();
    if (!el.innerHTML || ep.done) {
      el.innerHTML =
        '<div class="scene">' +
          '<img class="bg" src="assets/img/scene/shell_stair.webp" alt="">' +
          '<div class="shade top"></div>' +
          '<div class="goal" id="st3Goal">《第七道石阶》</div>' +
          '<div class="tapwrap" id="st3Tap" hidden></div>' +
          '<div class="dlg" id="st3Dlg"><div class="dlg-box"></div></div>' +
          '<div class="choices" id="st3Choices" hidden></div>' +
        '</div>';
    }
    var scene = el.querySelector('.scene');
    var dlg = el.querySelector('#st3Dlg');
    var tap = el.querySelector('#st3Tap');
    var ch = el.querySelector('#st3Choices');
    var goal = el.querySelector('#st3Goal');
    if (ep.endingId && ep.done) {
      // C3 已选 → 播结局
      var arr = END[ep.endingId] || END.forever;
      ch.hidden = true; tap.hidden = false; dlg.hidden = false;
      runLines(scene, arr, { onDone: function () { go('shop'); } });
      return;
    }
    goal.textContent = '这潮水，怎么放？';
    dlg.hidden = true; tap.hidden = true; ch.hidden = false;
    ch.innerHTML =
      '<div class="ch-prompt">这枚壳画，潮水怎么落笔？</div>' +
      '<button class="choice" type="button" data-k="hold"><span class="ch-i">甲</span><span class="ch-x">让潮水停在第七道——永远差一级。<em>壳留在小铺</em></span></button>' +
      '<button class="choice" type="button" data-k="pass"><span class="ch-i">乙</span><span class="ch-x">让潮水漫过第七道——让它过去。<em>壳带回家</em></span></button>';
    Array.prototype.forEach.call(ch.querySelectorAll('.choice'), function (b) {
      b.addEventListener('click', function () {
        Snd.tap();
        var k = b.getAttribute('data-k');
        ep.c3 = k;
        ep.endingId = k === 'hold' ? 'forever' : 'passed';
        ep.done = true;
        S.ledger = S.ledger || [];
        S.ledger.push({
          id: 'stair', title: '第七道石阶', teller: '陈阿婆', theme: '潮汐石阶',
          from: '第二封故事', endingId: ep.endingId, signed: true
        });
        save();
        renderStairEnd();
      });
    });
  }

  /* ---------- 店铺增补第二封信入口 ---------- */
  var _renderShop = renderShop;
  renderShop = function () {
    _renderShop();
    var host = document.getElementById('scr-shop');
    if (!host) return;
    if (host.querySelector('.v8-letter2')) return;
    var ep1 = S.ep1 || {};
    if (!ep1.completed) return;
    var ep3 = ensureEp3();
    var box = document.createElement('div');
    box.className = 'v8-letter2';
    if (!ep3.done) {
      box.innerHTML = '<button class="letter" type="button" id="shLetter2">' +
        '<span class="lt-top">新到的故事信</span>' +
        '<span class="lt-title">《第七道石阶》</span>' +
        '<span class="lt-sub">陈阿婆 · 把一枚磨平的旧壳放在案上</span>' +
        '<span class="lt-seal">拆</span></button>';
      host.appendChild(box);
      document.getElementById('shLetter2').addEventListener('click', function () {
        Snd.paper(); ep3.opened = true; save(); go('story3');
      });
    } else {
      box.innerHTML = '<div class="shopdone"><div class="sd-t">今日打烊。</div>' +
        '<div class="sd-s">明天，会是谁带着故事来呢？</div></div>';
      host.appendChild(box);
    }
  };

  /* ---------- 路由 ---------- */
  (function () {
    if (SCREENS.indexOf('story3') < 0) SCREENS.push('story3');
    if (SCREENS.indexOf('stairEnd') < 0) SCREENS.push('stairEnd');
    var _go = go;
    go = function (id) {
      if (id === 'story3' || id === 'stairEnd') {
        if (typeof clearTimers === 'function') clearTimers();
        Voice.stop();
        if (typeof closeModal === 'function') closeModal();
        if (typeof closeSheet === 'function') closeSheet();
        SCREENS.forEach(function (s) {
          var el = document.getElementById('scr-' + s);
          if (el) el.classList.toggle('active', s === id);
        });
        S.stage = id; save();
        if (id === 'story3') renderStory3(); else renderStairEnd();
        if (typeof syncMute === 'function') syncMute();
        Music.sync();
        return;
      }
      var r = _go.call(null, id);
      if (id === 'shop') setTimeout(function () {
        // renderShop 已被覆盖，但 v7 的 go 里调用的是覆盖后的 renderShop
      }, 0);
      return r;
    };

    // 覆盖 v8.js 里 draw 的 stair 兼容：draw 里 seal 位置由 CSS 控制
    // 若从画台回来需要重新渲染 story3，由 resumeStage 处理
  })();
})();
