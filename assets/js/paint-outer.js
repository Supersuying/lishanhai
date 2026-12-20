/* =========================================================
   paint-outer.js — 外壳画台成画渲染：成画素材 + 拖动显影 + 剧情回看按钮
   ========================================================= */
'use strict';

/* ---------------- 样式 ---------------- */
(function injectCSS() {
  var css = ''
    + '.v8-bg{position:absolute;inset:-8%;background-size:cover;background-position:center;'
    + 'filter:blur(30px) brightness(.40) saturate(.82);opacity:.92;pointer-events:none;z-index:0;}'
    + '.v8-stage{position:relative;width:100%;flex:1 1 auto;display:flex;align-items:center;justify-content:center;min-height:0;padding:6px 10px 26px;touch-action:none;}'
    + '.v8-frame{position:relative;z-index:1;width:100%;max-width:520px;aspect-ratio:1/1;display:block;}'
    + '.v8-frame img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block;'
    + 'border-radius:14px;box-shadow:0 18px 44px rgba(0,0,0,.46),0 0 0 1px rgba(232,194,122,.20);will-change:clip-path;}'
    + '.v8-frame .v8-veil{position:absolute;inset:0;background:radial-gradient(circle at 50% 46%,rgba(255,250,238,.14),rgba(10,26,30,.55) 78%);opacity:0;transition:opacity .4s;pointer-events:none;}'
    + '.v8-tip{position:absolute;left:50%;transform:translateX(-50%);bottom:2px;font-size:12px;letter-spacing:2px;'
    + 'color:rgba(255,246,228,.86);white-space:nowrap;text-shadow:0 1px 6px rgba(0,0,0,.5);}'
    + '.v8-prog{position:absolute;left:50%;transform:translateX(-50%);top:2%;width:48%;height:2px;'
    + 'background:rgba(255,255,255,.16);border-radius:2px;overflow:hidden;}'
    + '.v8-prog i{display:block;height:100%;width:0;background:#E8C27A;transition:width .06s linear;}'
    + '.v8-seal{position:absolute;right:16%;top:29%;display:flex;flex-direction:column;align-items:center;gap:7px;'
    + 'mix-blend-mode:multiply;pointer-events:none;opacity:0;transition:opacity .5s,transform .5s;transform:translateY(4px);}'
    + '.v8-seal.on{opacity:1;transform:translateY(0);}'
    + '.v8-seal b{font-family:"STXINGKA","华文行楷","STKaiti",serif;font-weight:400;font-size:38px;line-height:1;color:#8E2A22;'
    + 'opacity:.86;letter-spacing:0;transform:rotate(-3deg);text-shadow:0 0 1px rgba(142,42,34,.5);}'
    + '.v8-seal i{display:block;width:36px;height:36px;border-radius:4px;border:2px solid rgba(158,43,37,.88);'
    + 'background:rgba(176,58,48,.10);color:#9E2B25;font-family:"STXINGKA","华文行楷",serif;font-size:24px;line-height:32px;'
    + 'text-align:center;transform:rotate(-2deg);'
    + 'font-style:normal;font-size:13px;line-height:22px;text-align:center;font-family:"STKaiti","KaiTi",serif;}'
    + '.v8-ctl{display:flex;flex-direction:column;gap:10px;padding:0 18px 18px;}'
    + '.v8-row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;}'
    + '.v8-opt{flex:0 0 auto;min-width:78px;padding:10px 13px;border-radius:10px;border:1px solid rgba(232,194,122,.42);'
    + 'background:rgba(24,46,52,.62);color:#F6EEDC;font-size:13px;letter-spacing:1.5px;}'
    + '.v8-opt.on{background:rgba(232,194,122,.92);color:#22343A;border-color:#E8C27A;font-weight:600;}'
    + '.v8-steps{display:flex;gap:7px;justify-content:center;margin:2px 0 10px;}'
    + '.v8-steps i{width:5px;height:5px;border-radius:50%;background:rgba(255,255,255,.22);}'
    + '.v8-steps i.on{background:#E8C27A;}'
    + '.v8-steps i.done{background:rgba(232,194,122,.45);}'
    + '.replay-btn{position:absolute;right:10px;top:10px;z-index:9;padding:6px 10px;border-radius:8px;'
    + 'border:1px solid rgba(232,194,122,.4);background:rgba(16,38,43,.55);color:#F0E6D2;font-size:11px;letter-spacing:1px;}'
    + '.v8-replay{position:fixed;inset:0;z-index:9999;background:rgba(8,20,24,.72);display:flex;align-items:flex-end;justify-content:center;}'
    + '.v8-replay .rp{width:100%;max-width:520px;max-height:78vh;overflow:auto;background:#F7F1E2;color:#2B2B2B;'
    + 'border-radius:16px 16px 0 0;padding:18px 18px 26px;}'
    + '.v8-replay h4{margin:0 0 4px;font-size:15px;letter-spacing:2px;}'
    + '.v8-replay .rps{font-size:11px;color:#8B8271;margin:0 0 12px;}'
    + '.v8-replay .rpi{margin:0 0 9px;font-size:13px;line-height:1.7;}'
    + '.v8-replay .rpi b{color:#8A5A3C;font-weight:600;margin-right:6px;}'
    + '.v8-replay .rpc{position:sticky;bottom:0;margin-top:14px;width:100%;padding:11px;border-radius:10px;'
    + 'border:none;background:#22343A;color:#F6EEDC;font-size:14px;letter-spacing:2px;}';
  var s = document.createElement('style');
  s.textContent = css;
  document.head.appendChild(s);
})();

