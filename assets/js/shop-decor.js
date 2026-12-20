/* =========================================================
   shop-decor.js — 开门营业与铺内陈设（以谢礼换）
   ========================================================= */
'use strict';

(function () {
  var css = ''
    + '.v8-door{position:absolute;left:50%;transform:translateX(-50%);top:27%;z-index:5;display:flex;flex-direction:column;align-items:center;gap:6px;'
    + 'padding:14px 26px;border-radius:14px;border:1px solid rgba(232,194,122,.45);background:rgba(16,38,43,.72);color:#F4EAD4;letter-spacing:2px;}'
    + '.v8-door b{font-size:16px;font-weight:600;}'
    + '.v8-door span{font-size:11px;color:#C9BFA9;letter-spacing:1px;}'
    + '.v8-shopbar{display:none !important;}'
    + '.v8-shopbtns{position:fixed;left:14px;right:14px;bottom:12px;display:flex;gap:8px;z-index:7;}'
    + '.v8-shopbtns button{flex:1;padding:10px;border-radius:12px;border:1px solid rgba(232,194,122,.3);'
    + 'background:rgba(16,38,43,.66);color:#EADFC8;font-size:12px;letter-spacing:1px;}'
    + '.v8-decor{position:absolute;pointer-events:none;z-index:2;}'
    + '.v8-decor svg{display:block;filter:drop-shadow(0 6px 10px rgba(0,0,0,.35));}'
    + '.v8-decor.cat{left:8%;top:60%;width:64px;}'
    + '.v8-decor.lamp{right:12%;top:34%;width:44px;}'
    + '.v8-decor.flower{right:8%;top:52%;width:40px;}'
    + '.v8-decor.brush{left:12%;top:44%;width:26px;}'
    + '.v8-decor .glow{position:absolute;inset:-30%;background:radial-gradient(circle,rgba(232,194,122,.34),transparent 70%);}'
    + '.v8-sheet{position:fixed;inset:0;z-index:9998;background:rgba(8,20,24,.74);display:flex;align-items:flex-end;justify-content:center;}'
    + '.v8-sheet .s{width:100%;max-width:520px;max-height:76vh;overflow:auto;background:#F7F1E2;color:#2B2B2B;border-radius:16px 16px 0 0;padding:18px 18px 26px;}'
    + '.v8-sheet h4{margin:0 0 4px;font-size:15px;letter-spacing:2px;}'
    + '.v8-sheet .sub{font-size:11px;color:#8B8271;margin:0 0 14px;}'
    + '.v8-sheet .it{display:flex;align-items:center;gap:12px;padding:12px;border-radius:10px;background:#FBF6EA;border:1px solid #E4DAC4;margin-bottom:10px;}'
    + '.v8-sheet .it .n{flex:1;font-size:14px;font-weight:600;}'
    + '.v8-sheet .it .d{font-size:11px;color:#8B8271;font-weight:400;display:block;margin-top:3px;line-height:1.6;}'
    + '.v8-sheet .it button{padding:9px 12px;border-radius:9px;border:none;background:#22343A;color:#F6EEDC;font-size:12px;}'
    + '.v8-sheet .it button.done{background:#DCEFE0;color:#3E6E4C;}'
    + '.v8-sheet .it button:disabled{opacity:.45;}'
    + '.v8-sheet .close{width:100%;margin-top:6px;padding:12px;border-radius:10px;border:none;background:#22343A;color:#F6EEDC;font-size:14px;letter-spacing:2px;}';

  var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);

  var ITEMS = [
    { k: 'flower', n: '窗边干花', cost: 1, d: '海边采的几枝，晾干了插在窗台。' },
    { k: 'lamp', n: '旧油灯', cost: 2, d: '灯下画画，暗处也能看清。' },
    { k: 'cat', n: '阿浪', cost: 2, d: '一只橘猫，总趴在柜台边。' },
    { k: 'brush', n: '狼毫笔', cost: 3, d: '笔锋更稳，落笔更利落。' }
  ];

  var SVGS = {
    cat: '<svg viewBox="0 0 64 56"><g fill="#D98E4A"><ellipse cx="32" cy="34" rx="20" ry="16"/><path d="M16 22 l4 -12 l10 8 z"/><path d="M48 22 l-4 -12 l-10 8 z"/></g><g fill="#2B2B2B"><circle cx="24" cy="30" r="2.2"/><circle cx="40" cy="30" r="2.2"/><path d="M30 36 q2 2 4 0" stroke="#2B2B2B" stroke-width="1.6" fill="none"/></g></svg>',
    lamp: '<svg viewBox="0 0 44 72"><rect x="8" y="26" width="28" height="30" rx="4" fill="#E8C27A"/><rect x="14" y="10" width="16" height="18" rx="6" fill="#F4E2B4"/><rect x="6" y="54" width="32" height="10" rx="3" fill="#8C5A3C"/><path d="M22 6 v6" stroke="#8C5A3C" stroke-width="2"/></svg>',
    flower: '<svg viewBox="0 0 40 64"><g stroke="#7A6B4F" stroke-width="2" fill="none"><path d="M20 60 L16 24"/><path d="M20 60 L22 20"/><path d="M20 60 L27 28"/></g><g fill="#D9A25A"><circle cx="16" cy="22" r="4"/><circle cx="22" cy="18" r="4"/><circle cx="27" cy="26" r="3.6"/></g></svg>',
    brush: '<svg viewBox="0 0 26 80"><rect x="9" y="6" width="8" height="50" rx="4" fill="#8C5A3C"/><path d="M9 56 h8 l-4 18 z" fill="#2B2B2B"/></svg>'
  };

  function ensureDecor() { if (!S.decor) S.decor = { flower: false, lamp: false, cat: false, brush: false }; return S.decor; }

  function paintDecor(host) {
    var d = ensureDecor();
    Object.keys(SVGS).forEach(function (k) {
      if (!d[k]) return;
      if (host.querySelector('.v8-decor.' + k)) return;
      var el = document.createElement('div');
      el.className = 'v8-decor ' + k;
      el.innerHTML = SVGS[k] + (k === 'lamp' ? '<div class="glow"></div>' : '');
      host.appendChild(el);
    });
  }

  /* 人情抵谢礼：每 4 点人情抵 1 件，最多抵 1 件，最低价 1 件 */
  function realCost(base) {
    var cut = (typeof window.V8WarmCut === 'function') ? (window.V8WarmCut() | 0) : 0;
    return Math.max(1, base - Math.min(1, cut));
  }

  function openDecorSheet() {
    var d = ensureDecor();
    var wrap = document.createElement('div');
    wrap.className = 'v8-sheet';
    wrap.innerHTML = '<div class="s"><h4>铺里的东西</h4><p class="sub">用客人留下的谢礼换。现有的谢礼：' + (S.tags | 0) + ' 件。</p>' +
      ITEMS.map(function (it) {
        var owned = d[it.k];
        var cost = realCost(it.cost);
        var can = !owned && (S.tags | 0) >= cost;
        return '<div class="it"><div class="n">' + it.n + '<span class="d">' + it.d + '</span></div>' +
          (owned ? '<button class="done" type="button" disabled>已在铺里</button>'
                 : '<button type="button" data-k="' + it.k + '"' + (can ? '' : ' disabled') + '>' +
                   (cost < it.cost ? '<s style="opacity:.55">' + it.cost + '</s> ' : '') + cost + ' 件谢礼</button>') +
          '</div>';
      }).join('') +
      '<button class="close" type="button">收起</button></div>';
    document.body.appendChild(wrap);
    wrap.addEventListener('click', function (e) {
      if (e.target === wrap || e.target.classList.contains('close')) { wrap.remove(); return; }
      var b = e.target.closest('button[data-k]');
      if (!b || b.disabled) return;
      var it = ITEMS.filter(function (x) { return x.k === b.getAttribute('data-k'); })[0];
      if (!it) return;
      var cost = realCost(it.cost);
      if ((S.tags | 0) < cost) return;
      S.tags = (S.tags | 0) - cost;
      ensureDecor()[it.k] = true;
      Snd.paper(); save();
      wrap.remove();
      renderShop();
    });
  }
  window.V8OpenDecor = openDecorSheet;

  function injectShopUI() {
    var host = document.getElementById('scr-shop');
    if (!host) return;
    if (host.querySelector('.v8-door')) return;
    var ep1 = S.ep1 || {}, ep3 = S.ep3 || {}, ep4 = S.ep4 || {};
    var next = (!ep1.completed) ? 'ep1' : (!ep3.done ? 'ep3' : (!ep4.done ? 'ep4' : null));
    // 还有客人时，不要先显示“今日打烊”
    var sd = host.querySelector('.shopdone');
    if (sd && next) sd.style.display = 'none';

    var door = document.createElement('button');
    door.className = 'v8-door';
    door.type = 'button';
    door.innerHTML = next
      ? '<b>开门营业</b><span>今天还有客人没来</span>'
      : '<b>今日已打烊</b><span>明天潮水会带来新的故事</span>';
    host.appendChild(door);
    door.addEventListener('click', function () {
      Snd.paper && Snd.paper();
      if (!next) { toast && toast('今天的客人都来了。'); return; }
      var btn = document.querySelector(next === 'ep1' ? '#shLetter' : next === 'ep3' ? '#shLetter2' : '#shLetter3');
      if (btn) btn.click();
    });

    var btns = document.createElement('div');
    btns.className = 'v8-shopbtns';
    btns.innerHTML = '<button type="button" id="v8DecorBtn">铺里的东西 · <b>' + (S.tags | 0) + '</b></button>'
      + '<button type="button" id="v8QuizBtn2">潮汐考</button>'
      + '<button type="button" id="v8LedgerBtn2">故事簿</button>';
    host.appendChild(btns);
    document.getElementById('v8DecorBtn').addEventListener('click', function () { Snd.paper(); openDecorSheet(); });
    document.getElementById('v8QuizBtn2').addEventListener('click', function () { Snd.tap(); go('quiz'); });
    document.getElementById('v8LedgerBtn2').addEventListener('click', function () { Snd.paper(); if (typeof openLedger === 'function') openLedger(); });

    paintDecor(host);
  }

  var _renderShop2 = renderShop;
  renderShop = function () {
    _renderShop2();
    setTimeout(injectShopUI, 30);
  };
})();
