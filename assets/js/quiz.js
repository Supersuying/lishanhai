/* =========================================================
   quiz.js — 潮汐考（知识问答）与店铺入口注入
   ========================================================= */
'use strict';

(function () {
  var css = ''
    + '.qz{position:absolute;inset:0;display:flex;flex-direction:column;background:linear-gradient(180deg,rgba(8,22,26,.80),rgba(8,22,26,.94)),url("assets/img/bg/shop.webp") center/cover no-repeat;}'+ '#scr-quiz .replay-btn{display:none;}'
    + '.qz-top{display:flex;align-items:center;justify-content:space-between;padding:14px 16px 8px;}'
    + '.qz-top h3{margin:0;font-size:16px;letter-spacing:3px;color:#F6EEDC;font-weight:600;}'
    + '.qz-tag{font-size:12px;color:#E8C27A;border:1px solid rgba(232,194,122,.4);border-radius:999px;padding:3px 10px;}'
    + '.qz-body{flex:1;overflow:auto;padding:6px 16px 18px;display:flex;flex-direction:column;gap:12px;}'
    + '.qz-lead{font-size:13px;line-height:1.8;color:#C9C0AE;margin:0;}'
    + '.qz-box{background:rgba(246,238,220,.94);color:#2B2B2B;border-radius:14px;padding:16px 16px 18px;}'
    + '.qz-box .qno{font-size:11px;color:#8B8271;letter-spacing:1px;margin-bottom:6px;}'
    + '.qz-box .qt{font-size:16px;line-height:1.6;margin:0 0 14px;font-weight:600;}'
    + '.qz-opt{display:block;width:100%;text-align:left;margin:0 0 9px;padding:13px 14px;border-radius:10px;'
    + 'border:1px solid #DCD2BC;background:#FBF6EA;color:#2B2B2B;font-size:14px;line-height:1.5;}'
    + '.qz-opt.ok{background:#DCEFE0;border-color:#7FB68C;}'
    + '.qz-opt.no{background:#F6DED8;border-color:#C98A7A;}'
    + '.qz-expl{margin-top:10px;padding:10px 12px;background:#EFE6D2;border-radius:8px;font-size:13px;line-height:1.7;color:#5C5346;}'
    + '.qz-expl b{color:#8A5A3C;}'
    + '.qz-btn{width:100%;padding:14px;border:none;border-radius:12px;background:#E8C27A;color:#22343A;'
    + 'font-size:15px;letter-spacing:2px;font-weight:600;}'
    + '.qz-btn.ghost{background:rgba(232,194,122,.14);color:#E8C27A;border:1px solid rgba(232,194,122,.4);}'
    + '.qz-btn.qz-locked{background:rgba(120,112,96,.32);color:#9C9484;letter-spacing:1px;cursor:not-allowed;}'
    + '.qz-empty{background:rgba(246,238,220,.86);}'
    + '.qz-empty .qt{color:#7A6C54;margin-bottom:6px;}'
    + '.qz-row{display:flex;gap:10px;}'
    + '.qz-sum{font-size:15px;line-height:1.8;color:#2B2B2B;}'
    + '.qz-sum b{color:#8A5A3C;}'
    + '.v8-shopbar{position:fixed;left:0;right:0;bottom:0;display:flex;gap:10px;padding:10px 14px 14px;'
    + 'background:linear-gradient(180deg,rgba(8,22,26,0),rgba(8,22,26,.82) 40%);z-index:6;}'
    + '.v8-shopbar button{flex:1;padding:12px 8px;border-radius:12px;border:1px solid rgba(232,194,122,.42);'
    + 'background:rgba(16,38,43,.78);color:#F2E6CE;font-size:13px;letter-spacing:1.5px;}'
    + '.v8-shopbar button b{color:#E8C27A;font-weight:600;}'
    + '.v8-shopbar button[disabled]{opacity:.46;filter:grayscale(.5);}';
  var s = document.createElement('style');
  s.textContent = css;
  document.head.appendChild(s);
})();

