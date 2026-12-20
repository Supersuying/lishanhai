/* =========================================================
   stamina.js — 赶海体力：进入消耗、按时恢复、陈设加成、灯油应急
   ========================================================= */
'use strict';

(function () {

  if (!window.V9Attr) return;
  var V9 = window.V9Attr;
  var MAX = 3;
  var REST_MS = 3600000;      /* 自然恢复：每小时 +1（上限 3） */

  function v9() { return V9.v9(); }
  function clamp() { return Math.max(0, Math.min(MAX, Math.floor(Number(arguments[0]) || 0))); }
  function stamina() {
    var v = v9();
    if (typeof v.stamina !== 'number' || isNaN(v.stamina)) v.stamina = MAX;
    v.stamina = clamp(v.stamina);
    return v.stamina;
  }
  function guestDone(k) {
    if (typeof S === 'undefined' || !S) return false;
    var seen = !!(S.met && S.met.seen && S.met.seen[k]);
    if (k === 'ep1') return !!((S.ep1 && S.ep1.completed) || seen);
    if (S[k] && (S[k].completed || S[k].done)) return true;
    try {
      var vv = (window.V9Attr && window.V9Attr.v9) ? window.V9Attr.v9() : null;
      if (vv && vv.int && vv.int[k] && (vv.int[k].completed || vv.int[k].done || vv.int[k].seen)) return true;
    } catch (e) { }
    return seen;
  }
  function unlocked() {
    if (typeof S === 'undefined' || !S) return false;
    var ep1ok = guestDone('ep1');
    var ep5ok = guestDone('ep5');
    var mainOk = !!(S.interludeDone || S.rackDone || S.sewDone
      || (S.outer && S.outer.done) || (S.inner && S.inner.done) || (S.ep1 && S.ep1.completed));
    var ok = (ep1ok && ep5ok) || (mainOk && (ep1ok || ep5ok)) || (mainOk && ep1ok);
    if (ok && S.tideGatherUnlocked !== true) { S.tideGatherUnlocked = true; try { save(); } catch (e) { } }
    return ok;
  }

  /* ---------- 样式 ---------- */
  var css = ''
    + '.v9e-st{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;'
    + 'background:rgba(232,194,122,.16);border:1px solid rgba(232,194,122,.45);color:#F3E6C8;'
    + 'font-size:10.5px;letter-spacing:.5px;line-height:1.5;white-space:nowrap;}'
    + '.v9e-st b{color:#F4D28C;font-size:12px;font-weight:700;}'
    + '.v9e-st.empty{background:rgba(176,58,48,.22);border-color:rgba(217,136,122,.6);color:#F0C7BC;}'
    + '.v9e-st.empty b{color:#F0A79A;}'
    + '.v9e-st small{font-size:9.5px;color:#BFD8CF;letter-spacing:0;}'
    + '.td-shopbar .v9e-st{flex:0 0 auto;}'
    + '.td-invline .v9e-st{flex:0 0 auto;}'
    + '.td-shopbar button.empty{filter:grayscale(.65) brightness(.9);opacity:.72;font-weight:400;}'
    + '.v9e-box .v9e-row{display:flex;align-items:center;gap:6px;margin:0 0 8px;font-size:12px;color:#4A4238;}'
    + '.v9e-box .v9e-dot{width:22px;height:8px;border-radius:4px;background:rgba(46,42,34,.14);overflow:hidden;flex:0 0 auto;}'
    + '.v9e-box .v9e-dot i{display:block;height:100%;background:linear-gradient(90deg,#2C4A44,#5E8C80);border-radius:4px;}'
    + '.v9e-box .v9e-tip{font-size:11px;line-height:1.65;color:#7A6C54;margin:0 0 6px;}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- 渲染：店铺入口 + 拾壳页 ---------- */
  function chipHTML() {
    var s = stamina();
    if (s <= 0) return '<span class="v9e-st empty" id="v9eStChip">赶海体力 <b>0/3</b><small>歇口气</small></span>';
    var extra = '';
    var v = v9();
    if (s < MAX && v.staminaReady) {
      var leftMs = Math.max(0, v.staminaReady - Date.now());
      if (leftMs > 0) {
        var mins = Math.ceil(leftMs / 60000);
        extra = '<small>' + (mins >= 60 ? (Math.round(mins / 6) / 10) + ' 小时后回1' : mins + ' 分钟后回1') + '</small>';
      }
    }
    return '<span class="v9e-st" id="v9eStChip">赶海体力 <b>' + s + '/3</b>' + extra + '</span>';
  }
  function decorate() {
    if (typeof S === 'undefined' || !S) return;
    /* 店铺壳条 */
    var bar = document.querySelector('#scr-shop .td-shopbar');
    if (bar && bar.querySelector('.td-inv')) {
      var old = bar.querySelector('.v9e-st');
      if (old) old.outerHTML = chipHTML();
      else {
        var sp = document.createElement('span');
        sp.innerHTML = chipHTML();
        var chip = sp.firstChild;
        var tideBtn = bar.querySelector('#v10Tide');
        bar.insertBefore(chip, tideBtn || bar.querySelector('button'));
      }
      var tb = bar.querySelector('#v10Tide');
      if (tb && unlocked()) {
        var zero = stamina() <= 0;
        tb.classList.toggle('empty', zero);
        var txt = zero ? '退潮拾壳 · 歇口气' : '退潮拾壳';
        if (tb.textContent !== txt) tb.textContent = txt;
        tb.setAttribute('aria-disabled', zero ? 'true' : 'false');
      }
    }
    /* 拾壳页顶部壳条 */
    var inv = document.querySelector('#scr-tide .td-invline');
    if (inv) {
      var old2 = inv.querySelector('.v9e-st');
      if (old2) old2.outerHTML = chipHTML();
      else {
        var sp2 = document.createElement('span');
        sp2.innerHTML = chipHTML();
        inv.appendChild(sp2.firstChild);
      }
    }
  }

  /* ---------- 恢复：回铺歇脚（每 20 秒回 1 点） ---------- */
  var restTimer = null;
  function stopRest() { if (restTimer) { clearInterval(restTimer); restTimer = null; } }
  function startRest() {
    if (restTimer) return;
    restTimer = setInterval(function () {
      if (typeof S === 'undefined' || !S || S.stage !== 'shop') { stopRest(); return; }
      var v = v9();
      if (stamina() >= MAX) { decorate(); return; }
      if (!v.staminaReady) { v.staminaReady = Date.now() + REST_MS; save(); return; }
      if (Date.now() >= v.staminaReady) {
        v.stamina = clamp(stamina() + 1);
        v.staminaReady = (stamina() >= MAX) ? 0 : Date.now() + REST_MS;
        save(); decorate();
        V9.hint('过了一个钟头 · 赶海体力 +1（' + v.stamina + '/3）');
      } else {
        decorate();
      }
    }, 1000);
  }
  /* 陈设回铺恢复：暖茶 / 海风铃 / 潮汐日历 类，每件每局一次 +1 */
  var DECOR_RESTORE = { tea: 1, warmtea: 1, teapot: 1, windchime: 1, lamp: 1, calendar: 1 };
  function decorRestore() {
    var v = v9();
    if (!v.staminaDecorUsed || typeof v.staminaDecorUsed !== 'object') v.staminaDecorUsed = {};
    var decor = v.decor || {};
    var n = 0;
    Object.keys(DECOR_RESTORE).forEach(function (k) {
      if (decor[k] === 'placed' && !v.staminaDecorUsed[k]) {
        v.staminaDecorUsed[k] = true;
        n += DECOR_RESTORE[k];
      }
    });
    return n;
  }

  function onShop() {
    var v = v9();
    if (v.staminaOut) {
      v.staminaOut = false;
      /* 阶段 12：拾壳结算不回补体力，保持本次消耗，让玩家看到变化；
         之后每小时自然回 1 点（上限 3）。陈设只给“每件每局一次”的额外回补。 */
      if (stamina() < MAX && !v.staminaReady) v.staminaReady = Date.now() + REST_MS;
      var bonus = decorRestore();
      if (bonus > 0) V9.hint('回铺 · 陈设添了暖意 · 赶海体力 +' + bonus + '（' + stamina() + '/3）');
      save();
    }
    if (stamina() < MAX && S && S.stage === 'shop') startRest();
    decorate();
  }

  /* ---------- 加减 ---------- */
  function add(n, msg) {
    var v = v9();
    var before = stamina();
    v.stamina = clamp(before + (Number(n) || 0));
    var d = v.stamina - before;
    save();
    if (d !== 0 && msg !== false) V9.hint(msg || ('赶海体力 ' + (d > 0 ? '+' : '−') + Math.abs(d) + '（' + v.stamina + '/3）'));
    decorate();
    return d;
  }

  /* ---------- 体力为 0 的提示面板 ---------- */
  function gate() {
    closeModal && closeModal();
    var v = v9();
    var oil = v.oil | 0;
    var m = document.createElement('div');
    m.className = 'v9d-mask v9e-box'; m.id = 'v9eGate';
    m.innerHTML =
      '<div class="v9d-box">' +
        '<h3>赶海体力用完了</h3>' +
        '<div class="v9e-row"><span class="v9e-dot"><i style="width:0%"></i></span><span>赶海体力 <b>0/3</b> · 潮气还没顺过来</span></div>' +
        '<p class="v9e-tip">先别急着下水。把灯挑亮一点，在铺里歇口气，体力会慢慢回来。</p>' +
        '<p class="v9e-tip">恢复方式：① 每隔一小时自动回 1 点（上限 3）；② 完成一位客人的故事，回 1 点；③ 铺里摆放暖茶、海风铃、潮汐日历，回铺额外回 1 点（每件每局一次）；④ 实在想下水，可用 1 份灯油应急补 1 点（每局限 1 次）。</p>' +
        ((oil > 0 && !v.oilUsed)
          ? '<button type="button" class="pri" id="v9eOil">用 1 份灯油应急补 1 点（灯油 ' + oil + ' 份 · 每局限 1 次）</button>'
          : '<button type="button" class="pri" disabled>灯油应急这一局用过了 · 先回铺里歇口气</button>') +
        '<button type="button" class="alt" id="v9eWait">回铺里歇口气</button>' +
      '</div>';
    document.body.appendChild(m);
    var ob = m.querySelector('#v9eOil');
    if (ob) ob.addEventListener('click', function () {
      if (v9().oilUsed) { V9.hint('这一局灯油应急用过了，回铺里歇口气吧'); return; }
      if ((v9().oil | 0) <= 0) { V9.hint('灯油不足，可找小翎续一勺，或回铺歇息恢复'); return; }
      v9().oilUsed = true;
      v9().oil--; save();
      m.remove();
      V9.hint('灯油 −1 · 应急补了 1 点赶海体力，这一趟慢慢走');
      enterTide(true);
    });
    m.querySelector('#v9eWait').addEventListener('click', function () {
      m.remove();
      if (S && S.stage !== 'shop') { try { go('shop'); } catch (e) {} }
      decorate();
    });
  }

  /* ---------- 进入退潮拾壳 ---------- */
  function enterTide(waived) {
    var v = v9();
    if (waived) {
      /* 灯油应急：先补 1 点体力，这一趟就当是这 1 点撑下来的，不再额外扣 */
      v.stamina = clamp(stamina() + 1);
    } else {
      v.stamina = clamp(stamina() - 1);
      V9.hint('赶海体力 −1（' + v.stamina + '/3）· 潮退得正好');
    }
    v.staminaOut = true;
    if (stamina() < MAX && !v.staminaReady) v.staminaReady = Date.now() + REST_MS;
    save();
    stopRest();
    var r = _go.call(null, 'tide');
    setTimeout(decorate, 60);
    setTimeout(decorate, 280);
    return r;
  }

  var _go = go;
  go = function (id) {
    var entering = (id === 'tide') && !(typeof S !== 'undefined' && S && S.stage === 'tide');
    if (entering && unlocked()) {
      if (stamina() <= 0) { gate(); return; }
      return enterTide(false);
    }
    var r = _go.apply(this, arguments);
    if (id === 'shop') { setTimeout(onShop, 120); setTimeout(decorate, 400); }
    if (id === 'tide') { setTimeout(decorate, 80); setTimeout(decorate, 300); }
    return r;
  };

  /* 店铺重绘后补挂体力标 */
  var _rs = window.renderShop;
  if (typeof _rs === 'function') {
    window.renderShop = function () {
      var r = _rs.apply(this, arguments);
      setTimeout(decorate, 90);
      return r;
    };
  }

  /* 客人讲完故事（点“回到铺子/听故事”）→ 回 1 点 */
  document.addEventListener('click', function (e) {
    var g = e.target.closest && e.target.closest('#gmGo');
    if (!g) return;
    var v = v9();
    if (stamina() < MAX) {
      v.stamina = clamp(stamina() + 1);
      v.staminaReady = 0;
      save();
      V9.hint('听完了故事，心里松快 · 赶海体力 +1（' + v.stamina + '/3）');
      setTimeout(decorate, 60);
    }
  }, false);

  /* 回铺后如果体力未满，挂上计时器 */
  setTimeout(function () {
    if (typeof S !== 'undefined' && S && S.stage === 'shop' && stamina() < MAX) startRest();
    decorate();
  }, 1200);

  window.V9Stamina = {
    get: stamina, max: MAX, add: add, restMs: REST_MS, decorate: decorate,
    readyIn: function () { var v = v9(); return v.staminaReady ? Math.max(0, Math.ceil((v.staminaReady - Date.now()) / 1000)) : 0; }
  };

})();
