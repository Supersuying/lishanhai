/* =========================================================
   tide.js — 退潮拾壳：潮汐窗口、辨影、外滩抢时、放归清滩、竹篮取舍
   ========================================================= */
'use strict';

(function () {

  /* ============ 一、库存与状态 ============ */
  function ensureState() {
    if (!S) return;
    if (!S.shells || typeof S.shells !== 'object') S.shells = { rough: 1, smooth: 1, tide: 0, spare: 0 };
    ['rough', 'smooth', 'tide', 'spare'].forEach(function (k) {
      if (typeof S.shells[k] !== 'number' || S.shells[k] < 0) S.shells[k] = (k === 'rough' || k === 'smooth') ? 1 : 0;
    });
    if (!S.tide || typeof S.tide !== 'object') S.tide = {};
    var T = S.tide;
    if (typeof T.emergency !== 'boolean') T.emergency = false;
    if (typeof T.clean !== 'number') T.clean = 0;
    if (typeof T.release !== 'number') T.release = 0;
    if (typeof T.picks !== 'number') T.picks = 0;
    if (typeof T.runs !== 'number') T.runs = 0;
    if (!T.dex || typeof T.dex !== 'object') T.dex = {};
    if (!Array.isArray(T.log)) T.log = [];
    if (!Array.isArray(T.dexSeen)) T.dexSeen = [];
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(ensureState, 0); });
  else setTimeout(ensureState, 0);

  function outerAvail() { return S.shells.rough + S.shells.tide + S.shells.spare; }
  function innerAvail() { return S.shells.smooth + S.shells.tide + S.shells.spare; }

  /* ---------- 壳消耗规则：只有“确认成样”才扣；撤回/落笔错误不扣；不得为负 ---------- */
  function have(kind) {
    ensureState();
    return kind === 'inner' ? innerAvail() > 0 : outerAvail() > 0;
  }
  function useShell(kind) {
    ensureState();
    if (!have(kind)) return false;
    var inv = S.shells;
    if (kind === 'inner') {
      if (inv.smooth > 0) inv.smooth--;
      else if (inv.tide > 0) inv.tide--;
      else if (inv.spare > 0) inv.spare--;
      else return false;
    } else {
      if (inv.rough > 0) inv.rough--;
      else if (inv.tide > 0) inv.tide--;
      else if (inv.spare > 0) inv.spare--;
      else return false;
    }
    ['rough', 'smooth', 'tide', 'spare'].forEach(function (k) { if (inv[k] < 0) inv[k] = 0; });
    log('用壳', (kind === 'inner' ? '内壳一枚' : '外壳一枚') + ' · 剩粗壳' + inv.rough + ' 润壳' + inv.smooth + ' 潮线壳' + inv.tide);
    save();
    return true;
  }
  function log(type, text) {
    ensureState();
    S.tide.log.unshift({ type: type, text: text, t: Date.now() });
    if (S.tide.log.length > 12) S.tide.log.length = 12;
  }
  function addShell(kind, n, from) {
    ensureState();
    if (S.shells[kind] == null) return;
    S.shells[kind] = Math.max(0, (S.shells[kind] | 0) + (n || 1));
    log('入库', ({ rough: '粗壳', smooth: '润壳', tide: '海青潮线壳', spare: '备用坯料' })[kind] + ' ×' + (n || 1) + (from ? ' · ' + from : ''));
    save();
  }
  /* 0 壳应急保底：每局一次，阿蚝伯补粗壳 / 绣娘路径补润壳 */
  function emergency(kind) {
    ensureState();
    if (S.tide.emergency) return false;
    S.tide.emergency = true;
    if (kind === 'inner') {
      addShell('smooth', 1, '绣娘借的一枚润壳');
    } else {
      addShell('rough', 1, '阿蚝伯从蚝架上递来的一枚粗壳');
    }
    save();
    return true;
  }

  /* 解锁：接待完阿蚝伯与绣娘两位之后
     阶段 11 修复：兼容 S.ep1.completed / v.int.epN / met.seen.epN 三套标记，
     避免旧存档“已接待完却仍锁着”。 */
  function guestDone(k) {
    if (!S) return false;
    var seen = !!(S.met && S.met.seen && S.met.seen[k]);
    if (k === 'ep1') {
      return !!((S.ep1 && S.ep1.completed) || seen);
    }
    if (S[k] && (S[k].completed || S[k].done)) return true;
    try {
      var v = (window.V9Attr && window.V9Attr.v9) ? window.V9Attr.v9() : null;
      if (v && v.int && v.int[k] && (v.int[k].completed || v.int[k].done || v.int[k].seen)) return true;
    } catch (e) { }
    return seen;
  }
  function unlocked() {
    if (!S) return false;
    var ep1ok = guestDone('ep1');
    var ep5ok = guestDone('ep5');
    var mainOk = !!(S.interludeDone || S.rackDone || S.sewDone
      || (S.outer && S.outer.done) || (S.inner && S.inner.done) || (S.ep1 && S.ep1.completed));
    var ok = (ep1ok && ep5ok) || (mainOk && (ep1ok || ep5ok)) || (mainOk && ep1ok);
    if (ok && S.tideGatherUnlocked !== true) { S.tideGatherUnlocked = true; try { save(); } catch (e) { } }
    return ok;
  }

  /* 未解锁时：弹出带返回键的提示层（不再整屏空白） */
  function openUnlockHint() {
    var html = '<div class="mbox td-noshell">' +
      '<h3>退潮拾壳还没开</h3>' +
      '<p>先把阿蚝伯与绣娘的故事各听一遍。他们讲完，滩涂的路就认你了。</p>' +
      '<div class="macts td-noshell-btns">' +
        '<button class="btn btn-primary" type="button" id="v10UnlockBack">回小铺</button>' +
        '<button class="btn btn-ghost" type="button" id="v10UnlockDoor">去开门迎客</button>' +
      '</div>' +
      '<p class="td-emnote">故事可以跳过，跳过也算听过；回铺后随时能再来。</p>' +
    '</div>';
    if (typeof openModal === 'function') openModal(html);
    else if (typeof toast === 'function') toast('先把阿蚝伯与绣娘的故事听完，再来滩涂。');
    var b = document.getElementById('v10UnlockBack');
    if (b) b.addEventListener('click', function () {
      Snd.tap && Snd.tap(); closeModal && closeModal();
      try { (window.go || go)('shop'); } catch (e) { }
    });
    var d = document.getElementById('v10UnlockDoor');
    if (d) d.addEventListener('click', function () {
      Snd.tap && Snd.tap(); closeModal && closeModal();
      try { (window.go || go)('shop'); } catch (e) { }
      var door = document.getElementById('v10Door');
      if (door) setTimeout(function () { door.click(); }, 280);
    });
  }

  /* ============ 二、无壳时的提示面板 ============ */
  function promptNoShell(kind) {
    var isInner = kind === 'inner';
    var canEm = !S.tide.emergency;
    var who = isInner ? '绣娘' : '阿蚝伯';
    var need = isInner ? '润壳' : '粗壳';
    openModal(
      '<div class="mbox td-noshell">' +
        '<h3>' + (isInner ? '案上没有润壳了' : '案上没有粗壳了') + '</h3>' +
        '<p>找到几个壳，才能画几幅。' + (isInner ? '内壳要一枚润壳，或海青潮线壳、备用坯料。' : '外壳要一枚粗壳，或海青潮线壳、备用坯料。') + '</p>' +
        '<div class="macts td-noshell-btns">' +
          '<button class="btn btn-primary" type="button" id="tdGoPick">去退潮拾壳</button>' +
          (canEm ? '<button class="btn btn-paper" type="button" id="tdEmg">找' + who + '想想办法（本局一次）</button>' : '') +
          '<button class="btn btn-ghost" type="button" id="tdBackShop">先回铺子</button>' +
        '</div>' +
        (canEm ? '<p class="td-emnote">' + (isInner ? '绣娘会先借你一枚润壳，下一趟拾壳记得带回。' : '阿蚝伯会先从蚝架上递你一枚粗壳，下一趟拾壳记得带回。') + '</p>'
          : '<p class="td-emnote">应急的那一枚，这一局已经用过了。去滩涂看看吧。</p>') +
      '</div>'
    );
    var gp = document.getElementById('tdGoPick');
    if (gp) gp.addEventListener('click', function () {
      Snd.tap && Snd.tap();
      if (!unlocked()) { openUnlockHint(); return; }
      closeModal();
      go('tide');
    });
    var em = document.getElementById('tdEmg');
    if (em) em.addEventListener('click', function () {
      if (!emergency(kind)) { toast && toast('应急的这一枚已经用过了。'); return; }
      Snd.gift && Snd.gift();
      closeModal();
      toast && toast(who + '递来一枚' + need + '：“先用着，壳不欠人。”');
      if (kind === 'inner') renderInner && renderInner();
      else renderOuter && renderOuter();
    });
    var bs = document.getElementById('tdBackShop');
    if (bs) bs.addEventListener('click', function () {
      Snd.tap && Snd.tap(); closeModal();
      if (S.stage !== 'shop') go('shop');
    });
  }
  function readyOrPrompt(kind) {
    ensureState();
    if (have(kind)) return true;
    if (document.querySelector('#modal .td-noshell')) return false;
    promptNoShell(kind);
    return false;
  }

  window.V8Shell = { have: have, use: useShell, add: addShell, emergency: emergency, unlocked: unlocked, inv: function () { ensureState(); return S.shells; }, log: log };
  window.V8ShellReady = readyOrPrompt;
  window.V8ShellUse = useShell;

  /* ============ 三、样式 ============ */
  var css = ''
    /* 店铺里的壳条 */
    + '.td-shopbar{display:flex;align-items:center;gap:8px;margin:0 12px 6px;padding:7px 10px;border-radius:12px;'
    + 'background:rgba(16,38,36,.80);border:1px solid rgba(232,194,122,.36);color:#F2E6CE;backdrop-filter:blur(4px);}'
    + '.td-shopbar .td-inv{flex:1;font-size:10.5px;line-height:1.5;letter-spacing:.5px;color:#E8DCC2;}'
    + '.td-shopbar .td-inv b{color:#F4D28C;font-size:12px;}'
    + '.td-shopbar .td-inv em{font-style:normal;color:#BFD8CF;display:block;font-size:10px;}'
    + '.td-shopbar button{flex:0 0 auto;padding:8px 12px;border-radius:10px;font-size:12px;letter-spacing:1.5px;'
    + 'border:1px solid #C9A227;color:#3A3226;background:linear-gradient(180deg,#FDF3DC,#E4CFA2);font-family:"STKaiti","KaiTi",serif;font-weight:600;}'
    + '.td-shopbar button.locked{filter:grayscale(.6) brightness(.92);opacity:.82;font-weight:400;}'
    /* 无壳提示面板 */
    + '.td-noshell h3{font-size:16px;letter-spacing:1px;margin:0 0 8px;color:#3A2E1C;}'
    + '.td-noshell p{font-size:12px;line-height:1.7;color:#5C4E38;margin:0 0 10px;}'
    + '.td-noshell .td-noshell-btns{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:10px 0 8px;}'
    + '.td-noshell .td-noshell-btns .btn{flex:0 0 auto;font-size:12px;padding:9px 14px;cursor:pointer;}'
    + '.td-noshell .td-emnote{font-size:10.5px;color:#8A7C64;margin:4px 0 0;line-height:1.6;}'
    + '.td-note-about{font-size:11px;line-height:1.7;color:#6E6250;background:rgba(232,194,122,.14);'
    + 'border-left:3px solid #C9A227;padding:7px 10px;border-radius:6px;margin:10px 0;}'
    + '.td-note-about b{color:#4A3C22;}'
    + '.ledger-it.td-lg .lgline{font-size:11px;line-height:1.7;color:#5C4E38;}'
    /* 退潮拾壳界面 */
    + '#scr-tide{background:#16302e;}'
    + '.td-wrap{position:absolute;inset:0;left:50%;transform:translateX(-50%);width:100%;max-width:460px;display:flex;flex-direction:column;overflow:hidden;'
    + 'font-family:"PingFang SC","Microsoft YaHei",sans-serif;color:#F6EEDC;}'
    + '#scr-tide{background:radial-gradient(120% 90% at 50% 30%,#1d3a36 0%,#122624 60%,#0c1c1b 100%);}'
    + '.td-top{flex:0 0 auto;padding:calc(8px + env(safe-area-inset-top,0px)) 12px 6px;display:flex;flex-direction:column;gap:5px;z-index:6;}'
    + '.td-trow{display:flex;align-items:center;gap:8px;}'
    + '.td-title{flex:1;font-family:"STKaiti","KaiTi",serif;font-size:16px;letter-spacing:2.5px;color:#FBF2DC;}'
    + '.td-title small{display:block;font-family:inherit;font-size:9.5px;letter-spacing:1px;color:#B9C9BE;font-weight:400;}'
    + '.td-btn{padding:8px 12px;border-radius:10px;border:1px solid rgba(232,194,122,.55);background:rgba(14,36,34,.8);'
    + 'color:#F4E9D0;font-size:12px;letter-spacing:1.5px;}'
    + '.td-btn:active{transform:translateY(1px);}'
    + '.td-btn.gold{background:linear-gradient(180deg,#FBF0D6,#E6CF9F);color:#3A3226;border-color:#C9A227;font-weight:600;}'
    + '.td-invline{display:flex;gap:5px;flex-wrap:wrap;font-size:10px;letter-spacing:.5px;}'
    + '.td-invline span{padding:3px 8px;border-radius:999px;background:rgba(10,28,26,.72);border:1px solid rgba(232,194,122,.28);color:#EFE2C6;}'
    + '.td-invline span b{color:#F4D28C;}'
    + '.td-invline span em{font-style:normal;color:#A9D2C8;}'
    + '.td-tidebar{display:flex;align-items:center;gap:8px;}'
    + '.td-tidebar .td-tlabel{flex:0 0 auto;font-size:11.5px;letter-spacing:1.5px;padding:3px 10px;border-radius:999px;'
    + 'background:rgba(46,123,132,.55);border:1px solid rgba(168,224,214,.45);color:#EAF7F2;transition:background .3s;}'
    + '.td-wrap.surge .td-tlabel{background:rgba(198,84,59,.62);border-color:rgba(255,206,178,.6);}'
    + '.td-meter{flex:1;height:6px;border-radius:999px;background:rgba(255,255,255,.14);overflow:hidden;}'
    + '.td-meter i{display:block;height:100%;width:100%;border-radius:999px;background:linear-gradient(90deg,#7CC7BC,#E8C27A);transition:width .1s linear;}'
    + '.td-wrap.surge .td-meter i{background:linear-gradient(90deg,#E8C27A,#C6543B);}'
    /* 沙面 */
    + '.td-sand{position:relative;flex:1 1 auto;min-height:0;margin:0 10px;border-radius:16px;overflow:hidden;isolation:isolate;cursor:crosshair;'
    + 'box-shadow:inset 0 0 0 1px rgba(255,244,214,.16),0 12px 30px rgba(0,0,0,.34);touch-action:none;cursor:crosshair;}'
    + '.td-sand svg.td-bg{position:absolute;inset:0;width:100%;height:100%;display:block;}'
    + '.td-zone{position:absolute;left:8px;font-size:9.5px;letter-spacing:2px;color:rgba(92,74,48,.62);pointer-events:none;z-index:2;}'
    + '.td-zone.z-outer{top:27%;transform:translateY(-50%);}'
    + '.td-zone.z-mid{top:58%;transform:translateY(-50%);}'
    + '.td-zone.z-safe{top:89%;transform:translateY(-50%);}'
    /* 外滩淹没 */
    + '.td-outerwater{position:absolute;left:0;right:0;top:0;height:30%;pointer-events:none;z-index:4;'
    + 'background:linear-gradient(180deg,rgba(46,110,118,.86),rgba(77,145,150,.55) 70%,rgba(77,145,150,0));'
    + 'opacity:0;transition:opacity .5s;}'
    + '.td-wrap.outergone .td-outerwater{opacity:1;}'
    + '.td-wrap.surge .td-outerwater{opacity:.85;}'
    + '.td-outerwater::after{content:"外滩被潮水盖住了";position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);'
    + 'font-size:11px;letter-spacing:2px;color:#EAF7F2;text-shadow:0 1px 6px rgba(0,0,0,.6);white-space:nowrap;}'
    /* 浪花 */
    + '.td-wave{position:absolute;left:0;right:0;bottom:0;height:0;z-index:5;pointer-events:none;'
    + 'background:radial-gradient(60% 120% at 50% 100%,rgba(214,240,238,.55),rgba(150,208,206,.28) 55%,rgba(120,180,180,0) 80%);'
    + 'transition:height .45s cubic-bezier(.3,.7,.4,1),opacity .45s;opacity:0;}'
    + '.td-wrap.surge .td-wave{height:100%;opacity:1;}'
    + '.td-splash{position:absolute;z-index:8;pointer-events:none;width:8px;height:8px;border-radius:50%;'
    + 'background:radial-gradient(circle,#F6FFFB,#9ED8D2);animation:tdSplash .7s ease-out forwards;}'
    + '@keyframes tdSplash{0%{opacity:.95;transform:translate(0,0) scale(1)}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(.3)}}'
    + '.td-sandshake{animation:tdShake .32s ease;}'
    + '.td-foam{position:absolute;left:-6%;right:-6%;top:-10%;height:130%;pointer-events:none;z-index:5;opacity:0;'
    + 'transition:opacity .35s ease;background:linear-gradient(180deg,rgba(196,224,220,.82) 0%,rgba(180,214,210,.62) 38%,rgba(210,226,208,.26) 62%,rgba(232,226,196,0) 86%);}'
    + '.td-wrap.surge .td-foam{opacity:1;animation:tdWash 2.1s ease-in-out infinite;}'
    + '@keyframes tdWash{0%{transform:translateY(-2%);}50%{transform:translateY(1.6%);}100%{transform:translateY(-2%);}}'
    + '@keyframes tdShake{0%,100%{transform:translate(0,0)}25%{transform:translate(-2px,1px)}50%{transform:translate(2px,-1px)}75%{transform:translate(-1px,1px)}}'
    /* 光斑 */
    + '.td-lamp{position:absolute;inset:0;pointer-events:none;z-index:6;mix-blend-mode:normal;'
    + 'background:radial-gradient(circle 58px at var(--lx,50%) var(--ly,50%),rgba(255,250,224,.78),rgba(255,232,168,.44) 46%,rgba(255,226,160,0) 74%);'
    + 'opacity:.92;transition:opacity .2s;}'
    + '.td-wrap.steady .td-lamp{opacity:1;background:radial-gradient(circle 82px at var(--lx,50%) var(--ly,50%),rgba(255,252,236,.88),rgba(255,234,172,.5) 48%,rgba(255,226,160,0) 76%);}'
    + '.td-wrap.surge .td-lamp{opacity:.42;background:radial-gradient(circle 30px at var(--lx,50%) var(--ly,50%),rgba(255,250,224,.7),rgba(255,226,160,0) 72%);}'
    /* 线索点 */
    + '.td-clue{position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;z-index:7;cursor:pointer;'
    + 'display:flex;align-items:center;justify-content:center;transition:transform .25s;}'
    + '.td-clue .td-shadow{width:30px;height:17px;border-radius:50%;background:radial-gradient(ellipse,rgba(92,72,44,.46),rgba(92,72,44,0) 74%);'
    + 'filter:blur(1.2px);transition:opacity .3s;}'
    + '.td-clue .td-tmark{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:34px;height:24px;display:flex;align-items:center;justify-content:center;pointer-events:none;}'
    + '.td-clue .td-tmark svg{width:100%;height:100%;}'
    + '.td-clue.lit .td-tmark{filter:brightness(1.15);}'
    + '.td-clue.revealed .td-tmark{display:none;}'
    + '.td-clue.taken .td-tmark,.td-clue.takensoft .td-tmark{display:none;}'
    + '.td-clue .td-art{position:absolute;inset:0;display:none;align-items:center;justify-content:center;}'
    + '.td-clue .td-art svg{width:34px;height:34px;filter:drop-shadow(0 3px 4px rgba(60,44,22,.35));}'
    + '.td-clue.revealed .td-art{display:flex;animation:tdPop .4s cubic-bezier(.2,1.2,.4,1) both;}'
    + '.td-clue.revealed .td-shadow{opacity:0;}'
    + '@keyframes tdPop{0%{opacity:0;transform:scale(.4) translateY(6px)}100%{opacity:1;transform:scale(1)}}'
    + '.td-clue.taken{opacity:.35;pointer-events:none;}'
    + '.td-clue.taken .td-art{display:none;}'
    + '.td-clue.takensoft .td-art{display:none;}'
    + '.td-clue.takensoft .td-shadow{opacity:.2;}'
    + '.td-clue.gone{opacity:0;pointer-events:none;}'
    + '.td-clue .td-tell{position:absolute;left:50%;bottom:104%;transform:translateX(-50%);white-space:nowrap;'
    + 'font-size:10px;letter-spacing:1px;padding:3px 8px;border-radius:8px;background:rgba(20,36,32,.86);'
    + 'color:#F4E9D0;border:1px solid rgba(232,194,122,.4);opacity:0;transition:opacity .2s;pointer-events:none;z-index:9;}'
    + '.td-clue.lit .td-tell{opacity:1;}'
    + '.td-clue .td-acts{position:absolute;left:50%;top:100%;transform:translateX(-50%);display:none;flex-direction:column;gap:4px;z-index:10;}'
    + '.td-clue.ask .td-acts{display:flex;}'
    + '.td-clue .td-acts button{white-space:nowrap;font-size:10.5px;letter-spacing:1px;padding:6px 9px;border-radius:8px;'
    + 'background:rgba(252,243,224,.96);color:#3A3226;border:1px solid #C9A227;box-shadow:0 4px 10px rgba(0,0,0,.3);}'
    + '.td-clue .td-acts button.alt{background:rgba(20,40,36,.88);color:#F2E6CE;border-color:rgba(232,194,122,.4);}'
    + '.td-flow{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);z-index:11;font-size:11px;letter-spacing:1px;'
    + 'padding:5px 12px;border-radius:999px;background:rgba(14,32,30,.82);color:#F6EEDC;border:1px solid rgba(232,194,122,.4);'
    + 'opacity:0;transition:opacity .25s;pointer-events:none;white-space:nowrap;}'
    + '.td-flow.on{opacity:1;}'
    + '.td-flow.spirit{border-color:rgba(126,220,200,.7);color:#DFF7EF;}'
    /* 底部篮子 */
    + '.td-bottom{flex:0 0 auto;padding:8px 12px calc(10px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:6px;z-index:6;}'
    + '.td-brow{display:flex;align-items:center;gap:8px;}'
    + '.td-basket{display:flex;gap:6px;flex:1;}'
    + '.td-slot{width:40px;height:40px;border-radius:10px;border:1px dashed rgba(232,194,122,.45);background:rgba(12,30,28,.62);'
    + 'display:flex;align-items:center;justify-content:center;position:relative;flex-direction:column;}'
    + '.td-slot svg{width:26px;height:26px;}'
    + '.td-slot i{position:absolute;bottom:-2px;right:2px;font-style:normal;font-size:8px;color:#E8D9B8;}'
    + '.td-slot.filled{border-style:solid;background:rgba(40,66,58,.85);}'
    + '.td-clean{flex:0 0 auto;font-size:10px;letter-spacing:.5px;color:#CFE6DE;text-align:center;line-height:1.4;}'
    + '.td-clean b{display:block;color:#9FE0D2;font-size:12px;}'
    + '.td-hint{font-size:10px;letter-spacing:1px;color:#C9C0AA;text-align:center;line-height:1.5;}'
    + '.td-hint b{color:#F4D28C;font-weight:500;}'
    + '.td-note{font-size:9px;letter-spacing:.3px;color:rgba(201,192,170,.72);text-align:center;line-height:1.5;}'
    + '.td-hold{position:relative;overflow:hidden;}'
    + '.td-hold.holding{background:linear-gradient(180deg,#FFF2CF,#E9C980);color:#2E2A22;}'
    /* 弹层通用 */
    + '.td-modal{background:linear-gradient(180deg,#FBF5E6,#F0E6CF);color:#2E2A22;border-radius:16px;padding:16px 16px 14px;'
    + 'max-width:340px;margin:0 auto;box-shadow:0 18px 44px rgba(0,0,0,.45);}'
    + '.td-modal h3{font-family:"STKaiti","KaiTi",serif;font-size:17px;letter-spacing:2px;color:#22343A;margin:0 0 8px;}'
    + '.td-modal p{font-size:12px;line-height:1.7;color:#4A4238;margin:0 0 8px;}'
    + '.td-modal .td-mrow{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0;}'
    + '.td-modal .td-mrow span{font-size:11.5px;padding:4px 10px;border-radius:999px;background:#EFE3C8;border:1px solid rgba(150,120,70,.3);color:#5A4A2E;}'
    + '.td-modal .td-mrow span b{color:#B03A30;}'
    + '.td-modal .td-mrow span.ok{border-color:rgba(46,123,132,.5);color:#1F5A60;}'
    + '.td-modal button.td-mbtn{display:block;width:100%;margin-top:8px;padding:11px;border-radius:11px;border:none;'
    + 'background:linear-gradient(180deg,#2C4A44,#173530);color:#F3E6C8;font-size:14px;letter-spacing:2px;}'
    + '.td-modal button.td-mbtn.alt{background:linear-gradient(180deg,#FDF3DC,#E4CFA2);color:#3A3226;border:1px solid #C9A227;}'
    + '.td-dex{display:flex;flex-direction:column;gap:6px;margin:8px 0 4px;max-height:46vh;overflow:auto;}'
    + '.td-dex .di{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:10px;background:rgba(255,252,242,.7);border:1px solid rgba(150,120,70,.22);}'
    + '.td-dex .di svg{width:28px;height:28px;flex:0 0 auto;}'
    + '.td-dex .di div{flex:1;font-size:11px;line-height:1.45;color:#4A4238;}'
    + '.td-dex .di div b{display:block;font-size:12px;color:#22343A;}'
    + '.td-dex .di.no{opacity:.45;}'
    + '.td-note-about{font-size:12px;line-height:1.8;color:#4A4238;background:#EFE6CF;border-radius:10px;padding:10px 12px;margin:10px 0;}'
    + '.td-noshell p{font-size:12.5px;}'
    + '.td-emnote{font-size:11px !important;color:#8A7C64 !important;}';

  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  /* ============ 四、图标（纯 SVG 程序化） ============ */
  function icon(kind) {
    var s = '<svg viewBox="0 0 40 40" aria-hidden="true">';
    if (kind === 'rough') {
      s += '<path d="M5 24 Q7 12 20 9 Q33 12 35 24 Q31 33 20 34 Q9 33 5 24Z" fill="#9C8B72" stroke="#6E5E48" stroke-width="1.6"/>' +
        '<path d="M12 15 Q18 22 14 32 M20 10 Q20 22 20 34 M28 15 Q22 22 26 32" stroke="#6E5E48" stroke-width="1.2" fill="none" opacity=".75"/>' +
        '<path d="M8 23 Q16 18 26 19" stroke="#D9CDB4" stroke-width="1.4" fill="none" opacity=".7"/>';
    } else if (kind === 'smooth') {
      s += '<path d="M6 23 Q8 12 20 9 Q32 12 34 23 Q30 32 20 33 Q10 32 6 23Z" fill="#F2E7D4" stroke="#B8A88C" stroke-width="1.5"/>' +
        '<path d="M10 20 Q18 13 29 18" stroke="#FFFFFF" stroke-width="2.4" fill="none" opacity=".9"/>' +
        '<ellipse cx="16" cy="18" rx="5" ry="2.2" fill="#FFF" opacity=".8" transform="rotate(-18 16 18)"/>';
    } else if (kind === 'tide') {
      s += '<path d="M6 23 Q8 12 20 9 Q32 12 34 23 Q30 32 20 33 Q10 32 6 23Z" fill="#CFE6E0" stroke="#3E7F84" stroke-width="1.5"/>' +
        '<path d="M9 24 Q14 17 20 18 Q26 19 31 14" stroke="#2E7B84" stroke-width="2.6" fill="none"/>' +
        '<path d="M11 29 Q18 24 30 24" stroke="#57A3A6" stroke-width="1.8" fill="none" opacity=".8"/>';
    } else if (kind === 'sand') {
      s += '<ellipse cx="20" cy="26" rx="13" ry="5" fill="#D8BF92" opacity=".7"/>' +
        '<path d="M10 26 Q14 22 20 23 Q26 24 30 26" stroke="#B89A68" stroke-width="1.2" fill="none" opacity=".7"/>';
    } else if (kind === 'weed') {
      s += '<path d="M18 33 Q14 24 17 14 Q20 20 20 26 Q22 18 26 12 Q25 22 22 33Z" fill="#5F8F6B" stroke="#3F6B4D" stroke-width="1.2"/>';
    } else if (kind === 'pebble') {
      s += '<ellipse cx="19" cy="24" rx="10" ry="7.5" fill="#ADA08C" stroke="#7C705E" stroke-width="1.4"/>' +
        '<ellipse cx="16" cy="21" rx="3.4" ry="2" fill="#FFF" opacity=".35"/>';
    } else if (kind === 'broken') {
      s += '<path d="M7 24 Q9 14 18 12 L20 19 L24 14 Q32 16 33 24 Q24 28 18 27 L16 32 L12 27 Q9 26 7 24Z" fill="#E5D8C0" stroke="#A8987C" stroke-width="1.4"/>';
    } else if (kind === 'conch') {
      s += '<path d="M12 27 Q10 15 20 12 Q29 14 27 24 Q25 30 18 30 Q13 30 12 27Z" fill="#EAD9BC" stroke="#A58B62" stroke-width="1.4"/>' +
        '<path d="M15 24 Q19 18 24 19 M16 20 Q20 16 23 16" stroke="#A58B62" stroke-width="1.2" fill="none"/>';
    } else if (kind === 'crab') {
      s += '<ellipse cx="20" cy="23" rx="7" ry="5.5" fill="#D08560" stroke="#8E4A30" stroke-width="1.4"/>' +
        '<path d="M12 22 Q8 18 6 20 M28 22 Q32 18 34 20 M13 27 Q9 30 8 33 M27 27 Q31 30 32 33" stroke="#8E4A30" stroke-width="1.5" fill="none"/>' +
        '<circle cx="17" cy="21" r="1.2" fill="#2E2A22"/><circle cx="23" cy="21" r="1.2" fill="#2E2A22"/>';
    } else if (kind === 'baby') {
      s += '<path d="M9 25 Q10 16 20 14 Q30 16 31 25 Q27 31 20 31 Q13 31 9 25Z" fill="#DCE8E2" stroke="#7AA3A0" stroke-width="1.4"/>' +
        '<path d="M15 18 Q20 22 25 18" stroke="#7AA3A0" stroke-width="1.2" fill="none"/>';
    } else if (kind === 'plastic') {
      s += '<path d="M8 16 L24 12 L30 22 L22 30 L10 26Z" fill="#BFE3EE" stroke="#5D93A8" stroke-width="1.4" opacity=".92"/>' +
        '<path d="M14 19 L23 17" stroke="#FFF" stroke-width="1.6" opacity=".8"/>';
    } else if (kind === 'rope') {
      s += '<path d="M7 30 Q14 14 24 18 Q32 21 33 12" stroke="#B79B6A" stroke-width="4" fill="none" stroke-linecap="round"/>' +
        '<path d="M7 30 Q14 14 24 18 Q32 21 33 12" stroke="#8A7248" stroke-width="1.2" fill="none" stroke-dasharray="2.4 2.6"/>';
    } else {
      s += '<circle cx="20" cy="20" r="9" fill="#CFC3A8"/>';
    }
    return s + '</svg>';
  }

  /* ============ 五、线索定义 ============ */
  var DEF = {
    rough: { name: '粗壳', kind: 'shell', tell: '沙纹鼓起，壳缘有点翘' },
    smooth: { name: '润壳', kind: 'shell', tell: '一点珠光，一闪就没了' },
    tide: { name: '海青潮线壳', kind: 'shell', tell: '壳上有一道海青色的潮线纹' },
    sand: { name: '空沙', kind: 'junk', tell: '平平的空沙' },
    weed: { name: '海草', kind: 'junk', tell: '一撮海草，不是壳' },
    pebble: { name: '小石', kind: 'junk', tell: '像块小石，硬邦邦的' },
    broken: { name: '破壳', kind: 'junk', tell: '半片破壳，画不了' },
    conch: { name: '小海螺', kind: 'life', tell: '小小的，还在动' },
    crab: { name: '寄居蟹', kind: 'life', tell: '一只寄居蟹，背着借来的壳' },
    baby: { name: '幼贝', kind: 'life', tell: '幼贝，还太小' },
    plastic: { name: '塑料碎片', kind: 'trash', tell: '一片塑料，不是海里的东西' },
    rope: { name: '旧网绳', kind: 'trash', tell: '一截旧网绳' }
  };
  var ZONE_Y = { outer: [10, 25], mid: [33, 55], safe: [62, 87] };
  var ZONE_NAME = { outer: '外滩浅水带', mid: '中滩', safe: '安全沙线' };
  var SHELL_NAME = { rough: '粗壳', smooth: '润壳', tide: '海青潮线壳' };

  var run = null;
  var bootSeal = 0;

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function genRun() {
    ensureState();
    var clues = [], used = [];
    function put(kind, zone) {
      var z = zone || (Math.random() < 0.34 ? 'outer' : Math.random() < 0.5 ? 'mid' : 'safe');
      var x, y, tries = 0;
      do {
        x = rnd(10, 86); y = rnd(ZONE_Y[z][0], ZONE_Y[z][1]); tries++;
      } while (tries < 40 && used.some(function (p) { return Math.abs(p.x - x) < 15 && Math.abs(p.y - y) < 8; }));
      used.push({ x: x, y: y });
      var c = { id: 'c' + clues.length, kind: kind, zone: z, x: x, y: y, done: false, revealed: false, org: null, mark: null };
      clues.push(c);
      return c;
    }

    /* 保底：安全沙线至少一枚粗壳，一定能遇到 */
    put('rough', 'safe');
    /* 2 枚额外真壳 */
    var extra = 1 + Math.floor(Math.random() * 2);
    for (var i = 0; i < extra; i++) {
      var zz = Math.random() < 0.55 ? 'mid' : 'outer';
      put(Math.random() < 0.42 ? 'smooth' : 'rough', zz);
    }
    /* 海青潮线壳：海青潮线纹 + 退潮窗 + 中滩/外滩；先没得过则提高概率，仍不保证必得（有备用坯料兜底） */
    var tideChance = S.tide.dex.tide ? 0.30 : (S.tide.runs >= 2 ? 0.62 : 0.5);
    if (Math.random() < tideChance) {
      var tc = put('tide', Math.random() < 0.5 ? 'outer' : 'mid');
      tc.hasLine = true;
    }
    /* 杂物、生态、洁净三类 */
    put(pick(['sand', 'weed']));
    put(pick(['pebble', 'broken']));
    put(pick(['sand', 'pebble']));
    put(pick(['conch', 'crab', 'baby']));
    if (Math.random() < 0.7) put(pick(['plastic', 'rope']));
    var target = 7 + Math.floor(Math.random() * 3);   // 7-9 个线索点
    var pool = ['sand', 'weed', 'pebble', 'broken', 'conch', 'baby', 'plastic', 'rope'];
    while (clues.length < target) put(pick(pool));

    /* 打乱顺序，位置不变 */
    var order = clues.slice();
    for (var j = order.length - 1; j > 0; j--) { var k = Math.floor(Math.random() * (j + 1)); var t = order[j]; order[j] = order[k]; order[k] = t; }

    return {
      clues: order, lowIdx: 0, outerGone: false,
      phase: 'low', phaseT0: Date.now(), phaseDur: 3500,
      steady: false, consec: 0, spirit: false,
      basket: [], clean: 0, release: 0, junkKept: 0,
      settled: false, timer: null, token: ++bootSeal, startAt: Date.now(),
      hintShown: false
    };
  }

  /* ============ 六、界面渲染 ============ */
  function sandSVG() {
    return '<svg class="td-bg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="tdSandG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#B9CBC4"/><stop offset="0.26" stop-color="#D8CFA8"/>' +
          '<stop offset="0.30" stop-color="#E9D8AE"/><stop offset="0.62" stop-color="#EFDFB6"/><stop offset="1" stop-color="#E3CB98"/>' +
        '</linearGradient>' +
        '<linearGradient id="tdWetG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#8FB8B4" stop-opacity=".72"/><stop offset="1" stop-color="#CDD9BE" stop-opacity=".1"/>' +
        '</linearGradient>' +
      '</defs>' +
      '<rect x="0" y="0" width="100" height="100" fill="url(#tdSandG)"/>' +
      /* 湿沙与潮线 */
      '<rect x="0" y="0" width="100" height="30" fill="url(#tdWetG)"/>' +
      '<path d="M0 30 Q14 28 28 30 T56 30 T84 30 T100 30" stroke="rgba(255,255,255,.55)" stroke-width=".8" fill="none"/>' +
      '<path d="M0 31.4 Q18 29.4 34 31.4 T66 31.4 T100 31.4" stroke="rgba(90,120,118,.35)" stroke-width=".5" fill="none"/>' +
      /* 沙纹 */
      '<g stroke="rgba(150,120,74,.20)" stroke-width=".45" fill="none">' +
        '<path d="M0 40 Q18 37 36 40 T72 40 T100 40"/><path d="M0 48 Q20 45 40 48 T80 48 T100 48"/>' +
        '<path d="M0 57 Q16 54 34 57 T68 57 T100 57"/><path d="M0 66 Q22 63 42 66 T82 66 T100 66"/>' +
        '<path d="M0 75 Q18 72 36 75 T72 75 T100 75"/><path d="M0 84 Q20 81 40 84 T80 84 T100 84"/>' +
        '<path d="M0 92 Q16 90 34 92 T68 92 T100 92"/>' +
      '</g>' +
      /* 细碎沙粒 */
      '<g fill="rgba(255,248,226,.55)">' +
        '<circle cx="12" cy="45" r=".4"/><circle cx="28" cy="52" r=".35"/><circle cx="46" cy="44" r=".4"/><circle cx="63" cy="60" r=".35"/>' +
        '<circle cx="78" cy="50" r=".4"/><circle cx="88" cy="68" r=".35"/><circle cx="22" cy="70" r=".4"/><circle cx="58" cy="78" r=".35"/>' +
        '<circle cx="40" cy="82" r=".4"/><circle cx="72" cy="86" r=".35"/><circle cx="15" cy="88" r=".4"/><circle cx="90" cy="42" r=".35"/>' +
        '<circle cx="6" cy="62" r=".35"/><circle cx="50" cy="92" r=".4"/><circle cx="66" cy="36" r=".35"/><circle cx="30" cy="36" r=".35"/>' +
      '</g>' +
      '<g fill="rgba(120,96,60,.28)">' +
        '<circle cx="34" cy="64" r=".5"/><circle cx="8" cy="50" r=".45"/><circle cx="55" cy="70" r=".5"/><circle cx="84" cy="78" r=".45"/>' +
        '<circle cx="20" cy="58" r=".45"/><circle cx="48" cy="58" r=".4"/><circle cx="76" cy="40" r=".45"/><circle cx="92" cy="88" r=".4"/>' +
      '</g>' +
      '</svg>';
  }

  /* 沙面线索：未拂沙时只露一点痕迹——壳缘 / 微光 / 沙纹鼓起 / 气泡；海青潮线壳多一道海青色线纹 */
  function tellHTML(c) {
    var k = DEF[c.kind].kind;
    var cls = 'td-tmark';
    if (c.kind === 'tide') {
      return '<span class="' + cls + ' tm-line"><svg viewBox="0 0 34 20" aria-hidden="true">' +
        '<path d="M3 14 Q9 8 15 12 T27 9 T32 12" stroke="#3FA7A0" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".9"/>' +
        '<path d="M5 17 Q12 13 19 16 T30 14" stroke="#7FCFC6" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".7"/>' +
        '</svg></span>';
    }
    if (k === 'shell') {
      return '<span class="' + cls + ' tm-ridge"><svg viewBox="0 0 30 16" aria-hidden="true">' +
        '<path d="M4 11 Q11 5 20 8 T27 10" stroke="rgba(120,92,50,.55)" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
        '<path d="M7 13.6 Q14 9 22 11.6" stroke="rgba(120,92,50,.3)" stroke-width="1.4" fill="none" stroke-linecap="round"/>' +
        '</svg></span>';
    }
    if (k === 'trash') {
      return '<span class="' + cls + ' tm-glint"><svg viewBox="0 0 22 22" aria-hidden="true">' +
        '<path d="M11 2 L12.6 8.4 L19 10 L12.6 11.6 L11 18 L9.4 11.6 L3 10 L9.4 8.4Z" fill="rgba(228,250,252,.75)"/>' +
        '</svg></span>';
    }
    if (k === 'life') {
      return '<span class="' + cls + ' tm-bubble"><svg viewBox="0 0 24 24" aria-hidden="true">' +
        '<circle cx="8" cy="14" r="3" fill="rgba(255,255,255,.28)" stroke="rgba(255,255,255,.55)" stroke-width="1"/>' +
        '<circle cx="16" cy="9" r="2.2" fill="rgba(255,255,255,.24)" stroke="rgba(255,255,255,.5)" stroke-width="1"/>' +
        '<circle cx="14" cy="18" r="1.6" fill="rgba(255,255,255,.22)" stroke="rgba(255,255,255,.45)" stroke-width="0.9"/>' +
        '</svg></span>';
    }
    if (k === 'junk') {
      return '<span class="' + cls + ' tm-pit"><svg viewBox="0 0 26 12" aria-hidden="true">' +
        '<ellipse cx="13" cy="6" rx="9" ry="3.2" fill="rgba(140,110,66,.28)"/>' +
        '<path d="M5 6 Q13 10 21 6" stroke="rgba(110,84,46,.4)" stroke-width="1" fill="none"/>' +
        '</svg></span>';
    }
    return '';
  }

  function clueHTML(c) {
    var d = DEF[c.kind];
    return '<div class="td-clue" data-id="' + c.id + '" style="left:' + c.x.toFixed(1) + '%;top:' + c.y.toFixed(1) + '%;">' +
      '<span class="td-shadow"></span>' +
      tellHTML(c) +
      '<span class="td-art">' + icon(c.kind) + '</span>' +
      '<span class="td-tell">' + esc(d.tell) + '</span>' +
      '<span class="td-acts"></span>' +
    '</div>';
  }

  function invLineHTML() {
    ensureState();
    var s = S.shells;
    return '<div class="td-invline">' +
      '<span>粗壳 <b>' + s.rough + '</b></span>' +
      '<span>润壳 <b>' + s.smooth + '</b></span>' +
      '<span>海青潮线壳 <b>' + s.tide + '</b></span>' +
      '<span>备用坯料 <b>' + s.spare + '</b></span>' +
      '<span>可画 <em>外壳 ' + outerAvail() + ' · 内壳 ' + innerAvail() + '</em></span>' +
    '</div>';
  }

  function basketHTML() {
    var h = '';
    for (var i = 0; i < 4; i++) {
      var c = run && run.basket[i];
      h += '<div class="td-slot' + (c ? ' filled' : '') + '">' +
        (c ? icon(c.kind) + '<i>' + esc(DEF[c.kind].kind === 'shell' ? SHELL_NAME[c.kind] : DEF[c.kind].name) + '</i>' : '') +
      '</div>';
    }
    return h;
  }

  function renderTide() {
    ensureState();
    var el = document.getElementById('scr-tide');
    if (!el) return;
    if (run && run.timer) { clearInterval(run.timer); run.timer = null; }
    run = genRun();

    el.innerHTML =
      '<div class="td-wrap" id="tdWrap">' +
        '<div class="td-top">' +
          '<div class="td-trow">' +
            '<div class="td-title">退潮拾壳 · 循潮找料<small>看时机 · 辨影子 · 拿够用的壳就回铺</small></div>' +
            '<button class="td-btn" type="button" id="tdDex">图鉴</button>' +
            '<button class="td-btn gold" type="button" id="tdBack">回铺</button>' +
          '</div>' +
          invLineHTML() +
          '<div class="td-tidebar">' +
            '<span class="td-tlabel" id="tdTLabel">退潮窗 · 可拂沙</span>' +
            '<div class="td-meter"><i id="tdMeter"></i></div>' +
          '</div>' +
        '</div>' +
        '<div class="td-sand" id="tdSand">' +
          sandSVG() +
          '<span class="td-zone z-outer">外滩浅水带</span>' +
          '<span class="td-zone z-mid">中滩</span>' +
          '<span class="td-zone z-safe">安全沙线</span>' +
          '<div class="td-outerwater"></div>' +
          '<div class="td-wave"></div>' +
          '<div class="td-foam"></div>' +
          '<div class="td-lamp" id="tdLamp"></div>' +
          run.clues.map(clueHTML).join('') +
          '<div class="td-flow" id="tdFlow"></div>' +
        '</div>' +
        '<div class="td-bottom">' +
          '<div class="td-brow">' +
            '<div class="td-basket" id="tdBasket">' + basketHTML() + '</div>' +
            '<div class="td-clean">洁净篮<b id="tdClean">0</b></div>' +
            '<button class="td-btn td-hold" type="button" id="tdHold">定灯</button>' +
          '</div>' +
          '<div class="td-hint" id="tdHint">浪退时拂沙，<b>浪涌先停手</b>；点一下线索点就能拂沙。</div>' +
          '<div class="td-note">退潮拾壳为叙事化体验；现实赶海请遵循潮汐时间与安全指引，带走杂物、不破坏生态、幼贝放归。</div>' +
        '</div>' +
      '</div>';

    var wrap = document.getElementById('tdWrap');
    var sand = document.getElementById('tdSand');
    var lamp = document.getElementById('tdLamp');
    var flow = document.getElementById('tdFlow');
    var hint = document.getElementById('tdHint');
    var tlabel = document.getElementById('tdTLabel');
    var meter = document.getElementById('tdMeter');
    var basketEl = document.getElementById('tdBasket');
    var cleanEl = document.getElementById('tdClean');
    var holdBtn = document.getElementById('tdHold');

    /* 光斑 */
    var lampR = function () { return run.steady ? 64 : 42; };
    function updateLamp(clientX, clientY) {
      var r = sand.getBoundingClientRect();
      var x = Math.max(0, Math.min(r.width, clientX - r.left));
      var y = Math.max(0, Math.min(r.height, clientY - r.top));
      lamp.style.setProperty('--lx', x + 'px');
      lamp.style.setProperty('--ly', y + 'px');
      var px = (x / r.width) * 100, py = (y / r.height) * 100;
      var R = lampR();
      var nearest = null, best = 1e9;
      run.clues.forEach(function (c) {
        if (c.done) return;
        var dx = (c.x - px) / 100 * r.width, dy = (c.y - py) / 100 * r.height;
        var d = Math.sqrt(dx * dx + dy * dy);
        if (d < R && d < best) { best = d; nearest = c; }
      });
      Array.prototype.forEach.call(sand.querySelectorAll('.td-clue'), function (n) {
        var c = run.clues.filter(function (q) { return q.id === n.getAttribute('data-id'); })[0];
        n.classList.toggle('lit', !!(nearest && c === nearest && !n.classList.contains('done')));
      });
    }
    sand.addEventListener('pointermove', function (e) { updateLamp(e.clientX, e.clientY); });
    sand.addEventListener('pointerdown', function (e) { updateLamp(e.clientX, e.clientY); });

    /* 定灯：按住定光，光斑更清晰 */
    function steadyOn() { if (run.phase === 'surge') return; run.steady = true; wrap.classList.add('steady'); holdBtn.classList.add('holding'); }
    function steadyOff() { run.steady = false; wrap.classList.remove('steady'); holdBtn.classList.remove('holding'); }
    holdBtn.addEventListener('pointerdown', function (e) { e.preventDefault(); steadyOn(); });
    holdBtn.addEventListener('pointerup', steadyOff);
    holdBtn.addEventListener('pointerleave', steadyOff);
    holdBtn.addEventListener('pointercancel', steadyOff);
    holdBtn.addEventListener('click', function () { Snd.soft && Snd.soft(); });

    /* 线索点事件 */
    Array.prototype.forEach.call(sand.querySelectorAll('.td-clue'), function (n) {
      n.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('.td-acts')) return;
        e.stopPropagation();
        var c = run.clues.filter(function (q) { return q.id === n.getAttribute('data-id'); })[0];
        if (c) brush(c, e);
      });
    });

    function sayFlow(text, spirit) {
      flow.textContent = text;
      flow.classList.toggle('spirit', !!spirit);
      flow.classList.add('on');
      clearTimeout(run._ft);
      run._ft = setTimeout(function () { flow.classList.remove('on'); }, 1700);
    }
    function splash(x, y, n) {
      var r = sand.getBoundingClientRect();
      for (var i = 0; i < (n || 8); i++) {
        var sp = document.createElement('div');
        sp.className = 'td-splash';
        sp.style.left = (x + 'px'); sp.style.top = (y + 'px');
        var ang = Math.random() * Math.PI * 2, d = 14 + Math.random() * 26;
        sp.style.setProperty('--dx', (Math.cos(ang) * d).toFixed(1) + 'px');
        sp.style.setProperty('--dy', (Math.sin(ang) * d - 12).toFixed(1) + 'px');
        sand.appendChild(sp);
        (function (node) { setTimeout(function () { node.remove(); }, 760); })(sp);
      }
    }

    /* 浪涌误触：轻浪花 + 提示，不扣资源，进度清零 */
    function surgeBlock(c) {
      run.consec = 0; run.spirit = false;
      clearTimeout(sand._shk);
      sand.classList.remove('td-sandshake');
      var node = sand.querySelector('.td-clue[data-id="' + c.id + '"]');
      if (node) { node.style.transform = ''; }
      var r = sand.getBoundingClientRect();
      splash((c.x / 100) * r.width, (c.y / 100) * r.height, 10);
      wrap.classList.add('tdsand-on'); void sand.offsetWidth; sand.classList.add('td-sandshake');
      sand._shk = setTimeout(function () { sand.classList.remove('td-sandshake'); wrap.classList.remove('tdsand-on'); }, 520);
      Snd.soft && Snd.soft();
      sayFlow('等浪退一点再拂', false);
      hint.innerHTML = '<b>浪涌来了</b>，先别拂沙。等潮线退回去，沙面稳了再拂。';
      toast && toast('等浪退一点再拂', 1300);
    }

    function brush(c, ev) {
      if (!run || run.settled || c.done) return;
      /* 外滩：只在头两个退潮窗可用；浪涌时另走 surgeBlock */
      if (c.zone === 'outer' && run.phase !== 'surge' && (run.lowIdx >= 2 || run.outerGone)) {
        var ro = sand.getBoundingClientRect();
        splash((c.x / 100) * ro.width, (c.y / 100) * ro.height, 4);
        Snd.soft && Snd.soft();
        sayFlow('外滩被潮水盖住了，回中滩或安全沙线试试', false);
        toast && toast('外滩被潮水盖住了，回中滩或安全沙线试试', 1400);
        return;
      }
      if (run.phase === 'surge') { surgeBlock(c); return; }

      var d = DEF[c.kind];
      var node = sand.querySelector('.td-clue[data-id="' + c.id + '"]');

      if (d.kind === 'shell') {
        if (run.basket.length >= 4) {
          sayFlow('竹篮满了：先回铺结算，或把占格的杂物放回', false);
          toast && toast('竹篮满了，先回铺结算吧', 1400);
          return;
        }
        c.done = true; c.revealed = true; c.org = 'basket';
        run.basket.push(c);
        if (node) { node.classList.add('revealed'); }
        Snd.chime && Snd.chime();
        var r = sand.getBoundingClientRect(); splash((c.x / 100) * r.width, (c.y / 100) * r.height, 6);
        hint.innerHTML = '拾到一枚<b>' + d.name + '</b>' + (c.kind === 'tide' ? '，壳上那道海青潮线纹真好看。' : '，先放进竹篮。');
        updateBasket();
        afterRight(c);
      } else if (d.kind === 'junk') {
        c.revealed = true;
        if (node) node.classList.add('revealed');
        Snd.soft && Snd.soft();
        sayFlow('只是' + d.name + '，拨回沙里就好', false);
        hint.innerHTML = '是<b>' + d.name + '</b>，不是壳。不碍事，拨回去，或放竹篮里带走。';
        showActs(c, node, [
          { label: '拨回沙里', act: function () { c.done = true; if (node) { node.classList.add('takensoft'); node.classList.remove('ask'); } sayFlow('拨回沙里了', false); } },
          { label: '收入竹篮', alt: true, act: function () {
              if (run.basket.length >= 4) { toast && toast('竹篮满了，先回铺结算吧', 1300); return; }
              c.done = true; c.org = 'basket'; run.basket.push(c);
              if (node) { node.classList.add('taken'); node.classList.remove('ask'); }
              updateBasket(); sayFlow('收进竹篮，占一格', false);
            } }
        ]);
      } else if (d.kind === 'life') {
        c.revealed = true;
        if (node) node.classList.add('revealed');
        Snd.gift && Snd.gift();
        sayFlow('是只' + d.name + '。看看就好，别带走', false);
        hint.innerHTML = '<b>' + d.name + '</b>还小呢。点一下，放它回去。';
        showActs(c, node, [
          { label: '放回海', act: function () { releaseLife(c, node, '海'); } },
          { label: '放回沙', alt: true, act: function () { releaseLife(c, node, '沙'); } }
        ]);
      } else {
        c.revealed = true;
        if (node) node.classList.add('revealed');
        Snd.paper && Snd.paper();
        sayFlow('带走杂物，把好壳留给画', false);
        hint.innerHTML = '是<b>' + d.name + '</b>，不是海里的东西。带进洁净篮里吧。';
        showActs(c, node, [
          { label: '带走杂物', act: function () {
              c.done = true; c.org = 'clean'; run.clean++;
              if (node) { node.classList.add('taken'); node.classList.remove('ask'); }
              cleanEl.textContent = String(S.tide.clean + run.clean);
              markDex(c.kind);
              Snd.chime && Snd.chime();
              sayFlow('带走杂物，把好壳留给画', false);
              hint.innerHTML = '照料了这片滩<b> +1</b>。' + (S.tide.clean + run.clean >= 2 ? '滩面干净了，壳也更好找。' : '');
            } },
          { label: '留在原处', alt: true, act: function () { c.done = true; if (node) { node.classList.add('takensoft'); node.classList.remove('ask'); } } }
        ]);
      }
    }

    function releaseLife(c, node, where) {
      c.done = true; c.org = 'release'; run.release++;
      if (node) { node.classList.add('taken'); node.classList.remove('ask'); }
      markDex(c.kind);
      Snd.gift && Snd.gift();
      sayFlow(DEF[c.kind].name + '回到' + where + '里了 · 生态放归', true);
      hint.innerHTML = '<b>生态放归 +1</b>。' + DEF[c.kind].name + '还小，留给下一次退潮。';
    }

    function showActs(c, node, acts) {
      if (!node) return;
      var box = node.querySelector('.td-acts');
      box.innerHTML = acts.map(function (a, i) {
        return '<button type="button" data-i="' + i + '"' + (a.alt ? ' class="alt"' : '') + '>' + esc(a.label) + '</button>';
      }).join('');
      box._acts = acts;
      node.classList.add('ask');
      Array.prototype.forEach.call(box.querySelectorAll('button'), function (b) {
        b.addEventListener('click', function (e) {
          e.stopPropagation();
          Snd.tap && Snd.tap();
          var fn = (box._acts || [])[Number(b.getAttribute('data-i'))];
          node.classList.remove('ask');
          if (fn && fn.act) fn.act();
        });
      });
    }

    function afterRight(c) {
      run.consec++;
      if (run.consec >= 2 && !run.spirit) {
        run.spirit = true; run.consec = 0;
        sayFlow('顺潮 · 手气顺了，下一拂更稳', true);
        Snd.chime && Snd.chime();
      }
    }

    function updateBasket() {
      basketEl.innerHTML = basketHTML();
      cleanEl.textContent = String(S.tide.clean + run.clean);
    }

    function markDex(kind) {
      ensureState();
      S.tide.dex[kind] = (S.tide.dex[kind] | 0) + 1;
      if (S.tide.dexSeen.indexOf(kind) < 0) S.tide.dexSeen.push(kind);

      save();
    }

    /* ---- 潮汐节拍 ---- */
    function setPhase(p) {
      run.phase = p;
      run.phaseT0 = Date.now();
      if (p === 'low') {
        run.phaseDur = 3000 + Math.random() * 2000;   // 3–5 秒
        wrap.classList.remove('surge');
        tlabel.textContent = run.lowIdx >= 2 ? '退潮窗 · 外滩已淹，中滩可拂' : '退潮窗 · 可拂沙';
        if (run.lowIdx === 0) hint.innerHTML = '潮退下去了。把光斑移到沙纹上，<b>点一下就能拂沙</b>。';
        else if (run.lowIdx === 1) hint.innerHTML = '<b>外滩浅水带</b>只在这两个退潮窗里露出来，有润壳和潮线壳。';
        else if (!run.hintShown) {
          run.hintShown = true;
          hint.innerHTML = '潮水在慢慢回涨。够用了就点右上角<b>回铺</b>，不急着一次拾完。';
        }
        if (run.lowIdx >= 2) run.outerGone = true;
        run.steady = false; wrap.classList.remove('steady'); holdBtn.classList.remove('holding');
      } else {
        run.phaseDur = 1500 + Math.random() * 1000;   // 1.5–2.5 秒
        wrap.classList.add('surge');
        tlabel.textContent = '浪涌来了 · 等一等';
        run.steady = false; wrap.classList.remove('steady'); holdBtn.classList.remove('holding');
        run.consec = 0;
        sayFlow('浪涌来了，先别拂沙', false);
      }
    }
    function tick() {
      if (!run || run.settled) return;
      var now = Date.now();
      var el2 = now - run.phaseT0;
      var left = Math.max(0, run.phaseDur - el2);
      meter.style.width = Math.max(0, Math.min(100, (left / run.phaseDur) * 100)) + '%';
      if (el2 >= run.phaseDur) {
        if (run.phase === 'low') {
          run.lowIdx++;
          setPhase('surge');
        } else {
          setPhase('low');
        }
      }
    }
    run.timer = setInterval(tick, 90);
    setPhase('low');
    /* 让第一次提示文字贴合 */
    if (run.lowIdx === 0) hint.innerHTML = '潮退下去了。把光斑移到沙纹上，<b>点一下就能拂沙</b>。';

    /* 回铺 */
    document.getElementById('tdBack').addEventListener('click', function () { Snd.paper && Snd.paper(); settleRun(); });
    document.getElementById('tdDex').addEventListener('click', function () { Snd.paper && Snd.paper(); openDex(); });

    /* 暴露测试接口 */
    window.V8Tide = {
      run: function () { return run; },
      brush: function (id, phase) {
        if (!run) return false;
        var c = run.clues.filter(function (q) { return q.id === id; })[0];
        if (!c) return false;
        if (phase && run.phase !== phase) { run.phase = phase; run.phaseT0 = Date.now(); }
        brush(c, null);
        return true;
      },
      setPhase: function (p) { setPhase(p); },
      settle: settleRun,
      inv: function () { ensureState(); return S.shells; },
      clues: function () { return run ? run.clues : []; }
    };
  }

  /* ============ 七、图鉴 ============ */
  function openDex() {
    ensureState();
    var order = ['rough', 'smooth', 'tide', 'sand', 'weed', 'pebble', 'broken', 'conch', 'crab', 'baby', 'plastic', 'rope'];
    var got = order.filter(function (k) { return (S.tide.dex[k] | 0) > 0; }).length;
    var rows = order.map(function (k) {
      var d = DEF[k];
      var seen = (S.tide.dex[k] | 0) > 0;
      var extra = k === 'tide' ? '只在中滩或外滩、带海青潮线纹的沙面上出现；潮线没退时拂不出来。'
        : d.kind === 'shell' ? '可入竹篮，回铺入库，画一幅画。'
        : d.kind === 'junk' ? '不是壳，不扣东西，可以拨回沙里。'
        : d.kind === 'life' ? '放回海或沙，记一个“生态放归”。'
        : '带进洁净篮，记一个“清滩”。';
      return '<div class="di' + (seen ? '' : ' no') + '">' + icon(k) +
        '<div><b>' + d.name + (seen ? ' · 已见 ' + S.tide.dex[k] : ' · 尚未遇到') + '</b>' + extra + '</div></div>';
    }).join('');
    openModal(
      '<div class="td-modal">' +
        '<h3>拾壳图鉴</h3>' +
        '<p>已认识 ' + got + ' / ' + order.length + ' 种。潮汐会变，每次退潮露出来的东西都不一样。</p>' +
        '<div class="td-dex">' + rows + '</div>' +
        '<button class="td-mbtn" type="button" id="tdDexClose">收起，继续看潮</button>' +
      '</div>'
    );
    document.getElementById('tdDexClose').addEventListener('click', function () { Snd.tap && Snd.tap(); closeModal(); });
  }

  /* ============ 八、回铺结算 ============ */
  function settleRun() {
    if (!run || run.settled) return;
    run.settled = true;
    if (run.timer) { clearInterval(run.timer); run.timer = null; }
    ensureState();

    var got = { rough: 0, smooth: 0, tide: 0 };
    run.basket.forEach(function (c) {
      if (got[c.kind] != null) got[c.kind]++;
    });
    var parts = [];
    if (got.rough) parts.push(SHELL_NAME.rough + ' +' + got.rough);
    if (got.smooth) parts.push(SHELL_NAME.smooth + ' +' + got.smooth);
    if (got.tide) parts.push(SHELL_NAME.tide + ' +' + got.tide);

    Object.keys(got).forEach(function (k) {
      if (got[k] > 0) {
        addShell(k, got[k], '退潮拾壳');
        S.tide.dex[k] = (S.tide.dex[k] | 0) + got[k];
        if (S.tide.dexSeen.indexOf(k) < 0) S.tide.dexSeen.push(k);
      }
    });

    var totalShells = got.rough + got.smooth + got.tide;
    var bonus = false;
    if (totalShells === 0) {
      /* 滩涂保底：空手而归也至少有一枚粗壳，不让人白走一趟 */
      addShell('rough', 1, '滩涂保底');
      bonus = true;
    }
    var junkKept = run.basket.filter(function (c) { return DEF[c.kind].kind === 'junk'; }).length;
    S.tide.picks += totalShells;
    S.tide.runs++;
    S.tide.clean += run.clean;
    S.tide.release += run.release;
    log('结算', '本次拾获：' + (parts.join('、') || '空手') + (bonus ? '（滩涂保底粗壳 ×1）' : '') +
      '；清滩 ' + run.clean + '，放归 ' + run.release);
    save();

    var invNow = S.shells;
    openModal(
      '<div class="td-modal">' +
        '<h3>回铺结算</h3>' +
        '<p>这一趟退潮，你把摸到的东西带回来了。</p>' +
        '<div class="td-mrow">' +
          (parts.length ? parts.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('')
            : '<span>这趟没摸着完整的壳</span>') +
          (bonus ? '<span class="ok">滩涂保底 · 粗壳 +1</span>' : '') +
          (junkKept ? '<span>竹篮带走杂物 ' + junkKept + '</span>' : '') +
          '<span class="ok">清滩标记 ' + run.clean + '</span>' +
          '<span class="ok">生态放归 ' + run.release + '</span>' +
        '</div>' +
        '<div class="td-mrow">' +
          '<span>粗壳 <b>' + invNow.rough + '</b></span>' +
          '<span>润壳 <b>' + invNow.smooth + '</b></span>' +
          '<span>海青潮线壳 <b>' + invNow.tide + '</b></span>' +
          '<span>备用坯料 <b>' + invNow.spare + '</b></span>' +
        '</div>' +
        '<p>回到画台：<b>外壳可画 ' + outerAvail() + ' 次</b>，<b>内壳可画 ' + innerAvail() + ' 次</b>。找到几个壳，才能画几幅。</p>' +
        '<p style="font-size:10.5px;color:#8A7C64">退潮拾壳为叙事化体验；现实赶海请遵循潮汐时间与安全指引，带走杂物、不破坏生态、幼贝放归。</p>' +
        '<button class="td-mbtn" type="button" id="tdSettleGo">回铺里</button>' +
      '</div>'
    );
    document.getElementById('tdSettleGo').addEventListener('click', function () {
      Snd.paper && Snd.paper();
      closeModal();
      go('shop');
    });
  }

  /* ============ 九、路由与入口 ============ */
  if (SCREENS.indexOf('tide') < 0) SCREENS.push('tide');
  var _go = go;
  go = function (id) {
    if (id === 'tide') {
      if (!unlocked()) { openUnlockHint(); return; }
      clearTimers(); Voice.stop();
      if (typeof closeModal === 'function') closeModal();
      if (typeof closeSheet === 'function') closeSheet();
      SCREENS.forEach(function (s) { var e2 = document.getElementById('scr-' + s); if (e2) e2.classList.toggle('active', s === 'tide'); });
      S.stage = 'tide'; save();
      try {
        renderTide();
      } catch (err) {
        var te = document.getElementById('scr-tide');
        if (te) {
          te.innerHTML = '<div class="v10b-fallback"><p>潮水还没退到位。先回铺里把灯挑亮，等一等再来。</p>' +
            '<button type="button" id="v10TideBack">回小铺</button></div>';
          var tb = te.querySelector('#v10TideBack');
          if (tb) tb.addEventListener('click', function () { try { go('shop'); } catch (e) { } });
        }
      }
      if (typeof syncMute === 'function') syncMute();
      Music.sync && Music.sync();
      return;
    }
    if (run && run.timer && !run.settled) { clearInterval(run.timer); run.timer = null; run.settled = true; }
    return _go.call(null, id);
  };

  var _resume = resumeStage;
  resumeStage = function () {
    if (S && S.stage === 'tide' && unlocked() && S.interludeDone) return go('tide');
    return _resume();
  };

  /* 店铺：壳库存条 + 拾壳入口 */
  function injectShop() {
    ensureState();
    var host = document.getElementById('scr-shop');
    if (!host) return;
    var ui = host.querySelector('.v10ui');
    if (!ui) return;
    var old = ui.querySelector('.td-shopbar');
    if (old) old.remove();
    var ok = unlocked();
    var bar = document.createElement('div');
    bar.className = 'td-shopbar';
    bar.innerHTML =
      '<div class="td-inv">粗壳 <b>' + S.shells.rough + '</b>　润壳 <b>' + S.shells.smooth + '</b>　海青潮线壳 <b>' + S.shells.tide + '</b>' +
      '<em>可画：外壳 ' + outerAvail() + ' 次 · 内壳 ' + innerAvail() + ' 次</em></div>' +
      (ok
        ? '<button type="button" id="v10Tide">退潮拾壳</button>'
        : '<button type="button" id="v10Tide" class="locked">拾壳·等客人</button>');
    var btnRow = ui.querySelector('.v10btn');
    if (btnRow) ui.insertBefore(bar, btnRow); else ui.appendChild(bar);
    document.getElementById('v10Tide').addEventListener('click', function (e) {
      e.stopPropagation();
      Snd.tap && Snd.tap();
      if (!unlocked()) { openUnlockHint(); return; }
      go('tide');
    });
  }
  var _rs = window.renderShop;
  if (typeof _rs === 'function') {
    window.renderShop = function () { var r = _rs.apply(this, arguments); setTimeout(injectShop, 50); return r; };
  }
  var _go2 = go;
  go = function (id) {
    var r = _go2.apply(this, arguments);
    if (id === 'shop') setTimeout(injectShop, 160);
    return r;
  };

  /* 关于本作：加一段合规说明；故事簿：加壳与可画次数 */
  var _about = openAbout;
  if (typeof _about === 'function') {
    openAbout = function () {
      _about();
      var s2 = document.querySelector('#sheet .sheet');
      if (!s2 || s2.querySelector('.td-note-about')) return;
      var p = document.createElement('p');
      p.className = 'td-note-about';
      p.innerHTML = '<b>退潮拾壳 · 现实提醒</b><br>退潮拾壳为叙事化体验；现实赶海请遵循潮汐时间与安全指引，带走杂物、不破坏生态、幼贝放归。';
      var acts = s2.querySelector('.macts');
      if (acts) s2.insertBefore(p, acts); else s2.appendChild(p);
    };
  }
  var _ledger = openLedger;
  if (typeof _ledger === 'function') {
    openLedger = function () {
      _ledger();
      ensureState();
      var list = document.querySelector('#sheet .ledgerlist');
      if (!list || list.querySelector('.td-lg')) return;
      var inv = S.shells;
      var logs = S.tide.log.slice(0, 5).map(function (l) {
        return '<div class="lgline"><b>' + esc(l.type) + '：</b>' + esc(l.text) + '</div>';
      }).join('');
      var d = document.createElement('div');
      d.className = 'ledger-it td-lg';
      d.innerHTML = '<span class="lgi">壳</span><h5>壳与可画次数</h5>' +
        '<p>粗壳 ' + inv.rough + ' · 润壳 ' + inv.smooth + ' · 海青潮线壳 ' + inv.tide + ' · 备用坯料 ' + inv.spare + '</p>' +
        '<div class="lgline"><b>外壳可画：</b>' + outerAvail() + ' 次　<b>内壳可画：</b>' + innerAvail() + ' 次</div>' +
        '<div class="lgline"><b>清滩标记：</b>' + S.tide.clean + '　<b>生态放归：</b>' + S.tide.release + '</div>' +
        (logs || '<div class="lgline"><b>来源：</b>行囊里自带粗壳 ×1、润壳 ×1；退潮拾壳可再添。</div>');
      list.appendChild(d);
    };
  }

})();
