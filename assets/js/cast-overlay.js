/* =========================================================
   cast-overlay.js — 立绘统一渲染：同一时刻只显示一个前景立绘，
   切换角色先清空旧层；背景自带人物时自动隐藏立绘
   ========================================================= */
'use strict';

(function () {
  var st = document.createElement('style');
  st.textContent = [
    /* 立绘层：背景之上、对话区(.dlg z-index:8)之下 */
    '.v8-cast{z-index:3 !important;overflow:hidden !important;perspective:none !important;}',
    /* 只保留一个立绘：.on 显示；非 .on 完全透明且不接收事件 */
    '.v8fig{opacity:0 !important;transition:opacity .28s ease !important;pointer-events:none !important;}',
    '.v8fig.on{opacity:1 !important;}',
    '.v8fig.dim{opacity:0 !important;animation:none !important;}',
    '.v8-cast.off .v8fig{opacity:0 !important;}',
    /* 客来面板立绘：单独一层，位于卡片(z:2)之后，不与人/背景叠影 */
    '.gm-fig{z-index:1;}',
    '.gm-scene{z-index:0;}',
    '.gm-veil{z-index:1;}',
    '.gm-card{z-index:3;}',
    /* 立绘脚下的一层柔和暗影，避免"浮"在画面上；底边留出对话框高度 */
    '.v8-cast{height:78% !important;}',
    '.v8-cast::after{content:"";position:absolute;left:0;right:0;bottom:0;height:30%;pointer-events:none;'
      + 'background:linear-gradient(180deg,rgba(4,14,16,0),rgba(4,14,16,.42));}'
  ].join('');
  document.head.appendChild(st);

  /* ---------- 1. 旧背景含人物 → 换成无人空景 ---------- */
  var BG_SWAP = {
    'assets/img/bg/shop.webp': 'assets/img/scene/bg_shop_night_empty.webp',
    'assets/img/bg/rack.webp': 'assets/img/scene/bg_rack_empty.webp',
    'assets/img/bg/sew.webp': 'assets/img/scene/bg_sew_empty.webp'
  };
  function healHost(host) {
    if (!host || !host.querySelectorAll) return;
    Array.prototype.forEach.call(host.querySelectorAll('img'), function (img) {
      var raw = img.getAttribute('src');
      if (raw && BG_SWAP[raw]) img.setAttribute('src', BG_SWAP[raw]);
    });
  }
  /* 启动后把已经渲染在 DOM 里的旧背景全部替换（含 sew / libaiGive / story2） */
  function healAll() {
    healHost(document);
  }
  healAll();
  setTimeout(healAll, 120);
  setTimeout(healAll, 600);

  /* ---------- 2. 含人像的闪回/插图：禁止同屏出现前景立绘 ---------- */
  var PERSON_BG = [
    'fb_stair_typhoon', 'fb_stair_son', 'fb_net_boats', 'fb_net_bed', 'fb_net_wall',
    'scene_door', 'scene_xiaoling',
    'fb_liubai_girl', 'fb_liubai_night', 'fb_liubai_stove', 'sew.webp'
  ];
  function hasPerson(src) {
    if (!src) return false;
    for (var i = 0; i < PERSON_BG.length; i++) if (src.indexOf(PERSON_BG[i]) >= 0) return true;
    return false;
  }

  /* ---------- 3. 立绘状态机：同一时刻只显示一个 ---------- */
  function castOf(host) {
    if (!host) return null;
    var c = host.querySelector('.v8-cast');
    if (!c) {
      c = document.createElement('div');
      c.className = 'v8-cast';
      var dlg = host.querySelector('.dlg');
      if (dlg && dlg.parentNode === host) host.insertBefore(c, dlg);
      else host.appendChild(c);
    }
    return c;
  }

  function clearCast(cast) {
    if (!cast) return;
    cast.querySelectorAll('.v8fig').forEach(function (el) {
      el.classList.remove('on', 'dim', 'nod', 'tilt', 'lift');
    });
  }

  function hideCast(cast) { if (cast) cast.classList.add('off'); }
  function showCast(cast) { if (cast) cast.classList.remove('off'); }

  /* 当前背景是否有真人/人形插图 */
  function bgHasPerson(host) {
    var srcs = [];
    if (host) {
      host.querySelectorAll('img.bg, .v8-bgx').forEach(function (i) { srcs.push(i.getAttribute('src') || ''); });
    }
    return srcs.some(hasPerson);
  }

  /* ---------- 4. 接管 runLines（在立绘模块之外再接管一层） ---------- */
  var prevRun = window.runLines;
  window.runLines = function (host, lines, opts) {
    opts = opts || {};
    lines = lines || [];
    healHost(host);
    var cast = castOf(host);
    cast.__order = [];
    cast.innerHTML = '';
    clearCast(cast);
    showCast(cast);

    var lastSpk = '';
    var wrapped = {
      onLine: function (i, ln) {
        var spk = (ln && ln[0]) || '';
        var txt = (ln && ln[1]) || '';
        var src = '';
        var explicitOff = false;
        if (opts.scenes && opts.scenes[i]) {
          var sc = opts.scenes[i];
          src = (typeof sc === 'string') ? sc : (sc && sc.src) || '';
          explicitOff = (typeof sc === 'object' && sc && sc.cast === false);
        }
        /* 本句对应的背景若自带人物，或被显式要求隐藏立绘，则立绘层整体隐藏 */
        var personNow = explicitOff || hasPerson(src) || bgHasPerson(host);
        if (personNow) hideCast(cast); else showCast(cast);

        /* 旧层一律清空：DOM 里只留当前这一位，绝不叠影 */
        cast.innerHTML = '';
        if (spk === '旁白') {
          /* 旁白句：不渲染任何立绘 */
        } else if (spk === '你') {
          /* “你”的台词：保留上一位对话者，仍只有一个人 */
          if (lastSpk && !personNow) drawFig(cast, lastSpk, txt);
        } else if (spk && !/^(旁白|字幕|画面|画面外)$/.test(spk)) {
          /* 角色说话：只画这一位，居中 */
          lastSpk = spk;
          if (!personNow) drawFig(cast, spk, txt);
        }

        if (opts.onLine) opts.onLine(i, ln);
      },
      onDone: function () {
        if (opts.onDone) opts.onDone();
      }
    };
    return prevRun.call(this, host, lines, wrapped);
  };

  /* 画一个居中的立绘（同一时刻只会有一个） */
  function drawFig(cast, spk, txt) {
    var info = (window.__V10Cast && window.__V10Cast[spk]) || null;
    var src = info ? info.src : roleSrc(spk);
    if (!src) return;
    var el = document.createElement('img');
    el.className = 'v8fig on';
    el.setAttribute('data-n', spk);
    el.alt = spk;
    el.draggable = false;
    el.src = src;
    el.style.setProperty('--s', info ? (info.s || 1) : 1);
    el.style.left = '50%';
    el.style.setProperty('--figH', '50%');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--rz', '0deg');
    el.style.setProperty('--talk', actDur(txt));
    el.classList.add(actOf(txt));
    cast.appendChild(el);
  }

  /* 立绘表（与立绘模块一致；其立绘表为闭包内变量，此处镜像一份） */
  window.__V10Cast = {
    '小翎':   { src: 'assets/img/scene/roles/xiaoling.webp',    s: 0.84 },
    '你':     { src: 'assets/img/scene/roles/hero_woman.webp',  s: 1.00 },
    '阿蚝伯': { src: 'assets/img/scene/roles/ahaobo.webp',      s: 0.98 },
    '绣娘':   { src: 'assets/img/scene/roles/xiuniang.webp',    s: 0.96 },
    '陈阿婆': { src: 'assets/img/scene/roles/chenapo.webp',     s: 0.93 },
    '林向北': { src: 'assets/img/scene/roles/linxiangbei.webp', s: 1.00 },
    '曲海生': { src: 'assets/img/scene/roles/quhaisheng.webp',  s: 1.03 },
    '爸爸':   { src: 'assets/img/scene/roles/baba.webp',        s: 1.03 },
    '小翎爸爸': { src: 'assets/img/scene/roles/baba.webp',      s: 1.03 },
    '儿子':   { src: 'assets/img/scene/roles/son.webp',         s: 1.02 },
    '爷爷':   { src: 'assets/img/scene/roles/yeye.webp',        s: 0.98 }
  };
  function roleSrc(spk) {
    var c = window.__V10Cast && window.__V10Cast[spk];
    if (c) return c.src;
    var m = String(spk).replace(/\s/g, '');
    if (window.__V10Cast && window.__V10Cast[m]) return window.__V10Cast[m].src;
    return '';
  }
  function actOf(text) {
    if (/！/.test(text)) return 'lift';
    if (/？/.test(text)) return 'tilt';
    return 'nod';
  }
  function actDur(text) {
    var n = String(text || '').length;
    return Math.max(1.0, Math.min(1.8, 0.9 + n * 0.02)).toFixed(2) + 's';
  }

  /* ---------- 5. 其它入口也做一次清理 ---------- */
  /* 客来面板打开前，先把底层立绘层隐藏，避免"面板人物 + 场景人物"同屏 */
  var prevOpen = window.V8Guest && window.V8Guest.open;
  if (typeof prevOpen === 'function') {
    window.V8Guest.open = function (k, after) {
      document.querySelectorAll('.screen.active .v8-cast').forEach(function (c) { c.classList.add('off'); });
      return prevOpen.apply(this, arguments);
    };
  }

  /* 切换页面/回到铺子时，隐藏残留的立绘层 */
  var prevGo = window.go;
  if (typeof prevGo === 'function') {
    window.go = function (id) {
      var r = prevGo.apply(this, arguments);
      setTimeout(function () {
        healAll();
        document.querySelectorAll('.screen:not(.active) .v8-cast').forEach(function (c) {
          c.innerHTML = '';
          c.classList.add('off');
        });
        var act = document.querySelector('.screen.active');
        if (act) healHost(act);
      }, 30);
      return r;
    };
  }

  window.V10Cast = {
    healAll: healAll,
    hasPerson: hasPerson,
    castOf: castOf
  };
})();
