/* =========================================================
   sharecard.js — 故事签导出（1080×1920）与轻量成就
   ========================================================= */
'use strict';

(function () {
  var css = ''
    + '.v8-sharebar{display:flex;gap:10px;justify-content:center;margin-top:14px;}'
    + '.v8-sharebar button{flex:0 0 auto;padding:12px 18px;border-radius:12px;border:1px solid rgba(232,194,122,.45);'
    + 'background:rgba(16,38,43,.72);color:#F2E6CE;font-size:13px;letter-spacing:1.5px;}'
    + '.v8-ach{position:fixed;left:50%;top:20%;transform:translate(-50%,-20px);z-index:10000;opacity:0;'
    + 'background:rgba(18,38,44,.94);border:1px solid rgba(232,194,122,.55);border-radius:12px;padding:12px 20px;'
    + 'color:#F6EEDC;font-size:13px;letter-spacing:2px;transition:opacity .4s,transform .4s;text-align:center;}'
    + '.v8-ach.on{opacity:1;transform:translate(-50%,0);}'
    + '.v8-ach b{display:block;color:#E8C27A;font-size:11px;letter-spacing:3px;margin-bottom:4px;font-weight:400;}';
  var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);

  /* 预加载成品壳画（供记忆卡使用） */
  window.V8IMGS = window.V8IMGS || {};
  (function () {
    var a = new Image(); a.src = 'assets/img/scene/shell_sun.webp'; V8IMGS.sun = a;
    var b = new Image(); b.src = 'assets/img/scene/shell_mountain.webp'; V8IMGS.mountain = b;
  })();

  /* ---------- 故事签画布 ---------- */
  function drawCard(o, cb) {
    var W = 1080, H = 1920;
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d');

    // 纸底
    var g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#FBF6E9'); g.addColorStop(1, '#F0E7D3');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    // 纸纹
    for (var i = 0; i < 2600; i++) {
      x.fillStyle = 'rgba(160,148,124,' + (Math.random() * 0.05) + ')';
      x.fillRect(Math.random() * W, Math.random() * H, 2, 2);
    }
    // 外框
    x.strokeStyle = 'rgba(156,124,30,.35)'; x.lineWidth = 3;
    x.strokeRect(56, 56, W - 112, H - 112);
    x.strokeStyle = 'rgba(156,124,30,.18)'; x.lineWidth = 1;
    x.strokeRect(74, 74, W - 148, H - 148);

    // 顶：刊头
    x.fillStyle = 'rgba(90,86,78,.9)';
    x.font = '500 30px "Songti SC","SimSun",serif';
    x.textAlign = 'center';
    x.fillText('潮 汐 小 铺 · 故 事 签', W / 2, 160);
    x.strokeStyle = 'rgba(156,124,30,.5)'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(W / 2 - 90, 186); x.lineTo(W / 2 + 90, 186); x.stroke();

    // 中：壳画
    var img = new Image();
    img.onload = function () {
      var maxW = W - 260, maxH = 900;
      var r = Math.min(maxW / img.width, maxH / img.height);
      var iw = img.width * r, ih = img.height * r;
      var ix = (W - iw) / 2, iy = 250;
      // 阴影
      x.save();
      x.shadowColor = 'rgba(60,50,30,.22)'; x.shadowBlur = 30; x.shadowOffsetY = 12;
      x.fillStyle = '#F7F2E4';
      x.fillRect(ix - 10, iy - 10, iw + 20, ih + 20);
      x.restore();
      x.drawImage(img, ix, iy, iw, ih);

      var cy = iy + ih + 90;

      // 故事名
      x.fillStyle = 'rgba(40,38,34,.92)';
      x.font = '600 64px "STKaiti","KaiTi",serif';
      x.fillText('《' + o.title + '》', W / 2, cy);
      // 讲述人
      x.fillStyle = 'rgba(120,110,96,.95)';
      x.font = '400 30px "Songti SC","SimSun",serif';
      x.fillText(o.teller + ' · ' + o.theme, W / 2, cy + 58);

      // 判词
      x.fillStyle = 'rgba(60,56,50,.9)';
      x.font = '400 34px "Songti SC","SimSun",serif';
      wrapText(x, o.line, W / 2, cy + 140, W - 300, 56);

      // 底：铺规与落款
      x.fillStyle = 'rgba(120,110,96,.85)';
      x.font = '400 26px "Songti SC","SimSun",serif';
      x.fillText('一枚壳画，换一个故事。', W / 2, H - 220);
      x.fillStyle = 'rgba(156,124,30,.9)';
      x.font = '600 30px "STKaiti","KaiTi",serif';
      x.fillText('蛎 刻 山 海', W / 2, H - 160);

      // 红印
      x.fillStyle = 'rgba(176,58,48,.9)';
      x.fillRect(W - 210, H - 205, 74, 74);
      x.fillStyle = 'rgba(255,246,236,.95)';
      x.font = '600 40px "STKaiti","KaiTi",serif';
      x.fillText(o.seal || '归', W - 173, H - 155);

      cb(c);
    };
    img.onerror = function () { cb(c); };
    img.src = o.img;
  }

  function wrapText(ctx, text, cx, y, maxW, lh) {
    var line = '', lines = [];
    for (var i = 0; i < text.length; i++) {
      var t = line + text[i];
      if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = text[i]; }
      else line = t;
    }
    if (line) lines.push(line);
    lines.forEach(function (l, i) { ctx.fillText(l, cx, y + i * lh); });
  }

  function exportCard(o) {
    drawCard(o, function (c) {
      try {
        var url = c.toDataURL('image/jpeg', 0.92);
        var a = document.createElement('a');
        a.href = url;
        a.download = '蛎刻山海·' + o.title + '.jpg';
        document.body.appendChild(a); a.click(); a.remove();
        toast && toast('故事签已存下');
      } catch (e) { toast && toast('这张签没存成'); }
    });
  }

  /* ---------- 给三个结局加“存故事签” ---------- */
  var CARDS = {
    liubai: function () {
      var e = S.ep1 || {};
      return {
        title: '留白', teller: '绣娘', theme: '岠嵎山',
        img: 'assets/img/scene/shell_mountain.webp',
        line: e.endingId === 'stitch'
          ? '海留了空，浪声都进来了。这一枚，她带回去挂在绣架旁。'
          : '山不用绣完，也能有光。这一枚，她留在窗边。',
        seal: e.seal || '留'
      };
    },
    stair: function () {
      var e = S.ep3 || {};
      var t = { unfinished: '没画完的那道', together: '一起数', forever: '永远差一级', passed: '潮水过去了' };
      return {
        title: '第七道石阶', teller: '陈阿婆', theme: '潮汐石阶',
        img: 'assets/img/scene/shell_stair.webp',
        line: '水到第七道，他就回来。她数了四十年——' + (t[e.endingId] || ''),
        seal: '念'
      };
    },
    net: function () {
      var e = S.ep4 || {};
      return {
        title: '两半的网', teller: '林向北', theme: '对船',
        img: 'assets/img/scene/shell_sun.webp',
        line: e.endingId === 'half'
          ? '他说，那网还得有人接。我告诉他，我不恨他了。'
          : e.endingId === 'side'
            ? '并排放着。谁也不欠谁。'
            : '网眼一样大。人不一样，网是一样的。',
        seal: '归'
      };
    }
  };

  function attachShareBtn(screenId, key) {
    var el = document.getElementById(screenId);
    if (!el) return;
    if (el.querySelector('.v8-sharebar')) return;
    var bar = document.createElement('div');
    bar.className = 'v8-sharebar';
    bar.innerHTML = '<button type="button" id="v8Share_' + key + '">存下这枚故事签</button>';
    var dlg = el.querySelector('.dlg') || el;
    dlg.appendChild(bar);
    document.getElementById('v8Share_' + key).addEventListener('click', function (e) {
      e.stopPropagation();
      Snd.paper && Snd.paper();
      exportCard(CARDS[key]());
    });
  }

  var _go = go;
  go = function (id) {
    var r = _go.call(null, id);
    if (id === 'libaiGive') setTimeout(function () { attachShareBtn('scr-libaiGive', 'liubai'); }, 120);
    if (id === 'stairEnd') setTimeout(function () { attachShareBtn('scr-stairEnd', 'stair'); }, 120);
    if (id === 'netEnd') setTimeout(function () { attachShareBtn('scr-netEnd', 'net'); }, 120);
    if (id === 'shop') {
      if (S.ep1 && S.ep1.completed) unlock('first');
      if (S.ep1 && S.ep1.endingId === 'stitch') unlock('leave');
      if (S.ep3 && S.ep3.endingId === 'together') unlock('together');
      if (S.ep4 && S.ep4.endingId === 'mended') unlock('mended');
    }
    return r;
  };

  /* ---------- 轻量成就 ---------- */
  var ACH = {
    first: '第一笔 · 画完你人生第一枚壳',
    leave: '留了白 · 让光进来了',
    together: '一起数 · 有些关心，换了说法',
    mended: '接上了 · 没下过海的网，比下过海的结实',
    quiz3: '问海的人 · 三道全对',
    shunxing: '顺形点睛 · 顺着壳纹，几笔成景',
    zhuguang: '珠光不散 · 磨出珠光，三遍罩染',
    baibi: '败笔成样 · 留下当教学样，也没放弃',
    huanyou: '换釉有度 · 小样换出，换回贝白釉',
    chaoxian: '潮线识珠 · 认出海青潮线纹的那一枚',
    langli: '浪里留篮 · 浪涌时守住竹篮',
    liudeng: '留灯的人 · 六位客人都好好招待过',
    qingtan: '清滩一篮 · 带走滩涂上的杂物',
    jinye: '今夜灯亮 · 一枚壳画交到客人手里',
    jinling: '金翎一瞥 · 多看了一眼那点金翎光'
  };
  function unlock(k) {
    if (!S.ach) S.ach = [];
    if (S.ach.indexOf(k) >= 0) return;
    S.ach.push(k); save();
    var el = document.createElement('div');
    el.className = 'v8-ach';
    el.innerHTML = '<b>成 就</b>' + (ACH[k] || k);
    document.body.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('on'); });
    setTimeout(function () { el.classList.remove('on'); setTimeout(function () { el.remove(); }, 500); }, 2400);
  }
  window.V8Ach = unlock;
})();
