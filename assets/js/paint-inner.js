/* =========================================================
   paint-inner.js — 内壳画台：以成品蛎画为底，画完太阳浮现
   ========================================================= */
'use strict';

(function () {
  var css = ''
    + '.i8-frame{position:relative;z-index:1;width:100%;max-width:520px;aspect-ratio:1/1;}'
    + '.i8-frame img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;border-radius:14px;'
    + 'box-shadow:0 18px 44px rgba(0,0,0,.46),0 0 0 1px rgba(232,194,122,.20);display:block;}'
    + '.i8-sun{transition:opacity 1.1s ease;}'
    + '.i8-dust{position:absolute;inset:0;border-radius:14px;pointer-events:none;'
    + 'background:radial-gradient(ellipse 40% 38% at 50% 50%,rgba(210,210,210,.95),rgba(196,196,196,.55) 62%,rgba(190,190,190,0) 76%);'
    + 'mix-blend-mode:screen;transition:opacity .18s linear;}'
    + '.i8-pigs{display:flex;gap:14px;justify-content:center;margin:6px 0 2px;}'
    + '.i8-pig{width:54px;height:54px;border-radius:50%;border:2px solid rgba(255,255,255,.35);position:relative;}'
    + '.i8-pig span{position:absolute;left:50%;bottom:-20px;transform:translateX(-50%);font-size:11px;color:#E8DCC0;white-space:nowrap;}'
    + '.i8-pig.on{box-shadow:0 0 0 3px #E8C27A;}'
    + '.i8-pig.used{opacity:.45;}'
    + '.i8-pigs{margin-bottom:26px;}';

  var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);

  var SRC_NOSUN = 'assets/img/scene/shell_sun_nosun.webp';
  var SRC_SUN = 'assets/img/scene/shell_sun.webp';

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

  function renderInnerV8() {
    if (!S.outer.done) return go('rack');
    if (!S.colorMatched) return go('sew');
    if (!S.sewDone) return go('sew');
    if (S.inner.done) return go('giving');
    /* 壳库存校验：内壳要一枚润壳（或海青潮线壳、备用坯料），没有就不进画台 */
    if (window.V8ShellReady && !window.V8ShellReady('inner')) { $('#scr-inner').innerHTML = ''; return; }
    if (S.inner.clean > 0 && S.inner.clean < 1) S.inner.clean = 0;
    if (S.inner.pearl > 0 && S.inner.pearl < 1) S.inner.pearl = 0;

    var step = stepKey();
    var SRC_BLANK = 'assets/img/scene/shell_sun_blank.webp';

    $('#scr-inner').innerHTML =
      '<div class="craft" id="iCraft">' +
        '<div class="v8-bg" style="background-image:url(' + SRC_BLANK + ')"></div>' +
        '<div class="ch"><div class="goal" id="iGoal">把日出，留在壳里</div></div>' +
        '<div class="xiao-chip" id="iXiao">小翎：“爸爸说，看见银滩的日出，就知道快到家了。”</div>' +
        '<div class="stagewrap">' +
          '<div class="v8-stage" id="i8stage">' +
            '<div class="i8-frame" id="i8frame">' +
              '<img id="i8blank" src="' + SRC_BLANK + '" alt="空壳" draggable="false">' +
              '<img id="i8nosun" src="' + SRC_NOSUN + '" alt="" draggable="false" style="opacity:0;transition:opacity .6s ease">' +
              '<img id="i8sun" class="i8-sun" src="' + SRC_SUN + '" alt="" draggable="false" style="opacity:0">' +
              '<div class="i8-dust" id="i8dust" style="opacity:0"></div>' +
            '</div>' +
            '<div class="v8-tip" id="i8tip">按住画面，擦去灰</div>' +
          '</div>' +
        '</div>' +
        '<div class="cft"><div class="v8-ctl" id="i8ctl"></div></div>' +
      '</div>';

    var stage = document.getElementById('i8stage');
    var nosun = document.getElementById('i8nosun');
    var sunImg = document.getElementById('i8sun');
    var dust = document.getElementById('i8dust');
    var tip = document.getElementById('i8tip');
    var ctl = document.getElementById('i8ctl');

    var steps = ['洗净', '打磨', '上色', '封层'];

    function targetP() {
      if (S.inner.done) return 1;
      if (S.inner.light) return 0.80;
      if (S.inner.main) return 0.62;
      if (S.inner.base) return 0.45;
      if ((S.inner.pearl || 0) >= 1) return 0.28;
      if ((S.inner.clean || 0) >= 1) return 0.12;
      return 0;
    }
    function applyP(v) {
      var p = (v == null) ? targetP() : v;
      nosun.style.opacity = String(p);
      sunImg.style.filter = 'none';
      nosun.style.filter = 'none';
    }
    function applySun() { if (S.inner.done) sunImg.style.opacity = '1'; }

    function dots() {
      var idx = ({ clean: 0, pearl: 1, base: 2, main: 2, light: 2, lamp: 3, done: 3 })[step];
      return '<div class="v8-steps">' + steps.map(function (s, i) {
        return '<i class="' + (i < idx ? 'done' : i === idx ? 'on' : '') + '"></i>';
      }).join('') + '</div>';
    }

    function buildCtl() {
      var h = dots();
      if (step === 'clean') {
        dust.style.opacity = '0.90';
        tip.textContent = '按住擦洗，去掉残肉与泥沙';
      } else if (step === 'pearl') {
        tip.textContent = '按住打圈，磨出珠光';
        applyP(0.12);
      } else if (step === 'base' || step === 'main' || step === 'light') {
        h += '<div class="i8-pigs" id="i8pigs">' +
          '<button class="i8-pig" data-c="hai" type="button" style="background:radial-gradient(circle at 35% 30%,#BEE6E4,#2E7B84)"><span>海青</span></button>' +
          '<button class="i8-pig" data-c="zhe" type="button" style="background:radial-gradient(circle at 35% 30%,#F2C9A8,#C6543B)"><span>赭红</span></button>' +
          '<button class="i8-pig" data-c="bai" type="button" style="background:radial-gradient(circle at 35% 30%,#FFFFFF,#E8DFC8)"><span>贝白</span></button>' +
          '</div>';
        tip.textContent = step === 'base' ? '点海青，铺底' : step === 'main' ? '点赭红，染霞' : '点贝白，提亮';
      } else if (step === 'lamp') {
        h += '<div class="v8-row"><button class="v8-opt on" type="button" id="i8lamp">封层固色，托到灯前</button></div>';
        tip.textContent = '';
      } else {
        h += '<div class="v8-row"><button class="v8-opt on" type="button" id="i8done">收下这枚壳画</button></div>';
      }
      ctl.innerHTML = h;

      if (step === 'base' || step === 'main' || step === 'light') {
        var need = ({ base: 'hai', main: 'zhe', light: 'bai' })[step];
        Array.prototype.forEach.call(ctl.querySelectorAll('.i8-pig'), function (b) {
          var c = b.getAttribute('data-c');
          if (c === need) b.classList.add('on');
          if ((c === 'hai' && S.inner.base) || (c === 'zhe' && S.inner.main) || (c === 'bai' && S.inner.light)) b.classList.add('used');
          b.addEventListener('click', function () {
            if (c !== need) { Snd.soft && Snd.soft(); return; }
            Snd.tap();
            if (step === 'base') S.inner.base = true;
            if (step === 'main') S.inner.main = true;
            if (step === 'light') S.inner.light = true;
            save();
            step = stepKey();
            applyP();
            buildCtl();
          });
        });
      }
      var lamp = document.getElementById('i8lamp');
      if (lamp) lamp.addEventListener('click', function () {
        Snd.paper && Snd.paper();
        nosun.style.transition = 'opacity 1s ease';
        nosun.style.opacity = '1';
        setTimeout(function () {
          sunImg.style.opacity = '1';
          Snd.unlock && Snd.unlock && Snd.unlock();
        }, 520);
        step = 'done';
        tip.textContent = '';
        setTimeout(function () {
          S.inner.done = true; save(); go('giving');
        }, 1900);
      });
      var done = document.getElementById('i8done');
      if (done) done.addEventListener('click', function () {
        /* 确认收下这枚壳画时才扣内壳一枚；前面的擦洗、打磨、上色都不扣，库存不会为负 */
        if (window.V8ShellUse && !window.V8ShellUse('inner')) { if (window.V8ShellReady) window.V8ShellReady('inner'); return; }
        S.inner.done = true; save();
        if (S.shells) toast && toast('内壳成样 · 用去一枚壳，内壳还能画 ' + (S.shells.smooth + S.shells.tide + S.shells.spare) + ' 次', 1500);
        go('giving');
      });
    }

    var dragging = false, acc = 0, lastX = 0, lastY = 0;
    stage.addEventListener('pointerdown', function (e) {
      if (step !== 'clean' && step !== 'pearl') return;
      dragging = true; lastX = e.clientX; lastY = e.clientY; acc = 0;
      e.preventDefault();
    });
    stage.addEventListener('pointermove', function (e) {
      if (!dragging || (step !== 'clean' && step !== 'pearl')) return;
      var dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      acc += Math.abs(dx) + Math.abs(dy);
      if (step === 'clean') {
        var p = Math.min(1, acc / 380);
        dust.style.opacity = String(0.90 * (1 - p));
        if (p >= 1) { dragging = false; S.inner.clean = 1; save(); step = stepKey(); dust.style.opacity = '0'; applyP(); buildCtl(); }
      } else {
        var q = Math.min(1, acc / 460);
        S.inner.pearl = q;
        applyP(0.12 + q * 0.16);
        if (q >= 1) { dragging = false; S.inner.pearl = 1; save(); step = stepKey(); applyP(); buildCtl(); }
      }
    });
    function endDrag() { dragging = false; }
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);
    stage.addEventListener('pointerleave', endDrag);

    applyP();
    applySun();
    buildCtl();
  }

renderInner = renderInnerV8;
})();