/* ---------------- 题库 ---------------- */
var V8Q = { data: null, loading: false };
function loadQuizData(cb) {
  if (V8Q.data) return cb(null, V8Q.data);
  if (V8Q.loading) return;
  V8Q.loading = true;
  fetch('assets/data/quiz.json').then(function (r) { return r.json(); }).then(function (d) {
    V8Q.data = d; V8Q.loading = false; cb(null, d);
  }).catch(function (e) { V8Q.loading = false; cb(e); });
}
function v8Shuffle(a) {
  var r = a.slice();
  for (var i = r.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var t = r[i]; r[i] = r[j]; r[j] = t;
  }
  return r;
}

/* 抽 3 题：三类各 1，避开已出与最近 10 题 */
function v8PickQuestions(d) {
  if (!S.quiz) S.quiz = { seen: [], last10: [], lastShownAt: {}, correct: 0, attempts: 0, lastDay: '' };
  var q = S.quiz;
  var cats = v8Shuffle(Object.keys(d._meta.cats)).slice(0, 3);
  var now = Date.now();
  var picked = [];
  cats.forEach(function (c) {
    var pool = d.items.filter(function (it) {
      return it.cat === c && q.seen.indexOf(it.id) < 0 && q.last10.indexOf(it.id) < 0
        && (now - (q.lastShownAt[it.id] || 0)) > 24 * 3600 * 1000;
    });
    if (!pool.length) {
      pool = d.items.filter(function (it) { return it.cat === c && q.last10.indexOf(it.id) < 0; });
    }
    if (!pool.length) pool = d.items.filter(function (it) { return it.cat === c; });
    picked.push(pool[Math.floor(Math.random() * pool.length)]);
  });
  // 池子剩余不足 12 时就重置 seen
  var remain = d.items.length - q.seen.length;
  if (remain < 12) q.seen = [];
  picked.forEach(function (it) {
    q.seen.push(it.id);
    q.lastShownAt[it.id] = now;
    q.last10.push(it.id);
  });
  q.last10 = q.last10.slice(-10);
  return picked;
}

function v8Today() {
  var t = new Date();
  return t.getFullYear() + '-' + (t.getMonth() < 9 ? '0' : '') + (t.getMonth() + 1) + '-' + (t.getDate() < 10 ? '0' : '') + t.getDate();
}

