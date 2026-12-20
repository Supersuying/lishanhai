/* =========================================================
   attributes.js — 属性系统：眼力 / 心气 / 人情（有得有失，不设失败线）
   ========================================================= */
'use strict';

(function () {

  var NAMES = { eye: '眼力', ear: '心气', warm: '人情' };
  var HINT = {
    eye: '眼力：看得见壳上别人看不见的那道纹，观形与打磨更宽容。',
    ear: '心气：提灯照沙更亮，换釉与传灯更从容。',
    warm: '人情：邻里愿意搭把手，返工机会多一次，放归手帖更暖。'
  };

  function met() {
    if (typeof S === 'undefined' || !S) return { eye: 0, ear: 0, warm: 0, seen: {} };
    if (!S.met || typeof S.met !== 'object') S.met = { eye: 0, ear: 0, warm: 0, seen: {} };
    if (typeof S.met.eye !== 'number') S.met.eye = 0;
    if (typeof S.met.ear !== 'number') S.met.ear = 0;
    if (typeof S.met.warm !== 'number') S.met.warm = 0;
    if (!S.met.seen || typeof S.met.seen !== 'object') S.met.seen = {};
    return S.met;
  }

  /* 新状态：灯油 / 返工机会 / 贝珠 / 故事回声 / 赶海体力 */
  function v9() {
    if (typeof S === 'undefined' || !S) return {};
    if (!S.v9 || typeof S.v9 !== 'object') S.v9 = {};
    var v = S.v9;
    if (typeof v.oil !== 'number') v.oil = 1;
    if (typeof v.rework !== 'number') v.rework = 2;
    if (typeof v.v9rework !== 'number') v.v9rework = 0;
    if (typeof v.pearls !== 'number') v.pearls = 0;
    if (typeof v.echo !== 'number') v.echo = 0;
    if (typeof v.stamina !== 'number') v.stamina = 3;
    if (!v.decor || typeof v.decor !== 'object') v.decor = {};
    if (!v.first || typeof v.first !== 'object') v.first = {};
    if (typeof v.retryUsed !== 'number') v.retryUsed = 0;
    if (typeof v.miss !== 'number') v.miss = 0;
    return v;
  }

  function clamp(n) { return Math.max(0, Math.min(99, n)); }

  /* ---------- 即时轻提示（独立浮层，不抢 toast） ---------- */
  var hintStyle = '.v9ah{position:fixed;left:50%;top:calc(64px + env(safe-area-inset-top,0px));transform:translate(-50%,-8px);z-index:1300;'
    + 'pointer-events:none;opacity:0;transition:opacity .28s ease,transform .28s ease;display:flex;gap:6px;align-items:center;'
    + 'padding:7px 14px;border-radius:999px;background:rgba(18,38,36,.92);border:1px solid rgba(232,194,122,.5);'
    + 'color:#F3E6C8;font-size:12.5px;letter-spacing:1px;box-shadow:0 8px 22px rgba(0,0,0,.35);max-width:92vw;white-space:nowrap;}'
    + '.v9ah.on{opacity:1;transform:translate(-50%,0);}'
    + '.v9ah b{font-weight:700;}'
    + '.v9ah .up{color:#F0C87A;}'
    + '.v9ah .dn{color:#D9887A;}'
    + '.v9ah-sep{opacity:.5;margin:0 2px;}';
  var hs = document.createElement('style'); hs.textContent = hintStyle; document.head.appendChild(hs);

  var hintTimer = null;
  function hint(text, ms) {
    if (!text) return;
    var el = document.getElementById('v9ahBox');
    if (!el) { el = document.createElement('div'); el.id = 'v9ahBox'; el.className = 'v9ah'; document.body.appendChild(el); }
    el.innerHTML = text;
    el.classList.add('on');
    clearTimeout(hintTimer);
    hintTimer = setTimeout(function () { el.classList.remove('on'); }, ms || 1900);
  }

  /* ---------- 增减属性 ----------
     add({eye:+2, ear:-1}, {silent:false})  —— 无增减时不弹、不记录 */
  var lastDelta = null;
  function add(ch, opt) {
    opt = opt || {};
    if (typeof S === 'undefined' || !S) return '';
    v9();
    var m = met();
    var parts = [], html = [];
    ['eye', 'ear', 'warm'].forEach(function (k) {
      var d = Math.round(Number(ch && ch[k]) || 0);
      if (!d) return;
      m[k] = clamp(m[k] + d);
      parts.push(NAMES[k] + ' ' + (d > 0 ? '+' : '−') + Math.abs(d));
      html.push(NAMES[k] + ' <b class="' + (d > 0 ? 'up' : 'dn') + '">' + (d > 0 ? '+' : '−') + Math.abs(d) + '</b>');
    });
    lastDelta = parts.length ? parts.join(' · ') : null;
    if (parts.length) {
      save();
      if (!opt.silent) hint(html.join('<span class="v9ah-sep">·</span>'));
      render();
    }
    return parts.join(' · ');
  }

  /* ---------- 渲染：账簿/故事簿/店铺统计/画台角落 ---------- */
  function render() {
    if (typeof S === 'undefined' || !S) return;
    var m = met();
    var box = document.querySelector('#scr-shop .v10stats');
    if (box) {
      var txt = '眼力 ' + m.eye + '心气 ' + m.ear + '人情 ' + m.warm;
      if ((box.textContent || '').replace(/\s+/g, '') !== txt) {
        box.innerHTML = '<i>眼力 <b>' + m.eye + '</b></i><i>心气 <b>' + m.ear + '</b></i><i>人情 <b>' + m.warm + '</b></i>';
      }
    }
    var h = document.getElementById('v9attrChip');
    if (h) h.innerHTML = '<i>眼力 <b>' + m.eye + '</b></i><i>心气 <b>' + m.ear + '</b></i><i>人情 <b>' + m.warm + '</b></i>';
  }

  var chipStyle = '.v9attr{display:flex;gap:5px;justify-content:center;flex-wrap:wrap;margin:6px 0 2px;}'
    + '.v9attr i{font-style:normal;font-size:10.5px;letter-spacing:1px;padding:2px 8px;border-radius:999px;'
    + 'background:rgba(240,226,198,.9);border:1px solid rgba(150,120,70,.3);color:#5A4A2E;}'
    + '.v9attr i b{color:#B03A30;font-weight:700;}';
  var cs = document.createElement('style'); cs.textContent = chipStyle; document.head.appendChild(cs);
  function ensureChip(host) {
    if (!host) return;
    var old = host.querySelector('#v9attrChip');
    if (old) old.remove();
    var m = met();
    var d = document.createElement('div');
    d.id = 'v9attrChip'; d.className = 'v9attr';
    d.innerHTML = '<i>眼力 <b>' + m.eye + '</b></i><i>心气 <b>' + m.ear + '</b></i><i>人情 <b>' + m.warm + '</b></i>';
    host.appendChild(d);
  }

  /* ---------- 轻影响 ---------- */
  // 眼力：观形容差 + 打磨更稳（每 4 点 +1 档容错）
  window.V9EyeRelax = function () { return Math.min(3, Math.floor(met().eye / 4)); };
  // 心气：提灯光斑半径 +，浪涌更慢（退潮拾壳读取）
  window.V9EarLamp = function () { return Math.min(2, Math.floor(met().ear / 4)); };
  // 人情：每 6 点 +1 次返工机会
  window.V9WarmRetry = function () { return Math.floor(met().warm / 6); };
  // 偏科判定：三项里有明显短板即视为偏科（软结局倾向，不卡死）
  window.V9Bias = function () {
    var m = met(), arr = [m.eye, m.ear, m.warm], sum = arr[0] + arr[1] + arr[2];
    if (sum < 6) return null;
    var mn = Math.min.apply(null, arr);
    if (mn <= 1) return arr.indexOf(mn) === 0 ? 'ear' : arr.indexOf(mn) === 1 ? 'warm' : 'eye';
    return null;
  };

  /* ---------- 小工具：带减项提示的文本 ---------- */
  function fmt(ch) {
    var out = [];
    ['eye', 'ear', 'warm'].forEach(function (k) {
      var d = Math.round(Number(ch && ch[k]) || 0);
      if (d) out.push(NAMES[k] + ' ' + (d > 0 ? '+' : '−') + Math.abs(d));
    });
    return out.join('　');
  }

  window.V9Attr = { add: add, hint: hint, render: render, met: met, v9: v9, names: NAMES, hintText: HINT, fmt: fmt, lastDelta: function () { return lastDelta; } };

  /* =========================================================
     为全站选择键接上“有增有减”的属性变化
     做法：捕获阶段监听点击，不改原逻辑；每个按钮用 data-v9k 去重
     ========================================================= */
  function once(el, key) {
    if (!el || el.getAttribute('data-v9k') === key) return false;
    el.setAttribute('data-v9k', key);
    return true;
  }

  /* 1) 外壳画台题款印章：选“归/念/留/等…”各有取舍 */
  var SEAL_DELTA = {
    '归': { warm: 1, eye: -1 }, '念': { warm: 1, ear: -1 }, '留': { eye: 1, ear: -1 },
    '白': { ear: 1, warm: -1 }, '空': { ear: 1, eye: 1, warm: -2 },
    '等': { warm: 2, ear: -1 }, '岸': { eye: 2, warm: -1 }, '家': { warm: 1, eye: -1 }
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-seal]');
    if (!b) return;
    var c = b.getAttribute('data-seal');
    if (!once(b, 'seal-' + c)) return;
    add(SEAL_DELTA[c] || { eye: 1, warm: 1 });
  }, true);

  /* 2) 内壳选色：三遍上色各有取舍（错点不算；只有点到当前该上的那色才记） */
  document.addEventListener('click', function (e) {
    var p = e.target.closest && e.target.closest('.i8-pig[data-c]');
    if (!p) return;
    if (!p.classList.contains('on')) return;   // 错点只响提示音，不加属性
    var c = p.getAttribute('data-c');
    if (!once(p, 'pig-' + c)) return;
    var map = {
      hai: { ear: 1, eye: -1 },   // 海青：胆大、气足，形上略松
      zhe: { warm: 1, ear: -1 },  // 赭红：暖人，气略散
      bai: { eye: 1, warm: -1 }   // 贝白：看得准，温度淡
    };
    add(map[c] || { eye: 1, warm: -1 });
  }, true);

  /* 3) 浅灯/留白批注：内壳“照光醒画”的灯是别人的等待 —— 只给一点平衡 */
  document.addEventListener('click', function (e) {
    var l = e.target.closest && e.target.closest('#i8done');
    if (!l) return;
    if (!once(l, 'i8done')) return;
    if (S.outer && S.outer.strokes && S.outer.strokes.length) add({ eye: 1, warm: -1 });
  }, true);

  /* 4) 拾壳：定灯、放回、放归、拨回 */
  document.addEventListener('click', function (e) {
    var h = e.target.closest && e.target.closest('#tdHold');
    if (h) {
      if (once(h, 'tdHold')) add({ ear: 1, eye: -1 }, { silent: false });
      return;
    }
    var btn = e.target.closest && e.target.closest('.td-acts button');
    if (!btn) return;
    var clue = btn.closest('.td-clue');
    var cid = clue ? clue.getAttribute('data-id') : '';
    if (!once(btn, 'act-' + cid)) return;
    var txt = (btn.textContent || '');
    if (/放回海|放回沙|放回/.test(txt)) add({ warm: 2, eye: -1 });
    else if (/带走杂物/.test(txt)) add({ warm: 1, eye: 1, ear: -1 });
    else if (/留在原处/.test(txt)) add({ ear: -1, eye: 1 });
    else if (/拨回沙里/.test(txt)) add({ warm: 1, eye: -1 });
    else if (/收入竹篮/.test(txt)) add({ ear: 1, warm: -1 });
    // 拾到真壳（不是杂物）的那一下：点线索点滑过时由下面统一处理
  }, true);

  /* 5) 陈设购买/兑换：由 v9f 接手（留钩子）；这里处理旧版 .v8-sheet 的 .it */
  document.addEventListener('click', function (e) {
    var it = e.target.closest && e.target.closest('.v8-sheet .it');
    if (!it) return;
    if (!once(it, 'v8item')) return;
    add({ warm: 1, ear: -1 });
  }, true);

  /* 6) 潮汐考答题：答对眼力+1、心气+2、人情-1；答错眼力+1、心气-1 */
  document.addEventListener('click', function (e) {
    var q = e.target.closest && e.target.closest('.qz-opt');
    if (!q) return;
    if (q.classList.contains('ok') || q.classList.contains('no')) return;
    if (!once(q, 'qz')) return;
    setTimeout(function () {
      var ok = q.classList.contains('ok');
      if (ok) add({ eye: 1, ear: 2, warm: -1 });
      else add({ eye: 1, ear: -1 });
    }, 30);
  }, true);

  /* 7) 故事二《留白》与第三、四封故事的选择按钮：统一走 .choice[data-tag] / [data-i] / [data-k] */
  var STORY_DELTA = {
    liubai: {
      ask: { warm: 2, ear: -1 }, comfort: { eye: 2, warm: -1 }, silence: { ear: 2, warm: -1 },
      ridge: { eye: 2, ear: -1 }, sea: { ear: 2, eye: -1 }
    }
  };
  /* 故事三《第七道石阶》两轮选择的分支取值：
     C1 甲/乙/丙 = ask/send/silent；C2 甲/乙/丙 = home/finish/come */
  var S3_C1 = [{ eye: 1, ear: 1, warm: -1 }, { warm: 1, eye: -1 }, { warm: 2, ear: -1 }];
  var S3_C2 = [{ warm: 2, eye: -1 }, { eye: 1, ear: 1, warm: -1 }, { ear: 1, warm: 1, eye: -1 }];
  /* 故事四《两半的网》两轮：
     C1 甲/乙/丙 = last/how/open；C2 甲/乙/丙 = defend/lay/ask */
  var S4_C1 = [{ eye: 1, warm: 1, ear: -1 }, { ear: 1, eye: 1, warm: -1 }, { warm: 2, eye: -1 }];
  var S4_C2 = [{ warm: 1, eye: 1, ear: -1 }, { ear: 1, warm: 1, eye: -1 }, { eye: 2, warm: -1 }];
  window.V9StoryDelta = { liubai: STORY_DELTA.liubai, s3c1: S3_C1, s3c2: S3_C2, s4c1: S4_C1, s4c2: S4_C2 };

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.choice');
    if (!b || !once(b, 'story')) return;
    /* 故事二：data-tag = ask/comfort/silence/ridge/sea */
    var tag = b.getAttribute('data-tag');
    if (tag && STORY_DELTA.liubai[tag]) { add(STORY_DELTA.liubai[tag]); return; }
    var i = Number(b.getAttribute('data-i'));
    /* 故事三：data-k = hold/pass（潮位两选一） */
    var k = b.getAttribute('data-k');
    if (k === 'hold') { add({ warm: 1, eye: 1, ear: -1 }); return; }
    if (k === 'pass') { add({ ear: 2, warm: -1 }); return; }
    /* 故事三 C1/C2：按容器 id 与本轮已经选过几次判断是哪一轮 */
    var host = b.parentNode;
    if (host && host.id === 's3Choices') {
      var ep3 = (S.ep3 || {});
      add(ep3.c1 == null ? (S3_C1[i] || { eye: 1, warm: 1 }) : (S3_C2[i] || { warm: 1, eye: 1 }));
      return;
    }
    /* 故事四 C1/C2：容器 .choices 在 #scr-story4 内 */
    if (host && host.closest && host.closest('#scr-story4')) {
      var e4 = (S.ep4 || {});
      add(e4.c1 == null ? (S4_C1[i] || { eye: 1, warm: 1 }) : (S4_C2[i] || { warm: 1, eye: 1 }));
      return;
    }
  }, true);

  /* 8) 换釉（v7 renderSew）：#swGift / #swKeep / #swOk
     三个选项对应客人互动里的“换釉 A/B/C”：A 把第一枚小样留给绣娘（心气+1 人情+1，手帖标“小样已换出”）；
     B 不换、自己留着（眼力+1，贝白釉走保底/拾壳）；C 换并请绣娘写配色口诀（人情+2 心气+1，手帖多一条文化记录）。
     C 的“写口诀”在同一轮换釉流程之后：选项一触发，就按最终选择补记手帖与属性。 */
  function noteAdd(tag) {
    if (typeof S === 'undefined' || !S) return;
    if (!S.v9 || typeof S.v9 !== 'object') v9();
    if (!Array.isArray(S.v9.notes)) S.v9.notes = [];
    if (S.v9.notes.indexOf(tag) < 0) S.v9.notes.push(tag);
    save();
  }
  window.V9NoteAdd = noteAdd;
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#swGift, #swKeep, #swOk, #swNote');
    if (!b) return;
    if (!once(b, 'sew')) return;
    if (b.id === 'swGift') {
      add({ ear: 1, warm: 1, eye: -1 });
      noteAdd('换釉：小样已换出');
      hint('手帖 · 小样已换出');
    } else if (b.id === 'swKeep') {
      add({ eye: 1, warm: -1 });
      noteAdd('换釉：小样自己留着');
      hint('手帖 · 小样自己留着，贝白釉走保底');
    } else if (b.id === 'swNote') {
      add({ warm: 2, ear: 1, eye: -1 });
      noteAdd('换釉：绣娘配色口诀');
      hint('手帖 · 多一条文化记录：海青铺底，赭红染霞，贝白提亮');
    } else { /* #swOk 记住口诀：索解口诀本身也留一点心气/人情 */
      add({ ear: 1, warm: 1, eye: -1 });
    }
  }, true);

  /* 换釉三选一：v7 只给了两枚按钮（留给绣娘 / 自己留着），这里补上第三枚“换，并请绣娘写配色口诀” */
  function wireGiftNote() {
    var row = document.querySelector('#swDlg .cta-row');
    if (!row || !row.querySelector('#swGift') || row.querySelector('#swNote')) return;
    var b = document.createElement('button');
    b.className = 'btn btn-ghost'; b.type = 'button'; b.id = 'swNote';
    b.textContent = '换，并请绣娘写配色口诀';
    row.appendChild(b);
    b.addEventListener('click', function () {
      Snd.gift && Snd.gift();
      S.sample = 'gifted'; S.hasKeepsake = true; S.hasGlaze = true; S.sewDone = true; save();
      var scene = document.getElementById('swScene');
      if (scene && typeof buildPlaced === 'function') scene.appendChild(buildPlaced());
      if (typeof addGain === 'function') addGain(scene, '诀', '配色口诀');
      var goal = document.getElementById('swGoal');
      if (goal) goal.textContent = '回小铺，把日出留在壳里';
      var foot = document.getElementById('swFoot');
      if (foot) {
        foot.hidden = false; foot.innerHTML = '';
        var btn = document.createElement('button');
        btn.className = 'btn btn-gold'; btn.type = 'button'; btn.id = 'swToInner';
        btn.textContent = '回小铺，画日出 →';
        btn.addEventListener('click', function () { Snd.tap && Snd.tap(); go('inner'); });
        foot.appendChild(btn);
      }
      var dlg = document.querySelector('#swDlg .dlg-box');
      if (dlg) dlg.innerHTML = '<div class="dlg-spk">绣娘</div><div class="dlg-line">行。你记着——海青铺底，赭红染朝阳，最后才点贝白釉。口诀写进你手帖里了。</div>';
      var cbox = document.getElementById('swCbox');
      if (cbox) cbox.hidden = true;
    });
  }
  setInterval(wireGiftNote, 400);

  /* go('sew') 时清掉上一轮可能残留的 #swNote（renderSew 每次重铺 #swDlg 的 innerHTML 会自然清掉，这里只做兜底） */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#swNote');
    if (b) { e.stopPropagation(); }
  }, false);

  /* 9) 外壳完成（三笔成样）：给一次综合属性，按画的三笔类型 */
  document.addEventListener('click', function (e) {
    var d = e.target.closest && e.target.closest('#v8done');
    if (!d) return;
    if (!once(d, 'v8done')) return;
    var st = (S.outer && S.outer.strokes) || ['sun', 'tide', 'pine'];
    var ch = { eye: 1, ear: -1 };
    if (st.indexOf('tide') >= 0) ch = { ear: 2, warm: -1 };
    else if (st.indexOf('pine') >= 0) ch = { warm: 1, eye: -1 };
    add(ch);
  }, true);

  /* 10) 外壳完成后的成品确认：补充一次“成样”属性，避免与 9 重复叠加 */
  /* （由 v9d 软失败/成就接管后续）

  /* 同步：go('shop') 之后刷新统计；渲染画台/内壳时挂属性小条 */
  var baseGo = window.go;
  if (typeof baseGo === 'function') {
    window.go = function (id) {
      var r = baseGo.apply(this, arguments);
      if (id === 'shop') { setTimeout(render, 120); setTimeout(render, 420); }
      if (id === 'outer') setTimeout(function () { ensureChip(document.querySelector('#scr-outer')); }, 300);
      if (id === 'inner') setTimeout(function () { ensureChip(document.querySelector('#scr-inner')); }, 300);
      if (id === 'card') setTimeout(function () { render(); }, 200);
      return r;
    };
  }
  setTimeout(function () { v9(); render(); }, 600);

})();
