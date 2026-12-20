/* =========================================================
   studio.js — 外壳画台（拖动落笔、盖印）、内壳、记忆卡与启动流程
   ========================================================= */
'use strict';

var PENS_META = {
  sun:  { name: '日出', cname: '赭红', color: '#C6543B', pc: 'rgba(206,92,68,.82)', pc2: '#FFE1CF', left: 67.9, top: 30.9 },
  tide: { name: '潮线', cname: '海青', color: '#2E7B84', pc: 'rgba(72,150,160,.78)', pc2: '#DDF3F2', left: 56.2, top: 69.1 },
  pine: { name: '松影', cname: '海青', color: '#2E7B84', pc: 'rgba(72,150,160,.78)', pc2: '#DDF3F2', left: 27.0, top: 57.0 },
  bird: { name: '飞鸟', cname: '赭红', color: '#C6543B', pc: 'rgba(206,92,68,.82)', pc2: '#FFE1CF', left: 34.4, top: 32.6 },
  ridge:{ name: '山脊提亮', cname: '贝白', color: '#F4ECD8', pc: 'rgba(214,210,196,.5)', pc2: '#F2EFE4', left: 46.9, top: 37.5 }
};
var PEN_SELECTABLE = ['sun', 'tide', 'pine', 'bird'];
var SEALS = { prologue: ['晴', '归', '念'], liubai: ['留', '归', '念'] };

/* ---------------- 画布小工具 ---------------- */
function roundRect(ctx, x, y, w, h, r) {
  var rr = (typeof r === 'number') ? [r, r, r, r] : r;
  ctx.beginPath();
  ctx.moveTo(x + rr[0], y);
  ctx.lineTo(x + w - rr[1], y); ctx.quadraticCurveTo(x + w, y, x + w, y + rr[1]);
  ctx.lineTo(x + w, y + h - rr[2]); ctx.quadraticCurveTo(x + w, y + h, x + w - rr[2], y + h);
  ctx.lineTo(x + rr[3], y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - rr[3]);
  ctx.lineTo(x, y + rr[0]); ctx.quadraticCurveTo(x, y, x + rr[0], y);
  ctx.closePath();
}
function grain(ctx, W, H, n, seed) {
  var s = seed || 20261218;
  var rnd = function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (var i = 0; i < n; i++) {
    var x = rnd() * W, y = rnd() * H, a = 0.03 + rnd() * 0.07;
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(128,110,91,' + a + ')' : 'rgba(255,255,255,' + (a + 0.02) + ')';
    ctx.fillRect(x, y, 1.4 + rnd() * 1.6, 1.4 + rnd() * 1.6);
  }
}
function drawSeal(ctx, x, y, s, chars, color) {
  ctx.save();
  ctx.fillStyle = color || '#C6543B';
  roundRect(ctx, x, y, s, s, s * 0.14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,243,228,.8)'; ctx.lineWidth = Math.max(1.5, s * 0.035);
  roundRect(ctx, x + s * 0.09, y + s * 0.09, s * 0.82, s * 0.82, s * 0.08); ctx.stroke();
  ctx.fillStyle = '#FFF3E4'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  var arr = String(chars).split('');
  if (arr.length === 1) {
    ctx.font = '700 ' + Math.round(s * 0.5) + 'px "Noto Serif SC","STSong","SimSun",serif';
    ctx.fillText(arr[0], x + s / 2, y + s / 2 + s * 0.02);
  } else if (arr.length <= 2) {
    ctx.font = '700 ' + Math.round(s * 0.32) + 'px "Noto Serif SC","STSong","SimSun",serif';
    ctx.fillText(arr[0], x + s / 2, y + s * 0.3);
    if (arr[1]) ctx.fillText(arr[1], x + s / 2, y + s * 0.68);
  } else {
    ctx.font = '700 ' + Math.round(s * 0.3) + 'px "Noto Serif SC","STSong","SimSun",serif';
    ctx.fillText(arr[0], x + s * 0.31, y + s * 0.31); ctx.fillText(arr[1], x + s * 0.69, y + s * 0.31);
    ctx.fillText(arr[2], x + s * 0.31, y + s * 0.71); ctx.fillText(arr[3] || '', x + s * 0.69, y + s * 0.71);
  }
  ctx.restore();
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
}
function downloadCanvas(cv, filename) {
  try {
    var a = document.createElement('a'); a.href = cv.toDataURL('image/png'); a.download = filename;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    Snd.stamp(); toast('存好了');
  } catch (e) { toast('保存失败，可长按图片保存'); }
}

/* =========================================================
   外壳画台（序章 & 第一封故事共用）
   ========================================================= */
var O = null;

function penHTML(k, hidden) {
  var m = PENS_META[k];
  return '<button class="pen' + (k === 'ridge' ? ' lock' : '') + '" type="button" data-k="' + k + '"' +
    ' style="opacity:0;pointer-events:none;left:' + m.left + '%;top:' + m.top + '%;--pc:' + m.pc + ';--pc2:' + m.pc2 + '">' +
    '<span class="pen-dot"></span><span class="lb">' + m.name + '</span></button>';
}
function oHint(text, gold, ms) {
  var h = $('#oHint'); if (!h) return;
  h.textContent = text || '';
  h.classList.toggle('show', !!text);
  h.classList.toggle('gold', !!gold);
  if (text && ms) { var txt = text; later(function () { var hh = $('#oHint'); if (hh && hh.textContent === txt) hh.classList.remove('show'); }, ms); }
}
function clipFor(k, p) {
  var P = Math.max(0, Math.min(1, p));
  if (k === 'sun') return 'circle(' + (P * 46).toFixed(1) + '% at 72.9% 22.5%)';
  if (k === 'pine') return 'inset(' + ((1 - P) * 100).toFixed(1) + '% 0 0 0)';
  return 'inset(0 ' + ((1 - P) * 100).toFixed(1) + '% 0 0)';
}