/* ---------------- 剧情回顾 ---------------- */
(function hookReplay() {
  var _runLines = runLines;
  runLines = function (host, lines, opts) {
    opts = opts || {};
    if (!host.__log) host.__log = [];
    var o2 = {};
    for (var k in opts) o2[k] = opts[k];
    var _onLine = opts.onLine, _onDone = opts.onDone;
    o2.onLine = function (i, ln) {
      host.__log.push([ln[0], ln[1]]);
      if (_onLine) _onLine(i, ln);
    };
    o2.onDone = function () {
      ensureReplayBtn(host);
      if (_onDone) _onDone();
    };
    ensureReplayBtn(host);
    return _runLines(host, lines, o2);
  };

  var _go = go;
  go = function (id) {
    var el = document.getElementById('scr-' + id);
    if (el) el.__log = [];
    return _go(id);
  };

  function ensureReplayBtn(host) {
    if (!host || host.querySelector('.replay-btn')) return;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    var b = document.createElement('button');
    b.className = 'replay-btn';
    b.type = 'button';
    b.textContent = '回看';
    b.addEventListener('click', function (e) { e.stopPropagation(); showReplay(host); });
    host.appendChild(b);
  }

  function showReplay(host) {
    var log = host.__log || [];
    var wrap = document.createElement('div');
    wrap.className = 'v8-replay';
    wrap.innerHTML = '<div class="rp"><h4>这一段</h4><p class="rps">只显示你已经读过的部分。</p>'
      + (log.length ? log.map(function (l) {
        return '<p class="rpi"><b>' + esc(l[0]) + '</b>' + esc(l[1]) + '</p>';
      }).join('') : '<p class="rpi">还没有对话。</p>')
      + '<button class="rpc" type="button">收起</button></div>';
    document.body.appendChild(wrap);
    wrap.addEventListener('click', function (e) {
      if (e.target === wrap || e.target.classList.contains('rpc')) wrap.remove();
    });
  }
})();

