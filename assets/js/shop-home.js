/* =========================================================
   shop-home.js — 潮汐壳画铺主页：明亮小铺 + 流式排版
   ========================================================= */
'use strict';

(function () {
  var css = ''
    + '.v9shop{position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;background:#20342e;}'
    + '.v9inner{position:relative;min-height:138vh;display:flex;flex-direction:column;background:url("assets/img/scene/shop_daylight.webp") center/cover no-repeat;}'
    + '.v9hot{position:absolute;z-index:3;width:52px;height:52px;border-radius:50%;border:1px solid rgba(255,244,220,.75);'
    + 'background:rgba(20,40,36,.42);color:#FFF6E4;font-size:11px;letter-spacing:1px;display:flex;align-items:center;justify-content:center;'
    + 'opacity:.9;animation:v9pulse 2.4s ease-in-out infinite;}'
    + '@keyframes v9pulse{0%,100%{box-shadow:0 0 0 0 rgba(232,194,122,.45)}50%{box-shadow:0 0 0 9px rgba(232,194,122,0)}}'
    + '.v9hint{position:absolute;z-index:2;right:14px;top:12px;font-size:11px;color:rgba(255,246,228,.8);letter-spacing:1px;}'
    + '.v9shop::before{content:"";position:absolute;inset:0;pointer-events:none;'
    + 'background:linear-gradient(180deg,rgba(22,36,32,.42),rgba(22,36,32,.10) 34%,rgba(18,30,26,.18) 60%,rgba(14,26,24,.72));}'
    + '.v9top{position:relative;z-index:2;padding:12px 16px 6px;text-align:center;}'
    + '.v9sign{display:inline-block;padding:8px 22px 9px;border-radius:10px;background:rgba(252,243,226,.94);color:#3A3226;'
    + 'box-shadow:0 6px 18px rgba(0,0,0,.28),0 0 0 1px rgba(180,150,90,.35);}'
    + '.v9sign b{display:block;font-size:17px;letter-spacing:5px;font-family:"STKaiti","KaiTi",serif;}'
    + '.v9sign span{display:block;font-size:11px;color:#7A6C54;letter-spacing:2px;margin-top:2px;}'
    + '.v9wall{position:relative;z-index:2;display:flex;gap:8px;padding:6px 14px 4px;overflow-x:auto;}'
    + '.v9wall::-webkit-scrollbar{display:none;}'
    + '.v9wt{flex:0 0 auto;padding:7px 12px;border-radius:10px;background:rgba(250,240,222,.92);color:#3A3226;'
    + 'font-size:11px;text-align:center;box-shadow:0 4px 10px rgba(0,0,0,.2);border:1px solid rgba(160,130,70,.25);}'
    + '.v9wt b{display:block;font-size:13px;margin-top:2px;letter-spacing:1px;}'
    + '.v9wallh{position:relative;z-index:2;font-size:11px;color:rgba(255,246,228,.8);letter-spacing:2px;padding:2px 16px 0;text-align:center;}'
    + '.v9main{position:relative;z-index:2;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:10px 18px;min-height:0;}'
    + '.v9letter{width:100%;max-width:330px;padding:14px 16px;border-radius:12px;background:rgba(252,246,232,.96);'
    + 'border:1px solid rgba(180,150,90,.35);color:#2E2A22;box-shadow:0 10px 26px rgba(0,0,0,.3);text-align:left;}'
    + '.v9letter .lt-top{font-size:10px;color:#8B7B5E;letter-spacing:2px;}'
    + '.v9letter .lt-title{display:block;font-size:16px;margin:4px 0;font-family:"STKaiti","KaiTi",serif;}'
    + '.v9letter .lt-sub{display:block;font-size:11px;color:#7A6C54;}'
    + '.v9letter .lt-seal{float:right;width:26px;height:26px;border-radius:50%;background:#B03A30;color:#FFF6EC;'
    + 'font-size:13px;line-height:26px;text-align:center;margin-top:-6px;}'
    + '.v9door{padding:15px 34px;border-radius:14px;background:rgba(20,40,36,.85);border:1px solid rgba(232,194,122,.6);'
    + 'color:#F6EEDC;letter-spacing:2px;box-shadow:0 8px 22px rgba(0,0,0,.3);}'
    + '.v9door b{display:block;font-size:16px;}'
    + '.v9door span{display:block;font-size:11px;color:#C9BFA9;margin-top:3px;letter-spacing:1px;}'
    + '.v9closed{padding:12px 22px;border-radius:12px;background:rgba(20,40,36,.72);color:#E8DCC0;font-size:13px;text-align:center;letter-spacing:2px;}'
    + '.v9btn{position:relative;z-index:4;display:flex;gap:9px;padding:10px 12px 18px;}'
    + '.v9btn button{flex:1;position:relative;padding:15px 4px 13px;border-radius:11px;'
    + 'font-family:"STKaiti","KaiTi","Songti SC",serif;font-size:16px;letter-spacing:3px;'
    + 'color:#3A3226;border:1px solid #C9A227;'
    + 'background:linear-gradient(180deg,#FDF3DC 0%,#F0DFB8 55%,#E4CFA2 100%);'
    + 'box-shadow:0 7px 16px rgba(0,0,0,.32),inset 0 1px 0 rgba(255,255,255,.75),inset 0 -2px 4px rgba(150,120,60,.25);}'
    + '.v9btn button::before{content:"";position:absolute;left:50%;top:5px;transform:translateX(-50%);'
    + 'width:5px;height:5px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FFF6D8,#B08A2E);'
    + 'box-shadow:0 1px 1px rgba(0,0,0,.35);}'
    + '.v9btn button b{color:#B03A30;font-size:15px;}'
    + '.v9hero{position:absolute;left:50%;top:26%;width:34%;max-width:170px;transform:translateX(-50%);z-index:3;cursor:pointer;'
    + 'filter:drop-shadow(0 10px 18px rgba(0,0,0,.35));animation:v9breath 3.4s ease-in-out infinite;}'
    + '@keyframes v9breath{0%,100%{transform:translateX(-50%) translateY(0) scale(1)}50%{transform:translateX(-50%) translateY(-3px) scale(1.012)}}'
    + '.v9hero:active{animation:none;transform:translateX(-50%) scale(.97);}'
    + '.v9hero.off{display:none;}'
    + '.v9bubble{position:absolute;left:50%;bottom:60%;transform:translate(-50%,6px);z-index:5;max-width:220px;'
    + 'padding:8px 14px;border-radius:12px;background:rgba(252,246,232,.96);color:#3A3226;font-size:12px;line-height:1.6;'
    + 'box-shadow:0 6px 16px rgba(0,0,0,.28);opacity:0;pointer-events:none;transition:opacity .3s,transform .3s;}'
    + '.v9bubble.on{opacity:1;transform:translate(-50%,0);}'
    + '.v9spark{position:absolute;z-index:6;pointer-events:none;width:6px;height:6px;border-radius:50%;'
    + 'background:radial-gradient(circle,#FFF3C8,#E8B84A);animation:v9spark .9s ease-out forwards;}'
    + '@keyframes v9spark{0%{opacity:1;transform:translate(0,0) scale(1)}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(.3)}}'
    + '.v9btn button:active{transform:translateY(1px);box-shadow:0 3px 8px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.5);}';

  var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
  // 桌面端：窄栏居中，不拉伸
  var desk = document.createElement('style');
  desk.textContent = '@media (min-width:640px){body{background:#0b1a1d;display:flex;justify-content:center;align-items:flex-start;}'
    + '.app{margin:0 auto;box-shadow:0 0 60px rgba(0,0,0,.5);}'
    + '.app, .v9shop{max-height:100vh;}}';
  document.head.appendChild(desk);

  function nextLetter() {
    var ep1 = S.ep1 || {}, ep3 = S.ep3 || {}, ep4 = S.ep4 || {};
    if (!ep1.completed) return { k: 'ep1', title: '《留白》', sub: '绣娘 · 把绣绷搬到了窗边', btn: '#shLetter' };
    if (!ep3.done) return { k: 'ep3', title: '《第七道石阶》', sub: '陈阿婆 · 把一枚磨平的旧壳放在案上', btn: '#shLetter2' };
    if (!ep4.done) return { k: 'ep4', title: '《两半的网》', sub: '林向北 · 背包里揣着半张旧网', btn: '#shLetter3' };
    return null;
  }

  function renderShopV9() {
    if (!S.interludeDone) return go('interlude');
    var el = document.getElementById('scr-shop');
    var nx = nextLetter();

    var tags = (S.ledger || []).map(function (it, i) {
      return '<button class="v9wt" type="button" data-tag="' + i + '"><span>' + esc(it.title) + '</span><b>' + esc(it.teller) + '</b></button>';
    }).join('');

    el.innerHTML =
      '<div class="v9shop"><div class="v9inner">' +
      '<div class="v9hint">向下滑 ↓</div>' +
        '<div class="v9top"><div class="v9sign"><b>潮汐壳画铺</b><span>一枚壳画，换一个故事</span></div></div>' +
        (tags ? '<div class="v9wallh">故事墙</div><div class="v9wall">' + tags + '</div>' : '') +
        '<div class="v9main">' +
          (nx
            ? '<button class="v9letter" type="button" id="v9LetterBtn">' +
                '<span class="lt-top">新到的故事信</span>' +
                '<span class="lt-seal">拆</span>' +
                '<span class="lt-title">' + nx.title + '</span>' +
                '<span class="lt-sub">' + nx.sub + '</span></button>' +
              '<button class="v9door" type="button" id="v9Door"><b>开门营业</b><span>今天还有客人没来</span></button>'
            : '<div class="v9closed">今日打烊<br>明天，会是谁带着故事来呢？</div>') +
        '</div>' +
        '<div class="v9btn">' +
          '<button type="button" id="v9Decor">铺里的东西<br><b>' + (S.tags | 0) + '</b></button>' +
          '<button type="button" id="v9Quiz">潮汐考</button>' +
          '<button type="button" id="v9Ledger">故事簿<br><b>' + (S.ledger || []).length + '</b></button>' +
          '<button type="button" id="v9Restart">重来</button>' +
        '</div>' +
      '<img class="v9hero" id="v9Hero" src="assets/img/scene/hero_stand.webp" alt="掌柜" draggable="false">' +
      '<div class="v9bubble" id="v9Bubble"></div>' +
      '<button class="v9hot" type="button" id="hotWindow" style="left:80%;top:19%;">窗边</button>' +
      '<button class="v9hot" type="button" id="hotShelf" style="left:5%;top:21%;">木架</button>' +
      '<button class="v9hot" type="button" id="hotDoor" style="left:16%;top:56%;">门口</button>' +
      '</div></div>';

    Array.prototype.forEach.call(el.querySelectorAll('.v9wt'), function (b) {
      b.addEventListener('click', function () { Snd.paper(); if (typeof openLedger === 'function') openLedger(); });
    });

    if (nx) {
      var goLetter = function () {
        Snd.paper();
        if (nx.k === 'ep1') { var e = S.ep1 || {}; e.opened = true; save(); go('story2'); }
        else if (nx.k === 'ep3') { if (!S.ep3) S.ep3 = {}; S.ep3.opened = true; save(); go('story3'); }
        else { if (!S.ep4) S.ep4 = {}; S.ep4.opened = true; save(); go('story4'); }
      };
      document.getElementById('v9LetterBtn').addEventListener('click', goLetter);
      document.getElementById('v9Door').addEventListener('click', goLetter);
    }

    document.getElementById('v9Decor').addEventListener('click', function () {
      Snd.paper();
      if (window.V8OpenDecor) window.V8OpenDecor();
    });
    document.getElementById('v9Quiz').addEventListener('click', function () { Snd.tap(); go('quiz'); });
    document.getElementById('v9Ledger').addEventListener('click', function () { Snd.paper(); if (typeof openLedger === 'function') openLedger(); });
    document.getElementById('v9Restart').addEventListener('click', function () {
      Snd.paper(); if (window.V8Restart) window.V8Restart();
    });

    // 主角互动
    (function () {
      var hero = document.getElementById('v9Hero');
      var bubble = document.getElementById('v9Bubble');
      var lines = [
        '……来了。今天风小，适合晾壳。',
        '你站在这儿，就像你爷爷年轻的时候。',
        '我？我是从城里回来的。慢慢就会画了。',
        '喏，那枚壳画，是我头一回画成的。',
        '别急，壳不认急人。'
      ];
      var idx = 0, timer = null;
      hero.addEventListener('click', function (e) {
        e.stopPropagation();
        Snd.tap && Snd.tap();
        bubble.textContent = lines[idx % lines.length]; idx++;
        bubble.classList.add('on');
        clearTimeout(timer);
        timer = setTimeout(function () { bubble.classList.remove('on'); }, 2400);
        // 星光
        var r = hero.getBoundingClientRect();
        var host = document.querySelector('.v9shop');
        var hr = host.getBoundingClientRect();
        for (var i = 0; i < 10; i++) {
          var sp = document.createElement('div');
          sp.className = 'v9spark';
          sp.style.left = (r.left - hr.left + r.width / 2) + 'px';
          sp.style.top = (r.top - hr.top + r.height * 0.35) + 'px';
          var ang = Math.random() * Math.PI * 2, d = 30 + Math.random() * 50;
          sp.style.setProperty('--dx', (Math.cos(ang) * d).toFixed(1) + 'px');
          sp.style.setProperty('--dy', (Math.sin(ang) * d - 20).toFixed(1) + 'px');
          host.appendChild(sp);
          (function (el) { setTimeout(function () { el.remove(); }, 950); })(sp);
        }
      });
    })();

    // 店景互动
    document.getElementById('hotWindow').addEventListener('click', function () {
      Snd.paper && Snd.paper();
      toast && toast('窗外是银滩。今天退潮早，海面亮得像一块新磨的壳。');
    });
    document.getElementById('hotShelf').addEventListener('click', function () {
      Snd.paper && Snd.paper();
      if (typeof openLedger === 'function') openLedger();
    });
    document.getElementById('hotDoor').addEventListener('click', function () {
      var d = document.getElementById('v9Door');
      if (d) d.click(); else toast && toast('今天的客人都来过了，门牌已经翻到“打烊”。');
    });

    // 陈设装饰
    if (window.V8PaintDecor) window.V8PaintDecor(el);
  }

  renderShop = renderShopV9;

  /* 让 v8d 的陈设面板可被新主页调用 */
  window.V8PaintDecor = function (host) {
    if (!S.decor) return;
    var map = { cat: 'cat', lamp: 'lamp', flower: 'flower', brush: 'brush' };
    Object.keys(map).forEach(function (k) {
      if (!S.decor[k] || host.querySelector('.v8-decor.' + k)) return;
      var el = document.createElement('div');
      el.className = 'v8-decor ' + k;
      el.style.cssText = 'left:50%;top:56%;transform:translate(-50%,0);opacity:0.9;';
      el.innerHTML = '<span style="font-size:22px">' + ({ cat: '🐈', lamp: '🏮', flower: '🌾', brush: '🖌' }[k]) + '</span>';
      host.appendChild(el);
    });
  };
})();
