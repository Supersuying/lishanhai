/* =========================================================
   shop-scene.js — 店铺立体场景：横向滑动 + 主角走动
   ========================================================= */
'use strict';

(function () {
  var css = ''
    + '.v10vp{position:absolute;inset:0;overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;background:#20342e;}'
    + '.v10vp::-webkit-scrollbar{display:none;}'
    + '.v10world{position:relative;width:200%;height:100%;flex:0 0 auto;}'
    + '.v10bg{position:absolute;inset:0;background:url("assets/img/scene/shop_pano.webp") center/cover no-repeat;'
    + 'transform:translateZ(0);}'
    + '.v10bg::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,34,30,.16),rgba(20,34,30,0) 30%,rgba(16,28,24,.35));}'
    + '.v10floor{position:absolute;left:0;right:0;bottom:0;height:46%;cursor:pointer;}'
    + '.v10hero{position:absolute;left:50%;bottom:13%;width:36vw;max-width:150px;aspect-ratio:265/580;height:auto;'
    + 'background-repeat:no-repeat;background-size:400% 100%;background-position:0 0;'
    + 'transform-origin:50% 100%;cursor:pointer;z-index:3;'
    + 'will-change:left,transform;}'
    /* 走路：四帧循环（接触—抬腿—接触—抬腿），逐帧切换，不是整图平移 */
    + '.v10hero.walking{}'
    + '@keyframes walkcycle{from{background-position:0% 0}to{background-position:100% 0}}'
    + '.v10hero::after{content:"";position:absolute;left:50%;bottom:-5px;width:78%;height:15px;'
    + 'transform:translateX(-50%);border-radius:50%;filter:blur(1.2px);'
    + 'background:radial-gradient(ellipse at center,rgba(0,0,0,.46),rgba(0,0,0,0) 72%);}'
    + '.v10hero.idle{animation:v10breath 3.6s ease-in-out infinite;}'
    + '@keyframes v10breath{0%,100%{filter:brightness(1)}50%{filter:brightness(1.03)}}'
    + '.v10hot{position:absolute;z-index:4;width:56px;height:56px;border-radius:50%;border:1px solid rgba(255,244,220,.8);'
    + 'background:rgba(20,40,36,.36);color:#FFF6E4;font-size:11px;letter-spacing:1px;display:flex;align-items:center;justify-content:center;'
    + 'animation:v10pulse 2.4s ease-in-out infinite;}'
    + '@keyframes v10pulse{0%,100%{box-shadow:0 0 0 0 rgba(232,194,122,.45)}50%{box-shadow:0 0 0 10px rgba(232,194,122,0)}}'
    + '.v10ui{position:absolute;inset:0;pointer-events:none;display:flex;flex-direction:column;z-index:6;}' + '.v10ui > *{pointer-events:none;}'
    + '.v10ui button{pointer-events:auto;}' + '.v10ui > *{pointer-events:none;}' + '.v10ui button{pointer-events:auto;}'
    + '.v10top{display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 12px 0;}'
    + '.v10sign{display:inline-block;padding:7px 22px;border-radius:10px;background:rgba(252,243,226,.94);color:#3A3226;'
    + 'box-shadow:0 6px 18px rgba(0,0,0,.26),0 0 0 1px rgba(180,150,90,.35);text-align:center;}'
    + '.v10sign b{display:block;font-size:16px;letter-spacing:5px;font-family:"STKaiti","KaiTi",serif;}'
    + '.v10sign span{font-size:10px;color:#7A6C54;letter-spacing:2px;}'
    + '.v10wall{display:flex;gap:8px;max-width:100%;overflow-x:auto;padding:2px 4px;}'
    + '.v10wt{flex:0 0 auto;padding:6px 11px;border-radius:9px;background:rgba(250,240,222,.92);color:#3A3226;'
    + 'font-size:11px;text-align:center;box-shadow:0 4px 10px rgba(0,0,0,.2);border:1px solid rgba(160,130,70,.25);}'
    + '.v10wt b{display:block;font-size:12px;margin-top:1px;}'
    + '.v10mid{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:9px;padding:0 16px 8px;min-height:0;}'
    + '.v10letter{width:100%;max-width:300px;padding:10px 13px;border-radius:12px;background:rgba(252,246,232,.96);'
    + 'border:1px solid rgba(180,150,90,.35);color:#2E2A22;box-shadow:0 10px 26px rgba(0,0,0,.3);text-align:left;}'
    + '.v10letter .lt-top{font-size:10px;color:#8B7B5E;letter-spacing:2px;}'
    + '.v10letter .lt-title{display:block;font-size:15px;margin:3px 0;font-family:"STKaiti","KaiTi",serif;}'
    + '.v10letter .lt-sub{display:block;font-size:11px;color:#7A6C54;}'
    + '.v10letter .lt-seal{float:right;width:26px;height:26px;border-radius:50%;background:#B03A30;color:#FFF6EC;'
    + 'font-size:12px;line-height:26px;text-align:center;margin-top:-6px;}'
    + '.v10door{padding:8px 22px;border-radius:14px;background:rgba(20,40,36,.86);border:1px solid rgba(232,194,122,.62);'
    + 'color:#F6EEDC;letter-spacing:2px;box-shadow:0 8px 22px rgba(0,0,0,.32);}'
    + '.v10door b{display:block;font-size:15px;}'
    + '.v10door span{display:block;font-size:10px;color:#C9BFA9;margin-top:2px;}'
    + '.v10closed{padding:11px 20px;border-radius:12px;background:rgba(20,40,36,.76);color:#E8DCC0;font-size:12px;text-align:center;letter-spacing:2px;}'
    + '.v10btn{display:flex;gap:8px;padding:8px 12px 16px;}'
    + '.v10btn button{flex:1;position:relative;padding:12px 2px 10px;border-radius:11px;white-space:nowrap;'
    + 'font-family:"STKaiti","KaiTi","Songti SC",serif;font-size:13.5px;letter-spacing:1.5px;color:#3A3226;border:1px solid #C9A227;'
    + 'background:linear-gradient(180deg,#FDF3DC 0%,#F0DFB8 55%,#E4CFA2 100%);'
    + 'box-shadow:0 7px 16px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.75),inset 0 -2px 4px rgba(150,120,60,.25);}'
    + '.v10btn button::before{content:"";position:absolute;left:50%;top:4px;transform:translateX(-50%);width:5px;height:5px;'
    + 'border-radius:50%;background:radial-gradient(circle at 35% 30%,#FFF6D8,#B08A2E);}'
    + '.v10btn button b{color:#B03A30;font-size:14px;}'
    + '.v10btn button.locked{filter:grayscale(.62) brightness(.9);opacity:.78;}'
    + '.v10btn button.locked b.lockn{color:#8A6B3A;font-size:11.5px;letter-spacing:.5px;}'
    + '.v10hint{position:absolute;left:50%;bottom:29%;transform:translateX(-50%);z-index:5;font-size:10.5px;'
    + 'color:rgba(255,246,228,.86);letter-spacing:2px;text-shadow:0 1px 6px rgba(0,0,0,.5);pointer-events:none;}'
    + '.v10bubble{position:absolute;z-index:7;max-width:210px;padding:8px 13px;border-radius:12px;background:rgba(252,246,232,.96);'
    + 'color:#3A3226;font-size:12px;line-height:1.6;box-shadow:0 6px 16px rgba(0,0,0,.28);opacity:0;pointer-events:none;'
    + 'transition:opacity .3s,transform .3s;transform:translate(-50%,6px);}'
    + '.v10bubble.on{opacity:1;transform:translate(-50%,0);}'
    + '.v10spark{position:absolute;z-index:7;pointer-events:none;width:6px;height:6px;border-radius:50%;'
    + 'background:radial-gradient(circle,#FFF3C8,#E8B84A);animation:v10spark .9s ease-out forwards;}'
    + '@keyframes v10spark{0%{opacity:1;transform:translate(0,0) scale(1)}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(.3)}}';

  var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);

  var desk = document.createElement('style');
  desk.textContent = '@media (min-width:640px){body{background:#0b1a1d;display:flex;justify-content:center;align-items:flex-start;}'
    + '.app{margin:0 auto;box-shadow:0 0 60px rgba(0,0,0,.5);}}';
  document.head.appendChild(desk);

  function nextLetter() {
    var ep1 = S.ep1 || {}, ep3 = S.ep3 || {}, ep4 = S.ep4 || {};
    if (!ep1.completed) return { k: 'ep1', title: '《留白》', sub: '绣娘 · 把绣绷搬到了窗边' };
    if (!ep3.done) return { k: 'ep3', title: '《第七道石阶》', sub: '陈阿婆 · 把一枚磨平的旧壳放在案上' };
    if (!ep4.done) return { k: 'ep4', title: '《两半的网》', sub: '林向北 · 背包里揣着半张旧网' };
    return null;
  }

  function renderShopV10() {
    if (!S.interludeDone) return go('interlude');
    var el = document.getElementById('scr-shop');
    var nx = nextLetter();
    var tags = (S.ledger || []).map(function (it) {
      return '<button class="v10wt" type="button"><span>' + esc(it.title) + '</span><b>' + esc(it.teller) + '</b></button>';
    }).join('');

    el.innerHTML =
      '<div class="v10vp" id="v10vp">' +
        '<div class="v10world" id="v10world">' +
          '<div class="v10bg"></div>' +
          '<div class="v10floor" id="v10floor"></div>' +
          '<div class="v10hero idle" id="v10hero" role="img" aria-label="掌柜" style="background-image:url(' + ((S.heroSex === 'f') ? 'assets/img/scene/walk/walk_f.webp' : 'assets/img/scene/walk/walk_m.webp') + ')"></div>' +
          '<button class="v10hot" type="button" id="h10win" style="left:78%;top:38%;">窗边</button>' +
          '<button class="v10hot" type="button" id="h10shelf" style="left:20%;top:36%;">木架</button>' +
          '<button class="v10hot" type="button" id="h10door" style="left:50%;top:44%;">门口</button>' +
        '</div>' +
        '<div class="v10ui">' +
          '<div class="v10top">' +
            '<div class="v10sign"><b>潮汐壳画铺</b><span>一枚壳画，换一个故事 · 左右滑</span></div>' +
            (tags ? '<div class="v10wall">' + tags + '</div>' : '') +
          '</div>' +
          '<div class="v10mid">' +
            (nx
              ? '<button class="v10letter" type="button" id="v10LetterBtn">' +
                  '<span class="lt-top">新到的故事信</span><span class="lt-seal">拆</span>' +
                  '<span class="lt-title">' + nx.title + '</span><span class="lt-sub">' + nx.sub + '</span></button>' +
                '<button class="v10door" type="button" id="v10Door"><b>开门营业</b><span>今天还有客人没来</span></button>'
              : '<div class="v10closed">今日打烊 · 明天，会是谁带着故事来呢？</div>') +
          '</div>' +
          '<div class="v10btn">' +
            '<button type="button" id="v10Decor">铺里陈设<br><b>' + (S.tags | 0) + '</b></button>' +
            '<button type="button" id="v10Quiz"' + ((S.tags | 0) < 2 ? ' class="locked"' : '') + '>潮汐考' +
              ((S.tags | 0) < 2 ? '<br><b class="lockn">差 ' + (2 - (S.tags | 0)) + ' 件</b>' : '') + '</button>' +
            '<button type="button" id="v10Ledger">故事簿<br><b>' + (S.ledger || []).length + '</b></button>' +
            '<button type="button" id="v10Restart">重来</button>' +
          '</div>' +
        '</div>' +
        '<div class="v10bubble" id="v10bubble"></div>' +
        '<div class="v10hint" id="v10hint">点地面，人就走过去</div>' +
      '</div>';

    [' .v10ui','#v10bubble','#v10hint'].join(',').split(',').forEach(function (sel) {
      var n = el.querySelector(sel.trim()); if (n) el.appendChild(n);
    });
    var vp = document.getElementById('v10vp');
    var world = document.getElementById('v10world');
    var hero = document.getElementById('v10hero');
    var floor = document.getElementById('v10floor');
    var bubble = document.getElementById('v10bubble');
    var hint = document.getElementById('v10hint');

    // 近大远小：越靠画面中间越大，靠两侧略小，制造空间纵深
    function setDepth(x) {
      var w = world.clientWidth || (window.innerWidth * 2);
      var t = Math.min(1, Math.max(0, x / Math.max(1, w - 160)));
      var d = 0.90 + (1 - Math.abs(t - 0.5) * 2) * 0.16;
      hero.style.transform = 'scale(' + d.toFixed(3) + ')';
    }

    // 初始站中间
    function placeHero() {
      var w = world.clientWidth || (window.innerWidth * 2);
      var x = w * 0.30;
      hero.style.left = x + 'px';
      setFrame(0);
      applyPose(x, 0, 0);
    }
    setTimeout(function () {
      placeHero();
      vp.scrollLeft = (world.clientWidth - vp.clientWidth) * 0.20;
    }, 60);

    /* ---------- 走路的步态驱动 ----------
       要点：步数由距离算出来，不是固定播多久；
             步频与移动速度绑定，起停两端加减速；
             每一步有一次重心起伏，影子同步。
    --------------------------------------- */
    var STEP_PX = 46;        // 一步走多远（像素）
    var STEP_MS = 700;       // 一步用多久（走得更从容）
    var raf = null, walking = false;

    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function setFrame(fi) {
      // 4 帧等分：0% / 33.3% / 66.6% / 100%
      var pct = (fi % 4) * (100 / 3);
      hero.style.backgroundPosition = pct.toFixed(2) + '% 0';
    }

    function applyPose(x, bob, dir) {
      var w = world.clientWidth || (window.innerWidth * 2);
      var t = Math.min(1, Math.max(0, x / Math.max(1, w - 160)));
      var depth = 0.90 + (1 - Math.abs(t - 0.5) * 2) * 0.16;
      var tilt = dir ? (dir > 0 ? 1.4 : -1.4) : 0;   // 往哪走就往哪边微微前倾
      hero.style.transform = 'translateY(' + (-bob).toFixed(2) + 'px) rotate(' + tilt + 'deg) scale(' + depth.toFixed(3) + ')';
    }

    function stopWalk() {
      if (raf) { cancelAnimationFrame(raf); raf = null; }
      walking = false;
      hero.classList.remove('walking');
      hero.classList.add('idle');
      setFrame(0);
      applyPose(parseFloat(hero.style.left) || 0, 0, 0);
    }

    function walkTo(targetX) {
      if (raf) { cancelAnimationFrame(raf); raf = null; }
      var fromX = parseFloat(hero.style.left) || 0;
      var dist = Math.abs(targetX - fromX);
      if (dist < 6) { setFrame(0); return; }

      var steps = Math.max(2, Math.round(dist / STEP_PX));   // 走多远，就迈几步
      var total = steps * STEP_MS;
      total = Math.max(760, Math.min(5200, total));          // 太短不像走，太长拖沓
      var dir = targetX > fromX ? 1 : -1;
      var t0 = performance.now();

      walking = true;
      hero.classList.remove('idle');
      hero.classList.add('walking');

      function frame(now) {
        var p = Math.min(1, (now - t0) / total);
        var e = easeInOutCubic(p);                 // 起步加速、到站减速
        var x = fromX + (targetX - fromX) * e;
        hero.style.left = x.toFixed(1) + 'px';

        var phase = e * steps;                     // 已经迈出的步数（含小数）
        var fi = Math.floor(phase * 4);            // 一步切四帧
        var bob = Math.abs(Math.sin(phase * Math.PI)) * 3.2;   // 每步一次起伏

        setFrame(fi);
        applyPose(x, bob, dir);

        if (p < 1) raf = requestAnimationFrame(frame);
        else stopWalk();
      }
      raf = requestAnimationFrame(frame);
    }

    // 点地面 → 走过去
    floor.addEventListener('click', function (e) {
      var r = world.getBoundingClientRect();
      var hw = hero.offsetWidth || 120;
      var x = e.clientX - r.left - hw / 2;
      var maxX = world.clientWidth - hw - 10;
      x = Math.max(10, Math.min(maxX, x));
      Snd.tap && Snd.tap();
      hint.style.opacity = '0';
      walkTo(x);
    });

    // 点主角 → 气泡 + 星光
    var lines = [
      '……来了。今天风小，适合晾壳。',
      '你站在这儿，就像你爷爷年轻的时候。',
      '我？我从城里回来的。慢慢就会画了。',
      '喏，那枚壳画，是我头一回画成的。',
      '别急，壳不认急人。'
    ];
    var idx = 0, bt = null;
    hero.addEventListener('click', function (e) {
      e.stopPropagation();
      Snd.tap && Snd.tap();
      bubble.textContent = lines[idx % lines.length]; idx++;
      var hr = hero.getBoundingClientRect();
      var rr = el.getBoundingClientRect();
      bubble.style.left = (hr.left - rr.left + hr.width / 2) + 'px';
      bubble.style.top = (hr.top - rr.top - 46) + 'px';
      bubble.classList.add('on');
      clearTimeout(bt);
      bt = setTimeout(function () { bubble.classList.remove('on'); }, 2400);
      for (var i = 0; i < 10; i++) {
        var sp = document.createElement('div');
        sp.className = 'v10spark';
        sp.style.left = (hr.left - rr.left + hr.width / 2) + 'px';
        sp.style.top = (hr.top - rr.top + hr.height * 0.4) + 'px';
        var ang = Math.random() * Math.PI * 2, d = 30 + Math.random() * 46;
        sp.style.setProperty('--dx', (Math.cos(ang) * d).toFixed(1) + 'px');
        sp.style.setProperty('--dy', (Math.sin(ang) * d - 20).toFixed(1) + 'px');
        el.appendChild(sp);
        (function (n) { setTimeout(function () { n.remove(); }, 950); })(sp);
      }
    });

    // 热点
    document.getElementById('h10win').addEventListener('click', function () {
      Snd.paper && Snd.paper();
      toast && toast('窗外是银滩。今天退潮早，海面亮得像一块新磨的壳。');
    });
    document.getElementById('h10shelf').addEventListener('click', function () {
      Snd.paper && Snd.paper();
      if (typeof openLedger === 'function') openLedger();
    });
    document.getElementById('h10door').addEventListener('click', function () {
      var d = document.getElementById('v10Door');
      if (d) d.click(); else toast && toast('今天的客人都来过了，门牌已经翻到“打烊”。');
    });

    // 故事签
    Array.prototype.forEach.call(el.querySelectorAll('.v10wt'), function (b) {
      b.addEventListener('click', function () { Snd.paper(); if (typeof openLedger === 'function') openLedger(); });
    });

    if (nx) {
      var goLetter = function () {
        Snd.paper();
        if (nx.k === 'ep1') { var e1 = S.ep1 || {}; e1.opened = true; save(); go('story2'); }
        else if (nx.k === 'ep3') { if (!S.ep3) S.ep3 = {}; S.ep3.opened = true; save(); go('story3'); }
        else { if (!S.ep4) S.ep4 = {}; S.ep4.opened = true; save(); go('story4'); }
      };
      document.getElementById('v10LetterBtn').addEventListener('click', goLetter);
      document.getElementById('v10Door').addEventListener('click', function () { Snd.door && Snd.door(); goLetter(); });
    }

    document.getElementById('v10Decor').addEventListener('click', function () {
      Snd.paper(); if (window.V8OpenDecor) window.V8OpenDecor();
    });
    document.getElementById('v10Quiz').addEventListener('click', function () {
      Snd.tap();
      if ((S.tags | 0) < 2) {
        toast && toast('匣子不接空手。还差 ' + (2 - (S.tags | 0)) + ' 件谢礼，先去开门接一位客人。');
        return;
      }
      go('quiz');
    });
    document.getElementById('v10Ledger').addEventListener('click', function () { Snd.paper(); if (typeof openLedger === 'function') openLedger(); });
    document.getElementById('v10Restart').addEventListener('click', function () { Snd.paper(); if (window.V8Restart) window.V8Restart(); });

    // 视差（轻微）
    vp.addEventListener('scroll', function () {
      var x = vp.scrollLeft;
      var bg = el.querySelector('.v10bg');
      if (bg) bg.style.backgroundPosition = 'calc(50% + ' + (x * 0.12) + 'px) center';
    }, { passive: true });
  }

  renderShop = renderShopV10;
})();
