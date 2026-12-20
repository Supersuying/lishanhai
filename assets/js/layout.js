/* =========================================================
   layout.js — 版式与响应式：双端适配、卡片限宽、浮层层级与点击穿透
   ========================================================= */
'use strict';
(function () {

  var CSS = ''
    /* ---- 属性数值预览：按钮/卡片上一律不显示 ---- */
    + '.gm-opt .or{display:none!important;}'
    + '.sw-attr{display:none!important;}'
    + '.sw-attrtip{display:none!important;}'
    + '#swDlg .cta-row .btn{min-height:auto!important;padding:13px 16px!important;}'
    + '.gm-opt .os{color:rgba(240,228,204,.72);margin-top:2px;}'
    /* ---- 立绘：底部安全区，不压对话框 ---- */
    + '.v8-cast{bottom:calc(env(safe-area-inset-bottom,0px) + 112px)!important;}'
    + '.v8fig{bottom:0!important;}'
    + '@media (min-height:800px){.v8-cast{bottom:calc(env(safe-area-inset-bottom,0px) + 132px)!important;}}'
    /* ---- 兜底面板 ---- */
    + '.v10b-fallback{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:32px;text-align:center;color:#EFE2C6;z-index:9;}'
    + '.v10b-fallback p{font-size:14px;line-height:1.95;letter-spacing:1px;color:rgba(239,226,198,.86);max-width:19em;margin:0;}'
    + '.v10b-fallback button{min-height:46px;padding:0 26px;border-radius:12px;border:1px solid rgba(232,194,122,.5);background:rgba(232,194,122,.92);color:#22343A;font-size:15px;letter-spacing:2px;font-weight:700;}'
    /* ---- 补网结（阶段 11 重做） ---- */
    + '.net-knot.loose{background:rgba(232,194,122,.16)!important;border:1px dashed rgba(232,194,122,.72)!important;color:#F4D28C!important;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;}'
    + '.net-knot.loose .nl-wave{position:absolute;inset:-6px;border-radius:50%;border:1px dashed rgba(232,194,122,.32);pointer-events:none;}'
    + '.net-knot.loose span{font-size:9px;letter-spacing:0;line-height:1;}'
    + '.net-knot.loose.held{box-shadow:0 0 0 3px #E8C27A,0 0 20px rgba(232,194,122,.55);transform:scale(1.1);z-index:3;}'
    + '.net-knot.loose.done{opacity:.5;border-style:solid!important;box-shadow:none;}'
    + '.net-eye{position:absolute;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;border:1px solid rgba(232,194,122,.45);display:flex;align-items:center;justify-content:center;font-size:9.5px;color:rgba(240,228,204,.8);background:rgba(10,28,26,.55);z-index:2;}'
    + '.net-eye.done{border-color:#E8C27A;color:#22343A;background:rgba(232,194,122,.92);font-weight:700;}'
    /* ---- 辨形：读出的字形标记 ---- */
    + '.v9g-read{position:absolute;left:50%;top:6%;transform:translateX(-50%);font-style:normal;font-size:15px;letter-spacing:2px;color:#C6543B;background:rgba(255,248,232,.92);border-radius:4px;padding:0 6px;box-shadow:0 2px 8px rgba(0,0,0,.22);z-index:4;}'
    /* ---- 客来面板里的旁白收束句 ---- */
    + '.gm-line .gm-narr,.gm-narr{display:block;margin-top:4px;font-style:italic;font-size:11.5px;letter-spacing:.8px;color:#E8C27A;opacity:.95;}'
    + '.gm-line{font-size:13.5px!important;line-height:1.85!important;letter-spacing:.3px;}'
    + '.gm-card{height:46vh!important;max-height:46vh!important;overflow-y:auto;-webkit-overflow-scrolling:touch;}'
    /* 互动浮层：未展开时不吃点击（否则会把选项按钮挡住） */
    + '.v9g-int:not(.on){pointer-events:none!important;visibility:hidden!important;}'
    + '.v9g-int.on{pointer-events:auto!important;visibility:visible!important;}'
    + '.gm-next{display:block;width:100%;margin-top:10px;min-height:42px;border-radius:10px;border:1px dashed rgba(150,120,70,.45);background:rgba(255,250,238,.65);color:#7A5B32;font-size:13px;letter-spacing:2px;font-weight:600;}'
    + '.gm-next:active{background:rgba(232,194,122,.22);}'
    /* 画壳动作：点睛连线 / 提亮光点 */
    + '.v9g-stroke{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:6;}'
    + '.v9g-glint{position:absolute;width:28px;height:28px;margin:-14px 0 0 -14px;border-radius:50%;pointer-events:none;z-index:6;'
    + 'background:radial-gradient(circle,#FFF8E0 0%,#E8B35B 52%,rgba(232,179,91,0) 76%);animation:v9glint .9s ease-in-out infinite;}'
    + '@keyframes v9glint{0%,100%{transform:scale(.7);opacity:.75}50%{transform:scale(1.25);opacity:1}}'
    /* 背景图层不吃点击（否则会挡住店铺里的窗边/木架等按钮） */
    + '.v10bg{pointer-events:none!important;}'
    /* 店铺场景固定为容器的 2 倍：不随视口变化，桌面/手机同一张画面 */
    + '.v10world{width:200%!important;}'
    + '.v10hero{width:140px!important;}'
    /* 底部：壳条与四按钮在窄宽下不溢出 */
    + '.td-shopbar{flex-wrap:wrap!important;}'
    + '.td-shopbar .td-inv{flex:1 1 100%!important;min-width:0!important;}'
    + '.v10btn{gap:6px!important;padding:8px 8px 14px!important;}'
    + '.v10btn button{font-size:12.5px!important;letter-spacing:1px!important;padding:11px 0 9px!important;min-width:0!important;}'
    /* 桌面：客人卡片收窄居中，避免一行文字拉满全屏 */
    + '@media (min-width:400px){'
    + 'body{display:flex!important;align-items:center!important;justify-content:center!important;}'
    + '.app{width:auto!important;height:min(844px,96vh)!important;aspect-ratio:390/844!important;border-radius:26px!important;margin:0 auto!important;}'
    + '.v10hero{width:140px!important;}'
    + '.gm{inset:0!important;margin:auto!important;width:min(390px,96vw)!important;height:min(844px,96vh)!important;border-radius:26px;overflow:hidden;}'
    + '.gm-card{height:46%!important;max-height:46%!important;max-width:calc(100% - 24px)!important;margin-left:auto!important;margin-right:auto!important;padding:16px 18px 14px!important;}'
    + '.gm-fig{bottom:46%!important;height:40%!important;max-height:none!important;}'
    + '.gm-line{font-size:13.5px!important;line-height:1.8!important;}'
    + '.gm-ask{font-size:15.5px!important;line-height:1.75!important;}'
    + '.gm-name{font-size:21px!important;}'
    + '.v9g-int{inset:0!important;margin:auto!important;width:min(390px,96vw)!important;height:min(844px,96vh)!important;}'
    + '.v9g-box{max-width:calc(100% - 24px)!important;}'
    + '.v8-tut{inset:0!important;margin:auto!important;width:min(390px,96vw)!important;height:min(844px,96vh)!important;border-radius:26px;overflow:hidden;}'
    + '.dlg-box{max-width:calc(100% - 24px)!important;}'
    + '}'
    + '.v9g-start{display:block;width:100%;margin:12px 0 6px;min-height:44px;border-radius:10px;border:1px dashed rgba(232,194,122,.6);background:rgba(232,194,122,.14);color:#F4D28C;font-size:13px;letter-spacing:2px;font-weight:600;}'
    + '.v9g-start:active{background:rgba(232,194,122,.26);}';
  var st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);

  function hint(txt) {
    try {
      if (window.V9 && typeof window.V9.hint === 'function') return window.V9.hint(txt);
      if (typeof window.toast === 'function') return window.toast(txt);
      if (window.V9Attr && typeof window.V9Attr.hint === 'function') return window.V9Attr.hint(txt);
    } catch (e) { }
  }

  /* ---------- 1) 重复提示：只删不加 ---------- */
  function killDupTips() {
    var tips = document.querySelectorAll('.sw-attrtip');
    for (var i = 0; i < tips.length; i++) tips[i].parentNode && tips[i].parentNode.removeChild(tips[i]);
    /* 兜底：同一父节点下连续重复的同类提示，只留第一个 */
    ['#swDlg .dlg-box', '#swDlg .cft'].forEach(function (sel) {
      var box = document.querySelector(sel);
      if (!box) return;
      var seen = {}, kids = box.children;
      for (var j = kids.length - 1; j >= 0; j--) {
        var el = kids[j];
        if (!el || el.nodeType !== 1) continue;
        var t = (el.textContent || '').replace(/\s/g, '');
        if (t.length < 6) continue;
        if (seen[t]) { box.removeChild(el); } else { seen[t] = 1; }
      }
    });
  }
  setInterval(killDupTips, 320);

  /* ---------- 2) 选择后：用轻量小字回响属性增减 ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;

    var opt = t.closest('.gm-opt');
    if (opt) {
      var or = opt.querySelector('.or');
      var raw = or ? (or.textContent || '').replace(/^得到[:：]?/, '').trim() : '';
      if (raw) setTimeout(function () { hint('这一选 · ' + raw.replace(/\s+/g, ' ')); }, 300);
      return;
    }

    var sw = t.closest('#swGift,#swKeep,#swNote');
    if (sw) {
      var tip = sw.getAttribute('title') || '';
      if (!tip) {
        var s = sw.querySelector('.sw-attr');
        tip = s ? (s.textContent || '').trim() : '';
      }
      if (tip) setTimeout(function () { hint('这一选 · ' + tip.replace(/\s+/g, ' ')); }, 340);
    }
  }, true);

  /* ---------- 3) 页面兜底：空白页给"回小铺" ---------- */
  function ensureTideScreen() {
    var t = document.getElementById('scr-tide');
    if (t) return t;
    var host = document.querySelector('.app') || document.querySelector('#app') || document.body;
    t = document.createElement('section');
    t.id = 'scr-tide';
    t.className = 'screen';
    host.appendChild(t);
    return t;
  }

  function fallbackIn(el, msg) {
    if (!el) return;
    if (el.querySelector('.v10b-fallback')) return;
    el.innerHTML = '';
    var d = document.createElement('div');
    d.className = 'v10b-fallback';
    d.innerHTML = '<p>' + msg + '</p><button type="button" data-v10b-back>回小铺</button>';
    el.appendChild(d);
    var b = d.querySelector('[data-v10b-back]');
    b.addEventListener('click', function () {
      try { if (typeof window.go === 'function') window.go('shop'); } catch (e) { }
    });
  }

  var blankTicks = 0;
  setInterval(function () {
    var act = document.querySelectorAll('.screen.active');
    if (!act.length) { blankTicks++; } else { blankTicks = 0; }
    if (blankTicks >= 2) {
      blankTicks = 0;
      try { if (typeof window.go === 'function') window.go('shop'); } catch (e) { }
    }

    var tide = document.getElementById('scr-tide');
    if (!tide || !tide.classList.contains('active')) return;
    if (tide.querySelector('.v10b-fallback')) return;
    var hasUI = tide.querySelector('.craft,.td-hud,.td-settle,.td-noshell,.td-clue,button,.td-invline');
    if (!hasUI && (tide.textContent || '').replace(/\s/g, '').length < 10) {
      fallbackIn(tide, '潮水还没退到位。先把阿蚝伯与绣娘的故事听完，再来滩涂看看。');
    }
  }, 700);

  /* 首屏若 scr-tide 不存在但路由切到 tide，提前建好，避免整屏空白 */
  setTimeout(ensureTideScreen, 900);

  /* 新客人入口兜底：商店重绘把门口按钮冲掉时补回来 */
  setInterval(function () {
    try {
      var shop = document.getElementById('scr-shop');
      if (!shop || !shop.classList.contains('active')) return;
      if (!window.V9Extra || typeof V9Extra.pending !== 'function') return;
      if (!V9Extra.pending()) return;
      if (shop.querySelector('#v9Door') || shop.querySelector('#v10Door')) return;
      V9Extra.inject();
    } catch (e) { }
  }, 1200);

  /* ---------- 4) 立绘层：把 .v8-cast 显式压在 .dlg 之下 ---------- */
  setTimeout(function () {
    var cs = document.querySelectorAll('.v8-cast');
    for (var i = 0; i < cs.length; i++) {
      cs[i].style.zIndex = '3';
      cs[i].style.bottom = 'calc(env(safe-area-inset-bottom,0px) + 112px)';
      cs[i].style.top = '0';
      cs[i].style.height = 'auto';
      cs[i].style.overflow = 'visible';
    }
    var dlgs = document.querySelectorAll('.dlg');
    for (var j = 0; j < dlgs.length; j++) {
      var z = parseInt(getComputedStyle(dlgs[j]).zIndex, 10);
      if (!z || z < 4) dlgs[j].style.zIndex = '6';
    }
  }, 1000);

  window.V10B = { version: '1.0', killDupTips: killDupTips };
})();