/* ---------------- 潮汐考界面 ---------------- */
function renderQuiz() {
  var el = document.getElementById('scr-quiz');
  if (typeof S.tags !== 'number') { S.tags = 4; save(); }
  function render(state, payload) {
    if (state === 'home') {
      var today = v8Today();
      var done = S.quiz && S.quiz.lastDay === today;
      var cost = (window.V8QuizCost ? window.V8QuizCost() : 2);
      var canPlay = S.tags >= cost;
      el.innerHTML =
        '<div class="qz">' +
          '<div class="qz-top"><h3>潮汐考</h3><span class="qz-tag">谢礼 ' + S.tags + '</span></div>' +
          '<div class="qz-body">' +
            '<p class="qz-lead">柜台右手边是爷爷留下的旧木匣，匣面刻着三个字。他说，画壳的人，得先认得这片海。</p>' +
            '<p class="qz-lead">请匣子出一道题卷，用 ' + cost + ' 件谢礼。三道题：全对匣子吐四件，对两道回本，对一道以下，就白送了。</p>' +
            (cost === 1 ? '<p class="qz-lead" style="color:#8A6B3A">匣子说：你坐得住。今天只收一件。</p>' : '') +
            (done ? '<div class="qz-box"><div class="qt">今天已经考过了。</div><p class="qz-lead" style="color:#5C5346">匣子说，明天再来。</p></div>' : '') +
            (!done && !canPlay ? '<div class="qz-box qz-empty"><div class="qt">匣子还没醒。</div><p class="qz-lead" style="color:#5C5346">匣子只认谢礼，不认人情。你手上只有 ' + S.tags + ' 件，还差 ' + (cost - S.tags) + ' 件。<br>先去开门接一位客人吧。</p></div>' : '') +
            '<div class="qz-row">' +
              (done ? '' : (canPlay
                ? '<button class="qz-btn" type="button" id="qzStart">请匣子出题（−' + cost + ' 谢礼）</button>'
                : '<button class="qz-btn qz-locked" type="button" disabled>还差 ' + (cost - S.tags) + ' 件谢礼</button>')) +
              '<button class="qz-btn ghost" type="button" id="qzBack">回到铺子</button>' +
            '</div>' +
          '</div>' +
        '</div>';
      var st = document.getElementById('qzStart');
      if (st) st.addEventListener('click', function () {
        if (S.tags < cost) { toast && toast('匣子不接空手。还差 ' + (cost - S.tags) + ' 件谢礼。'); return; }
        Snd.tap();
        S.tags -= cost; save();
        loadQuizData(function (err, d) {
          if (err) { toast('题库没能载入'); return; }
          var picked = v8PickQuestions(d);
          if (S.quiz.attempts >= 0) S.quiz.attempts++;
          S.quiz.lastDay = v8Today(); save();
          render('play', { list: picked, idx: 0, right: 0, log: [] });
        });
      });
      var bk = document.getElementById('qzBack');
      if (bk) bk.addEventListener('click', function () { Snd.tap(); go('shop'); });
      return;
    }

    if (state === 'play') {
      var it = payload.list[payload.idx];
      var opts = v8Shuffle(it.opts.map(function (o, i) { return { t: o, ok: i === it.ans }; }));
      el.innerHTML =
        '<div class="qz">' +
          '<div class="qz-top"><h3>潮汐考 · 第 ' + (payload.idx + 1) + ' / 3 题</h3><span class="qz-tag">已对 ' + payload.right + '</span></div>' +
          '<div class="qz-body">' +
            '<div class="qz-box">' +
              '<div class="qno">' + (V8Q.data._meta.cats[it.cat] || '') + '</div>' +
              '<p class="qt">' + esc(it.q) + '</p>' +
              opts.map(function (o, i) {
                return '<button class="qz-opt" type="button" data-i="' + i + '">' + 'ABCD'[i] + '. ' + esc(o.t) + '</button>';
              }).join('') +
              '<div id="qzExpl"></div>' +
            '</div>' +
          '</div>' +
        '</div>';
      var answered = false;
      Array.prototype.forEach.call(el.querySelectorAll('.qz-opt'), function (b) {
        b.addEventListener('click', function () {
          if (answered) return;
          answered = true;
          var i = Number(b.getAttribute('data-i')), o = opts[i];
          Array.prototype.forEach.call(el.querySelectorAll('.qz-opt'), function (x, k) {
            if (opts[k].ok) x.classList.add('ok');
            else if (k === i) x.classList.add('no');
          });
          if (o.ok) payload.right++;
          payload.log.push({ q: it.q, ok: o.ok, ans: opts.filter(function (z) { return z.ok; })[0].t, expl: it.explain });
          if (o.ok) Snd.paper && Snd.paper(); else Snd.soft && Snd.soft();
          var ex = document.getElementById('qzExpl');
          ex.innerHTML = '<div class="qz-expl"><b>' + (o.ok ? '对了' : '爷爷的批注') + '</b>：' + esc(it.explain) + '</div>' +
            '<button class="qz-btn" type="button" id="qzNext" style="margin-top:14px">' +
            (payload.idx < 2 ? '下一题 ›' : '看结果') + '</button>';
          document.getElementById('qzNext').addEventListener('click', function () {
            Snd.tap();
            if (payload.idx < 2) render('play', { list: payload.list, idx: payload.idx + 1, right: payload.right, log: payload.log });
            else settle(payload);
          });
        });
      });
      return;
    }
  }

  function settle(payload) {
    var r = payload.right;
    var got = r === 3 ? 4 : r === 2 ? 2 : 0;
    S.tags += got;
    S.quiz.correct += r;
    if (r === 3 && window.V8Ach) window.V8Ach('quiz3');
    S.quiz.lastDay = v8Today();
    save();
    el.innerHTML =
      '<div class="qz">' +
        '<div class="qz-top"><h3>结账</h3><span class="qz-tag">谢礼 ' + S.tags + '</span></div>' +
        '<div class="qz-body">' +
          '<div class="qz-box">' +
            '<p class="qz-sum">答对 <b>' + r + ' / 3</b>。<br>匣子吐出了 <b>' + got + ' 件</b>谢礼。' +
            (r === 3 ? '匣子里有一声很轻的“咔”。' : r === 2 ? '刚好回本。' : '亏了。不过你记住了些什么。') + '</p>' +
            payload.log.map(function (x, i) {
              return '<div class="qz-expl"><b>' + (x.ok ? '对' : '错') + '</b> ' + esc(x.q) + '<br>答案：' + esc(x.ans) + '<br>' + esc(x.expl) + '</div>';
            }).join('') +
            '<div class="qz-row" style="margin-top:14px">' +
              '<button class="qz-btn" type="button" id="qzAgain">回到铺子</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.getElementById('qzAgain').addEventListener('click', function () { Snd.tap(); go('shop'); });
  }

  if (typeof S.quiz === 'undefined' || !S.quiz) {
    S.quiz = { seen: [], last10: [], lastShownAt: {}, correct: 0, attempts: 0, lastDay: '' };
  }
  render('home');
}

