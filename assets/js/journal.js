/* =========================================================
   journal.js — 潮汐手记与山海记忆卡
   ========================================================= */
'use strict';

(function () {

  if (typeof S === 'undefined') return;
  var V9 = window.V9Attr;

  function v9() { return V9.v9(); }
  function met() { return V9.met(); }

  /* ---------- 小工具 ---------- */
  function pad2(n) { return ('0' + n).slice(-2); }
  function wrapLines(ctx, text, maxW) {
    var out = [], cur = '';
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (cur && ctx.measureText(cur + ch).width > maxW) { out.push(cur); cur = ch; }
      else cur += ch;
    }
    if (cur) out.push(cur);
    return out;
  }
  /* 自动缩字号，保证长句不超出右边距 */
  function fitFont(ctx, text, maxW, weight, size, family) {
    var sz = size;
    do {
      ctx.font = weight + ' ' + sz + 'px ' + family;
      if (ctx.measureText(text).width <= maxW) break;
      sz -= 1;
    } while (sz > 13);
    return sz;
  }
  var SANS = '"PingFang SC","Microsoft YaHei",sans-serif';
  var SERIF = '"Noto Serif SC","STSong","SimSun",serif';

  function achList() {
    var src = (window.V9Soft && window.V9Soft.ach) || [];
    var un = (S && S.ach) ? S.ach : [];
    return src.filter(function (a) { return un.indexOf(a.k) >= 0; });
  }

  /* ---------- 倾向 / 落款 ---------- */
  var TEND = { eye: '顺形的人', ear: '换釉的人', warm: '留灯的人' };
  var SIGN = { eye: '顺形', ear: '换釉', warm: '留灯' };

  function tendency() {
    var m = met();
    var arr = [m.eye | 0, m.ear | 0, m.warm | 0];
    var mx = Math.max(arr[0], arr[1], arr[2]);
    var bias = (typeof window.V9Bias === 'function') ? window.V9Bias() : null;
    var v = v9();
    var soft = !!(v.softOuter || v.softInner);
    var label, sign, signColor, theme;
    if (bias) {
      label = '灯偏暗的人（' + V9.names[bias] + '偏薄）';
      sign = '淡灯'; signColor = '#8C7C66'; theme = 'dim';
    } else if (soft) {
      var tops0 = [];
      if (mx > 0) { ['eye', 'ear', 'warm'].forEach(function (k, i) { if (arr[i] === mx) tops0.push(SIGN[k]); }); }
      label = (tops0.length ? tops0.join(' · ') : '初学') + ' · 教学样';
      sign = '未竟'; signColor = '#99684F'; theme = 'soft';
    } else {
      var tops = [];
      if (mx > 0) { ['eye', 'ear', 'warm'].forEach(function (k, i) { if (arr[i] === mx) tops.push(TEND[k]); }); }
      label = tops.length ? tops.join(' · ') : '初学的人';
      if (mx <= 0) { sign = '潮汐'; signColor = '#C6543B'; theme = 'base'; }
      else {
        var primary = arr[0] === mx ? 'eye' : arr[1] === mx ? 'ear' : 'warm';
        // 并列时落款取主位第一个，标签仍显示全部
        sign = SIGN[primary];
        signColor = primary === 'eye' ? '#2E7B84' : primary === 'ear' ? '#B03A30' : '#C9832F';
        theme = primary;
      }
    }
    return { label: label, sign: sign, signColor: signColor, theme: theme, bias: bias, soft: soft, met: m };
  }

  /* ---------- 行囊 / 换釉 / 工序 ---------- */
  function glazeInfo() {
    if (S.sample === 'gifted') {
      return { changed: true, text: '换过釉 · 小样换出，换回贝白釉' + (S.hasKeepsake ? ' · 绣娘写了配色口诀' : '') };
    }
    return { changed: false, text: '没换釉 · 小样自留，贝白釉靠保底或拾壳' };
  }
  function shellInfo() {
    var inv = (window.V8Shell && window.V8Shell.inv) ? window.V8Shell.inv() : (S.shells || {});
    return {
      rough: inv.rough | 0, smooth: inv.smooth | 0, tide: inv.tide | 0,
      oil: v9().oil | 0, pearls: v9().pearls | 0, echo: v9().echo | 0,
      picks: (S.tide && S.tide.picks) | 0, clean: (S.tide && S.tide.clean) | 0
    };
  }
  function workName() {
    var v = v9();
    var base = '银滩日出';
    if (v.softInner) return base + ' · 淡彩教学样';
    if (v.softOuter) return base + ' · 留白教学样';
    return base;
  }

  /* ---------- 客人回信 / 奖励 / 第二晚 ---------- */
  function letters(h) {
    var m = h.tend.met, v = v9(), out = [];
    if (S.sample === 'gifted') {
      out.push({ who: '绣娘', txt: S.hasKeepsake ? '小样我收下了，换给你的贝白釉，记得少调一点。' : '小样我收下了。第一枚肯换出去，以后画壳就不怕手生。' });
    } else {
      out.push({ who: '绣娘', txt: '小样自己留着也好。釉是谢你帮忙的，不欠我什么。' });
    }
    if (v.softInner) out.push({ who: '小翎爸爸', txt: '淡彩的这一枚，挂在窗边也亮。孩子说，像雾里的海。' });
    else out.push({ who: '小翎爸爸', txt: '海已经挂在窗台上了。灯一照，就像银滩的早晨。' });
    if (v.softOuter) out.push({ who: '阿蚝伯', txt: '形散的那一枚，留着当个样。下回手稳了，再顺一遍壳纹。' });
    else if ((m.eye | 0) >= 6) out.push({ who: '阿蚝伯', txt: '你顺形的那几笔，没把壳填满——这份眼力，难得。' });
    else out.push({ who: '阿蚝伯', txt: '壳不是用来画满的。留着那道纹，海才有地方进来。' });
    if (h.tend.bias) out.push({ who: '小翎', txt: '今晚的灯……有点暗。我替你留了一盏，等你添了油再来点。' });
    else if ((m.warm | 0) >= 6) out.push({ who: '小翎', txt: '灯我都替你看着呢。你留的那盏，我每天放学都来瞧一眼。' });
    else out.push({ who: '小翎', txt: '浮灯亮起来的时候，我好像看见了金色的翎毛。' });
    return out;
  }
  function rewardText(a) {
    var p = [];
    if (a.rw && a.rw.pearls) p.push('贝珠 +' + a.rw.pearls);
    if (a.rw && a.rw.echo) p.push('故事回声 +' + a.rw.echo);
    return p.join(' · ') || '手帖批注';
  }
  function nextNight(h) {
    if (h.tend.bias) return '第二晚 · 灯芯要添些油，潮水会等你。小铺的灯还亮着。';
    if (h.tend.soft) return '第二晚 · 把没画完的那一笔补上，也来得及。滩涂上的潮线还没干。';
    return '第二晚 · 潮水退得比今晚更深，滩涂上多了新的脚印。小铺的灯还亮着。';
  }

  /* ---------- 汇总 ---------- */
  function history() {
    var t = tendency();
    var ach = achList();
    return {
      tend: t,
      work: workName(),
      glaze: glazeInfo(),
      bag: shellInfo(),
      ach: ach,
      letters: letters({ tend: t }),
      reward: ach.map(function (a) { return { n: a.n, seal: a.seal, rw: rewardText(a) }; }),
      next: nextNight({ tend: t })
    };
  }

  /* ---------- 画卡 ---------- */
  function themeOf(theme) {
    if (theme === 'dim') return { top0: '#24343a', top1: '#101b1f', paper: '#EBE2CE', accent: '#8C7C66', ink: '#2b3436', mute: 'rgba(43,52,54,.62)', foot: 'rgba(43,52,54,.42)' };
    if (theme === 'soft') return { top0: '#2c363b', top1: '#141b1e', paper: '#EAE1CB', accent: '#99684F', ink: '#263236', mute: 'rgba(38,50,54,.66)', foot: 'rgba(38,50,54,.42)' };
    if (theme === 'warm') return { top0: '#2a2418', top1: '#120e0a', paper: '#F6ECD6', accent: '#C9832F', ink: '#1b2f34', mute: 'rgba(27,47,52,.66)', foot: 'rgba(27,47,52,.45)' };
    if (theme === 'ear') return { top0: '#173e42', top1: '#0a2426', paper: '#F3EBD9', accent: '#B03A30', ink: '#16343a', mute: 'rgba(22,52,58,.66)', foot: 'rgba(22,52,58,.44)' };
    if (theme === 'eye') return { top0: '#173a44', top1: '#0b222a', paper: '#F4ECDA', accent: '#2E7B84', ink: '#16343a', mute: 'rgba(22,52,58,.66)', foot: 'rgba(22,52,58,.44)' };
    return { top0: '#17393e', top1: '#0c2226', paper: '#F4ECD8', accent: '#C6543B', ink: '#16343a', mute: 'rgba(23,61,70,.66)', foot: 'rgba(23,61,70,.45)' };
  }

  function drawCard(cv, data) {
    var h = history();
    var th = themeOf(h.tend.theme);
    var ink = th.ink;
    cv.width = 1080; cv.height = 1920;
    var ctx = cv.getContext('2d'); var W = 1080, H = 1920;

    /* 纸底 */
    ctx.fillStyle = th.paper; ctx.fillRect(0, 0, W, H);
    /* 顶部深暖色舞台 */
    var g0 = ctx.createLinearGradient(0, 0, 0, 1140);
    g0.addColorStop(0, th.top0); g0.addColorStop(1, th.top1);
    ctx.fillStyle = g0; ctx.fillRect(0, 0, W, 1140);
    grain(ctx, W, 1140, 500, 55);
    if (h.tend.theme === 'warm') {
      /* 留灯：右上角一点灯火光 */
      var lg = ctx.createRadialGradient(980, 60, 10, 980, 60, 520);
      lg.addColorStop(0, 'rgba(255,196,110,.30)'); lg.addColorStop(1, 'rgba(255,196,110,0)');
      ctx.fillStyle = lg; ctx.fillRect(0, 0, W, 1140);
    }
    if (h.tend.theme === 'dim' || h.tend.theme === 'soft') {
      /* 淡灯 / 未竟：整张卡压一层薄雾 */
      ctx.fillStyle = 'rgba(232,226,210,.10)'; ctx.fillRect(0, 1140, W, H - 1140);
    }

    /* 顶部题字 */
    ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(250,243,226,.84)';
    ctx.font = '600 30px "Noto Serif SC","STSong","SimSun",serif';
    ctx.fillText('蛎 刻 山 海 · 潮 汐 小 铺', 64, 100);
    ctx.fillStyle = '#FBF3E2';
    ctx.shadowColor = 'rgba(2,12,16,.65)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 4;
    ctx.font = '900 82px "Noto Serif SC","STSong","SimSun",serif';
    ctx.fillText('带一片海回家', 58, 196);
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.fillStyle = 'rgba(250,243,226,.82)';
    var subT = '作品《' + h.work + '》· 内壳打磨叠彩　乳山 · 银滩　' + data.date;
    fitFont(ctx, subT, 820, 500, 27, SANS);
    ctx.fillText(subT, 64, 250);
    drawSeal(ctx, 930, 52, 86, '潮汐', '#C6543B');

    /* 主视觉：玩家亲手完成的内壳日出（画板 + 壳 + 三层） */
    var px = 44, py = 300, pw = 992, ph = 700;
    ctx.save(); roundRect(ctx, px, py, pw, ph, 18); ctx.clip();
    var plate = IMGS[IMG + 'plate-inner.webp'];
    if (plate) {
      var s = Math.max(pw / plate.width, ph / plate.height);
      ctx.drawImage(plate, px + (pw - plate.width * s) / 2, py + (ph - plate.height * s) / 2, plate.width * s, plate.height * s);
    } else { ctx.fillStyle = '#1b2f2c'; ctx.fillRect(px, py, pw, ph); }
    var rg = ctx.createRadialGradient(px + pw * 0.15, py + ph * 0.13, 10, px + pw * 0.15, py + ph * 0.13, 520);
    rg.addColorStop(0, 'rgba(255,224,160,.42)'); rg.addColorStop(1, 'rgba(255,224,160,0)');
    ctx.fillStyle = rg; ctx.fillRect(px, py, pw, ph);
    var bx = px + pw * 0.10, by = py + ph * 0.105, bw = pw * 0.80, bh = ph * 0.79;
    var v8s = (window.V8IMGS && V8IMGS.sun) || null;
    if (v8s && v8s.complete && v8s.naturalWidth) {
      ctx.save(); roundRect(ctx, bx, by, bw, bh, 16); ctx.clip();
      ctx.drawImage(v8s, bx, by, bw, bh);
      ctx.restore();
    } else {
      var shIn = IMGS[IMG + 'shell-inner.webp'];
      if (shIn) ctx.drawImage(shIn, bx, by, bw, bh);
      ['layer_base_teal.webp', 'layer_main_dawn.webp', 'layer_light_pearl.webp'].forEach(function (f) {
        var li = IMGS[IMG + f]; if (li) ctx.drawImage(li, bx, by, bw, bh);
      });
    }
    ctx.restore();
    if (h.tend.theme === 'dim' || h.tend.theme === 'soft') {
      ctx.save(); roundRect(ctx, px, py, pw, ph, 18); ctx.clip();
      ctx.fillStyle = 'rgba(24,34,38,.26)'; ctx.fillRect(px, py, pw, ph);
      ctx.restore();
    }
    ctx.strokeStyle = 'rgba(255,236,200,.2)'; ctx.lineWidth = 2; roundRect(ctx, px, py, pw, ph, 18); ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(250,243,226,.72)'; ctx.font = '500 24px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillText('转壳 · 挑光 · 三遍上色 · 题款盖印', W / 2, 1064);
    ctx.textAlign = 'left';

    /* 下半纸面 */
    var pY = 1150;
    ctx.save(); roundRect(ctx, 0, pY, W, H - pY + 4, [42, 42, 0, 0]); ctx.clip();
    ctx.fillStyle = th.paper; ctx.fillRect(0, pY, W, H - pY);
    grain(ctx, W, pY + 200, 900, 998);
    var gsh = ctx.createLinearGradient(0, pY, 0, pY + 26);
    gsh.addColorStop(0, 'rgba(90,70,40,.18)'); gsh.addColorStop(1, 'rgba(90,70,40,0)');
    ctx.fillStyle = gsh; ctx.fillRect(0, pY, W, 26);
    ctx.restore();

    ctx.textAlign = 'left';
    /* 外壳三笔印记 */
    ctx.fillStyle = th.accent; ctx.font = '700 24px "Noto Serif SC","STSong","SimSun",serif';
    ctx.fillText('壳上三笔', 64, pY + 72);
    var cx = 214;
    data.strokes.forEach(function (st) {
      ctx.fillStyle = st.color; ctx.beginPath(); ctx.arc(cx, pY + 64, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = ink; ctx.font = '700 26px "Noto Serif SC","STSong","SimSun",serif';
      var label = st.name + ' · ' + st.cname;
      ctx.fillText(label, cx + 22, pY + 73);
      cx += 22 + ctx.measureText(label).width + 26;
    });
    drawSeal(ctx, 916, pY + 20, 72, data.seal, '#C6543B');
    ctx.textAlign = 'center'; ctx.fillStyle = th.mute; ctx.font = '600 18px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillText('题款印', 952, pY + 112);

    /* 引句 */
    ctx.textAlign = 'left'; ctx.fillStyle = ink;
    ctx.font = '700 38px "Noto Serif SC","STSong","SimSun",serif';
    ctx.fillText('“' + data.line + '”', 64, pY + 156);
    ctx.strokeStyle = 'rgba(23,61,70,.24)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(64, pY + 184); ctx.lineTo(1016, pY + 184); ctx.stroke();

    /* 行囊 */
    var b = h.bag;
    ctx.fillStyle = th.accent; ctx.font = '700 24px "Noto Serif SC","STSong","SimSun",serif';
    ctx.fillText('行囊', 64, pY + 226);
    ctx.fillStyle = ink;
    var bagT = '粗壳 ' + b.rough + ' · 润壳 ' + b.smooth + ' · 海青潮线壳 ' + b.tide + '　｜　灯油 ' + b.oil + ' · 贝珠 ' + b.pearls + ' · 故事回声 ' + b.echo + '　｜　赶海 ' + b.picks + ' 趟 · 清滩 ' + b.clean + ' 件';
    fitFont(ctx, bagT, 846, 500, 23, SANS);
    ctx.fillText(bagT, 170, pY + 226);

    /* 换釉 */
    ctx.fillStyle = th.accent; ctx.font = '700 24px "Noto Serif SC","STSong","SimSun",serif';
    ctx.fillText('换釉', 64, pY + 264);
    ctx.fillStyle = ink;
    fitFont(ctx, h.glaze.text, 846, 500, 23, SANS);
    ctx.fillText(h.glaze.text, 170, pY + 264);

    /* 属性倾向 */
    var m = h.tend.met;
    ctx.fillStyle = th.accent; ctx.font = '700 24px "Noto Serif SC","STSong","SimSun",serif';
    ctx.fillText('属性', 64, pY + 302);
    ctx.fillStyle = ink;
    var attT = '眼力 ' + m.eye + ' · 心气 ' + m.ear + ' · 人情 ' + m.warm + '　——　' + h.tend.label;
    fitFont(ctx, attT, 846, 500, 23, SANS);
    ctx.fillText(attT, 170, pY + 302);

    /* 成就印章 */
    ctx.fillStyle = th.accent; ctx.font = '700 24px "Noto Serif SC","STSong","SimSun",serif';
    ctx.fillText('成就', 64, pY + 348);
    if (h.ach.length) {
      var ax = 170;
      h.ach.slice(0, 10).forEach(function (a) {
        drawSeal(ctx, ax, pY + 322, 46, a.seal, '#B03A30');
        ax += 54;
      });
      ctx.fillStyle = th.mute; ctx.font = '500 19px "PingFang SC","Microsoft YaHei",sans-serif';
      ctx.fillText('已得 ' + h.ach.length + ' / 10 枚', ax + 6, pY + 352);
    } else {
      ctx.fillStyle = th.mute; ctx.font = '500 21px "PingFang SC","Microsoft YaHei",sans-serif';
      ctx.fillText('这一晚还没盖下印章，手帖留着空位。', 170, pY + 348);
    }

    /* 落款章（倾向朱砂印：顺形 / 换釉 / 留灯 / 淡灯 / 未竟） */
    drawSeal(ctx, 908, pY + 392, 96, h.tend.sign, h.tend.signColor);
    ctx.textAlign = 'center'; ctx.fillStyle = th.mute; ctx.font = '600 18px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillText('落款印', 956, pY + 512);

    /* 落款 */
    ctx.textAlign = 'left';
    drawSeal(ctx, 64, pY + 398, 96, '潮汐小铺', '#C6543B');
    ctx.fillStyle = ink; ctx.font = '700 34px "Noto Serif SC","STSong","SimSun",serif';
    ctx.fillText('潮汐小铺 记', 190, pY + 438);
    ctx.fillStyle = th.mute; ctx.font = '500 20px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillText('交到小翎爸爸手里 · ' + data.sampleLabel, 190, pY + 472);
    ctx.fillStyle = th.mute; ctx.font = '500 20px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillText('落款 · ' + h.tend.sign + '（' + h.tend.label + '）', 190, pY + 502);

    ctx.textAlign = 'right'; ctx.fillStyle = th.mute; ctx.font = '500 21px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillText('一枚壳画，换一个故事。', 1016, pY + 558);
    ctx.fillStyle = th.foot; ctx.font = '500 18px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillText('潮汐壳画铺 · 乳山银滩', 1016, pY + 588);

    ctx.textAlign = 'center'; ctx.fillStyle = th.foot; ctx.font = '500 18px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillText('带一片海回家 · ' + h.work + '　—　蛎刻山海 · 潮汐小铺', W / 2, pY + 630);
    ctx.textAlign = 'left';
  }

  /* ---------- 卡页 + 潮汐手记 ---------- */
  var css = ''
    + '.v9g-note{margin:18px 0 6px;padding:14px 14px 10px;border-radius:16px;background:rgba(250,243,226,.94);'
    + 'border:1px solid rgba(201,162,39,.4);box-shadow:0 12px 30px -12px rgba(0,0,0,.6);color:#2A2A22;'
    + 'font-family:"PingFang SC","Microsoft YaHei",sans-serif;text-align:left;}'
    + '.v9g-note h4{margin:0 0 8px;font-family:"STKaiti","KaiTi","Noto Serif SC",serif;font-size:18px;letter-spacing:3px;color:#22343A;}'
    + '.v9g-attrs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;}'
    + '.v9g-attrs i{font-style:normal;font-size:11.5px;letter-spacing:1px;padding:3px 9px;border-radius:999px;'
    + 'background:rgba(240,226,198,.9);border:1px solid rgba(150,120,70,.3);color:#5A4A2E;}'
    + '.v9g-attrs i b{color:#B03A30;font-weight:700;}'
    + '.v9g-attrs i.tag{background:rgba(198,84,59,.12);border-color:rgba(198,84,59,.45);color:#8E3A2E;}'
    + '.v9g-attrs i.dim{background:rgba(120,110,96,.16);border-color:rgba(120,110,96,.45);color:#5C5346;}'
    + '.v9g-sec{margin-top:9px;padding-top:8px;border-top:1px dashed rgba(150,120,70,.3);}'
    + '.v9g-sec h5{margin:0 0 5px;font-size:12px;letter-spacing:2px;color:#8A6B3A;font-weight:700;}'
    + '.v9g-sec p{margin:0 0 4px;font-size:12.5px;line-height:1.72;color:#3E3A30;letter-spacing:.3px;}'
    + '.v9g-let b{color:#22343A;}'
    + '.v9g-rw{display:flex;flex-wrap:wrap;gap:5px;}'
    + '.v9g-rw span{font-size:11px;line-height:1.5;padding:3px 8px;border-radius:8px;background:rgba(240,226,198,.85);'
    + 'border:1px solid rgba(150,120,70,.28);color:#4A4238;}'
    + '.v9g-rw span b{color:#8E3A2E;font-weight:700;}'
    + '.v9g-foot{margin-top:10px;text-align:center;font-size:10.5px;color:#8A7C64;letter-spacing:.5px;line-height:1.6;}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function noteHTML(h) {
    var m = h.tend.met;
    var attrs = '<i>眼力 <b>' + m.eye + '</b></i><i>心气 <b>' + m.ear + '</b></i><i>人情 <b>' + m.warm + '</b></i>'
      + '<i class="tag' + (h.tend.bias ? ' dim' : '') + '">倾向 · ' + esc(h.tend.label) + '</i>'
      + '<i>落款印 · ' + esc(h.tend.sign) + '</i>';
    var lets = h.letters.map(function (l) {
      return '<p class="v9g-let"><b>' + esc(l.who) + '：</b>' + esc(l.txt) + '</p>';
    }).join('');
    var rws = h.reward.length
      ? '<div class="v9g-rw">' + h.reward.map(function (r) {
          return '<span>印章「' + esc(r.seal) + '」<b>' + esc(r.n) + '</b> · ' + esc(r.rw) + '</span>';
        }).join('') + '</div>'
      : '<p>这一晚还没盖下成就印章，手帖留着空位，下回再来盖。</p>';
    return '<div class="v9g-note">'
      + '<h4>潮汐手记</h4>'
      + '<div class="v9g-attrs">' + attrs + '</div>'
      + '<div class="v9g-sec"><h5>客人回信</h5>' + lets + '</div>'
      + '<div class="v9g-sec"><h5>本次成就与奖励（已得 ' + h.ach.length + ' / 10 枚）</h5>' + rws + '</div>'
      + '<div class="v9g-sec"><h5>行囊与换釉</h5><p>' + esc(h.glaze.text)
      + '　粗壳 ' + h.bag.rough + ' · 润壳 ' + h.bag.smooth + ' · 海青潮线壳 ' + h.bag.tide + '　灯油 ' + h.bag.oil
      + ' · 贝珠 ' + h.bag.pearls + ' · 故事回声 ' + h.bag.echo + '</p></div>'
      + '<div class="v9g-sec"><h5>第二晚预告</h5><p>' + esc(h.next) + '</p></div>'
      + '<div class="v9g-foot">退潮拾壳为叙事化体验；现实赶海请遵循潮汐时间与安全指引，带走杂物、不破坏生态、幼贝放归。</div>'
      + '</div>';
  }

  function renderCard() {
    if (!S.inner.done) return go('inner');
    var data = cardData();
    var h = history();
    $('#scr-card').innerHTML =
      '<div class="cardtop"><div class="ct">潮汐记忆卡</div></div>' +
      '<div class="cardstage"><canvas id="cardCv" aria-label="潮汐记忆卡：带一片海回家·银滩日出"></canvas></div>' +
      '<div class="cardacts">' +
        '<button class="btn btn-gold" type="button" id="cardSave">保存这张卡</button>' +
        '<button class="btn btn-ghost" type="button" id="cardNext">后来的事 →</button>' +
      '</div>' +
      '<p class="cardhint">长按图片也可以存进相册。</p>' +
      noteHTML(h);
    var cv = $('#cardCv');
    drawCard(cv, data);
    $('#cardSave').addEventListener('click', function () {
      downloadCanvas(cv, '带一片海回家-银滩日出-山海记忆卡-' + h.tend.sign + '.png');
      Snd.stamp();
    });
    $('#cardNext').addEventListener('click', function () {
      Snd.tap(); S.cardSeen = true; save();
      if (!S.interludeDone) go('interlude'); else go('shop');
    });
  }

  window.V9Card = { history: history, tendency: tendency, draw: drawCard, render: renderCard, workName: workName };
  window.drawCard = drawCard;
  window.renderCard = renderCard;

})();
