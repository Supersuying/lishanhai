/* =========================================================
   guest-interact.js — 客人轻互动：辨形、抽纱对色、辨潮痕、补网结、补残页
   ========================================================= */
'use strict';

(function () {
  var V9 = window.V9Attr, G = window.V8Guest;
  if (!V9 || !G) return;

  /* ---------- 样式 ---------- */
  var css = ''
    + '.v9g-int{position:fixed;inset:0;z-index:932;display:flex;flex-direction:column;justify-content:center;align-items:center;'
    + 'background:rgba(6,16,18,.88);padding:14px 12px calc(14px + env(safe-area-inset-bottom,0px));opacity:0;transition:opacity .22s ease;}'
    + '.v9g-int.on{opacity:1;}'
    + '.v9g-box{width:min(100%,420px);max-height:94vh;overflow-y:auto;border-radius:18px;padding:13px 14px 12px;'
    + 'background:linear-gradient(180deg,#FDF7EA,#EFE1C4);box-shadow:0 14px 40px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.8);color:#2E2A22;}'
    + '.v9g-title{font-family:"STKaiti","KaiTi",serif;font-size:17px;letter-spacing:2px;color:#22343A;}'
    + '.v9g-tip{font-size:11.5px;line-height:1.6;color:#7A6A52;margin:3px 0 8px;}'
    + '.v9g-board{position:relative;border-radius:12px;border:1px solid rgba(150,120,70,.28);'
    + 'background:radial-gradient(120% 90% at 50% 0%,#F7EDD6 0%,#E4D2AE 100%);overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;}'
    + '.v9g-board.h170{height:170px;}.v9g-board.h190{height:190px;}.v9g-board.h210{height:210px;}.v9g-board.h200{height:200px;}'
    + '.v9g-svg{position:absolute;inset:0;width:100%;height:100%;}'
    + '.v9g-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:9px;}'
    + '.v9g-prog{font-size:11px;letter-spacing:.5px;color:#6B5A3E;line-height:1.4;flex:1;}'
    + '.v9g-prog b{color:#B03A30;}'
    + '.v9g-skip{flex:none;border:1px solid rgba(150,120,70,.4);background:#F4E9D2;color:#6B5A3E;font-size:11px;'
    + 'padding:7px 10px;border-radius:999px;letter-spacing:.5px;}'
    /* 绣绷 */
    + '.v9g-loose line{transition:opacity .3s,stroke .3s;}'
    + '.v9g-loose line.off{opacity:.12;stroke-dasharray:none;}'
    + '.v9g-hits rect{fill:transparent;cursor:pointer;}'
    + '.v9g-lbl{position:absolute;left:0;right:0;bottom:6px;text-align:center;font-size:10.5px;letter-spacing:1px;color:#8A6B3A;}'
    /* 配对 */
    + '.v9g-pairs{display:flex;gap:10px;margin-top:10px;}'
    + '.v9g-col{flex:1;display:flex;flex-direction:column;gap:7px;}'
    + '.v9g-chip,.v9g-slot{display:flex;align-items:center;justify-content:center;height:36px;border-radius:10px;font-size:12.5px;letter-spacing:1px;}'
    + '.v9g-chip{background:#FBF3E2;border:1px solid rgba(150,120,70,.4);color:#3A3226;box-shadow:0 2px 0 rgba(150,120,70,.16);touch-action:none;}'
    + '.v9g-chip.dragging{pointer-events:none;z-index:5;position:relative;box-shadow:0 8px 18px rgba(0,0,0,.22);}'
    + '.v9g-chip.ok{background:#E8D9B4;color:#5A4A2E;}'
    + '.v9g-slot{border:1.5px dashed rgba(150,120,70,.5);color:#7A6A52;background:rgba(255,250,238,.5);}'
    + '.v9g-slot.ok{border-style:solid;background:#2C4A44;color:#F3E6C8;border-color:#2C4A44;}'
    /* 石阶 */
    + '.v9g-step rect{fill:#D9C49C;stroke:rgba(120,95,55,.45);stroke-width:1;transition:fill .3s;}'
    + '.v9g-step .v9g-tide{fill:rgba(70,120,118,.35);}'
    + '.v9g-step.on rect.stepbody{fill:#C9A96E;}'
    + '.v9g-step.on .v9g-tide{fill:#E8C27A;}'
    /* 线头 / 扣眼 */
    + '.v9g-knot{position:absolute;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;background:#F6EEDB;'
    + 'border:2px solid #8A6B3A;box-shadow:0 2px 0 rgba(120,95,55,.25);touch-action:none;z-index:3;}'
    + '.v9g-knot.dragging{pointer-events:none;box-shadow:0 8px 16px rgba(0,0,0,.25);}'
    + '.v9g-knot.ok{background:#2C4A44;border-color:#173530;}'
    + '.v9g-eye{position:absolute;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;border:2px dashed rgba(120,95,55,.6);}'
    + '.v9g-eye.ok{border-style:solid;border-color:#2C4A44;background:rgba(44,74,68,.18);}'
    + '.v9g-curve{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;}'
    /* 壳与灯 */
    + '.v9g-shell{position:absolute;width:32%;height:56%;left:2%;top:22%;transition:filter .3s,transform .3s;}'
    + '.v9g-shell svg{width:100%;height:100%;display:block;}'
    + '.v9g-shell.lit{filter:drop-shadow(0 0 10px rgba(232,194,122,.85));}'
    + '.v9g-shell.read{transform:scale(1.03);}'
    + '.v9g-shell .v9g-rdot{position:absolute;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;'
    + 'background:rgba(255,246,220,.85);border:1.5px solid #8A6B3A;box-shadow:0 0 0 2px rgba(255,246,220,.35);}'
    + '.v9g-shell .v9g-rdot.on{background:#B03A30;border-color:#8A2A22;}'
    + '.v9g-shell .v9g-rdot.block{opacity:.45;}'
    + '.v9g-lamp{position:absolute;width:112px;height:112px;margin:-56px 0 0 -56px;border-radius:50%;pointer-events:none;'
    + 'background:radial-gradient(circle,rgba(255,232,170,.85) 0%,rgba(255,214,120,.35) 45%,rgba(255,214,120,0) 72%);'
    + 'mix-blend-mode:screen;transition:width .2s,height .2s,margin .2s;}'
    + '.v9g-lamp.small{width:78px;height:78px;margin:-39px 0 0 -39px;}'
    /* 浮灯 */
    + '.v9g-flt{position:absolute;width:46px;height:56px;margin:-28px 0 0 -23px;}'
    + '.v9g-flt .body{width:100%;height:100%;border-radius:12px 12px 18px 18px;border:2px solid rgba(90,70,40,.55);'
    + 'background:rgba(250,240,215,.55);transition:background .3s,box-shadow .3s,border-color .3s;position:relative;overflow:hidden;}'
    + '.v9g-flt .body i{position:absolute;left:0;bottom:0;width:100%;height:0%;background:linear-gradient(180deg,#F6D48C,#E8A94E);}'
    + '.v9g-flt.lit .body{border-color:#E8C27A;box-shadow:0 0 18px rgba(246,212,140,.9);}'
    + '.v9g-flt .tag{position:absolute;left:50%;top:100%;transform:translateX(-50%);margin-top:4px;font-size:10px;color:#6B5A3E;white-space:nowrap;}'
    + '.v9g-gold{position:absolute;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;pointer-events:none;'
    + 'background:radial-gradient(circle,#FFF3C4 0%,#E8B24E 60%,rgba(232,178,78,0) 75%);animation:v9gold 1.2s ease-in-out infinite;opacity:0;}'
    + '.v9g-gold.on{opacity:1;}'
    + '@keyframes v9gold{0%,100%{transform:scale(.8)}50%{transform:scale(1.25)}}'
    + '.v9g-surge{position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(120,170,168,0) 40%,rgba(120,170,168,.35) 100%);opacity:0;transition:opacity .3s;}'
    + '.v9g-surge.on{opacity:1;}'
    /* 残页 */
    + '.v9g-hole{position:absolute;width:34%;height:24%;border-radius:8px;border:1.5px dashed rgba(120,95,55,.5);background:rgba(255,250,238,.5);}'
    + '.v9g-hole.ok{border-style:solid;border-color:rgba(120,95,55,.35);background:rgba(255,250,238,.2);}'
    + '.v9g-piece{position:absolute;width:34%;height:24%;border-radius:8px;background:#FBF3E2;border:1px solid rgba(150,120,70,.45);'
    + 'box-shadow:0 3px 0 rgba(150,120,70,.2);display:flex;align-items:center;justify-content:center;font-size:11px;letter-spacing:1px;color:#5A4A2E;'
    + 'touch-action:none;}'
    + '.v9g-piece.dragging{pointer-events:none;z-index:5;box-shadow:0 10px 20px rgba(0,0,0,.25);}'
    + '.v9g-piece.ok{opacity:.92;box-shadow:none;background:#F1E4C6;}';

  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function el(tag, cls, html) { var d = document.createElement(tag); if (cls) d.className = cls; if (html != null) d.innerHTML = html; return d; }
  function rel(box, e) { var r = box.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height }; }

  /* ---------- 每位客人的互动定义 ---------- */
  /* 跳过时给的基础属性；完成时给的头一份属性 */
  var BASE = { ep1: { warm: 1 }, ep3: { warm: 1 }, ep4: { eye: 1 }, ep5: { eye: 1 }, ep6: { ear: 1 }, ep7: { ear: 1 }, ep8: { ear: 1 } };
  var DONE = { ep1: { eye: 1, ear: 1 }, ep3: { warm: 1, eye: 1 }, ep4: { eye: 1, ear: 1 }, ep5: { eye: 2, warm: -1 }, ep6: { ear: 1, warm: 1 }, ep7: { ear: 1, eye: 1 }, ep8: { eye: 1, warm: 1 } };
  var TITLE = {
    ep1: '绣娘 · 抽纱对色', ep3: '陈阿婆 · 第七道石阶', ep4: '林向北 · 两半的网',
    ep5: '阿蚝伯 · 辨形', ep6: '小翎 · 稳灯照帆', ep7: '绣娘 · 留白', ep8: '小翎爸爸 · 一线白'
  };
  var TIP = {
    ep1: '先点掉 3 根多余的经纬线，让光透进来；再把颜色拖到对的那一格。配错会滑回原位，不扣分。',
    ep3: '沿着石阶，从最下面一道水线起，一级一级点亮潮痕。',
    ep4: '把两半网片的线头拖进对应的扣眼，网眼就对齐了。',
    ep5: '拖动提灯扫过三枚壳，再点一点壳上的天然沟脊，把“山 / 浪 / 日”的纹读出来。',
    ep6: '拖动光斑停在浮灯上蓄亮；浪涌时别慌，稳住光就还在。',
    ep7: '把三块旧卡残页拖回原处，留白就拼完整了。',
    ep8: '先看断口，把线头拖进对应的扣眼，再慢慢收紧。'
  };

  function build(k, wrap) {
    var int = el('div', 'v9g-int');
    int.setAttribute('data-k', k);
    var box = el('div', 'v9g-box');
    box.innerHTML =
      '<div class="v9g-title">' + TITLE[k] + '</div>' +
      '<div class="v9g-tip">' + TIP[k] + '</div>' +
      '<div class="v9g-board h200" id="v9gBoard"></div>' +
      '<div class="v9g-foot">' +
        '<div class="v9g-prog" id="v9gProg"></div>' +
        '<button class="v9g-skip" type="button" id="v9gSkip">跳过 · 只得基础属性</button>' +
      '</div>';
    int.appendChild(box);
    wrap.appendChild(int);
    /* 阶段 12：故事分段读完、选项出现后，才挂“动手试一试” */
    var card = wrap.querySelector('.gm-card') || wrap;
    function mountStart() {
      if (!card || card.querySelector('.v9g-start')) return;
      if (!card.querySelector('.gm-opt')) return;
      var startBtn = document.createElement('button');
      startBtn.className = 'v9g-start';
      startBtn.type = 'button';
      startBtn.textContent = '动手试一试 · 约 30 秒';
      var note = card.querySelector('.gm-note');
      if (note && note.parentNode === card) card.insertBefore(startBtn, note);
      else card.appendChild(startBtn);
      /* 按钮挂上后若本来就在底部，自动再滚一次，避免“动手试一试”被卡片底边切掉 */
      if (card.scrollTop + card.clientHeight >= card.scrollHeight - 120) {
        setTimeout(function () { try { card.scrollTop = card.scrollHeight; } catch (e) { } }, 50);
      }
      startBtn.addEventListener('click', function () {
        Snd.tap && Snd.tap();
        if (startBtn.parentNode) startBtn.parentNode.removeChild(startBtn);
        int.classList.add('on');
      });
    }
    mountStart();
    if (window.MutationObserver) new MutationObserver(mountStart).observe(card, { childList: true, subtree: true });

    var board = box.querySelector('#v9gBoard');
    var prog = box.querySelector('#v9gProg');
    var skip = box.querySelector('#v9gSkip');

    function finish(delta, msg) {
      if (int._done) return; int._done = true;
      var v = V9.v9(); if (!v.int) v.int = {}; v.int[k] = 1; save();
      if (int._raf) cancelAnimationFrame(int._raf);
      V9.add(delta || DONE[k] || { eye: 1 });
      if (msg) V9.hint(msg);
      int.classList.remove('on');
      setTimeout(function () { int.remove(); }, 520);
    }
    function skipNow() {
      if (int._done) return; int._done = true;
      if (int._raf) cancelAnimationFrame(int._raf);
      V9.add(BASE[k] || { warm: 1 });
      V9.hint('跳过互动，只得基础属性');
      int.classList.remove('on');
      setTimeout(function () { int.remove(); }, 220);
    }
    skip.addEventListener('click', function () { Snd.soft && Snd.soft(); skipNow(); });
    int._skip = skipNow;

    if (k === 'ep1') int1(board, prog, finish);
    else if (k === 'ep3') int3(board, prog, finish);
    else if (k === 'ep4') int4(board, prog, finish);
    else if (k === 'ep5') int5(board, prog, finish);
    else if (k === 'ep6') int6(board, prog, finish, int);
    else if (k === 'ep7') int7(board, prog, finish);
    else if (k === 'ep8') int4(board, prog, finish);
    return int;
  }

  /* ---------- 绣娘 · 抽纱对色 ---------- */
  function int1(board, prog, finish) {
    board.className = 'v9g-board h170';
    var grid = '', i;
    for (i = 20; i <= 150; i += 20) grid += '<line x1="0" y1="' + i + '" x2="300" y2="' + i + '"/>';
    for (i = 20; i <= 280; i += 20) grid += '<line x1="' + i + '" y1="0" x2="' + i + '" y2="170"/>';
    var lostY = [50, 90, 130];
    board.innerHTML =
      '<svg class="v9g-svg" viewBox="0 0 300 170">' +
        '<g stroke="rgba(90,70,40,.30)" stroke-width="1">' + grid + '</g>' +
        '<g class="v9g-loose" stroke="#C77A5A" stroke-width="2.4" stroke-dasharray="6 5">' +
          lostY.map(function (y, ii) { return '<line data-l="' + ii + '" x1="0" y1="' + y + '" x2="300" y2="' + y + '"/>'; }).join('') +
        '</g>' +
        '<g class="v9g-hits">' +
          lostY.map(function (y, ii) { return '<rect data-ll="' + ii + '" x="0" y="' + (y - 12) + '" width="300" height="24"/>'; }).join('') +
        '</g>' +
      '</svg>' +
      '<div class="v9g-lbl" id="v9lbl">点掉织错的线，让光透进来</div>' +
      '<div class="v9g-pairs" id="v9pairs" hidden>' +
        '<div class="v9g-col">' +
          '<span class="v9g-chip" data-c="zhe">晨光</span>' +
          '<span class="v9g-chip" data-c="hai">潮水</span>' +
          '<span class="v9g-chip" data-c="bai">珠光</span>' +
        '</div>' +
        '<div class="v9g-col">' +
          '<span class="v9g-slot" data-c="zhe">赭红</span>' +
          '<span class="v9g-slot" data-c="hai">海青</span>' +
          '<span class="v9g-slot" data-c="bai">贝白</span>' +
        '</div>' +
      '</div>';
    prog.innerHTML = '多余经线 0 / 3';
    var loose = 0, pairs = 0;
    board.querySelectorAll('.v9g-hits rect').forEach(function (r) {
      r.addEventListener('click', function () {
        var ii = r.getAttribute('data-ll');
        var ln = board.querySelector('.v9g-loose line[data-l="' + ii + '"]');
        if (!ln || ln.classList.contains('off')) return;
        ln.classList.add('off'); r.removeAttribute('data-ll'); r.style.pointerEvents = 'none';
        loose++; Snd.tap && Snd.tap();
        prog.innerHTML = '多余经线 ' + loose + ' / 3';
        if (loose === 3) {
          board.querySelector('#v9lbl').textContent = '光透进来了——把左边三个词拖到右边的颜色上';
          var pr = board.querySelector('#v9pairs'); pr.hidden = false;
          prog.innerHTML = '对色 0 / 3';
          pr.querySelectorAll('.v9g-chip').forEach(function (chip) {
            var sx = 0, sy = 0;
            chip.addEventListener('pointerdown', function (e) {
              if (chip.classList.contains('ok')) return;
              sx = e.clientX; sy = e.clientY;
              chip.classList.add('dragging');
              try { chip.setPointerCapture(e.pointerId); } catch (err) {}
              e.preventDefault();
            });
            chip.addEventListener('pointermove', function (e) {
              if (!chip.classList.contains('dragging')) return;
              chip.style.transform = 'translate(' + (e.clientX - sx) + 'px,' + (e.clientY - sy) + 'px)';
            });
            function up(e) {
              if (!chip.classList.contains('dragging')) return;
              chip.classList.remove('dragging');
              chip.style.pointerEvents = 'none';
              var t = document.elementFromPoint(e.clientX, e.clientY);
              chip.style.pointerEvents = '';
              var slot = t && t.closest ? t.closest('.v9g-slot') : null;
              if (slot && slot.getAttribute('data-c') === chip.getAttribute('data-c') && !slot.classList.contains('ok')) {
                slot.classList.add('ok'); chip.classList.add('ok');
                chip.style.transform = ''; chip.textContent = '✓ ' + chip.textContent;
                pairs++; Snd.paper && Snd.paper();
                prog.innerHTML = '对色 ' + pairs + ' / 3';
                if (pairs === 3) {
                  /* 阶段 12：对完色，顺手在壳上补一道提亮 */
                  var gl = document.createElement('i');
                  gl.className = 'v9g-glint';
                  gl.style.left = '50%';
                  gl.style.top = '42%';
                  board.appendChild(gl);
                  V9.hint('顺手上了一道提亮 · 少一点，反而亮');
                  setTimeout(function () { finish(null, '对色对上了，光落在该落的地方'); }, 650);
                }
              } else {
                chip.style.transform = '';
                if (slot) V9.hint('这一对还不对，线又滑了回去（不扣分）');
              }
            }
            chip.addEventListener('pointerup', up);
            chip.addEventListener('pointercancel', up);
          });
        }
      });
    });
  }

  /* ---------- 陈阿婆 · 第七道石阶 ---------- */
  function int3(board, prog, finish) {
    board.className = 'v9g-board h210';
    var svg = '<svg class="v9g-svg" viewBox="0 0 300 210">';
    // 七级石阶，自下而上
    var steps = [];
    for (var n = 1; n <= 7; n++) {
      var w = 300 - (n - 1) * 12, x = (300 - w) / 2, y = 210 - n * 28;
      steps.push({ n: n, x: x, y: y, w: w, h: 28 });
    }
    steps.forEach(function (s) {
      svg += '<g class="v9g-step" data-n="' + s.n + '">' +
        '<rect class="stepbody" x="' + s.x + '" y="' + s.y + '" width="' + s.w + '" height="' + s.h + '"/>' +
        '<rect class="v9g-tide" x="' + (s.x + 10) + '" y="' + (s.y + 9) + '" width="' + (s.w - 20) + '" height="6" rx="3"/>' +
        '<rect x="' + s.x + '" y="' + s.y + '" width="' + s.w + '" height="' + s.h + '" fill="transparent" data-hit="' + s.n + '"/>' +
        '</g>';
    });
    svg += '</svg>';
    board.innerHTML = svg;
    prog.innerHTML = '潮痕 0 / 7';
    var next = 1;
    board.querySelectorAll('[data-hit]').forEach(function (r) {
      r.addEventListener('click', function () {
        var n = Number(r.getAttribute('data-hit'));
        if (n !== next) {
          if (n < next) return;
          Snd.soft && Snd.soft();
          V9.hint('不急，先从最下面一道水线点起');
          return;
        }
        var grp = board.querySelector('.v9g-step[data-n="' + n + '"]');
        grp.classList.add('on'); next++; Snd.chime && Snd.chime();
        prog.innerHTML = '潮痕 ' + (next - 1) + ' / 7';
        if (next > 7) finish(null, '七道潮痕都亮了，石阶有了水线');
      });
    });
  }

  /* ---------- 林向北 · 一线白（理网补结） ---------- */
  function int4(board, prog, finish) {
    board.className = 'v9g-board h190';
    var rows = [
      { y: 30, eye: 78 }, { y: 92, eye: 62 }, { y: 154, eye: 80 }
    ];
    board.innerHTML = '<svg class="v9g-curve" viewBox="0 0 300 190">' +
      '<path d="M10 30 H300 M10 92 H300 M10 154 H300" stroke="rgba(120,95,55,.2)" stroke-width="1" stroke-dasharray="3 4"/>' +
      '</svg>' +
      '<div class="g4-legend" style="position:absolute;left:8px;top:6px;font-size:10px;color:#8A6B3A;letter-spacing:1px;">线头 → 扣眼</div>' +
      rows.map(function (r, i) {
        return '<span class="v9g-knot" data-i="' + i + '" style="left:10%;top:' + r.y + 'px;"></span>' +
          '<span class="v9g-eye" data-i="' + i + '" style="left:' + r.eye + '%;top:' + r.y + 'px;"></span>';
      }).join('');
    prog.innerHTML = '补结 0 / 3';
    var ok = 0;
    board.querySelectorAll('.v9g-knot').forEach(function (kn) {
      var i = kn.getAttribute('data-i'), sx = 0, sy = 0;
      kn.addEventListener('pointerdown', function (e) {
        if (kn.classList.contains('ok')) return;
        sx = e.clientX; sy = e.clientY; kn.classList.add('dragging');
        try { kn.setPointerCapture(e.pointerId); } catch (err) {}
        e.preventDefault();
      });
      kn.addEventListener('pointermove', function (e) {
        if (!kn.classList.contains('dragging')) return;
        kn.style.transform = 'translate(' + (e.clientX - sx) + 'px,' + (e.clientY - sy) + 'px)';
      });
      function up(e) {
        if (!kn.classList.contains('dragging')) return;
        kn.classList.remove('dragging');
        var eye = board.querySelector('.v9g-eye[data-i="' + i + '"]');
        var a = kn.getBoundingClientRect(), b = eye.getBoundingClientRect();
        var dx = (a.left + a.width / 2) - (b.left + b.width / 2), dy = (a.top + a.height / 2) - (b.top + b.height / 2);
        if (Math.sqrt(dx * dx + dy * dy) < 34) {
          kn.classList.add('ok'); eye.classList.add('ok');
          kn.style.transform = ''; kn.style.left = eye.style.left; kn.style.top = eye.style.top;
          ok++; Snd.thread && Snd.thread();
          prog.innerHTML = '补结 ' + ok + ' / 3';
          if (ok === 3) finish(null, '三处结都补上了，网眼顺了');
        } else {
          kn.style.transform = '';
          V9.hint('线头还没对准扣眼，再试一次');
        }
      }
      kn.addEventListener('pointerup', up);
      kn.addEventListener('pointercancel', up);
    });
  }

  /* ---------- 阿蚝伯 · 辨形 ---------- */
  function int5(board, prog, finish) {
    board.className = 'v9g-board h200';
    var shapes = [
      { d: 'M8 62 L26 22 L38 44 L52 14 L72 62 Z', dots: [[40, 38]], name: '山' },
      { d: 'M6 50 C18 24 32 24 40 44 C48 24 62 24 74 50 L74 62 L6 62 Z', dots: [[40, 42]], name: '浪' },
      { d: 'M40 14 A18 18 0 1 0 40 56 A18 18 0 1 0 40 14 Z M0 62 L80 62', dots: [[40, 34]], name: '日' }
    ];
    board.innerHTML =
      '<div class="v9g-lamp" id="g5Lamp" style="left:50%;top:50%;"></div>' +
      shapes.map(function (s, i) {
        return '<div class="v9g-shell" data-i="' + i + '" style="left:' + (2 + i * 32.5) + '%;">' +
          '<svg viewBox="0 0 80 70"><path d="' + s.d + '" fill="#E7D2AC" stroke="#8A6B3A" stroke-width="2.4" stroke-linejoin="round"/>' +
          '<path d="' + s.d + '" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="1" transform="translate(2,2)"/></svg>' +
          s.dots.map(function (p, j) {
            return '<i class="v9g-rdot" data-i="' + i + '" data-j="' + j + '" style="left:' + (p[0] / 80 * 100) + '%;top:' + (p[1] / 70 * 100) + '%;"></i>';
          }).join('') +
          '</div>';
      }).join('') +
      '<div class="v9g-lbl">提灯照过去，再点壳上的沟脊</div>';
    prog.innerHTML = '辨形 0 / 3';
    var lamp = board.querySelector('#g5Lamp');
    var read = 0;
    function setLamp(e) {
      var r = rel(board, e);
      lamp.style.left = Math.max(0, Math.min(r.w, r.x)) + 'px';
      lamp.style.top = Math.max(0, Math.min(r.h, r.y)) + 'px';
      var cx = Math.max(0, Math.min(r.w, r.x)), cy = Math.max(0, Math.min(r.h, r.y));
      board.querySelectorAll('.v9g-shell').forEach(function (sn) {
        var b = sn.getBoundingClientRect();
        var inside = cx >= b.left - r.w + (b.left - r.left) - 1 && cx <= b.left - r.left + b.width && cy >= b.top - r.top && cy <= b.top - r.top + b.height;
        if (inside) sn.classList.add('lit');
        else if (!sn.classList.contains('read')) sn.classList.remove('lit');
      });
    }
    board.addEventListener('pointermove', setLamp);
    board.addEventListener('pointerdown', setLamp);
    board.querySelectorAll('.v9g-rdot').forEach(function (dot) {
      dot.addEventListener('click', function (e) {
        e.stopPropagation();
        var i = dot.getAttribute('data-i');
        var sn = board.querySelector('.v9g-shell[data-i="' + i + '"]');
        if (!sn.classList.contains('lit')) { V9.hint('先把灯照到这枚壳上'); return; }
        if (dot.classList.contains('on')) return;
        dot.classList.add('on'); Snd.tap && Snd.tap();
        /* 阶段 11：点一处沟脊即读出一形（山 / 浪 / 日），不要求猜标准答案 */
        sn.classList.add('read');
        var shape = ['山', '浪', '日'][Number(i)] || '形';
        var fbTxt = ['像一道山脊，慢慢往上走', '像退潮的浪，一层压一层', '像日头落在壳心，暖的'][Number(i)] || '壳纹自己长出来的';
        var tag = document.createElement('em');
        tag.className = 'v9g-read';
        tag.textContent = shape;
        sn.appendChild(tag);
        V9.hint('读到一处 · ' + fbTxt);
        read++; Snd.chime && Snd.chime();
        prog.innerHTML = '辨形 ' + read + ' / 3';
        if (read === 3) {
          /* 阶段 12：读形之后落三笔点睛，让“画壳”这一步看得见 */
          try {
            var sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            sv.setAttribute('viewBox', '0 0 300 200');
            sv.setAttribute('class', 'v9g-stroke');
            sv.innerHTML = '<path d="M58 118 Q150 42 244 104" fill="none" stroke="rgba(232,194,122,.95)" stroke-width="4" stroke-linecap="round" stroke-dasharray="420" stroke-dashoffset="420">' +
              '<animate attributeName="stroke-dashoffset" from="420" to="0" dur="0.55s" fill="freeze"/></path>';
            board.appendChild(sv);
          } catch (err) { }
          V9.hint('三笔落下 · 顺形点睛，形就活了');
          setTimeout(function () { finish(null, '三枚壳都读过了：山、浪、日，各在各的位置'); }, 650);
        }
      });
    });
  }

  /* ---------- 小翎 · 稳灯照帆 ---------- */
  function int6(board, prog, finish, int) {
    if (!int._raf0) int._raf0 = null;
    board.className = 'v9g-board h210';
    var lamps = [
      { x: 26, y: 58 }, { x: 54, y: 100 }, { x: 78, y: 66 }
    ];
    board.innerHTML =
      '<div class="v9g-surge" id="g6Surge"></div>' +
      '<svg class="v9g-svg" viewBox="0 0 300 210">' +
        '<path d="M0 170 Q40 158 80 170 T160 170 T240 170 T300 170 L300 210 L0 210 Z" fill="rgba(70,120,118,.28)"/>' +
        '<path d="M0 186 Q50 176 100 186 T200 186 T300 186 L300 210 L0 210 Z" fill="rgba(44,74,68,.35)"/>' +
      '</svg>' +
      '<div class="v9g-lamp small" id="g6Lamp" style="left:50%;top:50%;"></div>' +
      lamps.map(function (l, i) {
        return '<div class="v9g-flt" data-i="' + i + '" style="left:' + l.x + '%;top:' + l.y + '%;">' +
          '<div class="body"><i></i></div><span class="tag">浮灯' + ['一', '二', '三'][i] + '</span></div>';
      }).join('') +
      '<div class="v9g-gold" id="g6Gold" style="left:54%;top:30%;"></div>' +
      '<div class="v9g-lbl">灯亮了三盏，金翎会落下来</div>';
    prog.innerHTML = '灯亮 0 / 3';
    var lamp = board.querySelector('#g6Lamp');
    var surge = board.querySelector('#g6Surge');
    var gold = board.querySelector('#g6Gold');
    var p = [0, 0, 0], lit = [false, false, false], n = 0;
    var lx = 150, ly = 105, t0 = performance.now();
    board.addEventListener('pointermove', function (e) {
      var r = rel(board, e); lx = Math.max(0, Math.min(r.w, r.x)); ly = Math.max(0, Math.min(r.h, r.y));
      lamp.style.left = lx + 'px'; lamp.style.top = ly + 'px';
    });
    var last = t0;
    int._raf = requestAnimationFrame(function(){});
    function loop(now) {
      if (int._done) return;
      var dt = Math.min(80, now - last); last = now;
      var ph = (now - t0) % 4600, on = ph < 1100;
      surge.classList.toggle('on', on);
      lamp.classList.toggle('small', on);
      if (on) prog.innerHTML = '浪涌了……稳住光，别让灯灭';
      var r = board.getBoundingClientRect();
      lamps.forEach(function (l, i) {
        if (lit[i]) return;
        var cx = r.width * l.x / 100, cy = r.height * l.y / 100;
        var d = Math.sqrt((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy));
        var near = d < (on ? 34 : 46);
        p[i] = Math.max(0, Math.min(1, p[i] + (near ? dt / 900 : -dt / 1600)));
        var f = board.querySelectorAll('.v9g-flt')[i];
        f.querySelector('.body i').style.height = (p[i] * 100) + '%';
        if (p[i] >= 1) {
          lit[i] = true; f.classList.add('lit'); n++;
          Snd.chime && Snd.chime();
          prog.innerHTML = '灯亮 ' + n + ' / 3';
          if (n === 3) {
            gold.classList.add('on');
            prog.innerHTML = '金翎落下了——三盏灯都亮着';
            setTimeout(function () { finish(null, '金翎一瞥：灯亮了，光没散'); }, 900);
            return;
          }
        }
      });
      if (n < 3) int._raf = requestAnimationFrame(loop);
    }
    int._raf = requestAnimationFrame(loop);
  }

  /* ---------- 绣娘 · 留白（拼回旧卡残页） ---------- */
  function int7(board, prog, finish) {
    board.className = 'v9g-board h200';
    var holes = [{ x: 8, y: 14 }, { x: 8, y: 42 }, { x: 8, y: 70 }];
    var pieces = [{ x: 58, y: 8 }, { x: 60, y: 36 }, { x: 56, y: 64 }];
    var names = ['上阕 · 山', '中阕 · 潮', '下阕 · 留白'];
    board.innerHTML =
      holes.map(function (h, i) { return '<div class="v9g-hole" data-i="' + i + '" style="left:' + h.x + '%;top:' + h.y + '%;"></div>'; }).join('') +
      pieces.map(function (p, i) {
        return '<div class="v9g-piece" data-i="' + i + '" style="left:' + p.x + '%;top:' + p.y + '%;">' + names[i] + '</div>';
      }).join('');
    prog.innerHTML = '残页 0 / 3';
    var ok = 0;
    board.querySelectorAll('.v9g-piece').forEach(function (pc) {
      var i = pc.getAttribute('data-i'), sx = 0, sy = 0;
      pc.addEventListener('pointerdown', function (e) {
        if (pc.classList.contains('ok')) return;
        sx = e.clientX; sy = e.clientY; pc.classList.add('dragging');
        try { pc.setPointerCapture(e.pointerId); } catch (err) {}
        e.preventDefault();
      });
      pc.addEventListener('pointermove', function (e) {
        if (!pc.classList.contains('dragging')) return;
        pc.style.transform = 'translate(' + (e.clientX - sx) + 'px,' + (e.clientY - sy) + 'px)';
      });
      function up() {
        if (!pc.classList.contains('dragging')) return;
        pc.classList.remove('dragging');
        var hole = board.querySelector('.v9g-hole[data-i="' + i + '"]');
        var a = pc.getBoundingClientRect(), b = hole.getBoundingClientRect();
        var dx = (a.left + a.width / 2) - (b.left + b.width / 2), dy = (a.top + a.height / 2) - (b.top + b.height / 2);
        if (Math.sqrt(dx * dx + dy * dy) < 60) {
          pc.classList.add('ok'); hole.classList.add('ok');
          pc.style.transform = ''; pc.style.left = hole.style.left; pc.style.top = hole.style.top;
          ok++; Snd.paper && Snd.paper();
          prog.innerHTML = '残页 ' + ok + ' / 3';
          if (ok === 3) finish(null, '残页拼回来了，留白有了着落');
        } else {
          pc.style.transform = '';
        }
      }
      pc.addEventListener('pointerup', up);
      pc.addEventListener('pointercancel', up);
    });
  }

  /* ---------- 接管 openGuest：先渲染面板，再叠一层互动 ---------- */
  var origOpen = G.open;
  G.open = function (k, after) {
    origOpen(k, after);
    if (!TITLE[k]) return;
    var all = document.querySelectorAll('.gm');
    var wrap = all[all.length - 1];
    if (!wrap) return;

    /* 选项上的附加条件：需灯油的选项在灯油不足时置灰并给提示；手帖批注写进 S.v9.note */
    var g = (G.guests && G.guests[k]) || EXTRA[k];
    if (g && g.opts) {
      Array.prototype.forEach.call(wrap.querySelectorAll('.gm-opt'), function (b) {
        var o = g.opts[Number(b.getAttribute('data-i'))];
        if (!o) return;
        if (o.needOil) {
          var v = V9.v9();
          if ((v.oil | 0) < o.needOil) {
            b.disabled = true;
            b.style.filter = 'grayscale(.65)';
            b.style.opacity = '.55';
            var or = b.querySelector('.or');
            if (or) or.innerHTML = '灯油不足（需要 1 份）· ' + o.oilHint;
            b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); }, true);
          }
        }
      });
    }
    Array.prototype.forEach.call(wrap.querySelectorAll('.gm-opt'), function (b) {
      b.addEventListener('click', function () {
        var i = wrap.querySelector('.v9g-int');
        if (i) { if (i._raf) cancelAnimationFrame(i._raf); i._done = true; i.remove(); }
        /* 点击即选定：扣灯油 / 记手帖，都在结果出来前落账 */
        if (g && g.opts) {
          var o = g.opts[Number(b.getAttribute('data-i'))];
          if (o && !b.disabled) {
            var v = V9.v9();
            if (o.needOil && (v.oil | 0) >= o.needOil) { v.oil -= o.needOil; if (o.oilHint) V9.hint(o.oilHint); }
            if (o.hand) {
              if (!v.notes) v.notes = [];
              if (v.notes.indexOf(o.hand) < 0) v.notes.push(o.hand);
              V9.hint('手帖 · ' + (o.handText || o.hand));
            }
            save();
          }
        }
      }, true);
    });
    build(k, wrap);
  };

  /* ---------- 新客人：ep5 阿蚝伯、ep6 小翎、ep7 绣娘回访 ----------
     needOil: 该选项需要 1 份灯油；灯油为 0 时选项置灰并提示（不卡死，另两选仍可点）
     hand: 写进手帖的批注（换釉小样 / 配色口诀 / 灯牌 / 留白） */
  var EXTRA = {
    ep5: {
      who: '阿蚝伯', role: 'roles/ahaobo.webp',
      enter: '阿蚝伯把一篮带泥的壳放在案上，手指还沾着沙。他挑出三枚，摆成一排。<br><br>' +
        '“壳不是废的。”他先说了这一句，像怕你不信，“只是还没被人看见。”<br><br>' +
        '他年轻时在蚝架下遇过风浪，是邻船把他捞上来的。从那以后，他守着蚝架，教人看壳：哪道沟是浪打的，哪道脊是山长的，哪块暗是当年没晒够的太阳。<br><br>' +
        '他不识字，可他能把一枚壳翻来覆去看半个钟头。放下的时候，壳面被他指腹磨得发亮。' +
        '<br><br><em class="gm-narr">旁白：壳不是废的，只是还没被看见。</em>',
      ask: '“你看这三枚，哪一枚，天生就是个‘山’？”',
      opts: [
        { k: 'form', label: '按壳本形读：不削它的脊，照天然沟纹看', sub: '三枚各有各的走向',
          tags: 1, eye: 2, dn: { ear: -1 }, back: '他点点头：“对喽。壳怎么长，画就怎么走，顺形点睛。”' },
        { k: 'vision', label: '选最像山的那枚做视觉主心', sub: '先立一个魂，别的都跟着它走',
          tags: 1, ear: 2, dn: { eye: -1 }, back: '他啧了一声：“胆不小。先立魂，也成。”' },
        { k: 'ask', label: '先问一句：“哪一枚最难读？”', sub: '他手上全是老茧 · 耗 1 份灯油',
          tags: 2, warm: 1, eye: 1, needOil: 1, oilHint: '灯油用完了，先按壳本形读，或回头去滩涂拾壳换灯油。',
          back: '他笑了：“难得有人先问难处。来，我教你。”' }
      ]
    },
    ep6: {
      who: '小翎', role: 'roles/xiaoling.webp',
      enter: '小翎踮着脚趴在柜台上，手里拎着一盏小灯，灯穗一晃一晃。<br><br>' +
        '“灯爷爷，”他这么叫你，叫得很自然，“宫家岛的金翎仙子，你信不信？”<br><br>' +
        '没等你答，他自己先说了：老辈人讲，海上起雾的夜里，会有金翎鸟落在桅杆上，翅尖一亮，迷路的船就找着岸了。他说他爸爸有一次晚归三天，第四天夜里，他在滩上点了三盏浮灯，天亮前，船就回来了。<br><br>' +
        '“所以我不信菩萨。”他把灯举高一点，灯穗扫过鼻尖，“我信灯。”' +
        '<br><br><em class="gm-narr">旁白：灯是真的，等的人也是真的。</em>',
      ask: '“灯爷爷，我爸爸的船今晚回来吗？我想给他点三盏浮灯。”',
      opts: [
        { k: 'lamp', label: '把三盏灯记进灯牌，挂到门口', sub: '让过路的人也看见',
          tags: 1, ear: 2, dn: { warm: -1 }, hand: '灯牌', handText: '灯牌上添了三盏浮灯的名字，挂在门口。',
          back: '她眼睛一亮：“挂高一点！爸爸在海上也看得见。”' },
        { k: 'enough', label: '灯亮着就够了，不用写', sub: '亮着就是有人在等',
          tags: 1, eye: 1, ear: 1, back: '她点点头，把灯往海里推了推：“亮着就好。”' },
        { k: 'half', label: '写一半，留一半给回来的人自己填', sub: '留白是给明天留的位置',
          tags: 2, warm: 1, ear: 1, hand: '留白', handText: '留白批注：灯牌写了一半，另一半等回来的人自己填。',
          back: '她歪着头想了想：“那另一半，等爸爸回来写。”' }
      ]
    },
    ep7: {
      who: '绣娘', role: 'roles/xiuniang.webp',
      enter: '绣娘又来了，这回手里没带绣绷，只带了一张卷了边的旧卡。',
      ask: '“这张旧卡断成了三截，你替我拼回去，好不好？”',
      opts: [
        { k: 'keep', label: '把残页收进手帖，替她留着', sub: '缺的那一块，也算数',
          tags: 1, warm: 1, eye: 1, back: '她把残页轻轻按平：“留白，不是没画完。”' },
        { k: 'paste', label: '用贝白釉把缺口补上半道提亮', sub: '让断处有一点光',
          tags: 1, eye: 2, warm: -1, back: '她眯起眼看了一会儿：“这一笔，补得恰好。”' },
        { k: 'ask', label: '“这半道提亮，原本是想提给谁？”', sub: '先问再补',
          tags: 2, ear: 2, warm: -1, back: '她沉默了一阵：“提给一个等不到的人。”' }
      ]
    },
    ep8: {
      who: '小翎爸爸', role: 'roles/baba.webp',
      enter: '小翎的爸爸进门时，身上还带着海腥味。他没说话，先把一截断了的网绳放在柜台上，绳头毛着，像被什么扯过。<br><br>' +
        '他的手很粗，指节上有旧伤。他坐下，把绳头捻开，重新搓成股，一圈一圈绕上木梭。动作很慢，但没有一下是多余的。<br><br>' +
        '“那年风浪，”他终于开口，声音低，“我答应了小翎，天黑前回。没做到。”<br><br>' +
        '他把搓好的绳递给你，绳结在灯下泛着光。“结打紧了，风浪就散不了。”' +
        '<br><br><em class="gm-narr">旁白：结打紧了，风浪就散不了。</em>',
      ask: '“你补过网吗？这截绳，断在第七个扣上。”',
      opts: [
        { k: 'knot', label: '先看断口，顺着绳的捻向接上', sub: '顺着它的劲儿，不硬来',
          tags: 1, eye: 2, dn: { warm: -1 }, back: '他看了一眼：“顺捻接，不伤股。你手稳。”' },
        { k: 'listen', label: '先不接，听他把那年的事说完', sub: '绳放着，人坐下',
          tags: 1, warm: 2, dn: { eye: -1 }, back: '他沉默很久，才说：“那天，是我先松的手。”' },
        { k: 'ask', label: '问一句：“小翎知道吗？”', sub: '问得直了些',
          tags: 2, ear: 2, warm: 1, dn: { eye: -1 }, back: '他摇头：“不知道。等他自己问。”' }
      ]
    }
  };
  Object.keys(EXTRA).forEach(function (k) {
    if (!G.guests[k]) G.guests[k] = EXTRA[k];
  });

  /* ---------- 三位出师客人之后：阿蚝伯、小翎、绣娘回访 ---------- */
  function pendingExtra() {
    var ep1 = S.ep1 || {}, ep3 = S.ep3 || {}, ep4 = S.ep4 || {};
    if (!ep1.completed || !ep3.done || !ep4.done) return null;
    var m = V9.met(), v = V9.v9();
    var order = ['ep5', 'ep6', 'ep7', 'ep8'];
    for (var i = 0; i < order.length; i++) {
      if (order[i] === 'ep7') { if (!v.ep7seen) return 'ep7'; }
      else if (!m.seen[order[i]]) return order[i];
    }
    return null;
  }
  function openExtra(k) {
    var m = V9.met(), v = V9.v9();
    Snd.door && Snd.door();
    G.open(k, function () {
      m.seen[k] = true;
      if (k === 'ep7') v.ep7seen = true;
      if (k === 'ep8') v.ep8seen = true;
      save(); V9.render();
      if (window.V8Stats) V8Stats();
      setTimeout(injectExtra, 200);
    });
  }
  function injectExtra() {
    var mid = document.querySelector('#scr-shop .v10mid')
      || document.querySelector('#scr-shop .v10ui')
      || document.querySelector('#scr-shop');
    if (!mid) return;
    var k = pendingExtra();
    if (!k) {
      var gone = mid.querySelector('#v9Door');
      if (gone) { gone.remove(); var c = document.createElement('div'); c.className = 'v10closed'; c.textContent = '今日打烊 · 明天，会是谁带着故事来呢？'; mid.appendChild(c); }
      return;
    }
    var who = { ep5: '阿蚝伯', ep6: '小翎', ep7: '绣娘', ep8: '小翎爸爸' }[k];
    var closed = mid.querySelector('.v10closed');
    var btn = mid.querySelector('#v9Door');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button'; btn.id = 'v9Door'; btn.className = 'v10door';
      btn.innerHTML = '<b>开门迎客</b><span>门外好像有人</span>';
      btn.addEventListener('click', function () { if (document.querySelector('.gm')) return; openExtra(pendingExtra()); });
      if (closed) closed.remove();
      mid.appendChild(btn);
    }
    var sub = btn.querySelector('span');
    if (sub) sub.textContent = (who || '客人') + '在门外等着';
  }
  /* 阶段 11：暴露给兜底层/自测，保证新客人入口不会因商店重绘而丢失 */
  window.V9Extra = { open: openExtra, pending: pendingExtra, inject: injectExtra };

  var baseRender = window.renderShop;
  if (typeof baseRender === 'function') {
    window.renderShop = function () { var r = baseRender.apply(this, arguments); setTimeout(injectExtra, 140); return r; };
  }
  var baseGo = window.go;
  if (typeof baseGo === 'function') {
    window.go = function (id) { var r = baseGo.apply(this, arguments); if (id === 'shop') { setTimeout(injectExtra, 420); setTimeout(injectExtra, 900); } return r; };
  }

  /* 开门营业：统一下发到 v8M（ep1/3/4）或新客人入口 */
  document.addEventListener('click', function (e) {
    var door = e.target.closest && e.target.closest('#v10Door, #v9Door');
    if (!door) return;
    if (document.querySelector('.gm')) return;
    if (door.id === 'v10Door') {
      var k = G.nextKey && G.nextKey();
      if (k) return;                                    // v8M 的捕获监听会先接手
    }
    var ex = pendingExtra();
    if (!ex) return;
    e.preventDefault(); e.stopPropagation();
    openExtra(ex);
  }, true);

  /* 清空/重来：把 v9 状态挂到 freshState 包装上，保证新局有默认值 */
  window.V9Guest = { build: build, title: TITLE, base: BASE, done: DONE };

})();
