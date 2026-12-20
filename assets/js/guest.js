/* =========================================================
   guest.js — 客来：开门迎客与三种接待取舍
   ========================================================= */
'use strict';

(function () {

  /* ---------- 品格：眼力、心气、人情 ---------- */
  function met() {
    if (!S.met || typeof S.met !== 'object') S.met = { eye: 0, ear: 0, warm: 0, seen: {} };
    if (typeof S.met.eye !== 'number') S.met.eye = 0;
    if (typeof S.met.ear !== 'number') S.met.ear = 0;
    if (typeof S.met.warm !== 'number') S.met.warm = 0;
    if (!S.met.seen || typeof S.met.seen !== 'object') S.met.seen = {};
    return S.met;
  }
  window.V8Met = met;

  /* 眼力放宽“观形”的角度容差：每 2 点 +1°，最多 +3° */
  window.V8EyeBonus = function () { return Math.min(3, Math.floor(met().eye / 2)); };
  /* 人情抵谢礼：每 4 点抵 1 件（在陈设兑换时用） */
  window.V8WarmCut = function () { return Math.floor(met().warm / 4); };
  /* 心气够了，匣子的题卷只要一件谢礼 */
  window.V8QuizCost = function () { return met().ear >= 4 ? 1 : 2; };

  /* ---------- 三位来客 ---------- */
  var GUESTS = {
    ep1: {
      who: '绣娘', role: 'roles/xiuniang.webp', side: 'left',
      enter: '绣娘把绣绷立在门边，没急着进来。她先看了看柜台，又看了看你。<br><br>' +
        '绷子上是一块没抽完的纱，白底上留着几个方孔，像退潮后滩上的水洼。她说这是乳山镂绣的老做法：抽掉该抽的线，留下该留的空。<br><br>' +
        '“城里也有人要，说这窟窿好看。”她顿了顿，自己先笑了，“我说，这是海。”<br><br>' +
        '她把绷子翻过来。背面全是密密麻麻的线头，风从门缝进来，吹得那些线头轻轻动。' +
        '<br><br><em class="gm-narr">旁白：少一点，反而亮。</em>',
      ask: '“这铺子，从前是你爷爷在开？”',
      opts: [
        { k: 'tea', label: '先添一碗热茶，什么也不问', sub: '茶是刚沏的，雾气糊了她的眼镜',
          tags: 1, warm: 2, dn: { eye: -1 }, back: '她双手捧着碗，在掌心转了半圈：“这屋里，比外头暖。”' },
        { k: 'shell', label: '把爷爷留下的旧壳推过去，请她挑一枚', sub: '一篮壳，纹路深浅不一',
          tags: 1, eye: 2, dn: { warm: -1 }, back: '她翻了很久，指着一道像水波的纹：“这枚。这个纹，留着。”' },
        { k: 'sit', label: '在门槛上坐下，陪她看一会儿海', sub: '什么也不说',
          tags: 2, ear: 2, dn: { eye: -1 }, back: '过了好一会儿，她自己开口了：“我十八岁那年，想绣一座山……”' }
      ]
    },
    ep3: {
      who: '陈阿婆', role: 'roles/chenapo.webp', side: 'left',
      enter: '陈阿婆把那枚磨平的旧壳放在柜台上，手一直没松。她的鞋上还沾着码头的泥，裤脚湿了半截。<br><br>' +
        '“七道石阶，”她说，“我每天走一遍。退潮走，涨潮也走。”<br><br>' +
        '她说话很慢，一个字一个字往外挪，像怕说快了，潮水就听不清。她说年轻时跟男人在第三道石阶上刻过一道潮线，刻得歪，被浪磨了四十年，还在。<br><br>' +
        '“他走了以后，我替他数。”她抬眼看你，“数到第七道，就知道今天的海，是深是浅。”' +
        '<br><br><em class="gm-narr">旁白：她一遍遍走过的，是潮水记得的人。</em>',
      ask: '“你会画海吗？我要一道石阶。”',
      opts: [
        { k: 'back', label: '接过旧壳，先看背面', sub: '正面磨得发亮，背面朝下',
          tags: 1, eye: 2, dn: { ear: -1 }, back: '背面有一道浅浅的刻痕，像谁用指甲划过。她看见了，没说话。' },
        { k: 'stove', label: '把炉子往她那边挪一挪', sub: '她进门时，手是凉的',
          tags: 1, warm: 2, dn: { eye: -1 }, back: '她把冻红的手凑近火苗，说了一句：“这火旺。”' },
        { k: 'ask', label: '“那道石阶，是给谁数的？”', sub: '问得直接了些',
          tags: 2, ear: 2, dn: { warm: -1 }, back: '她愣了一下，才说：“给我男人。四十年了，我还在数。”' }
      ]
    },
    ep4: {
      who: '林向北', role: 'roles/linxiangbei.webp', side: 'left',
      enter: '林向北进门时，背包在肩上磕了一下，落下一层盐霜。他站在门口，像是随时要走。',
      ask: '“你这儿，收旧东西吗？半张网。”',
      opts: [
        { k: 'rice', label: '先给他添碗饭，不问网的事', sub: '锅还温着',
          tags: 1, warm: 2, dn: { eye: -1 }, back: '他吃了两口，忽然停下：“这味儿，像我妈做的。”' },
        { k: 'net', label: '把两半的网摊在案上，比对断口', sub: '一个断口旧，一个新',
          tags: 1, eye: 2, dn: { warm: -1 }, back: '他凑过来看，声音低下去：“你看出来了？不是同一年断的。”' },
        { k: 'side', label: '“你爸和曲伯，你站哪边？”', sub: '把话挑明',
          tags: 2, ear: 2, dn: { warm: -1 }, back: '他沉默了很久，说：“我谁那边都不站。我只想知道那天海上到底怎么了。”' }
      ]
    }
  };

  /* ---------- 样式 ---------- */
  var css = ''
    + '.v10stats{display:flex;gap:6px;margin-top:6px;justify-content:center;flex-wrap:wrap;}'
    + '.v10stats i{font-style:normal;font-size:10.5px;letter-spacing:1px;padding:3px 9px;border-radius:999px;'
    + 'background:rgba(12,32,30,.72);border:1px solid rgba(232,194,122,.34);color:#F0E2C6;backdrop-filter:blur(4px);}'
    + '.v10stats i b{color:#E8C27A;font-weight:600;}'
    + '.v10stats i.up{animation:statUp .9s ease;}'
    + '@keyframes statUp{0%{transform:translateY(0);box-shadow:0 0 0 0 rgba(232,194,122,.8)}40%{transform:translateY(-3px)}100%{box-shadow:0 0 0 10px rgba(232,194,122,0)}}'
    /* 客来面板 */
    + '.gm{position:fixed;inset:0;z-index:920;display:flex;flex-direction:column;justify-content:flex-end;'
    + 'background:linear-gradient(180deg,rgba(4,12,14,.30) 0%,rgba(4,12,14,.72) 42%,rgba(4,12,14,.94) 100%);'
    + 'opacity:0;transition:opacity .32s ease;}'
    + '.gm.on{opacity:1;}'
    + '.gm-scene{position:absolute;inset:0;background-position:center 40%;background-size:cover;opacity:.5;filter:saturate(1.02);}'
    + '.gm-veil{position:absolute;inset:0;background:radial-gradient(circle at 50% 26%,rgba(8,22,20,0) 12%,rgba(4,12,14,.78) 76%);}'
    /* 立绘完整站在卡片之上：顶部留头，底边压在卡片上沿，绝不挡脸 */
    + '.gm-fig{position:absolute;left:50%;top:auto;bottom:46vh;height:40vh;max-height:340px;width:auto;max-width:74vw;'
    + 'object-fit:contain;transform:translateX(-50%) translateY(12px) scale(.985);'
    + 'filter:drop-shadow(0 18px 30px rgba(0,0,0,.55));'
    + 'transition:transform .55s cubic-bezier(.2,.8,.3,1),opacity .55s;opacity:0;'
    + '-webkit-mask-image:linear-gradient(to bottom,#000 82%,rgba(0,0,0,.5) 94%,transparent 100%);'
    + 'mask-image:linear-gradient(to bottom,#000 82%,rgba(0,0,0,.5) 94%,transparent 100%);}'
    + '.gm.on .gm-fig{transform:translateX(-50%) translateY(0) scale(1);opacity:1;}'
    + '.gm-card{position:relative;z-index:2;margin:0 12px calc(12px + env(safe-area-inset-bottom,0px));'
    + 'padding:15px 16px 13px;border-radius:18px;height:46vh;max-height:46vh;overflow-y:auto;-webkit-overflow-scrolling:touch;'
    + 'background:linear-gradient(180deg,rgba(252,246,232,.985),rgba(242,231,210,.985));'
    + 'box-shadow:0 -8px 40px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.8);color:#2E2A22;}'
    + '.gm-card::-webkit-scrollbar{width:0;}'
    + '.gm-tag{font-size:10.5px;letter-spacing:3px;color:#8A6B3A;}'
    + '.gm-name{font-family:"STKaiti","KaiTi",serif;font-size:20px;letter-spacing:3px;margin:2px 0 6px;color:#22343A;}'
    + '.gm-line{font-size:13.5px;line-height:1.75;color:#4A4238;margin:0 0 4px;}'
    + '.gm-ask{font-family:"STKaiti","KaiTi",serif;font-size:15.5px;line-height:1.7;color:#7A3B2A;margin:8px 0 12px;}'
    + '.gm-opt{display:block;width:100%;text-align:left;margin:0 0 9px;padding:11px 13px;border-radius:12px;'
    + 'border:1px solid rgba(150,120,70,.34);background:linear-gradient(180deg,#FDF8EC,#F2E7CE);color:#2E2A22;'
    + 'box-shadow:0 3px 0 rgba(150,120,70,.16);transition:transform .12s,box-shadow .12s;}'
    + '.gm-opt:active{transform:translateY(2px);box-shadow:0 1px 0 rgba(150,120,70,.16);}'
    + '.gm-opt .ol{display:block;font-size:14.5px;line-height:1.5;font-weight:600;}'
    + '.gm-opt .os{display:block;font-size:11.5px;line-height:1.5;color:#7C7160;margin-top:3px;}'
    + '.gm-opt .or{display:block;font-size:11px;letter-spacing:.5px;color:#8A6B3A;margin-top:5px;}'
    + '.gm-opt .or b{color:#B03A30;}'
    + '.gm-res{padding:4px 2px 0;}'
    + '.gm-res .rr{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px;}'
    + '.gm-res .rr span{font-size:12px;padding:4px 11px;border-radius:999px;background:#EFE3C8;border:1px solid rgba(150,120,70,.3);color:#5A4A2E;}'
    + '.gm-res .rr span b{color:#B03A30;font-size:13.5px;}'
    + '.gm-res .rb{font-family:"STKaiti","KaiTi",serif;font-size:15.5px;line-height:1.8;color:#3A3226;margin:0 0 14px;}'
    + '.gm-go{width:100%;padding:13px;border:none;border-radius:12px;background:linear-gradient(180deg,#2C4A44,#173530);'
    + 'color:#F3E6C8;font-size:14.5px;letter-spacing:2px;font-weight:600;}'
    + '.gm-note{text-align:center;font-size:10.5px;color:#8A7C64;margin-top:8px;letter-spacing:.5px;}';

  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  /* ---------- 今日第几位 ---------- */
  function dayIdx() {
    var d = new Date();
    var key = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    if (!S.visitDay || S.visitDay !== key) { S.visitDay = key; S.visitCount = 0; save(); }
    return (S.visitCount | 0) + 1;
  }
  function cnNum(n) {
    var CN = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
    return CN[n - 1] || String(n);
  }

  /* ---------- 下一封故事 ---------- */
  function nextKey() {
    var ep1 = S.ep1 || {}, ep3 = S.ep3 || {}, ep4 = S.ep4 || {};
    if (!ep1.completed) return 'ep1';
    if (!ep3.done) return 'ep3';
    if (!ep4.done) return 'ep4';
    return null;
  }
  function toStory(k) {
    if (k === 'ep1') { var a = S.ep1 || {}; a.opened = true; save(); go('story2'); }
    else if (k === 'ep3') { if (!S.ep3) S.ep3 = {}; S.ep3.opened = true; save(); go('story3'); }
    else { if (!S.ep4) S.ep4 = {}; S.ep4.opened = true; save(); go('story4'); }
  }

  /* ---------- 面板 ---------- */
  function openGuest(k, after) {
    var g = GUESTS[k];
    if (!g) { after && after(); return; }
    var m = met();
    var wrap = document.createElement('div');
    wrap.className = 'gm';
    wrap.innerHTML =
      '<div class="gm-scene" style="background-image:url(assets/img/scene/shop_pano.webp)"></div>' +
      '<div class="gm-veil"></div>' +
      '<img class="gm-fig" src="assets/img/scene/' + g.role + '" alt="">' +
      '<div class="gm-card" id="gmCard"></div>';

    document.body.appendChild(wrap);
    requestAnimationFrame(function () { wrap.classList.add('on'); });

    var card = wrap.querySelector('#gmCard');
    var myIdx = dayIdx();
    var paras = String(g.enter || '').split(/<br\s*\/?>\s*<br\s*\/?>/i).filter(function (x) { return x && x.trim(); });
    if (!paras.length) paras = [String(g.enter || '')];
    var step = 0;

    function drawAsk() {
      var shown = paras.slice(0, step + 1).join('<br><br>');
      var last = step >= paras.length - 1;
      var html =
        '<div class="gm-tag">客来 · 今日第' + cnNum(myIdx) + '位</div>' +
        '<div class="gm-name">' + g.who + '</div>' +
        '<p class="gm-line">' + shown + '</p>';
      if (!last) {
        html += '<button class="gm-next" type="button" id="gmNext">轻点继续 ›</button>';
      } else {
        html += '<p class="gm-ask">' + g.ask + '</p>' +
          g.opts.map(function (o, i) {
            return '<button class="gm-opt" type="button" data-i="' + i + '">' +
              '<span class="ol">' + o.label + '</span>' +
              '<span class="os">' + o.sub + '</span>' +
              '</button>';
          }).join('') +
          '<div class="gm-note">三种待客法都能过关，只是落下的东西不同。</div>';
      }
      card.innerHTML = html;
      if (!last) {
        var nx = card.querySelector('#gmNext');
        if (nx) nx.addEventListener('click', function () {
          Snd.paper && Snd.paper();
          step++;
          drawAsk();
          card.scrollTop = card.scrollHeight;
        });
        return;
      }
      Array.prototype.forEach.call(card.querySelectorAll('.gm-opt'), function (b) {
        b.addEventListener('click', function () {
          var o = g.opts[Number(b.getAttribute('data-i'))];
          Snd.paper && Snd.paper();
          applyReward(o, k);
          drawResult(o);
        });
      });
    }

    function drawResult(o) {
      card.innerHTML =
        '<div class="gm-res">' +
          '<div class="rr">' +
            '<span>谢礼 <b>+' + o.tags + '</b></span>' +
            attrList(o).map(function (a) {
              return '<span>' + a.name + ' <b>' + (a.d > 0 ? '+' : '−') + Math.abs(a.d) + '</b></span>';
            }).join('') +
            '<span>现有谢礼 <b>' + (S.tags | 0) + '</b></span>' +
          '</div>' +
          '<p class="rb">' + o.back + '</p>' +
          '<button class="gm-go" type="button" id="gmGo">' + (after ? '听这个人的故事 →' : '回到铺子') + '</button>' +
          '<div class="gm-note">' + attrHint(o) + '</div>' +
        '</div>';
      card.querySelector('#gmGo').addEventListener('click', function () {
        Snd.tap && Snd.tap();
        close();
        setTimeout(function () { after && after(); }, 180);
      });
    }

    function close() {
      wrap.classList.remove('on');
      setTimeout(function () { wrap.remove(); }, 340);
    }

    drawAsk();
  }

  function attrList(o) {
    var arr = [];
    if (o.eye) arr.push({ name: '眼力', d: o.eye });
    if (o.ear) arr.push({ name: '心气', d: o.ear });
    if (o.warm) arr.push({ name: '人情', d: o.warm });
    if (o.dn) ['eye', 'ear', 'warm'].forEach(function (k) {
      if (o.dn[k]) arr.push({ name: k === 'eye' ? '眼力' : k === 'ear' ? '心气' : '人情', d: o.dn[k] });
    });
    return arr;
  }
  function attrName(o) {
    if (o.eye) return '眼力';
    if (o.ear) return '心气';
    return '人情';
  }
  function attrVal(o) { return o.eye || o.ear || o.warm || 0; }
  function attrHint(o) {
    if (o.eye) return '眼力：看得见壳上别人看不见的那道纹。画壳时“观形”更宽容。';
    if (o.ear) return '心气：坐得住，听得完。攒够四点，请匣子出题只要一件谢礼。';
    return '人情：会留人。攒够四点，换铺里陈设时少收一件谢礼。';
  }

  function applyReward(o, k) {
    var m = met();
    S.tags = (S.tags | 0) + o.tags;
    var ch = { eye: (o.eye || 0) + ((o.dn && o.dn.eye) || 0), ear: (o.ear || 0) + ((o.dn && o.dn.ear) || 0), warm: (o.warm || 0) + ((o.dn && o.dn.warm) || 0) };
    if (window.V9Attr) {
      window.V9Attr.add(ch, { silent: false });
    } else {
      if (o.eye) m.eye += o.eye;
      if (o.ear) m.ear += o.ear;
      if (o.warm) m.warm += o.warm;
    }
    if (k) m.seen[k] = true;
    S.visitCount = (S.visitCount | 0) + 1;
    save();
  }

  /* ---------- 拦截“开门营业” ---------- */
  document.addEventListener('click', function (e) {
    var door = e.target.closest && e.target.closest('#v10Door');
    if (!door) return;
    var k = nextKey();
    if (!k) return;                       // 没客人了，走原逻辑
    var m = met();
    if (m.seen[k]) return;                // 这位已经迎过，不再重复
    e.preventDefault();
    e.stopPropagation();
    Snd.door && Snd.door();
    var opener = (window.V8Guest && window.V8Guest.open) || openGuest;
    opener(k, function () { toStory(k); });
  }, true);

  /* 供后续模块（顾客互动等）包装/读取 */
  window.V8Guest = { open: openGuest, list: attrList, guests: GUESTS, nextKey: nextKey, toStory: toStory };

  /* ---------- 店铺里显示三项品格 ---------- */
  function injectStats() {
    var host = document.querySelector('#scr-shop .v10top');
    if (!host) return;
    var old = host.querySelector('.v10stats');
    if (old) old.remove();
    var m = met();
    var box = document.createElement('div');
    box.className = 'v10stats';
    box.innerHTML =
      '<i>眼力 <b>' + m.eye + '</b></i>' +
      '<i>心气 <b>' + m.ear + '</b></i>' +
      '<i>人情 <b>' + m.warm + '</b></i>';
    host.appendChild(box);
  }
  window.V8Stats = injectStats;

  var baseRender = window.renderShop;
  if (typeof baseRender === 'function') {
    window.renderShop = function () {
      var r = baseRender.apply(this, arguments);
      setTimeout(injectStats, 40);
      return r;
    };
  }

  /* 从别的界面回到铺子时也补一次 */
  var baseGo = window.go;
  if (typeof baseGo === 'function') {
    window.go = function (id) {
      var r = baseGo.apply(this, arguments);
      if (id === 'shop') setTimeout(injectStats, 160);
      return r;
    };
  }
})();
