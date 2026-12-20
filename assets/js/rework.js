/* =========================================================
   rework.js — 软失败（形散 / 蒙灰）处理：返工或保留、返工机会、成就
   ========================================================= */
'use strict';

(function () {

  if (!window.V9Attr) return;
  var V9 = window.V9Attr;

  function v9() { return V9.v9(); }

  /* ---------- 返工机会 ---------- */
  function retryLeft() {
    var v = v9();
    var extra = (typeof window.V9WarmRetry === 'function') ? (window.V9WarmRetry() | 0) : 0;
    return Math.max(0, (v.rework | 0) + extra - (v.retryUsed | 0));
  }
  function useRetry() {
    var v = v9();
    if (v.oil > 0) { v.oil--; save(); return 'oil'; }
    if (retryLeft() > 0) { v.retryUsed++; save(); return 'retry'; }
    return null;
  }

  /* ---------- 样式 ---------- */
  var css = ''
    + '.v9d-mask{position:fixed;inset:0;z-index:1400;background:rgba(8,20,24,.62);display:flex;align-items:center;justify-content:center;padding:18px;}'
    + '.v9d-box{width:100%;max-width:330px;background:linear-gradient(180deg,#FBF5E6,#F0E6CF);border-radius:16px;padding:16px;'
    + 'box-shadow:0 18px 44px rgba(0,0,0,.45);color:#2E2A22;font-family:"PingFang SC","Microsoft YaHei",sans-serif;}'
    + '.v9d-box h3{margin:0 0 6px;font-family:"STKaiti","KaiTi",serif;font-size:17px;letter-spacing:2px;color:#22343A;}'
    + '.v9d-box p{margin:0 0 8px;font-size:12px;line-height:1.7;color:#4A4238;}'
    + '.v9d-box .v9d-res{font-size:11px;color:#7A6C54;margin:0 0 8px;}'
    + '.v9d-box button{display:block;width:100%;margin-top:7px;padding:10px;border-radius:11px;border:none;font-size:13.5px;'
    + 'letter-spacing:1.5px;font-family:"STKaiti","KaiTi",serif;}'
    + '.v9d-box button.pri{background:linear-gradient(180deg,#2C4A44,#173530);color:#F3E6C8;}'
    + '.v9d-box button.alt{background:linear-gradient(180deg,#FDF3DC,#E4CFA2);color:#3A3226;border:1px solid #C9A227;}'
    + '.v9d-box button[disabled]{filter:grayscale(.7);opacity:.55;}'
    + '.v9d-ach-it{display:flex;align-items:flex-start;gap:8px;padding:5px 0;border-bottom:1px dashed rgba(150,120,70,.25);font-size:11.5px;line-height:1.5;color:#4A4238;}'
    + '.v9d-ach-it b{font-weight:600;color:#22343A;}'
    + '.v9d-ach-it .seal{flex:0 0 auto;width:22px;height:22px;border-radius:5px;border:1.5px solid #B03A30;color:#B03A30;'
    + 'display:flex;align-items:center;justify-content:center;font-size:11px;font-family:"STKaiti","KaiTi",serif;}'
    + '.v9d-ach-it.locked{opacity:.72;}'
    + '.v9d-ach-it.locked .seal{border-color:rgba(150,120,70,.55);color:rgba(150,120,70,.7);}'
    + '.v9d-ach-it small{display:block;color:#8A7C64;font-size:10.5px;}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* =========================================================
     成就（10 枚）：入口在故事簿；未解锁给线索
     ========================================================= */
  var ACH = [
    { k: 'shunxing', n: '顺形点睛', seal: '形', clue: '顺着壳的天然沟脊，几笔成景，不把壳填满。', rw: { pearls: 1, echo: 1 } },
    { k: 'zhuguang', n: '珠光不散', seal: '珠', clue: '内壳洗净、磨出珠光，三遍罩染后照光醒画。', rw: { pearls: 1, echo: 1 } },
    { k: 'baibi',    n: '败笔成样', seal: '样', clue: '画散了或蒙了灰，留下当教学样，也没放弃。', rw: { echo: 1 } },
    { k: 'huanyou',  n: '换釉有度', seal: '釉', clue: '把小样换出去，换回贝白釉，也知道适可而止。', rw: { pearls: 1 } },
    { k: 'chaoxian', n: '潮线识珠', seal: '潮', clue: '在退潮的滩涂上认出带海青潮线纹的那一枚。', rw: { echo: 1 } },
    { k: 'langli',   n: '浪里留篮', seal: '篮', clue: '浪涌时守住竹篮，不乱拂沙，带回完整的壳。', rw: { pearls: 1 } },
    { k: 'liudeng',  n: '留灯的人', seal: '灯', clue: '把六位客人都好好招待过一遍。', rw: { pearls: 1, echo: 1 } },
    { k: 'qingtan',  n: '清滩一篮', seal: '净', clue: '带走滩涂上的杂物，洁净篮攒够两件。', rw: { echo: 1 } },
    { k: 'jinye',    n: '今夜灯亮', seal: '亮', clue: '把一枚壳画交到客人手里，看见小铺的灯亮着。', rw: { pearls: 1 } },
    { k: 'jinling',  n: '金翎一瞥', seal: '翎', clue: '小翎的浮灯全亮之后，多看一眼那点金翎光。', rw: { echo: 1 } }
  ];
  var ACH_MAP = {};
  ACH.forEach(function (a) { ACH_MAP[a.k] = a; });

  function unlockedList() { return (S && S.ach && S.ach.length) ? S.ach : []; }

  function unlock(k) {
    var a = ACH_MAP[k];
    if (!a) return false;
    if (!S.ach) S.ach = [];
    if (S.ach.indexOf(k) >= 0) return false;
    if (window.V8Ach) window.V8Ach(k); else { S.ach.push(k); save(); }
    if (S.ach.indexOf(k) < 0) S.ach.push(k);
    var v = v9();
    if (a.rw) {
      if (a.rw.pearls) v.pearls += a.rw.pearls;
      if (a.rw.echo) v.echo += a.rw.echo;
    }
    save();
    var parts = [];
    if (a.rw && a.rw.pearls) parts.push('贝珠 +' + a.rw.pearls);
    if (a.rw && a.rw.echo) parts.push('故事回声 +' + a.rw.echo);
    if (parts.length) V9.hint('<span style="color:#F0C87A">成就「' + a.n + '」</span><span class="v9ah-sep">·</span>' + parts.join(' · '), 2200);
    return true;
  }

  /* 自动检查（进入铺子 / 结算时轻量扫一遍） */
  function check() {
    if (!S) return;
    var v = v9();
    if (S.outer && S.outer.done && !v.softOuter) unlock('shunxing');
    if (S.inner && S.inner.done && !v.softInner) unlock('zhuguang');
    if (S.sample === 'gifted' && S.hasGlaze) unlock('huanyou');
    if (S.tide && S.tide.dex && (S.tide.dex.tide | 0) > 0) unlock('chaoxian');
    if (S.tide && (S.tide.clean | 0) >= 2) unlock('qingtan');
    if (S.tide && (S.tide.picks | 0) > 0 && S.outer && S.outer.done) unlock('jinye');
    if (v.int && v.int.ep1 && v.int.ep3 && v.int.ep4 && v.int.ep5 && v.int.ep6 && v.int.ep7) unlock('liudeng');
    if (v.int && v.int.ep6) unlock('jinling');
  }

  /* =========================================================
     软失败：外壳形散 / 内壳蒙灰
     ========================================================= */
  var bypass = false;

  function outerFail() {
    var v = v9();
    if (v.softOuter) return false;
    if (window.V9Soft && window.V9Soft.force === 'outer') return true;
    var p = (S.outer && S.outer.p8) || {};
    if (p.rev) return true;                               // 逆纹
    if (p.t0 && (Date.now() - p.t0) > 240000) return true; // 超时
    if ((v.miss | 0) >= 3) return true;                    // 连续失误后手不稳
    return false;
  }
  function innerFail() {
    var v = v9();
    if (v.softInner) return false;
    if (window.V9Soft && window.V9Soft.force === 'inner') return true;
    if (v.innerOrder && v.innerOrder === 'bad') return true;  // 色序错了、色浮
    if ((v.miss | 0) >= 3) return true;
    return false;
  }

  function panel(html) {
    var old = document.getElementById('v9dMask');
    if (old) old.remove();
    var m = document.createElement('div');
    m.id = 'v9dMask'; m.className = 'v9d-mask';
    m.innerHTML = '<div class="v9d-box">' + html + '</div>';
    document.body.appendChild(m);
    return m;
  }

  function askOuter() {
    var can = !!useRetryAvailable();
    panel(
      '<h3>形有些散了</h3>' +
      '<p>这一枚的纹路走了逆势，壳面也填得有些满——留白没了，光进不来。</p>' +
      '<p class="v9d-res">返工可用的：灯油 ' + v9().oil + ' · 返工机会 ' + retryLeft() + '（可洗去重来，不扣壳）</p>' +
      (can
        ? '<button class="pri" type="button" id="v9dOuterFix">洗去返工 · 从头再顺一遍</button>'
        : '<button class="pri" type="button" disabled>洗去返工 · 材料不够了</button>') +
      '<button class="alt" type="button" id="v9dOuterKeep">保留成样 · 当一枚教学样</button>'
    );
    var fix = document.getElementById('v9dOuterFix');
    if (fix) fix.addEventListener('click', function () {
      var how = useRetry();
      if (!how) { toast && toast('灯油不足，可找小翎续一勺，或回铺歇息恢复'); return; }
      Snd.paper && Snd.paper();
      V9.add({ eye: 1, ear: -1 });
      V9.hint('洗去重来 · 手更稳了（' + (how === 'oil' ? '灯油 −1' : '返工机会 −1') + '）');
      /* 阶段 11：返工一律回到“迎光转壳”起点，保证三笔与照光全流程可继续 */
      var p = S.outer.p8 = S.outer.p8 || {};
      p.step = 0; p.paint = 0; p.wash = 0; p.grind = 0; p.rev = false; delete p.t0;
      if (S.outer.strokes) S.outer.strokes = [];
      save();
      document.getElementById('v9dMask').remove();
      bypass = true;
      go('outer');
      setTimeout(function () { bypass = false; }, 400);
    });
    document.getElementById('v9dOuterKeep').addEventListener('click', function () {
      Snd.paper && Snd.paper();
      v9().softOuter = true;
      v9().softKinds = (v9().softKinds || 0) + 1;
      save();
      unlock('baibi');
      V9.hint('保留成样 · 当一枚教学样，主线照走（高级成就暂锁）');
      document.getElementById('v9dMask').remove();
      bypass = true;
      var d = document.getElementById('v8done');
      if (d) d.click();
      setTimeout(function () { bypass = false; }, 400);
    });
  }
  function useRetryAvailable() { return v9().oil > 0 || retryLeft() > 0; }

  function askInner() {
    var can = !!useRetryAvailable();
    panel(
      '<h3>蒙了一层灰</h3>' +
      '<p>珠光没磨透，颜色有点浮在上面，照光的时候晕开了。</p>' +
      '<p class="v9d-res">返工可用的：灯油 ' + v9().oil + ' · 返工机会 ' + retryLeft() + '（可静心重来，不扣壳）</p>' +
      (can
        ? '<button class="pri" type="button" id="v9dInnerFix">静心返工 · 从擦净重来</button>'
        : '<button class="pri" type="button" disabled>静心返工 · 材料不够了</button>') +
      '<button class="alt" type="button" id="v9dInnerKeep">保留次品 · 淡彩教学样，仍可交付</button>'
    );
    var fix = document.getElementById('v9dInnerFix');
    if (fix) fix.addEventListener('click', function () {
      var how = useRetry();
      if (!how) { toast && toast('灯油不足，可找小翎续一勺，或回铺歇息恢复'); return; }
      Snd.paper && Snd.paper();
      V9.add({ eye: 1, ear: -1 });
      V9.hint('静心返工 · 手更稳了（' + (how === 'oil' ? '灯油 −1' : '返工机会 −1') + '）');
      /* 阶段 11：返工回到“湿布擦净”起点，打磨→叠彩→照光整条链重新可走 */
      S.inner.clean = 0; S.inner.pearl = 0;
      S.inner.base = false; S.inner.main = false; S.inner.light = false; S.inner.done = false;
      S.inner.paint = { base: 0, main: 0, light: 0 };
      v9().innerOrder = 'ok';
      save();
      document.getElementById('v9dMask').remove();
      go('inner');
    });
    document.getElementById('v9dInnerKeep').addEventListener('click', function () {
      Snd.paper && Snd.paper();
      v9().softInner = true;
      v9().softKinds = (v9().softKinds || 0) + 1;
      save();
      unlock('baibi');
      V9.hint('保留次品 · 淡彩教学样，仍可交付（回信与成就降级）');
      document.getElementById('v9dMask').remove();
      bypass = true;
      var l = document.getElementById('i8lamp');
      if (l) l.click();
      setTimeout(function () { bypass = false; }, 400);
    });
  }

  /* 捕获：外壳成样前判断是否形散 */
  document.addEventListener('click', function (e) {
    if (bypass) return;
    var d = e.target.closest && e.target.closest('#v8done');
    if (d && outerFail()) {
      e.preventDefault(); e.stopPropagation();
      askOuter();
    }
  }, true);

  /* 捕获：内壳封层前判断是否蒙灰 */
  document.addEventListener('click', function (e) {
    if (bypass) return;
    var l = e.target.closest && e.target.closest('#i8lamp');
    if (l && innerFail()) {
      e.preventDefault(); e.stopPropagation();
      askInner();
    }
  }, true);

  /* 记录内壳选色顺序：只认 海青→赭红→贝白；错点（点到的不是当前该上的那色）记 bad。
     'bad' 不会被后续点对抹掉——只有“静心返工”才清成 ok，避免误触后一路无事 */
  var PIG_NEED = { hai: 1, zhe: 1, bai: 1 };
  document.addEventListener('click', function (e) {
    var p = e.target.closest && e.target.closest('.i8-pig[data-c]');
    if (!p) return;
    var c = p.getAttribute('data-c');
    if (!PIG_NEED[c]) return;
    if (!p.classList.contains('on')) {            // 不是当前该上的色 = 点错
      var v = v9();
      v.innerOrder = 'bad'; save();
    }
  }, true);

  /* 连续失误：浪涌时强行拂沙 → miss+1；到 3 次触发“潮汐教训” */
  document.addEventListener('click', function (e) {
    var cl = e.target.closest && e.target.closest('#scr-tide .td-clue');
    if (!cl) return;
    var r = window.V8Tide && window.V8Tide.run && window.V8Tide.run();
    if (!r || r.phase !== 'surge') return;
    var v = v9();
    v.miss = (v.miss | 0) + 1;
    save();
    if (v.miss >= 3) {
      v.miss = 0; save();
      V9.add({ eye: 1, warm: -1 });
      V9.hint('潮汐教训 · 浪涌时先停手，等潮退再拂', 2200);
      toast && toast('潮汐教训：连续三次在浪涌时拂沙，等浪退一点再拂。', 2200);
    }
  }, true);

  /* 拾壳结算后清空失误计数、并给“浪里留篮”
     说明：V8Tide 每次 renderTide 都重建字面量，改 window.V8Tide.settle 无效；
     改为在捕获阶段监听回铺结算的两个入口，结算前读 run 的快照 */
  function tideSnap() {
    var r = window.V8Tide && window.V8Tide.run && window.V8Tide.run();
    if (!r || r.settled) return null;
    var picked = (r.basket || []).filter(function (c) {
      return c && ['rough', 'smooth', 'tide'].indexOf(c.kind) >= 0;
    }).length;
    return { picked: picked, miss: v9().miss | 0 };
  }
  function afterTideClose(snap) {
    if (!snap) return;
    var v = v9();
    if (snap.picked > 0 && snap.miss === 0) unlock('langli');
    v.miss = 0; save();
    check();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#tdBack, #tdSettleGo');
    if (!b) return;
    if (b.id === 'tdBack') {
      var snap = tideSnap();           // 捕获阶段先读快照，此时 run 还未 settled
      window.__v9dTideSnap = snap;
      setTimeout(function () { afterTideClose(snap); }, 0);
    } else {
      var s2 = window.__v9dTideSnap || null;
      window.__v9dTideSnap = null;
      setTimeout(function () { afterTideClose(s2); }, 0);
    }
  }, true);

  /* go 包装：进入铺子时做一次成就检查 */
  var _go = go;
  go = function (id) {
    var r = _go.apply(this, arguments);
    if (id === 'shop') setTimeout(function () { check(); addLedgerAch(); }, 300);
    if (id === 'card') setTimeout(check, 200);
    if (id === 'outer') setTimeout(function () {
      if (S.outer && S.outer.p8 && !S.outer.p8.t0) { S.outer.p8.t0 = Date.now(); save(); }
    }, 200);
    return r;
  };

  /* =========================================================
     故事簿：属性 + 返工/灯油/贝珠 + 成就清单（含未解锁线索）
     ========================================================= */
  function addLedgerAch() {
    if (typeof openLedger !== 'function') return;
  }
  var _ledger = openLedger;
  openLedger = function () {
    _ledger();
    var list = document.querySelector('#sheet .ledgerlist');
    if (!list || list.querySelector('.v9d-lg')) return;
    var m = V9.met();
    var v = v9();
    var names = ['眼力', '心气', '人情'], vals = [m.eye, m.ear, m.warm];
    var mx = Math.max.apply(null, vals), mn = Math.min.apply(null, vals);
    var tend = mn === mx ? '正均衡生长' : (vals.indexOf(mx) === 0 ? '眼力见长' : vals.indexOf(mx) === 1 ? '心气见长' : '人情见长');
    var bias = (typeof window.V9Bias === 'function') ? window.V9Bias() : null;
    var un = unlockedList();
    var rows = ACH.map(function (a) {
      var ok = un.indexOf(a.k) >= 0;
      return '<div class="v9d-ach-it' + (ok ? '' : ' locked') + '"><span class="seal">' + (ok ? a.seal : '？') + '</span>' +
        '<div><b>' + a.n + (ok ? ' · 已达成' : ' · 未达成') + '</b><small>' + (ok ? '奖励已入账。' : a.clue) + '</small></div></div>';
    }).join('');
    var d = document.createElement('div');
    d.className = 'ledger-it v9d-lg';
    d.innerHTML = '<span class="lgi">心</span><h5>潮汐账簿 · 属性与手帖</h5>' +
      '<div class="lgline"><b>眼力：</b>' + m.eye + '　<b>心气：</b>' + m.ear + '　<b>人情：</b>' + m.warm + '　（' + tend + '）</div>' +
      '<div class="lgline"><b>灯油：</b>' + v.oil + '　<b>返工机会：</b>' + retryLeft() + '　<b>贝珠：</b>' + v.pearls + '　<b>故事回声：</b>' + v.echo + '</div>' +
      (bias ? '<div class="lgline"><b>淡灯提示：</b>有一项还薄，回信会短一些，但仍能通关。</div>' : '') +
      '<div class="lgline"><b>成就：</b>已达成 ' + ACH.filter(function (a) { return un.indexOf(a.k) >= 0; }).length + ' / ' + ACH.length + ' 枚。未达成的，下面留了线索。</div>' +
      '<div style="margin-top:6px">' + rows + '</div>';
    list.appendChild(d);
  };

  window.V9Soft = {
    force: null,
    askOuter: askOuter, askInner: askInner,
    retryLeft: retryLeft, useRetry: useRetry,
    ach: ACH, unlock: unlock, check: check
  };
  setTimeout(function () { if (typeof S !== 'undefined' && S) { check(); } }, 900);

})();