function renderOuter() {
  var mode = S.outerMode === 'liubai' ? 'liubai' : 'prologue';
  var cur = mode === 'liubai' ? S.ep1 : S.outer;
  if (mode === 'prologue') {
    if (!S.story1.done) return go('story');
    if (!S.rackDone) return go('rack');
    if (S.outer.done) return go('sew');
  } else {
    if (!S.shopOpen && !S.interludeDone) return go('interlude');
    if (cur.completed) return go('shop');
    if (cur.craftDone) return go('libaiGive');
    if (!S.ep1.focus) return go('story2');
  }
  if (!cur.dragProg) cur.dragProg = {};

  var focus = (mode === 'liubai') ? S.ep1.focus : null;
  var lbSrc = focus === 'sea' ? 'liubai_sea.png' : 'liubai_ridge.png';
  var seals = SEALS[mode];

  O = { mode: mode, cur: cur, phase: cur.ridge ? 'paint' : 'rotate', rot: cur.ridge ? 0 : -8, drag: null, moved: false, lockTimer: null, sel: null, painting: null, hold: null, sealed: false };

  var goalTxt = mode === 'liubai' ? '为绣娘画一枚《岠嵎山影》' : '借窗光，挑三笔，为小翎画一枚日出壳';
  var stageClass = 'stage-box' + (cur.ridge ? ' paint' : '') + (mode === 'liubai' ? ' liubai' : '');
  $('#scr-outer').innerHTML =
    '<div class="craft' + (mode === 'liubai' ? ' mode-liubai' : '') + '" id="oCraft">' +
      '<img class="bgfill" src="' + IMG + 'plate-outer.webp" alt="">' +
      '<div class="ch"><div class="goal" id="oGoal">' + (cur.ridge ? (mode === 'liubai' ? '为绣娘画一枚《岠嵎山影》' : '拖笔落三笔，盖印成样') : goalTxt) + '</div></div>' +
      '<div class="stagewrap">' +
        '<div class="' + stageClass + '" id="oStage">' +
          '<img class="plate" src="' + IMG + 'plate-outer.webp" alt="" draggable="false">' +
          '<div class="boxlayer box-outer">' +
            '<div class="shellLayer" id="oShell" style="transform:rotate(' + O.rot + 'deg)">' +
              '<img class="shellimg" src="' + IMG + 'shell-outer.webp" alt="" draggable="false">' +
              ['pine', 'tide', 'sun', 'bird'].map(function (k) {
                return '<div class="stkwrap" data-k="' + k + '"><img class="stk" data-k="' + k + '" src="' + IMG + 'stroke_' + k + '.webp" alt="" draggable="false"></div>';
              }).join('') +
              (mode === 'liubai' ? '<div class="stkwrap lbwrap on" data-k="liubai"><img class="stk" src="' + IMG + lbSrc + '" alt="" draggable="false"></div>' : '') +
            '</div>' +
          '</div>' +
          '<div class="penmarks" id="oPens">' + ['sun', 'tide', 'pine', 'bird', 'ridge'].map(function (k) { return penHTML(k); }).join('') + '</div>' +
          '<div class="sealmark" id="oSealMark" hidden></div>' +
          '<div class="hintchip" id="oHint"></div>' +
          '<div class="hand" id="oHand"><span class="hg"></span><span class="ht">' + (O.phase === 'rotate' ? '按住壳面，慢慢转' : '按住光点，拖出一笔') + '</span></div>' +
          (mode === 'liubai' ? '<div class="lbnote">' + (focus === 'ridge' ? '留白 · 山顶的缺口' : '留白 · 海面的空处') + '</div>' : '') +
        '</div>' +
      '</div>' +
      '<div class="cft" id="oCft">' +
        '<div class="steps" id="oSteps"><i class="sd' + (O.phase === 'paint' ? ' done' : ' on') + '">转</i><i class="sd' + (O.phase === 'paint' ? ' on' : '') + '">笔</i><i class="sd">印</i></div>' +
        '<div id="oCtl"></div>' +
      '</div>' +
    '</div>';

  var stage = $('#oStage'), shell = $('#oShell');

  function stkWrap(k) { return $('.stkwrap[data-k="' + k + '"]', shell); }
  function setStrokeVisual(k, p, wet) {
    var w = stkWrap(k); if (!w) return;
    if (p <= 0.001) { w.classList.remove('on'); w.style.clipPath = 'none'; w.style.webkitClipPath = 'none'; }
    else {
      w.classList.add('on');
      var cp = clipFor(k, p);
      w.style.clipPath = cp; w.style.webkitClipPath = cp;
      if (wet) { w.classList.add('wet'); later(function () { if (w) w.classList.remove('wet'); }, 700); }
    }
  }
  function syncState() {
    ['pine', 'tide', 'sun', 'bird'].forEach(function (k) {
      var done = cur.strokes.indexOf(k) >= 0;
      var p = done ? 1 : (cur.dragProg[k] || 0);
      setStrokeVisual(k, p, false);
    });
  }
  function syncPens() {
    $$('.pen', stage).forEach(function (p) {
      var k = p.getAttribute('data-k');
      var done = cur.strokes.indexOf(k) >= 0;
      if (O.phase === 'rotate') {
        if (k === 'ridge') {
          var on = Math.abs(O.rot) <= 1.4;
          p.style.opacity = on ? '1' : '0'; p.style.pointerEvents = on ? 'auto' : 'none';
        } else { p.style.opacity = '0'; p.style.pointerEvents = 'none'; }
      } else {
        p.style.opacity = done ? '0.34' : '1';
        p.style.pointerEvents = (k === 'ridge' || done || cur.seal) ? 'none' : 'auto';
        p.classList.toggle('sel', O.sel === k);
      }
    });
  }
  function setRot(v) {
    O.rot = Math.max(-8, Math.min(8, v));
    shell.style.transform = 'rotate(' + O.rot.toFixed(2) + 'deg)';
    var near = Math.abs(O.rot) <= 1.4;
    stage.classList.toggle('aligned', near);
    shell.classList.toggle('aligned', near);
    syncPens();
    if (near) {
      oHint('就是这道纹', true);
      if (!O.lockTimer) O.lockTimer = later(function () { if (O.phase === 'rotate' && Math.abs(O.rot) <= 1.4) lockRidge(); }, 1400);
    } else {
      oHint('', false);
      if (O.lockTimer) { clearTimeout(O.lockTimer); O.lockTimer = null; }
    }
  }
  function lockRidge() {
    if (O.phase !== 'rotate') return;
    O.phase = 'paint'; cur.ridge = true; O.rot = 0; save();
    if (O.lockTimer) { clearTimeout(O.lockTimer); O.lockTimer = null; }
    shell.style.transform = 'rotate(0deg)';
    stage.classList.remove('aligned'); stage.classList.add('paint');
    shell.classList.add('aligned');
    Snd.chime();
    oHint('', false);
    $('#oGoal').textContent = mode === 'liubai' ? '按住光点，拖出三笔' : '拖笔落三笔，盖印成样';
    var sd = $$('#oSteps .sd'); sd[0].className = 'sd done'; sd[1].className = 'sd on';
    var hand = $('#oHand'); if (hand) { hand.classList.remove('show'); hand.classList.add('hidehand'); }
    syncPens(); panelPaint();
    later(function () { if ($('#oShell')) $('#oShell').classList.remove('aligned'); }, 1400);
  }
  function syncPicked() {
    var picked = $('#oPicked'); if (!picked) return;
    $$('.slot', picked).forEach(function (s, i) {
      var k = cur.strokes[i]; var sc = s.querySelector('.sc');
      if (k) {
        var m = PENS_META[k];
        s.classList.add('filled'); sc.style.background = m.color; sc.textContent = m.name[0];
        sc.style.color = '#FFF6EC';
      } else { s.classList.remove('filled'); sc.textContent = ''; sc.style.background = 'transparent'; }
    });
    var undo = $('#oUndo'); if (undo) undo.style.display = cur.strokes.length ? '' : 'none';
    var line = $('#oLine');
    if (line) {
      if (cur.strokes.length === 0) line.textContent = mode === 'liubai' ? '按住一处光点，顺着壳纹拖出一笔。' : '按住光点，顺着壳纹拖出三笔。';
      else if (cur.strokes.length < 3) line.textContent = '再拖 ' + (3 - cur.strokes.length) + ' 笔。（也可以长按光点）';
      else line.textContent = '三笔齐了。';
    }
  }
  function panelPaint() {
    $('#oCtl').innerHTML =
      '<div class="picked" id="oPicked"><span class="slot"><span class="sc"></span></span><span class="slot"><span class="sc"></span></span><span class="slot"><span class="sc"></span></span></div>' +
      '<div class="hintline" id="oLine"></div>' +
      '<div class="cta-row"><button class="btn btn-ghost btn-sm" type="button" id="oUndo" style="flex:0 0 auto">撤销一笔</button>' +
      '<button class="btn btn-ghost btn-sm" type="button" id="oHelp" style="flex:0 0 auto">？提示</button></div>';
    $('#oUndo').addEventListener('click', undoStroke);
    $('#oHelp').addEventListener('click', function () {
      Snd.soft();
      oHint(mode === 'liubai' ? '按住光点，横着拖出一笔；留白处不用画满。' : '按住光点，横着或竖着拖出一笔；长按也能落笔。', false, 2600);
    });
    syncPicked();
    var hand = $('#oHand'); if (hand) { hand.classList.remove('show'); hand.classList.add('hidehand'); }
  }
  function undoStroke() {
    if (cur.seal) return;
    var k = cur.strokes.pop(); if (!k) return;
    delete cur.dragProg[k];
    cur.dragProg = cur.dragProg || {};
    setStrokeVisual(k, 0, false);
    save(); syncPens(); syncPicked(); Snd.soft();
    var row = $('#oSealRow'); if (row) panelPaint();
  }
  function completeStroke(k) {
    if (cur.strokes.indexOf(k) >= 0) return;
    if (cur.strokes.length >= 3) return;
    cur.strokes.push(k); cur.dragProg[k] = 1;
    setStrokeVisual(k, 1, true);
    save(); Snd.brush(); Snd.gift();
    O.sel = null; O.painting = null;
    syncPens(); syncPicked();
    if (cur.strokes.length === 3) { later(showSealPanel, 500); }
  }
  function showSealPanel() {
    if (cur.seal) return;
    var ctl = $('#oCtl');
    var sd = $$('#oSteps .sd'); sd[1].className = 'sd done'; sd[2].className = 'sd on';
    ctl.innerHTML =
      '<div class="sealbox" id="oSealRow">' +
        '<div class="hintline gold">三笔已成。挑一枚印文，<b>按住</b>盖下。</div>' +
        '<div class="sealrow">' + seals.map(function (c, i) {
          return '<button class="sealbtn" type="button" data-i="' + i + '"><span class="sb-ring"></span><span class="sb-face">' + c + '</span></button>';
        }).join('') + '</div>' +
        '<div class="cta-row"><button class="btn btn-ghost btn-sm" type="button" id="oUndo2" style="flex:0 0 auto">再改一笔</button></div>' +
      '</div>';
    $('#oUndo2').addEventListener('click', function () {
      Snd.soft(); var k = cur.strokes.pop(); if (k) { delete cur.dragProg[k]; setStrokeVisual(k, 0, false); }
      save(); syncPens(); syncPicked(); panelPaint();
    });
    $$('.sealbtn', ctl).forEach(function (b) { bindHold(b, Number(b.getAttribute('data-i'))); });
    oHint('按住印文，盖下去', true, 2400);
  }
  function bindHold(b, idx) {
    function start(e) {
      if (O.hold || cur.seal) return;
      if (e && e.preventDefault) e.preventDefault();
      Snd.soft();
      var t0 = performance.now();
      b.classList.add('holding');
      O.hold = setInterval(function () {
        var p = Math.min(1, (performance.now() - t0) / 620);
        b.style.setProperty('--p', p.toFixed(3));
        if (p >= 1) { stop(); stampSeal(idx); }
      }, 30);
      O.holdStop = stop;
      function stop() { if (O.hold) { clearInterval(O.hold); O.hold = null; } b.classList.remove('holding'); b.style.setProperty('--p', 0); }
    }
    b.addEventListener('pointerdown', start);
    b.addEventListener('pointerup', function () { if (O.hold && O.holdStop) O.holdStop(); });
    b.addEventListener('pointerleave', function () { if (O.hold && O.holdStop) O.holdStop(); });
    b.addEventListener('pointercancel', function () { if (O.hold && O.holdStop) O.holdStop(); });
    b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); start(); } });
    b.addEventListener('keyup', function (e) { if (O.hold && O.holdStop) O.holdStop(); });
  }
  function stampSeal(idx) {
    if (cur.seal) return;
    var c = seals[idx];
    cur.seal = c; save();
    Snd.stamp();
    var sm = $('#oSealMark'); if (sm) { sm.hidden = false; sm.textContent = c; }
    oHint('印落。暖光顺着山脊走了一遍。', true);
    stage.classList.add('sweep');
    $('#oCtl').innerHTML = '<div class="hintline gold" style="font-family:var(--kai);font-size:15px;line-height:1.7">印落，暖光顺着山脊走了一遍……</div>';
    syncPens();
    O.sealed = true;
    later(function () {
      stage.classList.remove('sweep');
      openSmallSample();
    }, 1850);
  }
  function openSmallSample() {
    if (mode === 'liubai') S.ep1.craftDone = true; else S.outer.done = true;
    save();
    Snd.chime();
    var focusTxt = mode === 'liubai' ? (focus === 'ridge' ? '留白在山顶' : '留白在海面') : '';
    openModal('<div class="mbox"><h3>《岠嵎山影》</h3><p>' + (mode === 'liubai' ? '为绣娘画的第一枚 · ' + focusTxt : '外壳小样 · 顺形点睛') + '</p><canvas id="smallCv"></canvas>' +
      '<p>三笔：' + esc(cur.strokes.map(function (k) { return PENS_META[k].name; }).join(' · ')) + '　印文：「' + esc(cur.seal || '') + '」</p>' +
      '<div class="macts"><button class="btn btn-paper" type="button" id="smallSave">存下这张小卡</button><button class="btn btn-primary" type="button" id="smallOk">收好</button></div></div>');
    var cv = $('#smallCv'); drawSmallCard(cv, mode, cur, focus);
    $('#smallSave').addEventListener('click', function () { downloadCanvas(cv, '岠嵎山影-外壳小样.png'); });
    $('#smallOk').addEventListener('click', function () { closeModal(); renderOuterDone(); });
  }
  function renderOuterDone() {
    $$('.pen', stage).forEach(function (p) { p.style.opacity = '0'; p.style.pointerEvents = 'none'; });
    var hand = $('#oHand'); if (hand) hand.classList.remove('show');
    stage.classList.remove('aligned');
    $('#oGoal').textContent = '小样成了';
    var sd = $$('#oSteps .sd'); sd[0].className = 'sd done'; sd[1].className = 'sd done'; sd[2].className = 'sd done';
    if (mode === 'prologue') {
      $('#oCtl').innerHTML =
        '<div class="hintline" style="font-family:var(--kai);font-size:15px;line-height:1.7;letter-spacing:1.2px;color:#FFE9C2">阿蚝伯：“像样。有山，有日头。拿去给绣娘看看，她等这样的潮线，等了好些天。”</div>' +
        '<button class="btn btn-gold" type="button" id="oGoSew">去绣娘那里 →</button>';
      $('#oGoSew').addEventListener('click', function () { Snd.tap(); go('sew'); });
    } else {
      $('#oCtl').innerHTML =
        '<div class="hintline" style="font-family:var(--kai);font-size:15px;line-height:1.7;letter-spacing:1.2px;color:#FFE9C2">' + (focus === 'ridge' ? '山顶留了一道缺口，天光正落在那里。' : '海面留了一片空，潮声正从那里进来。') + '</div>' +
        '<button class="btn btn-gold" type="button" id="oGoGive">把壳画交给绣娘 →</button>';
      $('#oGoGive').addEventListener('click', function () { Snd.tap(); go('libaiGive'); });
    }
  }

  /* ---------- 交互绑定 ---------- */
  $('#oPens').addEventListener('click', function (e) {
    var p = e.target.closest && e.target.closest('.pen'); if (!p) return;
    var k = p.getAttribute('data-k');
    if (O.phase === 'rotate') { if (k === 'ridge' && Math.abs(O.rot) <= 1.4) lockRidge(); return; }
    if (cur.seal) return;
    if (k === 'ridge') {
      oHint('要是有贝白釉就好了', true, 2000);
      if (!cur.gazeless) { cur.gazeless = true; save(); }
      Snd.err(); return;
    }
    if (cur.strokes.indexOf(k) >= 0) { oHint('这一笔已经落在壳上了', false, 1500); return; }
    if (cur.strokes.length >= 3) { oHint('只取三笔，三笔已成', false, 1600); return; }
    O.sel = k; syncPens();
    p.classList.add('peek'); later(function () { p.classList.remove('peek'); }, 1500);
    oHint('按住「' + PENS_META[k].name + '」的光点，拖出一笔', true, 2200);
  });

  var penDown = function (e) {
    if (O.phase !== 'paint' || cur.seal) return;
    var p = e.target.closest && e.target.closest('.pen'); if (!p) return;
    var k = p.getAttribute('data-k');
    if (k === 'ridge') return;
    if (cur.strokes.indexOf(k) >= 0 || cur.strokes.length >= 3) return;
    e.preventDefault();
    O.sel = k; syncPens();
    O.painting = { k: k, x0: e.clientX, y0: e.clientY, p0: cur.dragProg[k] || 0, moved: false, longT: null };
    O.painting.need = Math.max(90, stage.getBoundingClientRect().width * 0.32);
    try { p.setPointerCapture(e.pointerId); } catch (err) {}
  };
  var penMove = function (e) {
    if (!O.painting) return;
    var pt = O.painting, dx = e.clientX - pt.x0, dy = e.clientY - pt.y0;
    if (!pt.moved && Math.hypot(dx, dy) > 8) { pt.moved = true; if (pt.longT) { clearInterval(pt.longT); pt.longT = null; } }
    if (!pt.moved) return;
    var p = Math.max(0, Math.min(1, pt.p0 + dx / pt.need));
    cur.dragProg[pt.k] = p;
    setStrokeVisual(pt.k, p, false);
    if (p >= 1) completeStroke(pt.k);
  };
  var penUp = function () {
    if (!O.painting) return;
    var pt = O.painting;
    if (pt.longT) { clearInterval(pt.longT); pt.longT = null; }
    if (!pt.moved) {
      /* 轻点：不落笔，只提示；按住未移动：启动长按落笔（辅助掉底） */
      oHint('按住光点拖一下，或者按住不放', true, 1800);
      pollLong(pt);
    }
    O.painting = null;
    save();
  };
  function pollLong(pt) {
    /* 长按 fallback：每 40ms 推进 0.035，约 1.2 秒落完一笔 */
    var t0 = performance.now();
    pt.longT = setInterval(function () {
      var p = Math.min(1, pt.p0 + (performance.now() - t0) / 40 * 0.034);
      cur.dragProg[pt.k] = p;
      setStrokeVisual(pt.k, p, false);
      if (p >= 1) { clearInterval(pt.longT); pt.longT = null; completeStroke(pt.k); }
    }, 40);
    later(function () { if (pt.longT) { clearInterval(pt.longT); pt.longT = null; save(); syncPicked && syncPicked(); } }, 2400);
  }
  $('#oPens').addEventListener('pointerdown', penDown);
  $('#oPens').addEventListener('pointermove', penMove);
  $('#oPens').addEventListener('pointerup', penUp);
  $('#oPens').addEventListener('pointercancel', function () { if (O.painting) { if (O.painting.longT) { clearInterval(O.painting.longT); O.painting.longT = null; } O.painting = null; } });

  /* 转壳 */
  stage.addEventListener('pointerdown', function (e) {
    if (O.phase !== 'rotate') return;
    if (e.target.closest && e.target.closest('.pen')) return;
    O.drag = { x: e.clientX, rot0: O.rot };
    try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    e.preventDefault();
  });
  stage.addEventListener('pointermove', function (e) {
    if (!O.drag || O.phase !== 'rotate') return;
    if (!O.moved) { O.moved = true; var h = $('#oHand'); if (h) h.classList.remove('show'); }
    setRot(O.drag.rot0 + (e.clientX - O.drag.x) * 0.16);
  });
  var endDrag = function () {
    if (!O.drag) return; O.drag = null;
    if (O.phase !== 'rotate') return;
    if (Math.abs(O.rot) <= 2.2) setRot(0); else setRot(O.rot);
  };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', function () { O.drag = null; });

  /* 初态 */
  syncState();
  if (O.phase === 'rotate') {
    syncPens();
    setRot(-8);
    later(function () {
      if (O.phase === 'rotate' && !O.moved) {
        var h = $('#oHand');
        if (h) { if (mode === 'prologue') h.classList.add('show'); else h.classList.remove('show'); }
        if (mode === 'liubai') oHint('按住壳面，把山脊转到光下', true, 3200);
      }
    }, 700);
  } else {
    syncPens();
    var h = $('#oHand'); if (h) h.classList.add('hidehand');
    if (cur.seal) { var sm = $('#oSealMark'); if (sm) { sm.hidden = false; sm.textContent = cur.seal; } }
    panelPaint();
    if (cur.strokes.length === 3 && !cur.seal) later(showSealPanel, 350);
  }
}

