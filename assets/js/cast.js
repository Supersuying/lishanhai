/* =========================================================
   cast.js — 人物立绘、情节插图切换、新手引导、首次启动门
   ========================================================= */
(function () {
  'use strict';

  /* ---------- 一、人物立绘表 ---------- */
  function heroImg() {
    return (S.heroSex === 'f')
      ? 'assets/img/scene/roles/hero_woman.webp'
      : 'assets/img/scene/roles/hero_fig.webp';
  }
  var CAST = {
    '小翎':   { src: 'assets/img/scene/roles/xiaoling.webp',    s: 0.84 },
    '你':     { src: 'assets/img/scene/roles/hero_fig.webp',    s: 1.00, hero: true },
    '阿蚝伯': { src: 'assets/img/scene/roles/ahaobo.webp',      s: 0.98 },
    '绣娘':   { src: 'assets/img/scene/roles/xiuniang.webp',    s: 0.96 },
    '陈阿婆': { src: 'assets/img/scene/roles/chenapo.webp',     s: 0.93 },
    '林向北': { src: 'assets/img/scene/roles/linxiangbei.webp', s: 1.00 },
    '曲海生': { src: 'assets/img/scene/roles/quhaisheng.webp',  s: 1.03 },
    '爸爸':   { src: 'assets/img/scene/roles/baba.webp',        s: 1.03 },
    '小翎爸爸': { src: 'assets/img/scene/roles/baba.webp',        s: 1.03 },
    '儿子':   { src: 'assets/img/scene/roles/son.webp',         s: 1.02 },
    '爷爷':   { src: 'assets/img/scene/roles/yeye.webp',        s: 0.98 }
  };

  var css = [
    '.v8-cast{position:absolute;left:0;right:0;top:0;bottom:0;pointer-events:none;z-index:3;overflow:hidden;perspective:640px;}',
    '.v8fig{position:absolute;bottom:15%;height:var(--figH,50%);width:auto;max-width:none;object-fit:contain;',
    '  transform:translateX(-50%) rotateY(var(--ry,0deg)) rotate(var(--rz,0deg)) scale(var(--s,1));transform-origin:50% 100%;',
    '  transition:left .4s cubic-bezier(.2,.8,.3,1),opacity .4s ease,filter .4s ease,transform .4s ease;',
    '  opacity:0;filter:drop-shadow(0 14px 26px rgba(4,14,16,.5)) brightness(.55);'
    + '-webkit-mask-image:linear-gradient(to bottom,#000 78%,rgba(0,0,0,.35) 93%,transparent 100%);'
    + 'mask-image:linear-gradient(to bottom,#000 78%,rgba(0,0,0,.35) 93%,transparent 100%);}',
    '.v8fig.on{opacity:1;filter:drop-shadow(0 16px 30px rgba(4,14,16,.55)) brightness(1.04);}',
    '.v8fig.dim{opacity:.94;filter:drop-shadow(0 10px 20px rgba(4,14,16,.45)) brightness(.74) saturate(.94);}',
    '.v8fig.nod{animation:v8nod 1.05s ease-in-out;}',
    '.v8fig.tilt{animation:v8tilt 1.05s ease-in-out;}',
    '.v8fig.lift{animation:v8lift .95s ease-in-out;}',
    '@keyframes v8nod{0%,100%{transform:translateX(-50%) rotateY(var(--ry,0deg)) rotate(var(--rz,0deg)) translateY(0) scale(var(--s,1))}',
    '  45%{transform:translateX(-50%) rotateY(var(--ry,0deg)) rotate(var(--rz,0deg)) translateY(7px) scale(var(--s,1))}}',
    /* 说话中的身体律动：轻微起伏 + 极小幅度摆动，像真的在讲话 */
    '@keyframes v8talk{0%,100%{transform:translateX(-50%) rotateY(var(--ry,0deg)) rotate(var(--rz,0deg)) translateY(0) scale(var(--s,1))}',
    '  28%{transform:translateX(-50%) rotateY(var(--ry,0deg)) rotate(calc(var(--rz,0deg) + .45deg)) translateY(-1.7px) scale(var(--s,1))}',
    '  62%{transform:translateX(-50%) rotateY(var(--ry,0deg)) rotate(calc(var(--rz,0deg) - .35deg)) translateY(.9px) scale(var(--s,1))}}',
    /* 听人说话：隔几秒点一下头 */
    '@keyframes v8listen{0%,66%,100%{transform:translateX(-50%) rotateY(var(--ry,0deg)) rotate(var(--rz,0deg)) translateY(0) scale(var(--s,1))}',
    '  74%{transform:translateX(-50%) rotateY(var(--ry,0deg)) rotate(var(--rz,0deg)) translateY(3.2px) scale(var(--s,1))}',
    '  83%{transform:translateX(-50%) rotateY(var(--ry,0deg)) rotate(var(--rz,0deg)) translateY(-.6px) scale(var(--s,1))}}',
    '.v8fig.on{animation:v8talk var(--talk,1.35s) ease-in-out infinite;}',
    '.v8fig.dim{animation:v8listen 3.8s ease-in-out infinite;animation-delay:var(--ld,0s);}',
    '@keyframes v8tilt{0%,100%{transform:translateX(-50%) rotateY(var(--ry,0deg)) rotate(var(--rz,0deg)) scale(var(--s,1))}',
    '  45%{transform:translateX(-50%) rotateY(calc(var(--ry,0deg) - 7deg)) rotate(var(--rz,0deg)) translateY(-3px) scale(var(--s,1))}}',
    '@keyframes v8lift{0%,100%{transform:translateX(-50%) rotateY(var(--ry,0deg)) rotate(var(--rz,0deg)) translateY(0) scale(var(--s,1))}',
    '  40%{transform:translateX(-50%) rotateY(var(--ry,0deg)) rotate(var(--rz,0deg)) translateY(-7px) scale(calc(var(--s,1) * 1.015))}}',
    '.v8-bgx{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;}',
    '.v8-cast{transition:opacity .4s ease;}',
    '.v8-cast.off{opacity:0;}',
    '.v8-tut{position:fixed;inset:0;z-index:900;transition:opacity .28s;}',
    '.v8-ct{font-family:"STKaiti","KaiTi",serif;font-size:17px;letter-spacing:2px;color:#2E2418;margin-bottom:6px;}',
    '.v8-cd{font-size:12.5px;line-height:1.75;color:#5B5040;letter-spacing:.5px;}',
    '.v8-cf{display:flex;align-items:center;justify-content:space-between;margin-top:11px;}',
    '.v8-cn{font-size:10.5px;color:#9C8A6A;letter-spacing:2px;}',
    '#v8TutNext{padding:7px 20px;border-radius:20px;border:1px solid #C9A227;background:linear-gradient(180deg,#FDF3DC,#E9D6AC);',
    '  color:#3A3226;font-family:"STKaiti","KaiTi",serif;font-size:14px;letter-spacing:2px;}'
  ].join('');

  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  /* ---------- 二、动作推断 ---------- */
  function actOf(text) {
    if (/！/.test(text)) return 'lift';
    if (/？/.test(text)) return 'tilt';
    if (/……|\.\.\./.test(text)) return 'nod';
    return 'nod';
  }

  /* ---------- 三、立绘容器 ---------- */
  function ensureCast(host) {
    var c = host.querySelector('.v8-cast');
    if (c) return c;
    c = document.createElement('div');
    c.className = 'v8-cast';
    var dlg = host.querySelector('.dlg');
    if (dlg && dlg.parentNode === host) host.insertBefore(c, dlg);
    else host.appendChild(c);
    c.__order = [];
    return c;
  }

  function layout(castEl) {
    var order = castEl.__order || [];
    var n = order.length;
    /* 关键：不在场的人必须真的从画面里移除，否则会叠在一起 */
    Array.prototype.forEach.call(castEl.querySelectorAll('.v8fig'), function (el) {
      if (order.indexOf(el.getAttribute('data-n')) < 0) el.parentNode.removeChild(el);
    });
    var SLOT_X = [21, 79];
    var slots = castEl.__slots || {};
    var twoUp = (castEl.__met || 0) >= 2;
    var pos = n <= 1 ? [twoUp ? SLOT_X[slots[order[0]] === undefined ? 0 : slots[order[0]]] : 50] : SLOT_X;
    order.forEach(function (name, i) {
      var el = castEl.querySelector('[data-n="' + name + '"]');
      if (!el) {
        var info = CAST[name];
        el = document.createElement('img');
        el.className = 'v8fig';
        el.setAttribute('data-n', name);
        el.src = info.hero ? heroImg() : info.src;
        el.alt = name;
        el.draggable = false;
        el.style.setProperty('--s', info.s || 1);
        castEl.appendChild(el);
      }
      var myX = twoUp ? SLOT_X[(slots[name] === undefined ? i : slots[name])] : pos[i];
      el.style.left = myX + '%';
      el.dataset.slot = String(slots[name] === undefined ? i : slots[name]);
    });
  }

  function focusOn(castEl, speaker, text) {
    var order = castEl.__order || [];
    var SLOT_X0 = [21, 79];
    var slots0 = castEl.__slots || {};
    var twoUp0 = (castEl.__met || 0) >= 2;
    var spkIdx = order.indexOf(speaker);
    var spkPos = twoUp0 ? SLOT_X0[(slots0[speaker] === undefined ? spkIdx : slots0[speaker])] : 50;
    Array.prototype.forEach.call(castEl.querySelectorAll('.v8fig'), function (el) {
      var name = el.getAttribute('data-n');
      var idx = order.indexOf(name);
      var on = (name === speaker);
      el.classList.toggle('on', on);
      el.classList.toggle('dim', !on);
      el.classList.remove('nod', 'tilt', 'lift');
      if (on) {
        void el.offsetWidth;
        el.classList.add(actOf(text || ''));
        /* 语速与身体律动同步：句子长、语速慢，起伏就缓一点 */
        var t = Math.max(1.05, Math.min(1.7, 1.9 - (CAST[name] ? CAST[name].s : 1) * 0.4));
        el.style.setProperty('--talk', t.toFixed(2) + 's');
      } else {
        /* 每个听者错开点头节奏，避免整齐划一 */
        var seed = 0;
        for (var ci = 0; ci < name.length; ci++) seed += name.charCodeAt(ci);
        el.style.setProperty('--ld', ((seed % 26) / 10).toFixed(1) + 's');
      }
      var base = CAST[name] ? (CAST[name].s || 1) : 1;
      var crowd = (order.length > 1) ? 0.76 : 1;          /* 两人同框时整体收小，避免肩膀压肩膀 */
      el.style.setProperty('--s', String((on ? base * 1.01 : base * 0.94) * crowd));
      castEl.style.setProperty('--figH', order.length > 1 ? '44%' : '48%');
      /* 朝向：听听者向说话人转半身；说话人略朝对方 3°，不呆板正对 */
      var myPos = twoUp0 ? SLOT_X0[(slots0[name] === undefined ? idx : slots0[name])] : 50;
      if (order.length > 1) el.style.left = myPos + '%';
      var ry;
      if (on) ry = (myPos < 50 ? 5 : -5);
      else ry = (myPos < spkPos ? 17 : -17);
      el.style.setProperty('--ry', ry + 'deg');
      /* 一点点随手站姿的倾斜，避免笔直站着 */
      var rz = (name.charCodeAt(0) % 5 - 2) * 0.5;
      el.style.setProperty('--rz', (on ? rz * 0.4 : rz) + 'deg');
    });
  }

  function enter(castEl, speaker) {
    var order = castEl.__order || (castEl.__order = []);
    var now = Date.now();
    if (!castEl.__last) castEl.__last = {};
    if (!castEl.__slots) castEl.__slots = {};

    /* 已经在场：只更新最后说话时间，位置绝不动 */
    if (order.indexOf(speaker) >= 0) {
      castEl.__last[speaker] = now;
      return;
    }

    /* 先腾位置：满员时淘汰最久没说话的那位，并释放他的槽位 */
    while (order.length >= 2) {
      var victim = 0, oldest = Infinity;
      for (var k = 0; k < order.length; k++) {
        var t = castEl.__last[order[k]] || 0;
        if (t < oldest) { oldest = t; victim = k; }
      }
      var removed = order.splice(victim, 1)[0];
      delete castEl.__slots[removed];
      delete castEl.__last[removed];
    }

    /* 再按空出来的槽位分配：左手边 / 右手边 */
    if (castEl.__slots[speaker] === undefined) {
      var used = order.map(function (n) { return castEl.__slots[n]; });
      castEl.__slots[speaker] = (used.indexOf(0) < 0) ? 0 : 1;
      castEl.__met = (castEl.__met || 0) + 1;
    }
    order.push(speaker);
    castEl.__last[speaker] = now;
    layout(castEl);
  }

  /* ---------- 四、背景切换 ---------- */
  /* 旧场景图里带有人物背影，会与固定立绘冲突；此处统一换成无人空景 */
  var BG_SWAP = {
    'assets/img/bg/shop.webp': 'assets/img/scene/bg_shop_night_empty.webp',
    'assets/img/bg/rack.webp': 'assets/img/scene/bg_rack_empty.webp',
    'assets/img/bg/sew.webp':  'assets/img/scene/bg_sew_empty.webp'
  };
  function healBg(host) {
    var bgs = host.querySelectorAll('img.bg');
    if (!bgs.length) return;
    for (var k = 0; k < bgs.length; k++) {
      var raw = bgs[k].getAttribute('src');
      if (BG_SWAP[raw]) bgs[k].setAttribute('src', BG_SWAP[raw]);
    }
  }

  function swapBg(host, src) {
    if (!src) return;
    var bgs = host.querySelectorAll('img.bg');
    var bg = bgs.length ? bgs[bgs.length - 1] : null;
    if (!bg) return;
    if (bg.getAttribute('src') === src) return;
    var img = document.createElement('img');
    img.className = 'bg v8-bgx';
    img.src = src;
    img.alt = '';
    img.draggable = false;
    /* 新图直接顶上来，旧图在下面淡出并移除：避免两张图叠成半透明鬼影 */
    img.style.opacity = '1';
    if (bg.parentNode) bg.parentNode.insertBefore(img, bg.nextSibling);
    bg.style.transition = 'opacity .45s ease';
    bg.style.opacity = '0';
    setTimeout(function () { if (bg.parentNode) bg.parentNode.removeChild(bg); }, 500);
  }


  /* ---------- 情节插图：按台词匹配（闪回时隐藏立绘） ---------- */
  var FB = 'assets/img/scene/fb/';
  var LINE_BG = [
    /* 《第七道石阶》 */
    { re: /^那年台风/,                          src: FB + 'fb_stair_typhoon.webp', cast: false },
    { re: /^后来队上的人说/,                    src: FB + 'fb_stair_typhoon.webp', cast: false },
    { re: /^这四十年，我每年都去数/,            src: 'assets/img/scene/scene_stair.webp', cast: true },
    { re: /^妈。$/,                             src: FB + 'fb_stair_son.webp', cast: false },
    { re: /^我说过多少回了/,                    src: FB + 'fb_stair_son.webp', cast: false },
    { re: /^您天天去站/,                        src: FB + 'fb_stair_son.webp', cast: false },
    { re: /^我就是糊涂/,                        src: FB + 'fb_stair_son.webp', cast: false },
    { re: /^我没糊涂/,                          src: 'assets/img/scene/scene_stair.webp', cast: true },
    { re: /^……那我明天再来/,                    src: 'assets/img/scene/scene_stair.webp', cast: true },
    { re: /^妈，走了/,                          src: 'assets/img/scene/scene_stair.webp', cast: true },
    { re: /^我小时候，您抱着我数的/,            src: 'assets/img/scene/scene_stair.webp', cast: true },
    { re: /^第二天，他没让她来/,                src: FB + 'fb_stair_filled.webp', cast: false },
    { re: /^你还记得/,                          src: 'assets/img/scene/scene_stair.webp', cast: true },
    { re: /^没了，我也陪您站一会儿/,            src: 'assets/img/scene/scene_stair.webp', cast: true },
    /* 《两半的网》 */
    { re: /^我爸是霞浦的/,                      src: FB + 'fb_net_boats.webp', cast: false },
    { re: /^一条船下网/,                        src: FB + 'fb_net_boats.webp', cast: false },
    { re: /^那时候，命是绑在一张网上的/,        src: FB + 'fb_net_boats.webp', cast: false },
    { re: /^后来散了/,                          src: FB + 'fb_net_boats.webp', cast: false },
    { re: /^等到第三网/,                        src: FB + 'fb_net_boats.webp', cast: false },
    { re: /^他说，网眼一样大/,                  src: 'assets/img/scene/scene_net.webp', cast: true },
    { re: /^我爸的本子上记着/,                  src: FB + 'fb_net_bed.webp', cast: false },
    { re: /^他烧了半本/,                        src: FB + 'fb_net_bed.webp', cast: false },
    { re: /^你这人……不急着问/,                  src: 'assets/img/scene/scene_net.webp', cast: true },
    { re: /^那张网挂在了小铺墙上/,              src: FB + 'fb_net_wall.webp', cast: false },
    { re: /^那道缝一直在/,                      src: FB + 'fb_net_wall.webp', cast: false }
  ];

  function lineBg(host, castEl, text) {
    for (var k = 0; k < LINE_BG.length; k++) {
      var it = LINE_BG[k];
      if (it.re.test(text || '')) {
        swapBg(host, it.src);
        if (it.cast === false) castEl.classList.add('off');
        else castEl.classList.remove('off');
        return;
      }
    }
  }

  /* ---------- 五、接管 runLines ---------- */
  var baseRun = window.runLines;
  /* 台词占位符：{TA}=他/她，{YOU}=哥哥/姐姐 */
  function fillHero(lines) {
    var ta = (typeof heroTA === 'function') ? heroTA() : '他';
    var call = (typeof heroCall === 'function') ? heroCall() : '哥哥';
    return lines.map(function (l) {
      var t = String(l[1] || '');
      if (t.indexOf('{') < 0) return l;
      return [l[0], t.split('{TA}').join(ta).split('{YOU}').join(call)];
    });
  }
  window.runLines = function (host, lines, opts) {
    opts = opts || {};
    lines = fillHero(lines || []);
    healBg(host);
    var castEl = ensureCast(host);
    castEl.__order = [];
    castEl.innerHTML = '';

    var wrapped = {
      onLine: function (i, ln) {
        var spk = ln[0], txt = ln[1] || '';        if (opts.scenes && opts.scenes[i]) {
          var sc = opts.scenes[i];
          var src = (typeof sc === 'string') ? sc : sc.src;
          swapBg(host, src);
          if (typeof sc === 'object' && sc.cast === false) castEl.classList.add('off');
          else castEl.classList.remove('off');
        } else if (spk !== '旁白' || true) {
          lineBg(host, castEl, txt);
        }
        if (spk === '旁白') {
          Array.prototype.forEach.call(castEl.querySelectorAll('.v8fig'), function (el) {
            el.classList.remove('on', 'nod', 'tilt', 'lift');
            el.classList.add('dim');
          });
        } else if (CAST[spk]) {
          enter(castEl, spk);
          focusOn(castEl, spk, txt);
        } else {
          Array.prototype.forEach.call(castEl.querySelectorAll('.v8fig'), function (el) {
            el.classList.remove('on');
            el.classList.add('dim');
          });
        }
        if (opts.onLine) opts.onLine(i, ln);
      },
      onDone: function () {
        if (opts.onDone) opts.onDone();
      }
    };
    return baseRun.call(this, host, lines, wrapped);
  };

  /* ---------- 六、新手引导 ---------- */
  var TUT = [
    { sel: '#v10hero',  t: '这是你', d: function () {
        var ta = (typeof heroTA === 'function') ? heroTA() : '他';
        return '点一下' + ta + '，' + ta + '会说句话。点地板，' + ta + '就会走过去——铺子里可以随便走。';
      } },
    { sel: '.v10door',  t: '开门营业', d: '客人不会自己进来。点了这块牌子，门外的人才知道铺子开了。' },
    { sel: '#v10Ledger', t: '故事簿', d: '每收下一个故事，这里就多一页。可以回看当时你说了什么、把留白留在了哪儿。' },
    { sel: '#v10Quiz',  t: '潮汐考', d: '爷爷留下的旧木匣。交两件谢礼出三道题，全对赚、对两件回本、只对一件就亏。' },
    { sel: '#v10Decor', t: '铺里的东西', d: '用客人留下的谢礼，换灯、换笔、换猫。铺子会一点点变得像样。' },
    { sel: '#v10Restart', t: '重来', d: '想重看某个故事，从这里进。已经收下的故事不会丢。' }
  ];

  function tutorialMaybe() {
    if (S.tutDone) return;
    if (!document.querySelector('#v10world')) return;
    var i = 0;
    var wrap = document.createElement('div');
    wrap.className = 'v8-tut';
    wrap.innerHTML = '<div class="v8-spot"></div>' +
      '<div class="v8-card"><div class="v8-ct"></div><div class="v8-cd"></div>' +
      '<div class="v8-cf"><span class="v8-cn"></span><button type="button" id="v8TutNext">知道了</button></div></div>';
    document.body.appendChild(wrap);

    var spot = wrap.querySelector('.v8-spot');
    var card = wrap.querySelector('.v8-card');
    var ct = wrap.querySelector('.v8-ct');
    var cd = wrap.querySelector('.v8-cd');
    var cn = wrap.querySelector('.v8-cn');
    var btn = wrap.querySelector('#v8TutNext');

    function place() {
      var it = TUT[i];
      var el = document.querySelector(it.sel);
      if (!el) { finish(); return; }
      var wr = wrap.getBoundingClientRect();
      var r0 = el.getBoundingClientRect();
      /* 引导层在桌面被限制成手机框，坐标要相对框内，否则气泡会跑到框外 */
      var r = {
        left: r0.left - wr.left, top: r0.top - wr.top,
        width: r0.width, height: r0.height,
        right: r0.right - wr.left, bottom: r0.bottom - wr.top
      };
      var W = wrap.clientWidth || window.innerWidth;
      var Hh = wrap.clientHeight || window.innerHeight;
      var pad = 8;
      spot.style.cssText = 'position:absolute;border-radius:14px;pointer-events:none;z-index:1;' +
        'transition:all .28s cubic-bezier(.2,.8,.3,1);' +
        'left:' + (r.left - pad) + 'px;top:' + (r.top - pad) + 'px;' +
        'width:' + (r.width + pad * 2) + 'px;height:' + (r.height + pad * 2) + 'px;' +
        'box-shadow:0 0 0 9999px rgba(6,14,13,.76),0 0 0 2px rgba(232,194,122,.95),0 0 26px rgba(232,194,122,.55);';
      ct.textContent = it.t;
      cd.textContent = (typeof it.d === 'function') ? it.d() : it.d;
      cn.textContent = (i + 1) + ' / ' + TUT.length;
      btn.textContent = (i === TUT.length - 1) ? '开始营业' : '知道了';

      // 卡片放在目标上方或下方
      var below = r.bottom < Hh * 0.55;
      var top = below ? (r.bottom + 26) : Math.max(16, r.top - 168);
      var width = Math.min(320, W - 32);
      var left = Math.max(16, Math.min(W - width - 16, r.left + r.width / 2 - width / 2));
      card.style.cssText = 'position:absolute;z-index:2;width:' + width + 'px;left:' + left + 'px;top:' + top + 'px;' +
        'padding:14px 16px 12px;border-radius:14px;background:linear-gradient(180deg,#FDF6E6,#F1E2C4);' +
        'box-shadow:0 14px 34px rgba(0,0,0,.45),0 0 0 1px rgba(180,150,90,.45);color:#3A3226;' +
        'transition:all .28s cubic-bezier(.2,.8,.3,1);';
    }

    function finish() {
      S.tutDone = true; save();
      wrap.style.opacity = '0';
      setTimeout(function () { wrap.remove(); }, 280);
    }

    btn.addEventListener('click', function () {
      if (Snd && Snd.tap) Snd.tap();
      i++;
      if (i >= TUT.length) finish();
      else place();
    });
    wrap.addEventListener('click', function (e) {
      if (e.target === wrap) btn.click();
    });
    place();
  }

  var goBase = window.go;
  window.go = function (id) {
    var r = goBase.apply(this, arguments);
    if (id === 'shop') setTimeout(tutorialMaybe, 850);
    return r;
  };
  window.V8Tutorial = tutorialMaybe;

  /* ---------- 七、首次进入：自动序章 ---------- */
  function firstOpen() {
    if (S.filmSeen) return false;
    if (document.getElementById('v8FirstGate')) return true;
    var gate = document.createElement('div');
    gate.id = 'v8FirstGate';
    gate.innerHTML =
      '<div class="v8-gate-in">' +
        '<div class="v8-gk">乳山 · 银滩</div>' +
        '<div class="v8-gt">蛎刻山海</div>' +
        '<div class="v8-gs">潮汐小铺</div>' +
        '<div class="v8-gr"></div>' +
        '<p class="v8-gp">今晚，给晚归的人画一片海。</p>' +
        '<div class="v8-picklabel">选一个你</div>' +
        '<div class="v8-pick">' +
          '<button type="button" class="v8-pk" data-sex="m">' +
            '<img src="assets/img/scene/roles/hero_fig.webp" alt="男生">' +
            '<span>男生</span></button>' +
          '<button type="button" class="v8-pk" data-sex="f">' +
            '<img src="assets/img/scene/roles/hero_woman.webp" alt="女生">' +
            '<span>女生</span></button>' +
        '</div>' +
        '<button type="button" id="v8GateGo">轻触，开始</button>' +
        '<div class="v8-gn">开场约 24 秒，可跳过</div>' +
      '</div>';
    document.body.appendChild(gate);

    var picked = S.heroSex || 'm';
    function paint() {
      Array.prototype.forEach.call(gate.querySelectorAll('.v8-pk'), function (b) {
        b.classList.toggle('on', b.getAttribute('data-sex') === picked);
      });
    }
    paint();
    Array.prototype.forEach.call(gate.querySelectorAll('.v8-pk'), function (b) {
      b.addEventListener('click', function () {
        if (Snd && Snd.tap) Snd.tap();
        picked = b.getAttribute('data-sex');
        S.heroSex = picked; save();
        paint();
      });
    });

    document.getElementById('v8GateGo').addEventListener('click', function () {
      S.heroSex = picked; save();
      gate.remove();
      if (Snd && Snd.unlock) Snd.unlock();
      Film.open(function () { resumeStage(); });
    });
    return true;
  }

  var coverBase = window.renderCover;
  window.renderCover = function () {
    coverBase.apply(this, arguments);
    setTimeout(function () {
      if (document.getElementById('scr-cover').classList.contains('active')) firstOpen();
    }, 120);
  };

  var goBase2 = window.go;
  window.go = function (id) {
    var r = goBase2.apply(this, arguments);
    if (id === 'cover') setTimeout(firstOpen, 260);
    return r;
  };

  /* 首次时，序章没看过，不给“推门进去”直接绕过 */
  var legend = document.createElement('style');
  legend.textContent =
    '.v8-gate-in{position:fixed;inset:0;z-index:999;display:flex;flex-direction:column;' +
    'align-items:center;justify-content:center;background:rgba(6,16,18,.92);' +
    'backdrop-filter:blur(6px);color:#F6EEDC;text-align:center;padding:0 28px;}' +
    '.v8-gk{font-size:11px;letter-spacing:6px;color:#8FA6A2;margin-bottom:18px;}' +
    '.v8-gt{font-family:"STKaiti","KaiTi",serif;font-size:46px;letter-spacing:10px;' +
    'color:#F6EEDC;text-shadow:0 2px 20px rgba(232,194,122,.28);}' +
    '.v8-gs{font-size:14px;letter-spacing:9px;color:#C9BFA9;margin-top:6px;}' +
    '.v8-gr{width:52px;height:2px;background:#C9A227;margin:22px 0;}' +
    '.v8-gp{font-size:14px;color:#C9BFA9;letter-spacing:2px;margin:0 0 34px;}' +
    '#v8GateGo{padding:14px 46px;border-radius:30px;border:1px solid rgba(232,194,122,.7);' +
    'background:rgba(232,194,122,.14);color:#F6EEDC;font-size:15px;letter-spacing:4px;' +
    'font-family:"STKaiti","KaiTi",serif;}' +
    '#v8GateGo:active{transform:translateY(1px);background:rgba(232,194,122,.24);}' +
    '.v8-gn{margin-top:16px;font-size:11px;color:#7E938F;letter-spacing:2px;}' +
    '.v8-picklabel{font-size:11px;letter-spacing:4px;color:#8FA6A2;margin-bottom:12px;}' +
    '.v8-pick{display:flex;gap:16px;margin-bottom:26px;}' +
    '.v8-pk{position:relative;width:104px;padding:8px 8px 6px;border-radius:14px;' +
    'border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.04);' +
    'display:flex;flex-direction:column;align-items:center;gap:6px;transition:all .25s;}' +
    '.v8-pk img{width:100%;height:104px;object-fit:contain;border-radius:10px;' +
    'filter:brightness(.72) saturate(.9);transition:all .25s;}' +
    '.v8-pk span{font-size:12px;letter-spacing:3px;color:#B9C6C2;}' +
    '.v8-pk.on{border-color:rgba(232,194,122,.95);background:rgba(232,194,122,.12);' +
    'box-shadow:0 0 0 1px rgba(232,194,122,.5),0 8px 22px rgba(0,0,0,.35);}' +
    '.v8-pk.on img{filter:brightness(1.02) saturate(1);}' +
    '.v8-pk.on span{color:#F6EEDC;}';
  document.head.appendChild(legend);

})();