/* ---------------- 新画台 ---------------- */
var V8_SCENE = {
  prologue: { src: 'assets/img/scene/shell_sun_nosun.webp', blank: 'assets/img/scene/shell_sun_blank.webp', fade: 'assets/img/scene/shell_sun_blank_fade.webp', title: '为小翎画一枚银滩日出' },
  liubai: { src: 'assets/img/scene/shell_mountain.webp', blank: 'assets/img/scene/shell_mountain_blank.webp', fade: 'assets/img/scene/shell_mountain_blank_fade.webp', title: '为绣娘画一枚《岠嵎山影》' },
  stair: { src: 'assets/img/scene/shell_stair.webp', blank: 'assets/img/scene/shell_stair_blank.webp', fade: 'assets/img/scene/shell_stair_blank_fade.webp', title: '为陈阿婆画一枚《第七道石阶》' }
};
var V8_MOOD = [
  { k: 'dawn', n: '晨光', f: 'none', veil: 0 },
  { k: 'dusk', n: '暮色', f: 'sepia(.26) saturate(1.06) brightness(.95)', veil: 0.10 },
  { k: 'night', n: '月夜', f: 'saturate(.72) hue-rotate(-10deg) brightness(.80) contrast(1.06)', veil: 0.22 }
];
var V8_SEALS = ['归', '念', '留'];
/* 每封信一套不同的落款印（字不重复） */
var V8_SEAL_SETS = {
  prologue: ['归', '念', '家'],   // 带一片海回家
  liubai:   ['留', '白', '空'],   // 留白
  stair:    ['等', '岸', '归']    // 第七道石阶
};