/* ---------- 外壳小样卡 720×940 ---------- */
function drawSmallCard(cv, mode, cur, focus) {
  cv.width = 720; cv.height = 940;
  var ctx = cv.getContext('2d'); var W = 720, H = 940;
  ctx.fillStyle = '#F4ECD8'; ctx.fillRect(0, 0, W, H);
  grain(ctx, W, H, 900, 4321);
  ctx.strokeStyle = 'rgba(23,61,70,.4)'; ctx.lineWidth = 2; ctx.strokeRect(22, 22, W - 44, H - 44);
  ctx.strokeStyle = 'rgba(23,61,70,.18)'; ctx.lineWidth = 1; ctx.strokeRect(31, 31, W - 62, H - 62);

  ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(23,61,70,.66)';
  ctx.font = '600 17px "Noto Serif SC","STSong","SimSun",serif';
  ctx.fillText('蛎刻山海 · 潮汐小铺　外壳小样', 52, 76);
  drawSeal(ctx, 606, 42, 56, cur.seal || '样', '#C6543B');

  var px = 46, py = 108, pw = 628, ph = 474;
  ctx.save(); roundRect(ctx, px, py, pw, ph, 20); ctx.clip();
  var plate = IMGS[IMG + 'plate-outer.webp'];
  if (plate) {
    var s = Math.max(pw / plate.width, ph / plate.height);
    var dw = plate.width * s, dh = plate.height * s;
    ctx.drawImage(plate, px + (pw - dw) / 2, py + (ph - dh) / 2, dw, dh);
  } else { ctx.fillStyle = '#e9dcc2'; ctx.fillRect(px, py, pw, ph); }
  var sh = IMGS[IMG + 'shell-outer.webp'];
  var bx = px + pw * 0.11, by = py + ph * 0.1525, bw = pw * 0.78, bh = ph * 0.695;
  if (sh) ctx.drawImage(sh, bx, by, bw, bh);
  (cur.strokes || []).forEach(function (k) { var si = IMGS[IMG + 'stroke_' + k + '.webp']; if (si) ctx.drawImage(si, bx, by, bw, bh); });
  if (mode === 'liubai') { var lb = IMGS[IMG + (focus === 'sea' ? 'liubai_sea.png' : 'liubai_ridge.png')]; if (lb) ctx.drawImage(lb, bx, by, bw, bh); }
  ctx.restore();
  ctx.strokeStyle = 'rgba(23,61,70,.22)'; ctx.lineWidth = 1.4; roundRect(ctx, px, py, pw, ph, 20); ctx.stroke();

  ctx.textAlign = 'left'; ctx.fillStyle = '#16343a';
  ctx.font = '900 46px "Noto Serif SC","STSong","SimSun",serif';
  ctx.fillText('《岠嵎山影》', 50, 652);
  ctx.fillStyle = 'rgba(23,61,70,.66)'; ctx.font = '500 20px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText(mode === 'liubai' ? '给绣娘画的一枚 · 外壳顺形点睛 · ' + (focus === 'ridge' ? '留白在山顶' : '留白在海面') : '外壳小样 · 顺形点睛', 52, 688);
  ctx.strokeStyle = 'rgba(23,61,70,.24)'; ctx.beginPath(); ctx.moveTo(50, 710); ctx.lineTo(670, 710); ctx.stroke();

  var strokesTxt = (cur.strokes || []).map(function (k) { return PENS_META[k].name; }).join(' · ');
  ctx.fillStyle = '#C6543B'; ctx.font = '700 19px "Noto Serif SC","SimSun",serif'; ctx.fillText('三笔', 52, 754);
  ctx.fillStyle = '#16343a'; ctx.font = '700 28px "Noto Serif SC","STSong","SimSun",serif'; ctx.fillText(strokesTxt, 122, 754);
  ctx.fillStyle = '#C6543B'; ctx.font = '700 19px "Noto Serif SC","SimSun",serif'; ctx.fillText('印文', 52, 800);
  ctx.fillStyle = '#16343a'; ctx.font = '700 28px "Noto Serif SC","STSong","SimSun",serif'; ctx.fillText('「' + (cur.seal || '') + '」', 122, 800);

  ctx.fillStyle = 'rgba(23,61,70,.6)'; ctx.font = 'italic 500 20px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText(mode === 'liubai' ? '“山不用绣满，留一点白，光会替你画出它的影子。”' : '“壳有脾气。顺着它，山就成了。”', 52, 850);

  var d = new Date(); var pad = function (n) { return ('0' + n).slice(-2); };
  ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(23,61,70,.55)'; ctx.font = '500 19px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText(d.getFullYear() + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getDate()), 668, 850);
  ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(23,61,70,.42)'; ctx.font = '500 17px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText('外壳顺形点睛 · 内壳打磨叠彩 · 一枚壳画，换一个故事', W / 2, 898);
  ctx.textAlign = 'left';
}