/* ---------------- 路由接入 ---------------- */
(function () {
  if (SCREENS.indexOf('quiz') < 0) SCREENS.push('quiz');
  var _go = go;
  go = function (id) {
    if (id === 'quiz') {
      clearTimers(); Voice.stop();
      if (typeof closeModal === 'function') closeModal();
      if (typeof closeSheet === 'function') closeSheet();
      SCREENS.forEach(function (s) {
        var el = document.getElementById('scr-' + s);
        if (el) el.classList.toggle('active', s === 'quiz');
      });
      S.stage = 'quiz'; save();
      renderQuiz();
      if (typeof syncMute === 'function') syncMute();
      Music.sync();
      return;
    }
    var r = _go.call(null, id);
    if (id === 'shop') setTimeout(injectShopBar, 60);
    return r;
  };

  function injectShopBar() {
    var host = document.getElementById('scr-shop');
    if (!host) return;
    if (host.querySelector('.v8-shopbar')) return;
    var bar = document.createElement('div');
    bar.className = 'v8-shopbar';
    var can = (typeof S.tags === 'number' ? S.tags : 4) >= 2;
    bar.innerHTML = '<button type="button" id="v8QuizBtn"' + (can ? '' : ' disabled') + '>潮汐考 · <b>' + (typeof S.tags === 'number' ? S.tags : 4) + '</b> 件谢礼' + (can ? '' : '（不够）') + '</button>'
      + '<button type="button" id="v8LedgerBtn">故事簿 · <b>' + (S.ledger ? S.ledger.length : 0) + '</b></button>';
    host.appendChild(bar);
    document.getElementById('v8QuizBtn').addEventListener('click', function () {
      if ((S.tags | 0) < 2) { toast && toast('匣子不接空手。还差 ' + (2 - (S.tags | 0)) + ' 件谢礼，先去开门接客。'); return; }
      Snd.tap(); go('quiz');
    });
    document.getElementById('v8LedgerBtn').addEventListener('click', function () {
      Snd.paper();
      if (typeof openLedger === 'function') openLedger();
    });
  }
})();
