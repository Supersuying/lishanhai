/* =========================================================
   letter.js — 爷爷案上纸条（书法手写体）、内壳按序叠彩、换釉取舍
   ========================================================= */
'use strict';

(function () {
  var DIR = 'assets/img/scene/palette/';
  var SRC_BLANK = 'assets/img/scene/shell_sun_blank.webp';
  var SRC_NOSUN = 'assets/img/scene/shell_sun_nosun.webp';
  // 照灯层只带“太阳本体 + 霞晕”（透明底），叠在玩家自己涂出的三色层上，而不是换一整张成品图
  var SRC_SUN = DIR + 'sunrise.webp';

  /* =========================================================
     一、样式
     ========================================================= */
  var css = ''
    /* ---- 1. 爷爷纸条：书法手写效果 ---- */
    + '@font-face{font-family:"V7MaShan";src:url("assets/fonts/msz-note.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}'
    + '.notepaper{background-image:repeating-linear-gradient(180deg,rgba(23,61,70,.075) 0 1px,rgba(0,0,0,0) 1px 34px),radial-gradient(ellipse at 22% 18%,rgba(255,252,240,.85),rgba(255,252,240,0) 62%),radial-gradient(ellipse at 78% 92%,rgba(120,82,40,.16),rgba(120,82,40,0) 58%),linear-gradient(180deg,#f8f0dc,#e9d7b5);'
    + 'box-shadow:0 20px 44px rgba(0,0,0,.55), inset 0 0 0 1px rgba(120,90,50,.22), inset 0 0 30px rgba(150,110,60,.12);}'
    + '.notepaper::after{content:"灯";position:absolute;right:14px;bottom:12px;width:34px;height:34px;border-radius:5px;'
    + 'display:flex;align-items:center;justify-content:center;font-family:"V7MaShan","STXINGKA","华文行楷","STKaiti",serif;'
    + 'font-size:21px;line-height:1;color:#FBEFDD;letter-spacing:0;text-shadow:0 1px 0 rgba(120,40,26,.55);'
    + 'background:#b3382c;opacity:.9;transform:rotate(-5deg);pointer-events:none;'
    + 'box-shadow:inset 0 0 0 2px rgba(255,236,214,.55), 0 2px 6px rgba(80,30,20,.3);}'
    + '.notepaper::before{content:"";position:absolute;inset:7px;border:1px solid rgba(120,90,50,.16);border-radius:3px;pointer-events:none;}'
    + '.notepaper .np-head{font-family:"V7MaShan","STXINGKA","华文行楷","STKaiti",serif;font-size:14px;letter-spacing:4px;color:#8a5a3a;margin-bottom:8px;opacity:.88;text-shadow:0 0 1px rgba(80,50,30,.25);}'
    + '.notepaper p{font-family:"V7MaShan","STXINGKA","华文行楷","STKaiti",serif;font-size:23px;line-height:1.92;letter-spacing:1.2px;color:#22383c;'
    + 'text-shadow:0 0 1px rgba(20,36,40,.55), 0 1px 0 rgba(255,250,235,.35);-webkit-font-smoothing:antialiased;}'
    + '.notepaper .np-sign{display:block;text-align:right;margin-top:6px;padding-right:46px;font-family:"V7MaShan","STXINGKA","华文行楷","STKaiti",serif;font-size:23px;color:#7a4a2a;letter-spacing:2px;text-shadow:0 0 1px rgba(90,50,26,.5);}'
    + '@media (max-height:740px){.notepaper p{font-size:20px;line-height:1.78}.notepaper .np-sign{font-size:20px}}'
    + '@media (max-height:680px){.notepaper p{font-size:18px;line-height:1.68;letter-spacing:1px}.notepaper{top:27%;padding:12px 14px 10px}.notepaper .np-head{font-size:12px;margin-bottom:5px}.notepaper .np-sign{font-size:18px;margin-top:2px}.notepaper::after{width:26px;height:26px;right:10px;bottom:8px}}'

    /* ---- 2. 内壳画台：叠彩层 ---- */
    + '.i9-frame{position:relative;z-index:1;width:100%;max-width:520px;aspect-ratio:1/1;touch-action:none;user-select:none;-webkit-user-select:none;}'
    /* 内壳页：小翎条给顶部属性浮层让位，避免叠字 */
    + '#scr-inner .xiao-chip{top:calc(104px + env(safe-area-inset-top,0px));z-index:6;}'
    + '.i9-frame img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;border-radius:14px;box-shadow:0 18px 44px rgba(0,0,0,.46),0 0 0 1px rgba(232,194,122,.20);display:block;pointer-events:none;-webkit-user-drag:none;}'
    + '.i9-frame .i9-layer{opacity:0;transition:opacity .5s ease;z-index:2;}'
    + '.i9-frame .i9-layer.on{opacity:1;}'
    + '.i9-frame #i8nosun{z-index:3;opacity:0;transition:opacity .6s ease;}'
    + '.i9-frame #i8sun{z-index:4;opacity:0;transition:opacity 1.1s ease;}'
    + '.i9-frame .i8-dust{z-index:5;}'
    + '.i9-stage{position:relative;width:100%;flex:1 1 auto;display:flex;align-items:center;justify-content:center;min-height:0;padding:6px 10px 30px;touch-action:none;}'
    + '.i9-tip{position:absolute;left:50%;transform:translateX(-50%);bottom:2px;font-size:12px;letter-spacing:2px;color:rgba(255,246,228,.88);white-space:nowrap;text-shadow:0 1px 6px rgba(0,0,0,.55);z-index:7;}'
    + '.i9-tip:empty{display:none;}'
    + '.i9-dab{position:absolute;z-index:6;pointer-events:none;opacity:0;transform:translate(-50%,-50%) scale(.5);transition:opacity .5s ease, transform .5s ease;}'
    + '.i9-dab.on{opacity:1;transform:translate(-50%,-50%) scale(1);}'
    + '.i9-ctrl{display:flex;flex-direction:column;gap:10px;padding:0 18px 18px;}'
    + '.i9-ctrl .i8-pigs{display:flex;gap:14px;justify-content:center;margin:4px 0 26px;padding:0;}'
    + '.i9-ctrl .i8-pig{width:56px;height:56px;border-radius:50%;border:2px solid rgba(255,255,255,.38);position:relative;cursor:pointer;transition:opacity .25s ease, box-shadow .25s ease, transform .15s ease;}'
    + '.i9-ctrl .i8-pig:active{transform:scale(.94);}'
    + '.i9-ctrl .i8-pig span{position:absolute;left:50%;bottom:-21px;transform:translateX(-50%);font-size:11.5px;color:#E8DCC0;white-space:nowrap;letter-spacing:1px;pointer-events:none;}'
    + '.i9-ctrl .i8-pig.on{box-shadow:0 0 0 3px #E8C27A, 0 0 18px rgba(232,194,122,.45);}'
    + '.i9-ctrl .i8-pig.off{opacity:.34;}'
    + '.i9-ctrl .i8-pig.used{opacity:.5;}'
    + '.i9-ctrl .i8-pig.used.on{opacity:1;}'
    + '.i9-ctrl .i8-row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;}'
    + '.i9-ctrl .i9-go{flex:0 0 auto;min-width:160px;min-height:46px;padding:10px 18px;border-radius:12px;border:1px solid rgba(232,194,122,.45);background:rgba(24,46,52,.62);color:#F6EEDC;font-size:14px;letter-spacing:2px;}'
    + '.i9-ctrl .i9-go.on{background:rgba(232,194,122,.92);color:#22343A;border-color:#E8C27A;font-weight:700;box-shadow:0 8px 22px -8px rgba(232,179,91,.8);}'
    + '.i9-ctrl .i9-go[disabled]{opacity:.34;pointer-events:none;}'
    + '.i9-ctrl .i9-hint{text-align:center;font-size:11.5px;letter-spacing:1px;color:rgba(246,238,220,.55);min-height:14px;}'
    + '.i9-ctrl .i8-steps{display:flex;gap:7px;justify-content:center;margin:2px 0 10px;}'
    + '.i9-ctrl .i8-steps i{width:5px;height:5px;border-radius:50%;background:rgba(255,255,255,.22);}'
    + '.i9-ctrl .i8-steps i.on{background:#E8C27A;}'
    + '.i9-ctrl .i8-steps i.done{background:rgba(232,194,122,.45);}'

    /* ---- 3. 换釉按钮：属性增减副标 ---- */
    + '.sw-attr{display:block;font-size:11px;line-height:1.5;letter-spacing:.5px;margin-top:3px;font-weight:400;opacity:.95;white-space:normal;}'
    + '.sw-attr .up{color:#FFE2A8;}.sw-attr .dn{color:#F0B0A0;}'
    + '#swGift .sw-attr{color:#FFF1E4;}'
    + '#swGift .sw-attr .up{color:#FFE9C9;}#swGift .sw-attr .dn{color:#FFD2C2;}'
    + '#swDlg .cta-row{flex-direction:column;gap:10px;}'
    + '#swDlg .cta-row .btn{width:100%;min-height:58px;height:auto;padding:10px 16px;white-space:normal;line-height:1.25;}'
    + '.sw-attrtip{font-size:11.5px;letter-spacing:1px;color:rgba(255,240,214,.72);text-align:center;margin:2px 0 6px;}'
    + '.sw-gain{margin-top:6px;font-size:12.5px;letter-spacing:1px;color:rgba(255,236,200,.9);}';

  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* =========================================================
     二、内壳画台重做
     ========================================================= */
  function stepKey() {
    var I = S.inner;
    if ((I.clean || 0) < 1) return 'clean';
    if ((I.pearl || 0) < 1) return 'pearl';
    if (!I.base) return 'base';
    if (!I.main) return 'main';
    if (!I.light) return 'light';
    if (!I.done) return 'lamp';
    return 'done';
  }

  var STEPS = ['洗净', '打磨', '上色', '封层'];
  var NEED = { base: 'hai', main: 'zhe', light: 'bai' };
  var NEED_CSS = { hai: 'radial-gradient(circle at 35% 30%,#BEE6E4,#2E7B84)', zhe: 'radial-gradient(circle at 35% 30%,#F2C9A8,#C6543B)', bai: 'radial-gradient(circle at 35% 30%,#FFFFFF,#E8DFC8)' };
  // 上釉需要涂到的累计拖拽位移（px）。门槛低，正常来回抹三五下即可；手机/桌面都够用
  var PAINT_NEED = { base: 300, main: 320, light: 300 };
  var CLEAN_NEED = 380, PEARL_NEED = 460;

  /* 没有指令式文案：只写状态与气息 */
  var TIP = {
    clean: '', pearl: '', base: '', main: '', light: '', lamp: '', done: ''
  };
  var ATMOS = {
    clean: '壳上还沾着海气', pearl: '内壁泛着淡淡的珠光', base: '海青铺底，水色先起',
    main: '赭红烧霞，山脊染了暖', light: '贝白提亮，云气浮起来', lamp: '把壳托到灯前', done: ''
  };

  function renderInnerV9h() {
    if (!S.outer.done) return go('rack');
    if (!S.colorMatched) return go('sew');
    if (!S.sewDone) return go('sew');
    if (S.inner.done) return go('giving');
    if (window.V8ShellReady && !window.V8ShellReady('inner')) { $('#scr-inner').innerHTML = ''; return; }
    if (S.inner.clean > 0 && S.inner.clean < 1) S.inner.clean = 0;
    if (S.inner.pearl > 0 && S.inner.pearl < 1) S.inner.pearl = 0;
    // 上色中途进度：不保存“涂了一半”，重新进来就得重涂（与擦/磨一致）
    if (!S.inner.paint || typeof S.inner.paint !== 'object') S.inner.paint = { base: 0, main: 0, light: 0 };
    ['base', 'main', 'light'].forEach(function (k) { if (S.inner[k]) S.inner.paint[k] = 1; else if (S.inner.paint[k] >= 1) S.inner.paint[k] = 0; });

    var step = stepKey();

    $('#scr-inner').innerHTML =
      '<div class="craft" id="iCraft">' +
        '<div class="v8-bg" style="background-image:url(' + SRC_BLANK + ')"></div>' +
        '<div class="ch"><div class="goal" id="iGoal">把日出，留在壳里</div></div>' +
        '<div class="xiao-chip" id="iXiao">小翎：“爸爸说，看见银滩的日出，就知道快到家了。”</div>' +
        '<div class="stagewrap">' +
          '<div class="i9-stage" id="i8stage">' +
            '<div class="i9-frame" id="i8frame">' +
              '<img id="i8blank" src="' + SRC_BLANK + '" alt="空壳" draggable="false">' +
              '<img class="i9-layer" id="i9pearl" src="' + DIR + 'pearl.webp" alt="" draggable="false">' +
              '<img class="i9-layer" id="i9hai" src="' + DIR + 'hai.webp" alt="" draggable="false">' +
              '<img class="i9-layer" id="i9zhe" src="' + DIR + 'zhe.webp" alt="" draggable="false">' +
              '<img class="i9-layer" id="i9bai" src="' + DIR + 'bai.webp" alt="" draggable="false">' +
              '<img id="i8nosun" src="' + SRC_NOSUN + '" alt="" draggable="false" style="opacity:0;transition:opacity .6s ease">' +
              '<img id="i8sun" class="i8-sun" src="' + SRC_SUN + '" alt="" draggable="false" style="opacity:0">' +
              '<div class="i8-dust" id="i8dust" style="opacity:0"></div>' +
              '<i class="i9-dab" id="i9dab"></i>' +
            '</div>' +
            '<div class="i9-tip" id="i8tip"></div>' +
          '</div>' +
        '</div>' +
        '<div class="cft"><div class="i9-ctrl" id="i8ctl"></div></div>' +
      '</div>';

    var stage = document.getElementById('i8stage');
    var frame = document.getElementById('i8frame');
    var nosun = document.getElementById('i8nosun');
    var sunImg = document.getElementById('i8sun');
    var dust = document.getElementById('i8dust');
    var tip = document.getElementById('i8tip');
    var ctl = document.getElementById('i8ctl');
    var dab = document.getElementById('i9dab');
    var L = { pearl: document.getElementById('i9pearl'), hai: document.getElementById('i9hai'), zhe: document.getElementById('i9zhe'), bai: document.getElementById('i9bai') };
    var stp = step;

    /* ---- 层显示：按步骤/进度逐层浮现 ---- */
    function syncLayers(v) {
      var I = S.inner;
      if (I.pearl >= 1) L.pearl.classList.add('on');
      if (I.base) L.hai.classList.add('on');
      if (I.main) L.zhe.classList.add('on');
      if (I.light) L.bai.classList.add('on');
      // 照灯时统一铺满，过渡到“光下成画”
      if (stp === 'done' || I.done) { L.pearl.classList.add('on'); L.hai.classList.add('on'); L.zhe.classList.add('on'); L.bai.classList.add('on'); }
    }
    function targetP() {
      if (S.inner.done) return 1;
      if (S.inner.light) return 0.80;
      if (S.inner.main) return 0.62;
      if (S.inner.base) return 0.45;
      if ((S.inner.pearl || 0) >= 1) return 0.28;
      if ((S.inner.clean || 0) >= 1) return 0.12;
      return 0;
    }
    /* #i8nosun 保留为“叠满后的底图钩子”：只在三色齐后才悄悄托底，平时不显成品 */
    function applyP(v) {
      var p = (v == null) ? targetP() : v;
      // 三色未齐时不显示成品图（视觉全靠叠层），三色齐后托一层做质感收口
      var show = (S.inner.base && S.inner.main && S.inner.light) ? p : Math.min(p, 0.0);
      nosun.style.opacity = String(show);
    }
    function applySun() { if (S.inner.done) { sunImg.style.opacity = '1'; } }

    function dots() {
      var idx = ({ clean: 0, pearl: 1, base: 2, main: 2, light: 2, lamp: 3, done: 3 })[stp];
      return '<div class="i8-steps">' + STEPS.map(function (s, i) {
        return '<i class="' + (i < idx ? 'done' : i === idx ? 'on' : '') + '"></i>';
      }).join('') + '</div>';
    }

    function buildCtl() {
      stp = stepKey();
      var h = dots();
      var hintLine = '';
      if (stp === 'clean') {
        dust.style.opacity = '0.90';
        tip.textContent = '';
        h += '<div class="i9-hint" id="i9hint">指腹按住壳面，把残肉与沙粒带走</div>';
      } else if (stp === 'pearl') {
        dust.style.opacity = '0';
        tip.textContent = '';
        h += '<div class="i9-hint" id="i9hint">指腹打圈，把内壁的珠光揉出来</div>';
      } else if (stp === 'base' || stp === 'main' || stp === 'light') {
        dust.style.opacity = '0';
        tip.textContent = '';
        var need = NEED[stp];
        h += '<div class="i8-pigs" id="i8pigs">' +
          '<button class="i8-pig" data-c="hai" type="button" aria-label="海青" style="background:' + NEED_CSS.hai + '"><span>海青</span></button>' +
          '<button class="i8-pig" data-c="zhe" type="button" aria-label="赭红" style="background:' + NEED_CSS.zhe + '"><span>赭红</span></button>' +
          '<button class="i8-pig" data-c="bai" type="button" aria-label="贝白" style="background:' + NEED_CSS.bai + '"><span>贝白</span></button>' +
          '</div>';
        hintLine = '蘸一点釉，在壳面上轻轻抹开';
        h += '<div class="i9-hint" id="i9hint">' + hintLine + '</div>';
      } else if (stp === 'lamp') {
        h += '<div class="i8-row"><button class="i9-go on" type="button" id="i8lamp">封层固色，托到灯前</button></div>';
        tip.textContent = '';
      } else {
        h += '<div class="i8-row"><button class="i9-go on" type="button" id="i8done">收下这枚壳画</button></div>';
      }
      ctl.innerHTML = h;

      if (stp === 'base' || stp === 'main' || stp === 'light') {
        var need = NEED[stp];
        Array.prototype.forEach.call(ctl.querySelectorAll('.i8-pig'), function (b) {
          var c = b.getAttribute('data-c');
          if (c === need) b.classList.add('on'); else b.classList.add('off');
          if ((c === 'hai' && S.inner.base) || (c === 'zhe' && S.inner.main) || (c === 'bai' && S.inner.light)) b.classList.add('used');
          b.addEventListener('click', function (ev) {
            ev.stopPropagation();
            if (c !== need) { Snd.soft && Snd.soft(); flashHint('这遍的颜色，还轮不到它'); return; }
            Snd.tap && Snd.tap();
            setDab(c);
            // 蘸了釉：更新提示，等玩家在壳面上抹开
            var hEl = document.getElementById('i9hint');
            if (hEl) hEl.textContent = '釉蘸好了，在壳上' + (stp === 'base' ? '铺开一片水色' : stp === 'main' ? '抹开一道霞' : '点出一点亮');
            var cur = (S.inner.paint && S.inner.paint[stp]) || 0;
            paint.active = true;
            paint.key = stp; paint.c = c; paint.acc = 0; paint.start = cur;
          });
        });
      }
      var lamp = document.getElementById('i8lamp');
      if (lamp) lamp.addEventListener('click', function () {
        if (lamp.dataset.busy === '1') return;
        lamp.dataset.busy = '1';
        Snd.paper && Snd.paper();
        stp = 'done';
        L.pearl.classList.add('on'); L.hai.classList.add('on'); L.zhe.classList.add('on'); L.bai.classList.add('on');
        nosun.style.transition = 'opacity 1s ease';
        nosun.style.opacity = '1';
        setTimeout(function () {
          sunImg.style.opacity = '1';
          Snd.unlock && Snd.unlock();
        }, 480);
        tip.textContent = '';
        setTimeout(function () {
          S.inner.done = true; save(); go('giving');
        }, 1900);
      });
      var done = document.getElementById('i8done');
      if (done) done.addEventListener('click', function () {
        if (window.V8ShellUse && !window.V8ShellUse('inner')) { if (window.V8ShellReady) window.V8ShellReady('inner'); return; }
        S.inner.done = true; save();
        if (S.shells) toast && toast('内壳成样 · 用去一枚壳，内壳还能画 ' + (S.shells.smooth + S.shells.tide + S.shells.spare) + ' 次', 1500);
        go('giving');
      });
    }

    /* ---- 小提示（不写“点某某”，只描述状态） ---- */
    var hintTimer = null;
    function flashHint(txt) {
      var hEl = document.getElementById('i9hint');
      if (!hEl) return;
      if (!hEl.dataset.base) hEl.dataset.base = hEl.textContent;
      hEl.textContent = txt;
      clearTimeout(hintTimer);
      hintTimer = setTimeout(function () { if (hEl.isConnected) hEl.textContent = hEl.dataset.base; }, 1500);
    }
    function setDab(c) {
      if (!dab) return;
      dab.style.background = NEED_CSS[c] || '#fff';
      dab.style.width = '58px'; dab.style.height = '58px'; dab.style.borderRadius = '50%';
      dab.style.boxShadow = '0 0 0 2px rgba(255,255,255,.45), 0 6px 18px rgba(0,0,0,.35)';
      dab.classList.remove('on');
      void dab.offsetWidth;
      dab.classList.add('on');
    }

    /* ---- 拖动：擦 / 磨 / 上釉，共用一套指针逻辑 ---- */
    var drag = { on: false, x: 0, y: 0, acc: 0 };
    var paint = { active: false, key: null, c: null, acc: 0, start: 0 };

    function stagePoint(e) {
      var r = frame.getBoundingClientRect();
      return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
    }

    stage.addEventListener('pointerdown', function (e) {
      if (stp !== 'clean' && stp !== 'pearl' && stp !== 'base' && stp !== 'main' && stp !== 'light') return;
      if (stp === 'base' || stp === 'main' || stp === 'light') {
        // 上釉必须先“蘸釉”（pv 由色碟 click 置位）；没蘸就抹 = 干蹭，不给进度
        if (!paint.active || paint.key !== stp) { return; }
      }
      drag.on = true; drag.x = e.clientX; drag.y = e.clientY; drag.acc = 0;
      if (dab) { try { var p0 = stagePoint(e); dab.style.left = (p0.x * 100) + '%'; dab.style.top = (p0.y * 100) + '%'; } catch (err) { } }
      try { stage.setPointerCapture && stage.setPointerCapture(e.pointerId); } catch (err) { }
      e.preventDefault();
    });
    stage.addEventListener('pointermove', function (e) {
      if (!drag.on) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag.x = e.clientX; drag.y = e.clientY;
      drag.acc += Math.abs(dx) + Math.abs(dy);
      if (stp === 'clean') {
        var p = Math.min(1, drag.acc / CLEAN_NEED);
        dust.style.opacity = String(0.90 * (1 - p));
        if (p >= 1) { drag.on = false; S.inner.clean = 1; save(); stp = stepKey(); dust.style.opacity = '0'; syncLayers(); buildCtl(); }
      } else if (stp === 'pearl') {
        var q = Math.min(1, drag.acc / PEARL_NEED);
        S.inner.pearl = q;
        L.pearl.style.opacity = String(Math.min(1, 0.15 + q * 0.85));
        L.pearl.classList.add('on');
        if (q >= 1) { drag.on = false; S.inner.pearl = 1; L.pearl.style.opacity = ''; save(); stp = stepKey(); syncLayers(); applyP(); buildCtl(); }
      } else if ((stp === 'base' || stp === 'main' || stp === 'light') && paint.active && paint.key === stp) {
        var needLen = PAINT_NEED[stp];
        if (paint.start >= 1) return;
        paint.acc = Math.min(needLen, paint.acc + Math.abs(dx) + Math.abs(dy));
        var prog = Math.min(1, paint.acc / needLen);
        S.inner.paint[stp] = prog;
        // 涂抹进度直接驱动该层浓淡（从无到有，有“抹开”的手感）
        var layerEl = L[NEED[stp]];
        layerEl.classList.add('on');
        layerEl.style.opacity = String(0.12 + prog * 0.88);
        if (prog >= 1) {
          layerEl.style.opacity = '';
          if (stp === 'base') S.inner.base = true;
          if (stp === 'main') S.inner.main = true;
          if (stp === 'light') S.inner.light = true;
          S.inner.paint[stp] = 1;
          paint.active = false;
          if (dab) dab.classList.remove('on');
          save();
          stp = stepKey();
          syncLayers();
          applyP();
          buildCtl();
        }
      }
    });
    function endDrag() { drag.on = false; }
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);
    stage.addEventListener('pointerleave', endDrag);

    syncLayers();
    // 中途回来：若某层已涂一半，恢复其“半透明进度”
    ['base', 'main', 'light'].forEach(function (k) {
      if (!S.inner[k] && S.inner.paint && S.inner.paint[k] > 0 && S.inner.paint[k] < 1) {
        var el = L[NEED[k]]; if (el) { el.classList.add('on'); el.style.opacity = String(0.12 + S.inner.paint[k] * 0.88); }
      }
    });
    applyP();
    applySun();
    buildCtl();

    // 进入时给一句气息提示（不指向具体按钮）
    if (ATMOS[stp]) {
      tip.textContent = '';
      var h0 = document.getElementById('i9hint');
      if (h0 && stp === 'clean') h0.textContent = ATMOS.clean;
      if (h0 && stp === 'pearl') h0.textContent = ATMOS.pearl;
    }
  }

  renderInner = renderInnerV9h;
  window.V9InnerVersion = 'v9h';

  /* =========================================================
     三、换釉：送不送小样，三条路都标属性增减
     注意：不能重写 .cta-row 的 innerHTML（v9b 的 wireGiftNote 每 400ms 幂等检查），
     只给现有按钮追加 <small class="sw-attr">，并幂等补标。
     ========================================================= */
  var SEW_ATTR = {
    swGift: '心气 +1　人情 +1　眼力 −1',
    swKeep: '眼力 +1　人情 −1',
    swNote: '人情 +2　心气 +1　眼力 −1'
  };
  var SEW_ATTR_HTML = {
    swGift: '<span class="up">心气 +1 · 人情 +1</span>　<span class="dn">眼力 −1</span>',
    swKeep: '<span class="up">眼力 +1</span>　<span class="dn">人情 −1</span>',
    swNote: '<span class="up">人情 +2 · 心气 +1</span>　<span class="dn">眼力 −1</span>'
  };

  function tagBtn(id) {
    var b = document.getElementById(id);
    if (!b) return;
    if (b.querySelector('.sw-attr')) return;
    var s = document.createElement('small');
    s.className = 'sw-attr';
    s.innerHTML = SEW_ATTR_HTML[id] || '';
    s.setAttribute('aria-hidden', 'true');
    b.appendChild(s);
    b.setAttribute('title', SEW_ATTR[id] || '');
  }
  function tagSew() {
    var row = document.querySelector('#swDlg .cta-row');
    if (!row) return;
    if (!row.querySelector('#swNote')) return;
    ['swGift', 'swKeep', 'swNote'].forEach(tagBtn);
    /* 删除“怎么选，都会记下你偏的那一门”的循环提示（只清不插） */
    var tips = document.querySelectorAll('.sw-attrtip');
    for (var ti = 0; ti < tips.length; ti++) {
      if (tips[ti].parentNode) tips[ti].parentNode.removeChild(tips[ti]);
    }
  }
  setInterval(tagSew, 380);

  /* 结果对白补一行“得失回响”：三条路各自对应，写在绣娘话后 */
  function afterSewLine() {
    var box = document.querySelector('#swDlg .dlg-box');
    if (!box) return;
    if (box.querySelector('.sw-gain')) return;
    if (!box.querySelector('#swToInner') && !document.getElementById('swToInner')) {
      // 结果态才有 #swToInner（在 foot 里），对白两行式
    }
    var txt = '';
    if (S.sample === 'gifted') {
      if ((S.v9 && S.v9.notes || []).indexOf('换釉：绣娘配色口诀') >= 0) txt = '这一选：人情 +2 · 心气 +1 · 眼力 −1';
      else txt = '这一选：心气 +1 · 人情 +1 · 眼力 −1';
    } else if (S.sample === 'held') txt = '这一选：眼力 +1 · 人情 −1';
    if (!txt) return;
    var d = document.createElement('div');
    d.className = 'sw-gain';
    d.textContent = txt;
    box.appendChild(d);
  }
  setInterval(function () {
    var foot = document.getElementById('swToInner');
    if (!foot) return;
    afterSewLine();
  }, 420);

  window.V9SewAttr = SEW_ATTR_HTML;

  /* =========================================================
     四、纸条：确保字体已加载时给 #stNote 加一点“墨未干”的墨痕感
     （纯样式已足够；这里只在可见时轻触一下，不改文本、不改结构）
     ========================================================= */
  function softenNote() {
    var n = document.getElementById('stNote');
    if (!n || n.hidden || n.dataset.v9h === '1') return;
    n.dataset.v9h = '1';
    if (document.fonts && document.fonts.load) { try { document.fonts.load('23px V7MaShan', '爷爷的纸条日出壳'); } catch (e) { } }
  }
  setInterval(softenNote, 300);
})();