/* =========================================================
   内壳《银滩日出》
   ========================================================= */
var IN = null;
function innerStepKey() {
  var I = S.inner;
  if (I.clean < 1) return 'clean';
  if (I.pearl < 1) return 'pearl';
  if (!I.base) return 'base';
  if (!I.main) return 'main';
  if (!I.light) return 'light';
  return 'lamp';
}
function renderInner() {
  if (!S.outer.done) return go('rack');
  if (!S.colorMatched) return go('sew');
  if (!S.sewDone) return go('sew');
  if (S.inner.done) return go('giving');
  if (S.inner.clean > 0 && S.inner.clean < 1) S.inner.clean = 0;
  if (S.inner.pearl > 0 && S.inner.pearl < 1) S.inner.pearl = 0;

  IN = { step: innerStepKey(), pressed: false, last: null, accum: null, covT: 0, dctx: null, movedAny: false, lit: false };

  $('#scr-inner').innerHTML =
    '<div class="craft" id="iCraft">' +
      '<img class="bgfill" src="' + IMG + 'plate-inner.webp" alt="">' +
      '<div class="ch"><div class="goal" id="iGoal">把日出，留在壳里</div></div>' +
      '<div class="xiao-chip" id="iXiao">小翎：“爸爸说，看见银滩的日出，就知道快到家了。”</div>' +
      '<div class="stagewrap">' +
        '<div class="stage-box" id="iStage">' +
          '<img class="plate" src="' + IMG + 'plate-inner.webp" alt="" draggable="false">' +
          '<div class="boxlayer box-inner">' +
            '<div class="shellLayer" id="iShell">' +
              '<img class="shellimg" id="iShellImg" src="' + IMG + 'shell-inner.webp" alt="" draggable="false">' +
              '<img class="stk' + (S.inner.base ? ' on' : '') + '" data-k="base" src="' + IMG + 'layer_base_teal.webp" alt="">' +
              '<img class="stk' + (S.inner.main ? ' on' : '') + '" data-k="main" src="' + IMG + 'layer_main_dawn.webp" alt="">' +
              '<img class="stk' + (S.inner.light ? ' on' : '') + '" data-k="light" src="' + IMG + 'layer_light_pearl.webp" alt="">' +
            '</div>' +
          '</div>' +
          (IN.step === 'clean' ? '<div class="dustbox box-inner" id="iDustBox"><canvas id="iDust"></canvas></div>' : '') +
          '<div class="iglowing" id="iGlow"></div>' +
          '<div class="hintchip" id="iHint"></div>' +
          '<div class="hand" id="iHand"><span class="hg"></span><span class="ht">' +
            (IN.step === 'clean' ? '按住拖动，擦去灰' : IN.step === 'pearl' ? '按住打圈，揉出珠光' : IN.step === 'lamp' ? '按住壳，举到灯前' : '点一点色碟') +
          '</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="cft" id="iCft">' +
        '<div class="steps" id="iSteps"><i class="sd">擦</i><i class="sd">磨</i><i class="sd">色</i><i class="sd">光</i></div>' +
        '<div id="iCtl"></div>' +
      '</div>' +
    '</div>';

  var stage = $('#iStage'), shellImg = $('#iShellImg');

  function filterStr() {
    var p = S.inner.pearl || 0;
    return 'saturate(' + (0.38 + 0.95 * p).toFixed(2) + ') brightness(' + (0.84 + 0.18 * p).toFixed(2) + ') contrast(' + (0.94 + 0.06 * p).toFixed(2) + ')';
  }
  shellImg.style.filter = filterStr();

  function stepsUI() {
    var s = IN.step;
    var idx = ({ clean: 0, pearl: 1, base: 2, main: 2, light: 2, lamp: 3 })[s];
    $$('#iSteps .sd').forEach(function (el, i) {
      el.classList.remove('done', 'on');
      if (s === 'lamp') { if (i < 3) el.classList.add('done'); else el.classList.add('on'); }
      else if (i < idx) el.classList.add('done'); else if (i === idx) el.classList.add('on');
    });
  }
  function showHand(show) { var h = $('#iHand'); if (h) h.classList.toggle('show', !!show); }
  function handText(txt) { var h = $('#iHand .ht'); if (h) h.textContent = txt; }
  function iHint(text, gold, ms) {
    var h = $('#iHint'); if (!h) return;
    h.textContent = text || ''; h.classList.toggle('show', !!text); h.classList.toggle('gold', !!gold);
    if (text && ms) { var t = text; later(function () { var hh = $('#iHint'); if (hh && hh.textContent === t) hh.classList.remove('show'); }, ms); }
  }

  function pigUsed(c) { return (c === 'hai' && S.inner.base) || (c === 'zhe' && S.inner.main) || (c === 'bai' && S.inner.light); }
  function syncPigs() { $$('#iPigs .pig').forEach(function (b) { b.classList.toggle('used', !!pigUsed(b.getAttribute('data-c'))); }); }

  function tapPig(c, btn) {
    var s = IN.step;
    var need = ({ base: 'hai', main: 'zhe', light: 'bai' })[s];
    var echo = ({ base: '海青先铺底。', main: '赭红染朝霞。', light: '最后点贝白釉。' })[s];
    if (c !== need) {
      btn.classList.add('shake'); setTimeout(function () { btn.classList.remove('shake'); }, 460);
      Snd.err();
      var line = $('#iLine'); if (line) line.textContent = '绣娘轻声：“' + echo + '”';
      return;
    }
    S.inner[s] = true; save(); Snd.chime(); Snd.brush();
    var layerImg = $('#iShell .stk[data-k="' + s + '"]'); if (layerImg) layerImg.classList.add('on');
    IN.step = innerStepKey();
    stepsUI(); iFooter();
  }

  function iFooter() {
    var ctl = $('#iCtl'); var s = IN.step;
    if (s === 'clean' || s === 'pearl') {
      ctl.innerHTML = '<div class="hintline">' + (s === 'clean' ? '按住湿布，擦去壳上的灰。' : '按住打圈，把珠光揉出来。') + '</div>';
    } else if (s === 'base' || s === 'main' || s === 'light') {
      ctl.innerHTML =
        '<div class="pigments" id="iPigs">' +
          '<button class="pig" type="button" data-c="hai"><span class="pdot" style="background:radial-gradient(circle at 38% 32%, #6fbcc2, #2E7B84 70%, #1b5058)"></span><span class="pname">海青</span></button>' +
          '<button class="pig" type="button" data-c="zhe"><span class="pdot" style="background:radial-gradient(circle at 38% 32%, #e9876f, #C6543B 70%, #8a3624)"></span><span class="pname">赭红</span></button>' +
          '<button class="pig" type="button" data-c="bai"><span class="pdot" style="background:radial-gradient(circle at 38% 32%, #ffffff, #F1E6D2 65%, #cdb9a2)"></span><span class="pname">贝白</span></button>' +
        '</div>' +
        '<div class="hintline" id="iLine" style="margin-top:2px">按绣娘教的顺序来。</div>';
      $$('#iPigs .pig').forEach(function (b) { b.addEventListener('click', function () { tapPig(b.getAttribute('data-c'), b); }); });
      syncPigs();
    } else if (s === 'lamp') {
      if (!IN.lit) {
        ctl.innerHTML = '<div class="hintline gold">三层都齐了。托到灯前照一照，看看珠光。</div>' +
          '<button class="btn btn-gold" type="button" id="iLampBtn">托到灯前看看 →</button>';
        $('#iLampBtn').addEventListener('click', function () {
          IN.lit = true; Snd.chime();
          stage.classList.add('holdlight');
          setTimeout(function () { if (stage) stage.classList.remove('holdlight'); }, 2100);
          later(function () {
            ctl.innerHTML = '<div class="hintline gold" style="font-family:var(--kai);font-size:15px">珠母里，浮着一片银滩的日出。</div>' +
              '<button class="btn btn-gold" type="button" id="iFinish">收下这枚壳画 →</button>';
            $('#iFinish').addEventListener('click', function () {
              S.inner.done = true; save(); Snd.stamp(); go('giving');
            });
          }, 2000);
        });
      }
    }
    if (s === 'clean' || s === 'pearl') {
      handText(s === 'clean' ? '按住拖动，擦去灰' : '按住打圈，揉出珠光');
      showHand(!IN.movedAny);
    } else {
      showHand(false);
    }
  }

  /* 擦灰 */
  var cv = null, ctx = null;
  if (IN.step === 'clean') {
    cv = $('#iDust'); cv.width = 700; cv.height = 505;
    ctx = cv.getContext('2d'); IN.dctx = ctx;
    var shellEl = IMGS[IMG + 'shell-inner.webp'];
    if (shellEl) ctx.drawImage(shellEl, 0, 0, 700, 505);
    ctx.globalCompositeOperation = 'source-in';
    var g = ctx.createLinearGradient(0, 0, 0, 505);
    g.addColorStop(0, 'rgba(110,104,94,.86)'); g.addColorStop(0.55, 'rgba(92,90,84,.9)'); g.addColorStop(1, 'rgba(104,96,84,.92)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 700, 505);
    var s0 = 11;
    var rnd = function () { s0 = (s0 * 1103515245 + 12345) >>> 0; return s0 / 4967296; };
    for (var i = 0; i < 190; i++) {
      ctx.fillStyle = (i % 2) ? 'rgba(150,143,130,.32)' : 'rgba(66,62,54,.28)';
      ctx.beginPath(); ctx.arc(rnd() * 700, rnd() * 505, 2 + rnd() * 9, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    IN.covT = 0;
  }
  function toCanvas(p) {
    var rw = p.w * 0.80, rh = p.h * 0.79;
    return { x: (p.x - p.w * 0.10) / rw * 700, y: (p.y - p.h * 0.105) / rh * 505 };
  }
  function ptOf(e) { var r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height }; }
  function covOf() {
    if (!ctx) return 0;
    var d = ctx.getImageData(0, 0, 700, 505).data;
    var tot = 0, clr = 0;
    for (var y = 40; y < 505; y += 10) for (var x = 14; x < 700; x += 10) {
      var ex = (x - 350) / 325, ey = (y - 262) / 235;
      if (ex * ex + ey * ey > 1) continue;
      tot++; if (d[(y * 700 + x) * 4 + 3] < 30) clr++;
    }
    return tot ? clr / tot : 0;
  }
  function erase(p, p0) {
    if (!ctx) return;
    var a = toCanvas(p); var b = p0 ? toCanvas(p0) : a;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 92;
    ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(a.x + 0.01, a.y); ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
  }
  function checkClean() {
    if (!ctx) return;
    var t = performance.now();
    if (t - IN.covT < 130) return;
    IN.covT = t;
    var cov = covOf();
    S.inner.clean = Math.min(1, cov / 0.60);
    if (S.inner.clean >= 1) {
      S.inner.clean = 1; save(); Snd.chime();
      if (cv) cv.style.opacity = '0';
      ctx = null;
      later(function () { IN.pressed = false; IN.step = innerStepKey(); stepsUI(); iFooter(); var box = $('#iDustBox'); if (box) box.remove(); }, 420);
    }
  }
  function angleOf(p) { return Math.atan2(p.y - p.h * 0.5, p.x - p.w * 0.5); }
  function filterNow() { shellImg.style.filter = filterStr(); }
  function nextStepAfter(delay) {
    later(function () { IN.pressed = false; IN.accum = null; IN.step = innerStepKey(); stepsUI(); iFooter(); }, delay || 380);
  }

  stage.addEventListener('pointerdown', function (e) {
    if (e.target.closest && e.target.closest('.pen')) return;
    IN.pressed = true;
    if (!IN.movedAny) { IN.movedAny = true; showHand(false); }
    try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    var p = ptOf(e); IN.last = p;
    if (IN.step === 'clean') { erase(p, p); checkClean(); }
    if (IN.step === 'pearl') IN.accum = { prev: angleOf(p), sum: (S.inner.pearl || 0) * Math.PI * 2 * 2.6 };
    e.preventDefault();
  });
  stage.addEventListener('pointermove', function (e) {
    if (!IN.pressed) return;
    var p = ptOf(e);
    if (IN.step === 'clean') { erase(p, IN.last || p); IN.last = p; checkClean(); }
    else if (IN.step === 'pearl' && IN.accum) {
      var a = angleOf(p); var d = a - IN.accum.prev;
      if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2;
      IN.accum.prev = a; IN.accum.sum += Math.abs(d);
      S.inner.pearl = Math.min(1, IN.accum.sum / (Math.PI * 2 * 2.6));
      filterNow();
      if (S.inner.pearl >= 1) { S.inner.pearl = 1; save(); Snd.chime(); nextStepAfter(420); }
    }
  });
  var iUp = function () { IN.pressed = false; IN.last = null; };
  stage.addEventListener('pointerup', iUp);
  stage.addEventListener('pointercancel', iUp);

  stepsUI(); iFooter();
  later(function () { if ((IN.step === 'clean' || IN.step === 'pearl') && !IN.movedAny) showHand(true); }, 600);
  var xc = $('#iXiao'); if (xc) later(function () { xc.classList.add('fade'); }, 4200);
}

/* =========================================================
   潮汐记忆卡《带一片海回家 · 银滩日出》
   ========================================================= */
function cardLine(strokes) {
  var has = function (k) { return strokes.indexOf(k) >= 0; };
  if (has('tide') && has('sun')) return '潮线一绕，日出就留在了壳里。';
  if (has('tide') && has('bird')) return '海青一线，海鸟认得归路。';
  if (has('pine') && has('sun')) return '壳纹里跑出一座山、一轮日出。';
  if (has('pine') && has('bird')) return '松影压着浪，鸟从壳上飞过。';
  if (has('tide') && has('pine')) return '松影落在潮线上，像岸。';
  if (has('sun') && has('bird')) return '日出时候，鸟先醒了。';
  return '潮水退去，壳里留下一片山海。';
}
function cardData() {
  var strokes = S.outer.strokes.slice();
  var d = new Date(); var pad = function (n) { return ('0' + n).slice(-2); };
  return {
    strokes: strokes.map(function (k) { return { k: k, name: PENS_META[k].name, cname: PENS_META[k].cname, color: (k === 'pine' || k === 'tide') ? '#2E7B84' : '#C6543B' }; }),
    line: cardLine(strokes),
    seal: S.outer.seal || '晴',
    sampleLabel: S.sample === 'gifted' ? (S.hasKeepsake ? '绣娘收下的第一枚 · 得潮生结' : '绣娘收下的第一枚') : '留给自己的第一枚',
    date: d.getFullYear() + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getDate())
  };
}
function drawCard(cv, data) {
  cv.width = 1080; cv.height = 1920;
  var ctx = cv.getContext('2d'); var W = 1080, H = 1920;
  var ink = '#16343a';

  /* 纸底 */
  ctx.fillStyle = '#F4ECD8'; ctx.fillRect(0, 0, W, H);
  /* 顶部深暖色舞台 */
  var g0 = ctx.createLinearGradient(0, 0, 0, 1140);
  g0.addColorStop(0, '#17393e'); g0.addColorStop(1, '#0c2226');
  ctx.fillStyle = g0; ctx.fillRect(0, 0, W, 1140);
  grain(ctx, W, 1140, 500, 55);

  /* 顶部题字 */
  ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(250,243,226,.84)';
  ctx.font = '600 30px "Noto Serif SC","STSong","SimSun",serif';
  ctx.fillText('蛎 刻 山 海 · 潮 汐 小 铺', 64, 100);
  ctx.fillStyle = '#FBF3E2';
  ctx.shadowColor = 'rgba(2,12,16,.65)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 4;
  ctx.font = '900 82px "Noto Serif SC","STSong","SimSun",serif';
  ctx.fillText('带一片海回家', 58, 196);
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.fillStyle = 'rgba(250,243,226,.82)'; ctx.font = '500 27px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText('银滩日出 · 内壳打磨叠彩　乳山 · 银滩　' + data.date, 64, 250);
  drawSeal(ctx, 930, 52, 86, '潮汐', '#C6543B');

  /* 主视觉：玩家亲手完成的内壳日出（画板 + 壳 + 三层） */
  var px = 44, py = 300, pw = 992, ph = 700;
  ctx.save(); roundRect(ctx, px, py, pw, ph, 18); ctx.clip();
  var plate = IMGS[IMG + 'plate-inner.webp'];
  if (plate) {
    var s = Math.max(pw / plate.width, ph / plate.height);
    ctx.drawImage(plate, px + (pw - plate.width * s) / 2, py + (ph - plate.height * s) / 2, plate.width * s, plate.height * s);
  } else { ctx.fillStyle = '#1b2f2c'; ctx.fillRect(px, py, pw, ph); }
  /* 灯下暖光（光只照在壳上，不是魔法） */
  var rg = ctx.createRadialGradient(px + pw * 0.15, py + ph * 0.13, 10, px + pw * 0.15, py + ph * 0.13, 520);
  rg.addColorStop(0, 'rgba(255,224,160,.42)'); rg.addColorStop(1, 'rgba(255,224,160,0)');
  ctx.fillStyle = rg; ctx.fillRect(px, py, pw, ph);
  var bx = px + pw * 0.10, by = py + ph * 0.105, bw = pw * 0.80, bh = ph * 0.79;
  var v8s = (window.V8IMGS && V8IMGS.sun) || null;
  if (v8s && v8s.complete && v8s.naturalWidth) {
    ctx.save();
    roundRect(ctx, bx, by, bw, bh, 16);
    ctx.clip();
    ctx.drawImage(v8s, bx, by, bw, bh);
    ctx.restore();
  } else {
    var shIn = IMGS[IMG + 'shell-inner.webp'];
    if (shIn) ctx.drawImage(shIn, bx, by, bw, bh);
    ['layer_base_teal.webp', 'layer_main_dawn.webp', 'layer_light_pearl.webp'].forEach(function (f) {
      var li = IMGS[IMG + f]; if (li) ctx.drawImage(li, bx, by, bw, bh);
    });
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,236,200,.2)'; ctx.lineWidth = 2; roundRect(ctx, px, py, pw, ph, 18); ctx.stroke();
  ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(250,243,226,.72)'; ctx.font = '500 24px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText('转壳 · 挑光 · 三遍上色 · 题款盖印', W / 2, 1064);
  ctx.textAlign = 'left';

  /* 下半纸面 */
  var pY = 1150;
  ctx.save(); roundRect(ctx, 0, pY, W, H - pY + 4, [42, 42, 0, 0]); ctx.clip();
  ctx.fillStyle = '#F4ECD8'; ctx.fillRect(0, pY, W, H - pY);
  grain(ctx, W, pY + 200, 900, 998);
  var gsh = ctx.createLinearGradient(0, pY, 0, pY + 26);
  gsh.addColorStop(0, 'rgba(90,70,40,.18)'); gsh.addColorStop(1, 'rgba(90,70,40,0)');
  ctx.fillStyle = gsh; ctx.fillRect(0, pY, W, 26);
  ctx.restore();

  ctx.textAlign = 'left';
  /* 外壳三笔印记 */
  ctx.fillStyle = '#C6543B'; ctx.font = '700 24px "Noto Serif SC","STSong","SimSun",serif';
  ctx.fillText('壳上工序', 64, pY + 80);
  var cx = 214;
  data.strokes.forEach(function (st) {
    ctx.fillStyle = st.color; ctx.beginPath(); ctx.arc(cx, pY + 72, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = ink; ctx.font = '700 26px "Noto Serif SC","STSong","SimSun",serif';
    var label = st.name + ' · ' + st.cname;
    ctx.fillText(label, cx + 22, pY + 81);
    cx += 22 + ctx.measureText(label).width + 26;
  });
  drawSeal(ctx, 916, pY + 26, 72, data.seal, '#C6543B');
  ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(23,61,70,.66)'; ctx.font = '600 18px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText('落款印', 952, pY + 118);

  /* 引句 */
  ctx.textAlign = 'left'; ctx.fillStyle = ink;
  ctx.font = '700 42px "Noto Serif SC","STSong","SimSun",serif';
  ctx.fillText('“' + data.line + '”', 64, pY + 176);
  ctx.strokeStyle = 'rgba(23,61,70,.24)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(64, pY + 216); ctx.lineTo(1016, pY + 216); ctx.stroke();

  /* 今夜学会 */
  ctx.fillStyle = '#C6543B'; ctx.font = '700 24px "Noto Serif SC","STSong","SimSun",serif';
  ctx.fillText('今夜学会', 64, pY + 262);
  ctx.fillStyle = ink; ctx.font = '700 27px "Noto Serif SC","STSong","SimSun",serif';
  ctx.fillText('外壳 · 顺形点睛', 64, pY + 306);
  ctx.fillStyle = 'rgba(23,61,70,.82)'; ctx.font = '500 22px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText('不磨。顺着壳纹，几笔成山。', 330, pY + 306);
  ctx.fillStyle = ink; ctx.font = '700 27px "Noto Serif SC","STSong","SimSun",serif';
  ctx.fillText('内壳 · 打磨叠彩', 64, pY + 350);
  ctx.fillStyle = 'rgba(23,61,70,.82)'; ctx.font = '500 22px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText('磨出珠光，海青铺底，赭红染霞，贝白提亮。', 330, pY + 350);

  /* 落款 */
  drawSeal(ctx, 64, pY + 404, 104, '潮汐小铺', '#C6543B');
  ctx.textAlign = 'left'; ctx.fillStyle = ink; ctx.font = '700 34px "Noto Serif SC","STSong","SimSun",serif';
  ctx.fillText('潮汐小铺 记', 196, pY + 448);
  ctx.fillStyle = 'rgba(23,61,70,.62)'; ctx.font = '500 20px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText('交到小翎爸爸手里 · ' + data.sampleLabel, 196, pY + 482);

  ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(23,61,70,.66)'; ctx.font = '500 23px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText('一枚壳画，换一个故事。', 1016, pY + 448);
  ctx.fillStyle = 'rgba(23,61,70,.45)'; ctx.font = '500 19px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText('潮汐壳画铺 · 乳山银滩', 1016, pY + 482);

  ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(23,61,70,.42)'; ctx.font = '500 18px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText('带一片海回家 · 银滩日出　—　蛎刻山海 · 潮汐小铺', W / 2, pY + 570);
  ctx.textAlign = 'left';
}

function renderCard() {
  if (!S.inner.done) return go('inner');
  var data = cardData();
  $('#scr-card').innerHTML =
    '<div class="cardtop"><div class="ct">潮汐记忆卡</div></div>' +
    '<div class="cardstage"><canvas id="cardCv" aria-label="潮汐记忆卡：带一片海回家·银滩日出"></canvas></div>' +
    '<div class="cardacts">' +
      '<button class="btn btn-gold" type="button" id="cardSave">保存这张卡</button>' +
      '<button class="btn btn-ghost" type="button" id="cardNext">后来的事 →</button>' +
    '</div>' +
    '<p class="cardhint">长按图片也可以存进相册。</p>';
  var cv = $('#cardCv');
  drawCard(cv, data);
  $('#cardSave').addEventListener('click', function () {
    downloadCanvas(cv, '带一片海回家-银滩日出-潮汐记忆卡.png');
    Snd.stamp();
  });
  $('#cardNext').addEventListener('click', function () {
    Snd.tap(); S.cardSeen = true; save();
    if (!S.interludeDone) go('interlude'); else go('shop');
  });
}

/* =========================================================
   静音按钮 & 启动
   ========================================================= */
function syncMute() {
  var b = $('#muteBtn');
  if (!b) return;
  b.classList.toggle('off', !S.soundOn);
  b.textContent = S.soundOn ? '♪' : '✕';
}
function buildMute() {
  if ($('#muteBtn')) return;
  var b = document.createElement('button');
  b.id = 'muteBtn'; b.className = 'mutebtn'; b.type = 'button'; b.setAttribute('aria-label', '声音开关');
  b.addEventListener('click', function (e) {
    e.stopPropagation(); S.soundOn = !S.soundOn; save(); syncMute();
    if (S.soundOn) { Snd.unlock(); Snd.tap(); Music.sync(); } else Music.stop();
  });
  $('#app').appendChild(b);
  syncMute();
}

async function boot() {
  S = loadState();
  if (!S) { S = freshState(); save(); }
  buildMute();
  document.addEventListener('pointerdown', function () { Snd.unlock(); if (S && S.soundOn && S.stage !== 'cover') Music.play(); }, true);
  var sh = $('#sheet'); sh.addEventListener('click', function (e) { if (e.target === sh) closeSheet(); });
  var md = $('#modal'); md.addEventListener('click', function (e) { if (e.target === md) closeModal(); });
  await preload();
  if (!S.stage || S.stage === 'cover') go('cover');
  else resumeStage();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