function renderOuterV8() {
  var mode = S.outerMode === 'liubai' ? 'liubai' : (S.outerMode === 'stair' ? 'stair' : 'prologue');
  if (mode === 'stair' && !S.ep3) S.ep3 = { done: false, c3: null };
  var cur = mode === 'liubai' ? S.ep1 : (mode === 'stair' ? S.ep3 : S.outer);

  if (mode === 'prologue') {
    if (!S.story1.done) return go('story');
    if (!S.rackDone) return go('rack');
    if (S.outer.done) return go('sew');
  } else if (mode === 'stair') {
    /* 直接画 */
  } else {
    if (!S.shopOpen && !S.interludeDone) return go('interlude');
    if (cur.completed) return go('shop');
    if (cur.craftDone) return go('libaiGive');
    if (!S.ep1.focus) return go('story2');
  }

  if (!cur.p8) cur.p8 = { seal: null, step: 0, paint: 0, wash: 0, grind: 0 };
  /* 壳库存校验：找到几个壳才能画几幅；没壳时弹去拾壳 / 应急保底，不进入画台 */
  if (window.V8ShellReady && !window.V8ShellReady('outer')) { $('#scr-outer').innerHTML = ''; return; }
  var st = cur.p8;
  if (typeof st.paint !== 'number') st.paint = 0;
  if (typeof st.wash !== 'number') st.wash = 0;
  if (typeof st.grind !== 'number') st.grind = 0;
  var T = V8_SCENE[mode];
  /* 非遗工序：选材 → 清洗 → 打磨 → 构图勾勒 → 分层上色 → 封层装饰 */
  var steps = ['观形', '洗净', '打磨', '上色', '封层'];
  var P_LV = [0, 0.34, 0.68, 1];

  $('#scr-outer').innerHTML =
    '<div class="craft" id="oCraft">' +
      '<div class="v8-bg" style="background-image:url(' + T.blank + ')"></div>' +
      '<div class="ch"><div class="goal">' + T.title + '</div></div>' +
      '<div class="stagewrap">' +
        '<div class="v8-stage" id="v8stage">' +
          '<div class="v8-frame" id="v8frame">' +
            '<img id="v8blank" src="' + T.blank + '" alt="素壳" draggable="false">' +
            '<img id="v8img" src="' + T.src + '" alt="蛎画" draggable="false" style="opacity:0;transition:opacity .7s ease">' +
            '<div id="v8spin" style="position:absolute;inset:0;">' +
              '<img src="' + T.fade + '" alt="素壳" draggable="false" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;border-radius:0;box-shadow:none;filter:drop-shadow(0 14px 26px rgba(6,20,24,.45));">' +
              '<div id="v8guide" style="position:absolute;inset:0;pointer-events:none;transition:opacity .5s">' +
                '<div style="position:absolute;left:50%;top:8%;bottom:10%;width:0;border-left:1.5px dashed rgba(255,244,220,.75);"></div>' +
                '<div style="position:absolute;left:12%;right:12%;top:46%;height:0;border-top:1.5px dashed rgba(255,244,220,.6);"></div>' +
                '<div style="position:absolute;right:14%;top:26%;width:13%;height:18%;border:1.5px dashed rgba(255,244,220,.8);border-radius:3px;"></div>' +
              '</div>' +
              '<div style="display:none" id="v8guideOld">' +
                '<line x1="50" y1="10" x2="50" y2="92" stroke="rgba(255,244,220,.62)" stroke-width="0.7" stroke-dasharray="2 2.4"/>' +
                '<line x1="14" y1="46" x2="86" y2="46" stroke="rgba(255,244,220,.5)" stroke-width="0.6" stroke-dasharray="1.6 2.2"/>' +
                '<rect x="64" y="30" width="14" height="15" fill="none" stroke="rgba(255,244,220,.5)" stroke-width="0.6" stroke-dasharray="1.4 1.8"/>' +
                '<text x="71" y="27" fill="rgba(255,244,220,.55)" font-size="3.6" text-anchor="middle">题款</text>' +
              '</svg></div>' +
            '</div>' +
            '<div class="i8-dust" id="v8dust" style="opacity:0"></div>' +
            '<div class="v8-seal" id="v8seal"><b id="v8sealch">归</b><i id="v8sealrd">归</i></div>' +
          '</div>' +
          '<div class="v8-prog"><i id="v8prog"></i></div>' +
          '<div class="v8-tip" id="v8tip">按住壳面，慢慢转</div>' +
        '</div>' +
      '</div>' +
      '<div class="cft"><div class="v8-ctl" id="v8ctl"></div></div>' +
    '</div>';

  var img = document.getElementById('v8img');
  var frame = document.getElementById('v8frame');
  var dust = document.getElementById('v8dust');
  var tip = document.getElementById('v8tip');
  var ctl = document.getElementById('v8ctl');
  var sealEl = document.getElementById('v8seal');
  var progEl = document.getElementById('v8prog');
  var stageEl = document.getElementById('v8stage');

  function paintP() { return P_LV[Math.min(3, Math.max(0, st.paint | 0))]; }
  function applyPaint() { img.style.opacity = String(paintP()); }
  function applySeal() {
    if (st.seal) {
      document.getElementById('v8sealch').textContent = st.seal;
      document.getElementById('v8sealrd').textContent = st.seal;
      sealEl.classList.add('on');
    }
  }
  function applyGrind() {
    var p = Math.min(1, st.grind || 0);
    var b = (0.90 + 0.10 * p).toFixed(2);
    img.style.filter = 'brightness(' + b + ')';
  }

  function dots() {
    return '<div class="v8-steps">' + steps.map(function (s, i) {
      return '<i class="' + (i < st.step ? 'done' : i === st.step ? 'on' : '') + '"></i>';
    }).join('') + '</div>';
  }

  function controls() {
    var h = dots();
    if (st.step === 0) {
      h += '<div class="v8-row"><span style="font-size:12px;color:#C9BFA9;letter-spacing:1px">观壳取形 · 把壳转到正位</span></div>';
    } else if (st.step === 1) {
      h += '<div class="v8-row"><span style="font-size:13px;color:#E8DCC0;letter-spacing:1px">按住来回擦洗，去掉残肉与泥沙</span></div>';
      dust.style.opacity = String(0.88 * (1 - (st.wash || 0)));
      tip.textContent = '按住来回擦洗';
    } else if (st.step === 2) {
      h += '<div class="v8-row"><span style="font-size:13px;color:#E8DCC0;letter-spacing:1px">按住打圈，把壳面磨平抛光</span></div>';
      tip.textContent = '按住打圈，磨平抛光';
    } else if (st.step === 3) {
      var names = ['铺底色', '分层上色', '深入提亮'];
      var k = Math.min(2, st.paint | 0);
      h += '<div class="v8-row"><span style="font-size:13px;color:#E8DCC0;letter-spacing:1px">第 ' + (k + 1) + ' 遍 · ' + names[k] + '（按住画面）</span></div>';
      tip.textContent = '按住画面，上一遍色';
    } else if (st.step === 4) {
      var sealSet = V8_SEAL_SETS[mode] || V8_SEALS;
      h += '<div class="v8-row">' + sealSet.map(function (c) {
        return '<button class="v8-opt' + (st.seal === c ? ' on' : '') + '" type="button" data-seal="' + c + '">' + c + '</button>';
      }).join('') + '</div>';
      tip.textContent = '封层固色，题款盖印';
    } else {
      h += '<div class="v8-row"><button class="v8-opt on" type="button" id="v8done">收下这枚壳画</button></div>';
    }
    ctl.innerHTML = h;
    bind();
  }

  function bind() {
    var done = document.getElementById('v8done');
    if (done) done.addEventListener('click', finish);
    Array.prototype.forEach.call(ctl.querySelectorAll('[data-seal]'), function (b) {
      b.addEventListener('click', function () {
        Snd.tap(); st.seal = b.getAttribute('data-seal'); applySeal(); st.step = 5;
        controls(); tip.textContent = '';
      });
    });
  }

  /* ---- 拖动：旋转 / 擦洗 / 打磨 ---- */
  var dragging = false, acc = 0, lastX = 0, lastY = 0, prog = 0;
  var rot = -9, ang0 = 0;
  /* 观形容差：基础 5°，眼力每 2 点 +1°，最多 +3° */
  function rotTol() {
    var b = (typeof window.V8EyeBonus === 'function') ? (window.V8EyeBonus() | 0) : 0;
    return 5 + Math.max(0, Math.min(3, b));
  }

  function rotateTo(a) {
    rot = Math.max(-38, Math.min(38, a));
    var sp = document.getElementById('v8spin');
    if (sp) sp.style.transform = 'rotate(' + rot + 'deg)';
    var gd = document.getElementById('v8guide');
    if (gd) {
      var ok = Math.abs(rot) < rotTol();
      gd.style.opacity = ok ? '1' : '0.72';
      var kids = gd.querySelectorAll('div');
      Array.prototype.forEach.call(kids, function (el, i) {
        var col = ok ? 'rgba(232,194,122,.95)' : 'rgba(255,244,220,.7)';
        if (i === 0) el.style.borderLeftColor = col;
        else if (i === 1) el.style.borderTopColor = col;
        else el.style.borderColor = col;
      });
    }
  }
  function showSpin(on) {
    var sp = document.getElementById('v8spin');
    var bl = document.getElementById('v8blank');
    var im = document.getElementById('v8img');
    if (sp) sp.style.display = on ? 'block' : 'none';
    if (bl) bl.style.display = on ? 'none' : 'block';
    if (im) im.style.display = on ? 'none' : 'block';
  }

  stageEl.addEventListener('pointerdown', function (e) {
    var r = stageEl.getBoundingClientRect();
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (st.step === 0) {
      dragging = true;
      ang0 = Math.atan2(e.clientY - cy, e.clientX - cx) * 180 / Math.PI - rot;
      e.preventDefault();
    } else if (st.step === 1 || st.step === 2 || st.step === 3) {
      dragging = true; lastX = e.clientX; lastY = e.clientY; acc = 0; prog = 0;
      e.preventDefault();
    }
  });
  stageEl.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    var r = stageEl.getBoundingClientRect();
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (st.step === 0) {
      var a = Math.atan2(e.clientY - cy, e.clientX - cx) * 180 / Math.PI;
      rotateTo(a - ang0);
      if (Math.abs(rot) < rotTol()) tip.textContent = '正了。就这样看形';
      else tip.textContent = rot > 0 ? '再往回转一点' : '再往这边转一点';
      return;
    }
    var dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    acc += Math.abs(dx) + Math.abs(dy);
    if (st.step === 1) {
      st.wash = Math.min(1, acc / 380);
      dust.style.opacity = String(0.88 * (1 - st.wash));
    } else if (st.step === 2) {
      st.grind = Math.min(1, acc / 460);
      applyGrind();
    } else {
      prog = Math.max(0, Math.min(1, (e.clientY <= lastY ? acc : acc) / 300));
      var base = paintP(), next = P_LV[Math.min(3, (st.paint | 0) + 1)];
      img.style.opacity = String(base + (next - base) * Math.min(1, acc / 210));
      progEl.style.width = Math.min(100, (acc / 210) * 100) + '%';
    }
  });
  function endDrag() {
    if (!dragging) return;
    dragging = false;
    if (st.step === 0) {
      if (Math.abs(rot) < rotTol()) {
        rot = 0; rotateTo(0); showSpin(false);
        Snd.tap(); st.step = 1; controls(); save();
      } else {
        rotateTo(rot); tip.textContent = '还没正。再转转';
      }
      return;
    }
    if (st.step === 1 && (st.wash || 0) >= 0.95) {
      Snd.paper && Snd.paper(); dust.style.opacity = '0';
      st.step = 2; controls(); save();
    } else if (st.step === 2 && (st.grind || 0) >= 0.95) {
      Snd.paper && Snd.paper(); applyGrind();
      st.step = 3; controls(); save();
    } else if (st.step === 3 && acc / 210 >= 0.85) {
      Snd.paper && Snd.paper();
      st.paint = Math.min(3, (st.paint | 0) + 1);
      img.style.opacity = String(paintP());
      progEl.style.width = '0%';
      if (st.paint >= 3) { st.step = 4; progEl.parentNode.style.opacity = '0'; }
      controls(); save();
    } else {
      if (st.step === 1) { st.wash = 0; dust.style.opacity = '0.88'; }
      if (st.step === 2) { st.grind = 0; applyGrind(); }
      if (st.step === 3) img.style.opacity = String(paintP());
      progEl.style.width = '0%';
    }
  }
  stageEl.addEventListener('pointerup', endDrag);
  stageEl.addEventListener('pointercancel', endDrag);
  stageEl.addEventListener('pointerleave', endDrag);

  function finish() {
    /* 只有确认成样才扣一枚外壳；前面观形/洗净/打磨/上色/封层里的撤回与误触都不扣，库存不会为负 */
    if (window.V8ShellUse && !window.V8ShellUse('outer')) {
      if (window.V8ShellReady) window.V8ShellReady('outer');
      return;
    }
    cur.strokes = ['sun', 'tide', 'pine'];
    cur.ridge = true;
    cur.seal = st.seal || '归';
    cur.dragProg = cur.dragProg || {};
    cur.strokes.forEach(function (k) { cur.dragProg[k] = 1; });
    if (mode === 'liubai') { S.ep1.craftDone = true; S.ep1.p8 = st; save(); go('libaiGive'); }
    else if (mode === 'stair') { cur.done = true; save(); go('stairEnd'); }
    else { S.outer.done = true; save(); go('sew'); }
    if (S.shells) toast && toast('外壳成样 · 用去一枚壳，外壳还能画 ' + (window.V8Shell ? (S.shells.rough + S.shells.tide + S.shells.spare) : 0) + ' 次', 1500);
  }

  applyPaint();
  applySeal();
  applyGrind();
  controls();
  (function () {
    var sp = document.getElementById('v8spin');
    var bl = document.getElementById('v8blank');
    var im = document.getElementById('v8img');
    var gd = document.getElementById('v8guide');
    if (st.step === 0) {
      if (bl) bl.style.display = 'none';
      if (im) im.style.display = 'none';
      rotateTo(rot);
    } else {
      if (sp) sp.style.display = 'none';
      if (gd) gd.style.opacity = '0';
    }
  })();
  if (st.step >= 1) dust.style.opacity = '0';
  if (st.step >= 2) applyGrind();
  if (st.step >= 3) { img.style.opacity = String(paintP()); }
  if (st.step === 0) {
    tip.textContent = '按住壳面，慢慢转';
  }
}

renderOuter = renderOuterV8;
