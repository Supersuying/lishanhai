/* =========================================================
   蛎刻山海 · 潮汐小铺
   core.js — 全局状态、存档、路由、音效与音乐、题名页与主线场景
   ========================================================= */
'use strict';

var IMG = 'assets/img/bg/';
var AUD = 'assets/audio/';
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]); }); };

/* ---------------- 状态 ---------------- */
var KEY = 'lss_v7';
var SCREENS = ['cover', 'story', 'rack', 'outer', 'sew', 'inner', 'giving', 'interlude', 'shop', 'story2', 'libaiGive', 'card'];

function freshState() {
  return {
    v: 7, stage: 'cover', filmSeen: false,
    story1: { done: false },
    rackDone: false, hasStone: false,
    outer: { done: false, strokes: [], ridge: false, seal: null, gazeless: false, dragProg: {} },
    outerMode: 'prologue',
    sample: 'held', hasKeepsake: false, colorMatched: false, hasGlaze: false, sewDone: false,
    matchSeed: (Math.random() * 1e9) | 0,
    inner: { clean: 0, pearl: 0, base: false, main: false, light: false, done: false },
    giving: { done: false }, cardSeen: false, interludeDone: false,
    ledger: [],
    shopOpen: false,
    heroSex: null,
    tags: 4,
    met: { eye: 0, ear: 0, warm: 0, seen: {} },
    ep1: { opened: false, storySeen: false, craftDone: false, completed: false, seal: null, strokes: [], respond: null, focus: null, endingId: null, ridge: false, gazeless: false, dragProg: {} },
    storyChoices: { liubai: { respond: null, focus: null } },
    storyEndings: { liubai: null },
    soundOn: true
  };
}
var S = null;
var timers = [];
var loopStop = null;
function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
function clearTimers() { timers.forEach(function (t) { clearTimeout(t); }); timers = []; if (loopStop) { try { loopStop(); } catch (e) {} loopStop = null; } }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
function loadState() {
  try {
    var raw = localStorage.getItem(KEY); if (!raw) return null;
    var o = JSON.parse(raw); if (!o || o.v !== 7) return null;
    var b = freshState();
    var m = Object.assign(b, o);
    m.story1 = Object.assign(b.story1, o.story1 || {});
    m.outer = Object.assign(b.outer, o.outer || {});
    m.inner = Object.assign(b.inner, o.inner || {});
    m.giving = Object.assign(b.giving, o.giving || {});
    m.ep1 = Object.assign(b.ep1, o.ep1 || {});
    if (!m.ep1.dragProg || typeof m.ep1.dragProg !== 'object') m.ep1.dragProg = {};
    if (!m.outer.dragProg || typeof m.outer.dragProg !== 'object') m.outer.dragProg = {};
    if (!Array.isArray(m.ep1.strokes)) m.ep1.strokes = [];
    m.storyChoices = Object.assign(b.storyChoices, o.storyChoices || {});
    m.storyChoices.liubai = Object.assign(b.storyChoices.liubai, (o.storyChoices || {}).liubai || {});
    m.storyEndings = Object.assign(b.storyEndings, o.storyEndings || {});
    if (!Array.isArray(m.ledger)) m.ledger = [];
    if (typeof m.tags !== 'number') m.tags = 4;
    if (!m.met || typeof m.met !== 'object') m.met = { eye: 0, ear: 0, warm: 0, seen: {} };
    if (!m.met.seen || typeof m.met.seen !== 'object') m.met.seen = {};
    ['eye', 'ear', 'warm'].forEach(function (k) { if (typeof m.met[k] !== 'number') m.met[k] = 0; });
    if (!Array.isArray(m.ep1.strokes)) m.ep1.strokes = [];
    if (!Array.isArray(m.outer.strokes)) m.outer.strokes = [];
    return m;
  } catch (e) { return null; }
}
function resetState() { try { localStorage.removeItem(KEY); } catch (e) {} S = freshState(); save(); }

/* ---------------- 音效（WebAudio 合成，首次手势后解锁） ---------------- */
var Snd = (function () {
  var ctx = null;
  function ensure() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; } }
    if (ctx && ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
    return ctx;
  }
  function ok() { return S && S.soundOn && ctx; }
  function tone(f, dur, type, vol, t0, slideTo) {
    if (!ok()) return;
    var t = ctx.currentTime + (t0 || 0); var o = ctx.createOscillator(); var g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.08, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.06);
  }
  function noise(dur, vol, freq, t0) {
    if (!ok()) return;
    var t = ctx.currentTime + (t0 || 0); var len = Math.ceil(ctx.sampleRate * dur);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate); var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var s = ctx.createBufferSource(); s.buffer = buf;
    var f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq || 1200;
    var g = ctx.createGain(); g.gain.value = vol || 0.06;
    s.connect(f).connect(g).connect(ctx.destination); s.start(t);
  }
  return {
    unlock: function () { ensure(); },
    tap: function () { tone(620, 0.06, 'sine', 0.04); },
    soft: function () { tone(500, 0.12, 'sine', 0.028); },
    chime: function () { tone(784, 0.5, 'sine', 0.045); tone(1568, 0.4, 'sine', 0.02, 0.01); tone(1175, 0.5, 'sine', 0.02, 0.05); },
    brush: function () { noise(0.24, 0.04, 880); },
    paper: function () { noise(0.34, 0.035, 2600); noise(0.2, 0.02, 1300, 0.2); },
    thread: function () { tone(1180, 0.14, 'sine', 0.028); tone(1560, 0.2, 'sine', 0.022, 0.08); },
    stamp: function () { tone(120, 0.16, 'sine', 0.1, 0, 70); noise(0.06, 0.05, 1800); },
    horn: function () { tone(98, 1.2, 'triangle', 0.06); tone(147, 1.2, 'sine', 0.03, 0.02); },
    gift: function () { tone(880, 0.16, 'sine', 0.04); tone(1174, 0.2, 'sine', 0.04, 0.09); },
    err: function () { tone(210, 0.1, 'sine', 0.04); },
    /* 木门推开：门轴吱呀 + 木板摩擦 + 落定的闷响 */
    door: function () {
      if (!ok()) return;
      noise(0.62, 0.045, 780);
      tone(168, 0.5, 'triangle', 0.016, 0.02, 248);
      tone(96, 0.32, 'sine', 0.055, 0.46);
      noise(0.14, 0.028, 420, 0.48);
      tone(1320, 0.1, 'sine', 0.008, 0.5);
    }
  };
})();

/* ---------------- 铺内轻音乐（与开场曲同主题的简化变体） ---------------- */
var Music = (function () {
  var el = null, want = false;
  function ensure() {
    if (!el) {
      el = document.createElement('audio');
      el.id = 'bgm'; el.loop = true; el.preload = 'none'; el.src = AUD + 'bgm_shop.mp3';
      document.body.appendChild(el);
    }
    return el;
  }
  return {
    play: function () { want = true; var a = ensure(); if (!S || !S.soundOn) return; try { a.volume = 0.34; } catch (e) {} var p = a.play(); if (p && p.catch) p.catch(function () {}); },
    stop: function () { want = false; if (el) { try { el.pause(); } catch (e) {} } },
    duck: function (on) { if (el) { try { el.volume = on ? 0.14 : 0.34; } catch (e) {} } },
    sync: function () {
      if (!S) return;
      if (!S.soundOn) { this.stop(); return; }
      if (S.stage === 'cover') { this.stop(); return; }
      this.play();
    }
  };
})();

var VOICE_MAP = {
  "你|……案上这枚，是爷爷起了底的？":"08_act1_story_tuofu_8",
  "你|不要钱。":"26_act1_giving_guigang_7",
  "你|今年他没来得及。":"49_act1_sew_talk_2",
  "你|嗯，是我。你找爷爷有事？":"04_act1_story_tuofu_4",
  "你|在，不过刚去渡口帮人系缆了，说天黑前回来。你是？":"02_act1_story_tuofu_2",
  "你|小翎要送爸爸一枚壳画，爷爷答应的事还没画完。":"13_act1_rack_ahaobo_2",
  "你|带什么？":"06_act1_story_tuofu_6",
  "你|我没画过壳……不过爷爷都交代了，我试试。":"11_act1_story_tuofu_11",
  "你|我要是画坏了呢？":"18_act1_rack_ahaobo_7",
  "你|收了。收了一个故事。":"36_act1_giving_guigang_17",
  "你|绣娘要换什么故事？":"39_ep1_liubai_open_2",
  "你|这个故事，够抵一枚壳画了。":"30_act1_giving_guigang_11",
  "你|这回我来画。":"46_ep1_liubai_mid_3",
  "你|那……你就给我讲个故事吧。一个你在大海上，最想家的故事。":"28_act1_giving_guigang_9",
  "你|那这枚小样……":"57_act1_sew_gift_talk_2",
  "小翎|我住隔壁，是小翎呀。听说他家从城里回来的孩子到了，我来看看。":"03_act1_story_tuofu_3",
  "小翎|我爸爸今晚跟最后一班船回港，想给他带件东西。":"05_act1_story_tuofu_5",
  "小翎|是银滩的日出！你想家的时候，就把它拿出来看看。":"22_act1_giving_guigang_3",
  "小翎|灯爷爷……在吗？":"01_act1_story_tuofu_1",
  "小翎|爷爷写了，让你带我去找阿蚝伯，照他说的补上最后一笔。":"10_act1_story_tuofu_10",
  "小翎|爷爷答应给我画一枚银滩日出的壳。爸爸说，在海上最想看家门口的日头。":"07_act1_story_tuofu_7",
  "小翎|爸爸！爸爸！这是给你的！":"20_act1_giving_guigang_1",
  "小翎|赶上了！灯爷爷，哥哥给我爸爸画了一枚日出！":"34_act1_giving_guigang_15",
  "爷爷|……你没收钱？":"35_act1_giving_guigang_16",
  "爷爷|好。比我这个老头子会当老板。":"37_act1_giving_guigang_18",
  "爷爷|我回来晚了，赶上了吗？":"33_act1_giving_guigang_14",
  "爷爷|铺子老了。你想怎么开，就怎么开。":"61_interlude_later_1",
  "爸爸|……真像。像咱家门口的日头。":"24_act1_giving_guigang_5",
  "爸爸|后半夜守舵的时候，最难熬。可东边刚冒出那一线白，我就知道——快了，快到家了。":"29_act1_giving_guigang_10",
  "爸爸|给我的？":"21_act1_giving_guigang_2",
  "爸爸|这枚壳画，多少钱？":"25_act1_giving_guigang_6",
  "爸爸|那怎么行？你开铺子，不收钱，喝西北风啊？":"27_act1_giving_guigang_8",
  "爸爸|那我这故事可值钱得很，得给我好好收着。":"31_act1_giving_guigang_12",
  "绣娘|你倒会宽慰人。那时候，可没人这样告诉我。":"42_ep1_liubai_c1_reply_comfort",
  "绣娘|你把光留在最高的地方了。":"62_ep1_give_open_ridge_1",
  "绣娘|你爷爷每年都先画一枚外壳小样给我。我把他的山纹绣进灯穗里，他就拿我的贝白釉去画内壳。":"48_act1_sew_talk_1",
  "绣娘|你看，这里空着，光就进来了。谢谢你，把我的山留住了。":"64_ep1_give_2_1",
  "绣娘|你这孩子，倒不催人。后来我把那块绣布收了起来，十年后才敢再拿出来。":"43_ep1_liubai_c1_reply_silence",
  "绣娘|可你把山的颜色送来了。先帮我把这五缕线认一认？我只留三缕配今晚的绣样。晨光是第一缕暖，潮水是退到石上的青，珠光，是壳里最轻的一点亮。":"51_act1_sew_talk_b_3",
  "绣娘|可你把潮线送来了。先帮我把这五缕线认一认？我只留三缕配今晚的绣样。晨光是第一缕暖，潮水是退到石上的青，珠光，是壳里最轻的一点亮。":"50_act1_sew_talk_3",
  "绣娘|后来我才懂，山不用绣满。留一点白，光会替你画出它的影子。":"44_ep1_liubai_mid_1",
  "绣娘|好。你的一点潮线，会跟着你画的第二枚一起亮。":"59_act1_sew_after_1",
  "绣娘|好。第一件亲手做的东西，留着应当。釉是谢你帮忙的，不欠我什么。":"60_act1_sew_after_held_1",
  "绣娘|如今我眼神不济，绣不动大山了。你替我把这座山，留在一枚壳上吧。":"45_ep1_liubai_mid_2",
  "绣娘|开张第一天，我来当你的第一位客人。":"38_ep1_liubai_open_1",
  "绣娘|我十八岁那年，想绣一座岠嵎山。老师说山有棱角，线太软，绣不像。":"40_ep1_liubai_open_3",
  "绣娘|我想把它带回去，挂在绣架旁。也许今晚，我能重新落下第一针。":"66_ep1_give_end_stitch_1",
  "绣娘|海留了空，浪声都进来了。":"63_ep1_give_open_sea_1",
  "绣娘|海青先铺底，赭红染朝阳，最后才点贝白釉。你爷爷的顺口溜，你也记着了？":"52_act1_sew_remember_1",
  "绣娘|第一件亲手做的东西，舍不舍得？舍得，就留给我做绣样，我把它绣进灯穗，另送你一枚我亲手打的潮生结。舍不得，就自己收着。釉照样是你的。":"58_act1_sew_gift_talk_3",
  "绣娘|绣过。绣到第七幅，我才敢留第一针空。":"41_ep1_liubai_c1_reply_ask",
  "绣娘|这枚我想留在你这里，挂在小铺窗边。让每个进门的人都看见——山不用绣完，也能有光。":"65_ep1_give_end_shop_1",
  "绣娘|这盒釉是谢你帮忙的。拿着，别推辞。":"56_act1_sew_gift_talk_1",
  "绣娘|那你想把这处“留白”，留在哪儿？":"47_ep1_liubai_mid_4",
  "阿蚝伯|哟，你爷爷的小帮手？他十五岁那年，也是这么站在我蚝架前。轮到你了？":"12_act1_rack_ahaobo_1",
  "阿蚝伯|壳不笑你。错了就重来。它比你大方。":"19_act1_rack_ahaobo_8",
  "阿蚝伯|多一笔，就挡住壳自己的形了。会画不算本事，知道哪儿停笔才算。":"16_act1_rack_ahaobo_5",
  "阿蚝伯|急什么。先看壳，别先想画。你看这枚粗壳——这道沟脊，像不像山？":"14_act1_rack_ahaobo_3",
  "阿蚝伯|我这双手，如今捻不稳灯芯喽。磨石你拿着——画内壳时，要慢慢磨出珠光。":"17_act1_rack_ahaobo_6",
  "阿蚝伯|蛎画不拼壳，壳就是画布。粗壳的好，就藏在它本来的样子里。别磨它，顺着山脊，三笔就够。":"15_act1_rack_ahaobo_4"
};

/* ---------------- 角色配音（Kokoro-82M 中文神经语音，逐句映射；旁白无声） ---------------- */
var Voice = {
  ready: true,
  el: null,
  speak: function (speaker, text) {
    if (!this.ready || speaker === '旁白') return;
    var id = VOICE_MAP[speaker + '|' + text];
    /* 玩家选女生时台词里的“姐姐”找不到录音，回退到男版键名“哥哥” */
    if (!id && text && /姐姐/.test(text)) id = VOICE_MAP[speaker + '|' + text.replace(/姐姐/g, '哥哥')];
    if (!id) return;
    try {
      if (this.el) this.el.pause();
      var a = new Audio(AUD + 'voice/' + id + '.mp3');
      this.el = a; a.volume = 1; Music.duck(true);
      a.onended = function () { Music.duck(false); };
      a.onerror = function () { Music.duck(false); };
      var p = a.play(); if (p && p.catch) p.catch(function () { Music.duck(false); });
    } catch (e) {}
  },
  stop: function () { if (this.el) { try { this.el.pause(); } catch (e) {} } if (typeof Music !== 'undefined') Music.duck(false); }
};

/* ---------------- 图片预载 ---------------- */
var IMGS = {};
var IMG_LIST = ['cover.webp', 'shop.webp', 'rack.webp', 'sew.webp', 'sea.webp', 'plate-outer.webp', 'plate-inner.webp',
  'shell-outer.webp', 'shell-inner.webp', 'stroke_sun.webp', 'stroke_tide.webp', 'stroke_pine.webp', 'stroke_bird.webp', 'stroke_ridge.webp',
  'layer_base_teal.webp', 'layer_main_dawn.webp', 'layer_light_pearl.webp', 'liubai_ridge.png', 'liubai_sea.png'];
function preload() {
  return Promise.all(IMG_LIST.map(function (f) {
    return new Promise(function (res) {
      var im = new Image();
      im.onload = function () { IMGS[IMG + f] = im; res(); };
      im.onerror = function () { IMGS[IMG + f] = null; res(); };
      im.src = IMG + f;
    });
  }));
}

/* ---------------- 小组件 ---------------- */
var toastTimer = null;
function toast(msg, ms) {
  var t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); }, ms || 1600);
}
function openModal(html) { var m = $('#modal'); m.innerHTML = html; m.hidden = false; }
function closeModal() { var m = $('#modal'); m.hidden = true; m.innerHTML = ''; }
function addGain(el, ch, text) {
  if (!el) return;
  var g = document.createElement('div'); g.className = 'gain';
  g.innerHTML = '<span class="gi">' + esc(ch) + '</span><span class="gt">' + esc(text) + '</span>';
  el.appendChild(g); setTimeout(function () { if (g.parentNode) g.parentNode.removeChild(g); }, 2400);
}
function mulberry(seed) {
  var a = seed >>> 0;
  return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function shuffled(arr, seed) {
  var a = arr.slice(), r = mulberry(seed), i, j, t;
  for (i = a.length - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}

/* ---------------- 关于本作（含关系图/来源/申报/路线图） ---------------- */
function openAbout() {
  var wrap = $('#sheet');
  wrap.innerHTML = '<div class="sheet" role="dialog" aria-modal="true" aria-label="关于本作">' +
    '<div class="sheet-head"><h3>关于本作</h3><div class="sp"></div><button class="sheet-close" type="button" id="aboutClose">×</button></div>' +

    '<h4>作品定位</h4>' +
    '<p>《蛎刻山海 · 潮汐小铺》是一款以山东乳山海洋文化为题材的互动叙事作品。玩家扮演一位从城市回到银滩的年轻人，接下祖父留下的壳画铺，遵守“一枚壳画，换一个故事”的铺规：听来客讲一段往事，把这段往事画在一枚真实的牡蛎壳上，换回一枚故事签。</p>' +
    '<p>作品为纯网页实现，无需下载与注册，无内购、无广告、无排行，进度保存在本机。设计目标是让不了解乳山的人，在二十分钟内记住一件事：这里的海，和这里的壳画，是可以带走的。</p>' +

    '<h4>文化依据</h4>' +
    '<p><b>乳山牡蛎画制作技艺</b>：2024 年 12 月列入乳山市第八批县级非物质文化遗产代表性项目名录。其工序为选材分拣、清水浸泡、清洗、打磨抛光、晾晒平整、构图勾勒、分层上色、封层固色、装饰，创作理念为“观壳取形、随势落笔”。本作的画壳流程依此设计为“观形—洗净—打磨—上色—封层”五步，并将“观壳取形”转化为可操作的旋转观形环节。</p>' +
    '<p><b>乳山镂绣</b>：以抽纱留花、留白见长，本作以其“留一点白”的针法美学构成《留白》一篇的叙事核心。</p>' +
    '<p><b>岠嵎山、银滩、宫家岛</b>：乳山本地山川与民间传说，作为篇目意象与后续开发线索使用，均在公开资料基础上进行文学化处理，不涉及任何具体传承人的肖像、作品或口述记录。</p>' +
    '<p>作品中的人物、对白与“只收故事不收钱”的铺规，均为原创虚构，不代表乳山真实民俗；每篇故事结尾均标注虚构说明，避免与地方史实混淆。</p>' +

    '<h4>创作方法</h4>' +
    '<p>作品由团队独立完成选题、文化调研、故事创作、玩法设计、界面版式、交互逻辑与程序实现。核心创作工作包括：四篇故事的文本与分镜、九种结局与分支结构、画壳五步的交互设计、壳画构图与配色方案、人物设定与形象描述、全部界面与动效、以及所有文化信息的核实。</p>' +
    '<p>在美术素材的生产环节，团队将生成式图像工具作为<b>绘图辅助手段</b>使用：由团队完成构图、色调、人物设定与画面描述，工具生成初稿，再由团队筛选、抠图、裁切、调色、边缘修补与版式适配，最终画面由人工逐层调整确定。壳上笔触的显影、内壳色层的叠染、留白光效、印章与木牌等界面元素，均为团队以程序与手工方式绘制。音乐与音效为团队原创程序合成。</p>' +
    '<p>本作未使用任何第三方图片、插画、图标包、音乐、音效或视频模板；未使用任何真人声音克隆；未复制任何现有非遗纹样或他人作品。具体的素材来源、生成方式与授权情况，另见随作品提交的《素材来源与授权说明》。</p>' +

    '<h4>人物关系</h4>' +
    '<p><b>你</b>：二十岁上下，从城市回到银滩的年轻人，铺子的新掌柜，也是画壳的人。<br>' +
    '<b>爷爷</b>：铺子的旧主人，教过你握笔，也留下一本没写完的账本。<br>' +
    '<b>小翎</b>：隔壁邻居家的孩子，八九岁，父亲是船员。她叫爷爷“灯爷爷”，并非亲属。<br>' +
    '<b>阿蚝伯</b>、<b>绣娘</b>：爷爷的老友，也是你的两位师傅，一个教看壳，一个教看色。</p>' +

    '<h4>后续篇目（规划中）</h4>' +
    '<p>《金翎夜里的一束光》《把山寄给远方》《路从海上来》——每篇绑定一个乳山文化母题与一种新的画法，均在完成地方资料核实后开发。</p>' +

    '<h4>保存与重置</h4>' +
    '<p>进度仅保存在本机浏览器，不上传服务器。故事签可导出为图片保存。</p>' +

    '<div class="macts"><button class="btn btn-paper" type="button" id="aboutReset">重新开始</button></div>' +
    '</div>';
  wrap.hidden = false;
  $('#aboutClose').addEventListener('click', closeSheet);
  $('#aboutReset').addEventListener('click', function () {
    openModal('<div class="mbox"><h3>重新开始？</h3><p>现在这一晚的故事簿、壳画与故事签都会被清空，回到题名页。</p>' +
      '<div class="macts"><button class="btn btn-paper" type="button" id="mCancel">先不要</button><button class="btn btn-primary" type="button" id="mReset">重新开始</button></div></div>');
    $('#mCancel').addEventListener('click', function () { Snd.soft(); closeModal(); });
    $('#mReset').addEventListener('click', function () { closeModal(); closeSheet(); resetState(); Music.stop(); go('cover'); });
  });
  wrap.onclick = function (e) { if (e.target === wrap) closeSheet(); };
}
function closeSheet() { var w = $('#sheet'); w.hidden = true; w.innerHTML = ''; w.onclick = null; }

/* ---------------- 故事簿抽屉 ---------------- */
function openLedger() {
  var wrap = $('#sheet');
  var rows = S.ledger.map(function (it, i) {
    var extra = '';
    if (it.id === 'liubai') {
      var cn = { ask: '后来，您还绣过山吗？', comfort: '线有线的软。也许不用绣得像。', silence: '（不说话，只把热茶往她手边推了推）' };
      var fl = { ridge: '山顶的缺口——让天光落下来。', sea: '海面的空处——让潮声进来。' };
      var ed = { shop: '《留在窗边》· 壳画留在小铺窗边', stitch: '《重新起针》· 她带回家，挂到绣架旁' };
      var sealCh = it.seal || (it.choices && it.choices.seal);
      var sn = sealCh ? '「' + sealCh + '」' : '';
      var st = (it.strokes || []).map(function (k) { return PENS_META[k] ? PENS_META[k].name : k; }).join(' · ');
      extra = '<div class="lgline"><b>你听见了：</b>' + esc(cn[it.choices && it.choices.respond] || '安静地听完') + '</div>' +
        '<div class="lgline"><b>你把留白留在：</b>' + esc(fl[it.choices && it.choices.focus] || '') + '</div>' +
        '<div class="lgline"><b>你画了三笔：</b>' + esc(st || '—') + '，盖印' + esc(sn || '—') + '</div>' +
        '<div class="lgline"><b>结局：</b>' + esc(ed[it.endingId] || '') + '</div>';
    }
    return '<div class="ledger-it"><span class="lgi">' + (i + 1) + '</span><h5>「' + esc(it.title) + '」</h5>' +
      '<p>' + esc(it.teller) + ' · ' + esc(it.theme) + ' · 来自' + esc(it.from) + '</p>' + extra + '</div>';
  }).join('');
  if (!rows) rows = '<div class="ledger-it"><p>故事簿还空着。</p></div>';
  wrap.innerHTML = '<div class="sheet" role="dialog" aria-modal="true" aria-label="潮汐故事簿">' +
    '<div class="sheet-head"><h3>潮汐故事簿</h3><div class="sp"></div><button class="sheet-close" type="button" id="lgClose">×</button></div>' +
    '<p class="lgsub">一枚壳画，换一个故事。收下的故事都记在这里。</p>' +
    '<div class="ledgerlist">' + rows + '</div>' +
    '</div>';
  wrap.hidden = false;
  $('#lgClose').addEventListener('click', closeSheet);
  wrap.onclick = function (e) { if (e.target === wrap) closeSheet(); };
}

/* ---------------- 路由 ---------------- */
function go(id) {
  var R = {
    cover: renderCover, story: renderStory, rack: renderRack, outer: renderOuter,
    sew: renderSew, inner: renderInner, giving: renderGiving, interlude: renderInterlude,
    shop: renderShop, story2: renderStory2, libaiGive: renderLibaiGive, card: renderCard
  };
  if (typeof R[id] !== 'function') id = 'cover';
  clearTimers();
  Voice.stop();
  closeModal();
  if (typeof closeSheet === 'function') closeSheet();
  SCREENS.forEach(function (s) { var el = document.getElementById('scr-' + s); if (el) el.classList.toggle('active', s === id); });
  S.stage = id; save();
  R[id]();
  var sc = document.getElementById('scr-' + id); if (sc) sc.scrollTop = 0;
  if (typeof syncMute === 'function') syncMute();
  Music.sync();
}

/* 进度续档 */
function resumeStage() {
  if (!S.story1.done) return go('story');
  if (!S.rackDone) return go('rack');
  if (!S.outer.done) return go('outer');
  if (!S.colorMatched) return go('sew');
  if (!S.sewDone) return go('sew');
  if (!S.inner.done) return go('inner');
  if (!S.giving.done) return go('giving');
  if (!S.cardSeen) return go('card');
  if (!S.interludeDone) return go('interlude');
  if (!S.ep1.completed) {
    if (S.ep1.focus && !S.ep1.craftDone) return go('outer');
    if (S.ep1.craftDone) return go('libaiGive');
    return go('story2');
  }
  if (S.stage === 'card') return go('card');
  return go('shop');
}

/* ---------------- 对话播放器 ---------------- */
function runLines(host, lines, opts) {
  opts = opts || {};
  var box = host.querySelector('.dlg-box');
  var tap = host.querySelector('.tapwrap');
  var i = 0, dead = false;
  if (tap) { tap.hidden = false; tap.style.pointerEvents = 'auto'; }
  function show() {
    var ln = lines[i];
    box.innerHTML = '<div class="dlg-spk">' + esc(ln[0]) + '</div><div class="dlg-line">' + esc(ln[1]) + '</div>' +
      '<div class="dlg-next">' + (i < lines.length - 1 ? '轻点继续 ›' : '轻点继续 ›') + '</div>';
    box.style.animation = 'none'; void box.offsetHeight; box.style.animation = '';
    if (ln[0] === '旁白') Snd.soft(); else Snd.tap();
    if (ln[0] !== '旁白') Voice.speak(ln[0], ln[1]);
    if (opts.onLine) opts.onLine(i, ln);
  }
  function advance(e) {
    if (dead) return;
    if (e && e.target && e.target.closest && e.target.closest('button')) return;
    i++;
    if (i < lines.length) show();
    else { dead = true; if (tap) tap.style.pointerEvents = 'none'; if (opts.onDone) opts.onDone(); }
  }
  if (tap) tap.addEventListener('click', advance);
  box.addEventListener('click', advance);
  show();
}

/* ---------------- 场 0：题名 ---------------- */
function renderCover() {
  $('#scr-cover').innerHTML =
    '<div class="cover">' +
      '<img src="' + IMG + 'cover.webp" alt="暮色里的银滩小铺，窗里透出暖灯" draggable="false">' +
      '<div class="cvshade"></div>' +
      '<div class="cover-top">' +
        '<div class="cv-kick">乳山 · 银滩</div>' +
        '<h1 class="cv-title">蛎刻山海</h1>' +
        '<div class="cv-sub">潮汐小铺</div>' +
        '<div class="cv-rule"></div>' +
        '<p class="cv-hook">今晚，给晚归的人画一片海。</p>' +
      '</div>' +
      '<div class="cover-bottom">' +
        '<button class="btn btn-primary" type="button" id="cvEnter">推门进去</button>' +
        '<div class="cover-row"><button class="btn btn-ghost" type="button" id="cvFilm" style="min-height:46px;padding:0 26px;font-size:15px;letter-spacing:2px"><span style="font-size:11px;opacity:.85">▶</span> 看序章</button></div>' +
        '<div class="cover-row"><button class="about-link" type="button" id="cvAbout">关于本作</button></div>' +
      '</div>' +
    '</div>';
  $('#cvEnter').addEventListener('click', function () { Snd.unlock(); Snd.door(); setTimeout(resumeStage, 260); });
  $('#cvFilm').addEventListener('click', function () { Snd.unlock(); Snd.tap(); Film.open(function () { resumeStage(); }); });
  $('#cvAbout').addEventListener('click', openAbout);
}

/* ---------------- 序章影片 ---------------- */
var Film = {
  open: function (after) {
    this.after = after || null;
    var el = $('#film');
    Music.stop();
    el.innerHTML =
      '<video id="pv" playsinline webkit-playsinline x5-playsinline preload="metadata" poster="assets/video/poster.webp">' +
        '<source src="assets/video/prologue.mp4" type="video/mp4">' +
      '</video>' +
      '<button class="film-skip" type="button" id="filmSkip">跳过序章</button>' +
      '<div class="film-tip">序章 · 带一片海回家</div>';
    el.hidden = false;
    var v = $('#pv', el);
    var self = this;
    var done = function () {
      try { v.pause(); } catch (e) {}
      el.hidden = true; el.innerHTML = '';
      S.filmSeen = true; save();
      if (self.after) { var f = self.after; self.after = null; f(); }
    };
    v.addEventListener('ended', done);
    v.addEventListener('error', function () {
      el.innerHTML = '<div class="film-fallback">序章影片没能载入。<br>可以直接推门进去，故事一样完整。</div>' +
        '<button class="film-skip" type="button" id="filmSkip2">跳过序章</button>';
      var b = $('#filmSkip2', el); if (b) b.addEventListener('click', done);
    });
    $('#filmSkip', el).addEventListener('click', done);
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  }
};

/* ---------------- 场 1：小铺 · 托付 ---------------- */
var STORY1 = [
  ['小翎', '灯爷爷……在吗？'],
  ['你', '在，不过刚去渡口帮人系缆了，说天黑前回来。你是？'],
  ['小翎', '我住隔壁，是小翎呀。听说他家从城里回来的孩子到了，我来看看。'],
  ['你', '嗯，是我。你找爷爷有事？'],
  ['小翎', '我爸爸今晚跟最后一班船回港，想给他带件东西。'],
  ['你', '带什么？'],
  ['小翎', '爷爷答应给我画一枚银滩日出的壳。爸爸说，在海上最想看家门口的日头。'],
  ['你', '……案上这枚，是爷爷起了底的？'],
  ['旁白', '案上压着一张纸条，墨迹还没干。'],
  ['小翎', '爷爷写了，让你带我去找阿蚝伯，照他说的补上最后一笔。'],
  ['你', '我没画过壳……不过爷爷都交代了，我试试。'],
];
function renderStory() {
  var el = $('#scr-story');
  if (S.story1.done) {
    el.innerHTML =
      '<div class="scene">' +
        '<img class="bg" src="' + IMG + 'shop.webp" alt="" draggable="false">' +
        '<div class="shade top"></div>' +
        '<div class="goal">帮小翎画一枚银滩日出的壳</div>' +
        '<div class="foot"><button class="btn btn-primary" type="button" id="stGo">去找阿蚝伯 →</button></div>' +
      '</div>';
    $('#stGo').addEventListener('click', function () { Snd.tap(); go('rack'); });
    return;
  }
  el.innerHTML =
    '<div class="scene" id="stScene">' +
      '<img class="bg" src="assets/img/scene/scene/scene_door.webp" alt="" draggable="false">' +
      '<div class="shade top"></div>' +
      '<div class="notepaper" id="stNote" hidden>' +
        '<div class="np-head">案上的纸条</div>' +
        '<p>小翎她爸今晚的船到。<br>答应她的日出壳我起了底，还差收尾一笔。<br>临时被叫去渡口帮人系缆，天黑前准回。<br>她要是先来了，你带她去蚝架边找阿蚝伯，<br>照他说的把这笔补上。别怕画坏。<span class="np-sign">——爷爷</span></p>' +
      '</div>' +
      '<div class="tapwrap" id="stTap"></div>' +
      '<div class="dlg"><div class="dlg-box"></div></div>' +
    '</div>';
  /* 开场故事插图随情节推进（门口 → 柜台 → 案上壳与纸条） */
  var STORY1_BG = ['scene_door', 'scene_door', 'scene_xiaoling', 'scene_xiaoling', 'scene_xiaoling',
    'scene_shell_note', 'scene_shell_note', 'scene_shell_note', 'scene_shell_note', 'scene_xiaoling', 'scene_xiaoling'];
  runLines(el, STORY1, {
    onLine: function (i, ln) {
      var nt = $('#stNote');
      if (nt) { if (i === 8) { nt.hidden = false; Snd.paper(); } else { nt.hidden = true; } }
      /* 插图随情节推进；背景自带人物时隐藏前景立绘，避免叠影 */
      var key = STORY1_BG[i] || 'scene_door';
      var bgEl = el.querySelector('.scene img.bg');
      if (bgEl) {
        var want = 'assets/img/scene/scene/' + key + '.webp';
        if (bgEl.getAttribute('src') !== want) {
          bgEl.style.transition = 'opacity .5s ease';
          bgEl.style.opacity = '0';
          setTimeout(function () { bgEl.src = want; bgEl.style.opacity = '1'; }, 170);
        } else {
          bgEl.style.opacity = '1';
        }
      }
      var cast = el.querySelector('.v8-cast');
      if (cast) {
        if (key === 'scene_shell_note') { cast.classList.remove('off'); }
        else { cast.classList.add('off'); cast.innerHTML = ''; }
      }
    },
    onDone: function () { S.story1.done = true; save(); renderStory(); }
  });
}

/* ---------------- 场 2a：阿蚝伯 ---------------- */
var RACK = [
  ['阿蚝伯', '哟，你爷爷的小帮手？他十五岁那年，也是这么站在我蚝架前。轮到你了？'],
  ['你', '小翎要送爸爸一枚壳画，爷爷答应的事还没画完。'],
  ['阿蚝伯', '急什么。先看壳，别先想画。你看这枚粗壳——这道沟脊，像不像山？'],
  ['阿蚝伯', '蛎画不拼壳，壳就是画布。粗壳的好，就藏在它本来的样子里。别磨它，顺着山脊，三笔就够。'],
  ['阿蚝伯', '多一笔，就挡住壳自己的形了。会画不算本事，知道哪儿停笔才算。'],
  ['阿蚝伯', '我这双手，如今捻不稳灯芯喽。磨石你拿着——画内壳时，要慢慢磨出珠光。'],
  ['你', '我要是画坏了呢？'],
  ['阿蚝伯', '壳不笑你。错了就重来。它比你大方。']
];
function renderRack() {
  var el = $('#scr-rack');
  if (!S.story1.done) return go('story');
  if (S.rackDone) {
    el.innerHTML =
      '<div class="scene">' +
        '<img class="bg" src="' + IMG + 'rack.webp" alt="" draggable="false">' +
        '<div class="shade top"></div>' +
        '<div class="goal">用外壳，顺形点睛</div>' +
        '<div class="foot"><button class="btn btn-gold" type="button" id="rkGo">接过磨石，画一枚小样 →</button></div>' +
      '</div>';
    $('#rkGo').addEventListener('click', function () { Snd.tap(); S.outerMode = 'prologue'; save(); go('outer'); });
    return;
  }
  el.innerHTML =
    '<div class="scene" id="rkScene">' +
      '<img class="bg" src="' + IMG + 'rack.webp" alt="" draggable="false">' +
      '<div class="shade top"></div>' +
      '<div class="tapwrap" id="rkTap"></div>' +
      '<div class="dlg"><div class="dlg-box"></div></div>' +
    '</div>';
  runLines(el, RACK, {
    onLine: function (i) {
      if (i === 5 && !S.hasStone) { S.hasStone = true; save(); Snd.gift(); addGain($('#rkScene'), '磨', '磨石'); }
    },
    onDone: function () { S.rackDone = true; save(); renderRack(); }
  });
}

/* ---------------- 场 3：绣娘 · 对色与换样 ---------------- */
var SK = {
  zhe: { name: '赭红', color: '#C6543B' }, hai: { name: '海青', color: '#2E7B84' }, bai: { name: '贝白', color: '#FBF8EF' },
  mei: { name: '梅紫', color: '#7E4A6B' }, cha: { name: '旧茶褐', color: '#7B5B3A' }
};
var SK_ORDER = ['zhe', 'hai', 'bai', 'mei', 'cha'];
var SW_PROMPTS = [
  { id: 'dawn', name: '晨光', sub: '第一缕暖', match: 'zhe', hint: '再想想：晨光是第一缕暖。' },
  { id: 'tide', name: '潮水', sub: '退到石上的青', match: 'hai', hint: '再想想：潮水是退到石上的青。' },
  { id: 'pearl', name: '珠光', sub: '壳里最轻的一点亮', match: 'bai', hint: '再想想：珠光是壳里最轻的一点亮。' }
];
var SEW_TALK = [
  ['绣娘', '你爷爷每年都先画一枚外壳小样给我。我把他的山纹绣进灯穗里，他就拿我的贝白釉去画内壳。'],
  ['你', '今年他没来得及。'],
  ['绣娘', 'TIDE先帮我把这五缕线认一认？我只留三缕配今晚的绣样。晨光是第一缕暖，潮水是退到石上的青，珠光，是壳里最轻的一点亮。']
];
var SEW_GIFT = [
  ['绣娘', '这盒釉是谢你帮忙的。拿着，别推辞。'],
  ['你', '那这枚小样……'],
  ['绣娘', '第一件亲手做的东西，舍不舍得？舍得，就留给我做绣样，我把它绣进灯穗，另送你一枚我亲手打的潮生结。舍不得，就自己收着。釉照样是你的。']
];

function renderSew() {
  var el = $('#scr-sew');
  if (!S.outer.done || S.outerMode !== 'prologue') return go('rack');
  var phase = 'talk';
  if (S.sewDone) phase = 'after';
  else if (S.colorMatched) phase = 'remember';

  el.innerHTML =
    '<div class="scene" id="swScene">' +
      '<img class="bg" src="' + IMG + 'sew.webp" alt="" draggable="false">' +
      '<div class="shade top"></div>' +
      '<div class="goal" id="swGoal">' + (phase === 'after' ? '回小铺，把日出留在壳里' : phase === 'remember' ? '记住绣娘的口诀' : '帮绣娘认认三缕线') + '</div>' +
      '<div class="tapwrap" id="swTap"' + (phase === 'talk' ? '' : ' hidden') + '></div>' +
      '<div class="dlg" id="swDlg"><div class="dlg-box"></div></div>' +
      '<div class="cbox" id="swCbox" hidden></div>' +
      '<div class="foot" id="swFoot" hidden></div>' +
    '</div>';

  var scene = $('#swScene'), dlg = $('#swDlg'), cbox = $('#swCbox'), tap = $('#swTap'), foot = $('#swFoot'), box = $('.dlg-box', dlg);

  function toInnerBtn(html) {
    foot.hidden = false; scene.classList.add('footopen');
    foot.innerHTML = '<button class="btn btn-gold" type="button" id="swToInner">回小铺，画日出 →</button>';
    $('#swToInner').addEventListener('click', function () { Snd.tap(); go('inner'); });
    box.innerHTML = html;
  }

  if (phase === 'after') {
    tap.hidden = true; cbox.hidden = true; dlg.hidden = false;
    if (S.sample === 'gifted') scene.appendChild(buildPlaced());
    toInnerBtn('<div class="dlg-spk">绣娘</div><div class="dlg-line">' +
      (S.sample === 'gifted' ? '它留在这儿。你的一点潮线，会跟着你画的第二枚一起亮。' : '好。第一件亲手做的东西，留着应当。釉是谢你帮忙的，不欠我什么。') + '</div>');
    return;
  }
  if (phase === 'remember') { showRemember(); return; }

  /* --- talk --- */
  tap.hidden = false; cbox.hidden = true; dlg.hidden = false;
  var tide = S.outer.strokes.indexOf('tide') >= 0;
  var lines = SEW_TALK.map(function (l) { return [l[0], l[1].replace('TIDE', tide ? '可你把潮线送来了。' : '可你把山的颜色送来了。')]; });
  runLines(scene, lines, { onDone: function () { tap.hidden = true; showColor(); } });

  /* --- 对色：五缕线（含干扰），shuffled --- */
  function showColor() {
    tap.hidden = true; dlg.hidden = true; foot.hidden = true; cbox.hidden = false;
    $('#swGoal').textContent = '帮绣娘认认三缕线';
    var skeins = shuffled(SK_ORDER, S.matchSeed || 1);
    var prompts = shuffled(SW_PROMPTS, (S.matchSeed || 1) + 17);
    var matched = {}, wrong = 0, excluded = null, sel = null, drag = null;
    cbox.innerHTML =
      '<div class="ct" id="swCt">五缕线里，帮绣娘留下三缕。</div>' +
        '<div class="cgrid">' +
          '<div class="cskeins">' +
            skeins.map(function (k) {
              return '<button class="skein" type="button" data-c="' + k + '"><span class="sy" style="background-color:' + SK[k].color + '"></span><span class="sn">' + SK[k].name + '</span></button>';
            }).join('') +
          '</div>' +
          '<div class="cprompts">' +
            prompts.map(function (p) {
              return '<button class="prompt" type="button" data-p="' + p.id + '"><span><span class="pn">' + p.name + '</span><div class="ps">' + p.sub + '</div></span><span class="pslot"></span></button>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div class="threadfx" id="swThread" aria-hidden="true"><svg viewBox="0 0 320 180" preserveAspectRatio="none">' +
          '<path class="th t1" d="M12 30 C90 40 160 60 250 70"/><path class="th t2" d="M12 84 C90 92 150 104 250 112"/>' +
          '<path class="th t3" d="M12 138 C86 142 150 148 250 152"/></svg></div>';

    function select(k, node) {
      if (node.classList.contains('used') || node.classList.contains('excluded')) return;
      sel = k; $$('.skein', cbox).forEach(function (x) { x.classList.toggle('sel', x === node); });
      Snd.tap();
    }
    function attempt(pr) {
      var pid = pr.getAttribute('data-p');
      if (pr.classList.contains('filled')) return;
      if (!sel) { $('#swCt').textContent = '先拿一缕线，放到这一格上。'; return; }
      var p = SW_PROMPTS.filter(function (x) { return x.id === pid; })[0];
      if (p.match === sel) {
        matched[pid] = sel; pr.classList.add('filled');
        pr.querySelector('.pslot').style.background = SK[sel].color;
        var sk = cbox.querySelector('.skein[data-c="' + sel + '"]');
        if (sk) { sk.classList.add('used'); sk.classList.remove('sel'); }
        sel = null; Snd.thread();
        var n = Object.keys(matched).length;
        $('#swCt').textContent = n === 3 ? '三缕线，都认对了。' : '对上了。';
        if (n === 3) {
          S.colorMatched = true; save();
          cbox.classList.add('threading');
          Snd.chime();
          later(showRemember, 1100);
        }
      } else {
        pr.classList.add('shake'); setTimeout(function () { pr.classList.remove('shake'); }, 420);
        wrong++; Snd.err();
        $('#swCt').textContent = p.hint;
        if (wrong >= 2 && !excluded) {
          var spare = skeins.filter(function (k) { return !matched[pid] && k !== p.match && k !== sel && k !== 'zhe' && !cbox.querySelector('.skein[data-c="' + k + '"].used'); });
          var cand = ['mei', 'cha'].filter(function (k) { return !cbox.querySelector('.skein[data-c="' + k + '"].excluded') && !cbox.querySelector('.skein[data-c="' + k + '"].used') && k !== sel; })[0];
          if (cand) {
            excluded = cand;
            var ex = cbox.querySelector('.skein[data-c="' + cand + '"]');
            if (ex) { ex.classList.add('excluded'); ex.classList.remove('sel'); if (sel === cand) sel = null; }
            $('#swCt').textContent = p.hint + '这缕先放一边。';
          }
        }
      }
    }
    $$('.skein', cbox).forEach(function (sk) {
      sk.addEventListener('click', function () { select(sk.getAttribute('data-c'), sk); });
      sk.addEventListener('pointerdown', function (e) {
        drag = { k: sk.getAttribute('data-c'), node: sk, x: e.clientX, y: e.clientY, moved: false };
      });
    });
    $$('.prompt', cbox).forEach(function (pr) {
      pr.addEventListener('click', function () { attempt(pr); });
      pr.addEventListener('pointerenter', function () { if (drag) pr.classList.add('hover'); });
      pr.addEventListener('pointerleave', function () { pr.classList.remove('hover'); });
    });
    cbox.addEventListener('pointermove', function (e) {
      if (!drag) return;
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8) drag.moved = true;
    });
    cbox.addEventListener('pointerup', function (e) {
      if (!drag) return; var d = drag; drag = null;
      $$('.prompt', cbox).forEach(function (x) { x.classList.remove('hover'); });
      if (!d.moved) return;
      var t = document.elementFromPoint(e.clientX, e.clientY);
      var pr = t && t.closest ? t.closest('.prompt') : null;
      if (pr && cbox.contains(pr)) {
        var node = cbox.querySelector('.skein[data-c="' + d.k + '"]');
        if (node && !node.classList.contains('used') && !node.classList.contains('excluded')) {
          $$('.skein', cbox).forEach(function (x) { x.classList.toggle('sel', x === node); }); sel = d.k; attempt(pr);
        }
      }
    });
  }

  function showRemember() {
    cbox.hidden = true; tap.hidden = true; dlg.hidden = false; foot.hidden = true;
    $('#swGoal').textContent = '记住绣娘的口诀';
    box.innerHTML =
      '<div class="dlg-spk">绣娘</div><div class="dlg-line">海青先铺底，赭红染朝阳，最后才点贝白釉。你爷爷的顺口溜，你也记着了？</div>' +
      '<div class="cta-row" style="margin-top:12px"><button class="btn btn-primary" type="button" id="swOk">记住了</button></div>';
    $('#swOk').addEventListener('click', function () { Snd.tap(); showGiftTalk(); });
  }

  function showGiftTalk() {
    cbox.hidden = true; foot.hidden = true; dlg.hidden = false; tap.hidden = false;
    runLines(scene, SEW_GIFT, { onDone: function () { tap.hidden = true; dlg.hidden = true; showGiftButtons(); } });
  }

  function showGiftButtons() {
    tap.hidden = true; dlg.hidden = false;
    $('#swGoal').textContent = '把第一枚小样，留给绣娘还是自己？';
    box.innerHTML =
      '<div class="dlg-spk">绣娘</div><div class="dlg-line">你舍不得？</div>' +
      '<div class="cta-row" style="margin-top:12px">' +
        '<button class="btn btn-primary" type="button" id="swGift">把第一枚留给绣娘</button>' +
        '<button class="btn btn-ghost" type="button" id="swKeep">把小样留给自己</button>' +
      '</div>';
    $('#swGift').addEventListener('click', function () {
      S.sample = 'gifted'; S.hasKeepsake = true; S.hasGlaze = true; S.sewDone = true; save();
      Snd.gift(); Snd.stamp();
      scene.appendChild(buildPlaced());
      addGain(scene, '结', '潮生结');
      $('#swGoal').textContent = '回小铺，把日出留在壳里';
      toInnerBtn('<div class="dlg-spk">绣娘</div><div class="dlg-line">好。你的一点潮线，会跟着你画的第二枚一起亮。</div>');
    });
    $('#swKeep').addEventListener('click', function () {
      S.sample = 'held'; S.hasGlaze = true; S.sewDone = true; save();
      Snd.gift();
      addGain(scene, '釉', '贝白釉');
      $('#swGoal').textContent = '回小铺，把日出留在壳里';
      toInnerBtn('<div class="dlg-spk">绣娘</div><div class="dlg-line">好。第一件亲手做的东西，留着应当。釉是谢你帮忙的，不欠我什么。</div>');
    });
  }
}
function buildPlaced() {
  var wrap = document.createElement('div');
  wrap.className = 'placed';
  wrap.innerHTML = thumbHTML('outer') + '<div class="pcap">绣娘收下的第一枚</div>';
  return wrap;
}
function thumbHTML(kind, mode, pic) {
  var isLb = (mode === 'liubai');
  var MAP = { sun: 'shell_sun', mountain: 'shell_mountain', stair: 'shell_stair' };
  var file = MAP[pic] || (isLb ? 'shell_mountain' : 'shell_sun');
  var path = 'assets/img/scene/' + file + '.webp';
  var src = isLb ? S.ep1 : (kind === 'inner' ? null : S.outer);
  var seal = (src && src.seal) ? '<span class="ethseal">' + esc(src.seal) + '</span>' : '';
  return '<div class="ethumb"><img src="' + path + '" alt="" style="left:4%;top:5%;width:92%;height:88%;border-radius:8px;object-fit:cover;">' + seal + '</div>';
}

/* ---------------- 场 5：归港 · 送礼与第一笔故事费 ---------------- */
var GIVING = [
  ['小翎', '爸爸！爸爸！这是给你的！'],
  ['小翎爸爸', '给我的？'],
  ['小翎', '是银滩的日出！你想家的时候，就把它拿出来看看。'],
  ['旁白', '他把缆绳往桩上一绕，两只手在裤子上蹭了蹭，才接过去。壳一捧到渔灯下，珠母的光就在指缝里亮了一下。'],
  ['小翎爸爸', '（翻过来看背面，又翻回去）……这边薄，那边厚。你没舍得磨平。'],
  ['你', '阿蚝伯说，壳自己的形，别去改它。'],
  ['小翎爸爸', '他说得对。改了，就不是银滩的壳了。'],
  ['小翎爸爸', '……真像。像咱家门口的日头。'],
  ['小翎爸爸', '（用拇指蹭了蹭壳沿）你画的时候，手抖不抖？'],
  ['你', '……抖。'],
  ['小翎爸爸', '抖就对了。不抖的那种，是印出来的。'],
  ['小翎爸爸', '这枚壳画，多少钱？'],
  ['你', '不要钱。'],
  ['小翎爸爸', '那怎么行？你开铺子，不收钱，喝西北风啊？'],
  ['你', '那……你就给我讲个故事吧。一个你在大海上，最想家的故事。'],
  ['小翎爸爸', '（沉默了一会儿，把壳轻轻搁在灯下）那我说个短的。'],
  ['小翎爸爸', '去年腊月，最后一趟。风从北边来，浪比船舷还高，甲板上站不住人。'],
  ['小翎爸爸', '我拿绳子把自己捆在舵上，捆了三圈。'],
  ['小翎爸爸', '捆到第三圈的时候，我脑子里就一个念头——完了，今年这年，赶不上了。'],
  ['小翎爸爸', '后半夜实在撑不住，我蹲在船尾吐。抬头那一下，东边裂开一道白。'],
  ['小翎爸爸', '我先以为眼花。揉了揉，还在。'],
  ['小翎爸爸', '就那么一线，细细的，跟刀划的似的。'],
  ['小翎爸爸', '我盯着它看，忽然就不怕了。我想，小翎这会儿该起了，她起来第一件事，是跑到门口看海。'],
  ['小翎爸爸', '我就冲着那道白，把船往家开。开到天亮，进了港。'],
  ['你', '……这个故事，够抵一枚壳画了。'],
  ['小翎爸爸', '那我这故事可值钱得很，得给我好好收着。'],
  ['旁白', '那天夜里，我没有收下一分钱，却在账本第一页写下一行字——'],
  ['爷爷', '我回来晚了，赶上了吗？'],
  ['小翎', '赶上了！灯爷爷，{YOU}给我爸爸画了一枚日出！'],
  ['爷爷', '……你没收钱？'],
  ['你', '收了。收了一个故事。'],
  ['爷爷', '好。比我这个老头子会当老板。']
];
/* 主角性别：女生用“她/姐姐”，男生用“他/哥哥” */
function heroIsGirl() { return !!(typeof S !== 'undefined' && S && S.heroSex === 'f'); }
function heroTA() { return heroIsGirl() ? '她' : '他'; }
function heroCall() { return heroIsGirl() ? '姐姐' : '哥哥'; }
function gvLines() {
  return GIVING.map(function (l) {
    return [l[0], String(l[1]).split('{YOU}').join(heroCall())];
  });
}
function renderGiving() {
  if (!S.inner.done) return go('inner');
  var el = $('#scr-giving');
  if (S.giving.done) {
    el.innerHTML =
      '<div class="scene">' +
        '<img class="bg" src="' + IMG + 'sea.webp" alt="" draggable="false">' +
        '<div class="shade"></div>' +
        '<div class="goal">第一笔故事费</div>' +
        '<div class="foot"><button class="btn btn-gold" type="button" id="gvNext">收下这一晚的记忆 →</button></div>' +
      '</div>';
    $('#gvNext').addEventListener('click', function () { Snd.tap(); S.cardSeen = false; save(); go('card'); });
    return;
  }
  el.innerHTML =
    '<div class="scene" id="gvScene">' +
      '<img class="bg" src="' + IMG + 'sea.webp" alt="" draggable="false">' +
      '<div class="shade"></div>' +
      '<div class="goal">把日出，交到爸爸手里</div>' +
      '<div class="giftwrap" id="gvShell">' + thumbHTML('inner') + '<div class="gwrap"></div></div>' +
      '<div class="tapwrap" id="gvTap"></div>' +
      '<div class="dlg" id="gvDlg"><div class="dlg-box"></div></div>' +
      '<div class="ledgerslip" id="gvSlip" hidden>' +
        '<div class="ls-head">潮汐故事簿 · 第一页</div>' +
        '<div class="ls-line">小翎的爸爸——</div>' +
        '<div class="ls-line big">后半夜，东边的那一线白。</div>' +
      '</div>' +
    '</div>';
  var scene = $('#gvScene');
  runLines(scene, gvLines(), {
    scenes: {
      3: { src: 'assets/img/scene/scene_baba_shell.webp', cast: false },
      4: 'assets/img/bg/sea.webp',
      16: { src: 'assets/img/scene/scene_night_sea.webp', cast: false },
      24: 'assets/img/bg/sea.webp',
      26: 'assets/img/bg/sea.webp'
    },
    onLine: function (i) {
      var gs0 = $('#gvShell');
      if (gs0) gs0.style.opacity = (i === 3 || i === 16) ? '0' : '1';
      var slip = $('#gvSlip'); if (!slip) return;
      if (i === 26) {
        slip.hidden = false; Snd.paper();
        if (!S.ledger.some(function (x) { return x.id === 'yixianbai'; })) {
          S.ledger.unshift({ id: 'yixianbai', title: '一线白', teller: '小翎的爸爸', theme: '归港', from: '序章' });
          save();
        }
        var gs = $('#gvShell'); if (gs) gs.classList.add('dim');
      } else if (i > 26) { slip.hidden = true; }
    },
    onDone: function () { S.giving.done = true; save(); renderGiving(); }
  });
}

/* ---------------- 场 6：后来（过渡蒙太奇） ----------------
   每一格都有专属插图，不复用同一张底图：
   夜深 → 蚝架 → 擦案台（按主角性别换图）→ 一沓练习 → 灯下旧椅 → 新漆木牌 → 开门
   ------------------------------------------------------ */
function ilSlides() {
  var wipe = (typeof S !== 'undefined' && S && S.heroSex === 'f')
    ? 'assets/img/scene/il_wipe.webp'
    : 'assets/img/scene/il_wipe_m.webp';
  return [
    { bg: 'shop.webp', cap: '那晚以后，我没有急着回城。', dim: .35 },
    { bg: 'rack.webp', cap: '我跟阿蚝伯认壳，跟绣娘认颜色。', dim: .28, thumbs: ['outer', 'outer', 'outer'] },
    { src: wipe, cap: '把爷爷的旧案台，擦了一遍又一遍。', dim: .2 },
    { src: 'assets/img/scene/il_practice.webp', cap: '春去，秋来。案头的练习，摞了一沓。', dim: .26, season: true },
    { src: 'assets/img/scene/il_grandpa.webp', cap: '', dim: .48, key: true, spk: '爷爷', line: '铺子老了。你想怎么开，就怎么开。' },
    { src: 'assets/img/scene/il_sign.webp', cap: '旧木牌翻过来，重新上了漆。墨还没干。', dim: .16 },
    { src: 'assets/img/scene/il_open.webp', cap: '', dim: .55, sign: true }
  ];
}
function renderInterlude() {
  var IL_SLIDES = ilSlides();
  var el = $('#scr-interlude');
  el.innerHTML = '<div class="il" id="ilWrap"><div class="il-bgs" id="ilBgs"></div>' +
    '<div class="il-shade"></div>' +
    '<div class="il-badge">后来</div>' +
    '<div class="il-cap" id="ilCap"></div>' +
    '<div class="il-extra" id="ilExtra"></div>' +
    '<div class="il-dots" id="ilDots"></div>' +
    '<button class="il-skip" type="button" id="ilSkip">跳过这段</button>' +
    '<div class="il-foot" id="ilFoot" hidden><button class="btn btn-gold" type="button" id="ilNext">推开门，开张 →</button></div>' +
    '</div>';
  var idx = 0, ended = false;
  IL_SLIDES.forEach(function (s, i) {
    var d = document.createElement('div'); d.className = 'il-bg';
    d.style.backgroundImage = 'url(' + (s.src || (IMG + s.bg)) + ')';
    d.setAttribute('data-i', i); $('#ilBgs').appendChild(d);
  });
  var dots = $('#ilDots');
  dots.innerHTML = IL_SLIDES.map(function (_, i) { return '<i data-i="' + i + '"></i>'; }).join('');

  function show(i) {
    idx = i;
    $$('.il-bg', el).forEach(function (b) { b.classList.toggle('on', Number(b.getAttribute('data-i')) === i); });
    $$('i', dots).forEach(function (b) { var k = Number(b.getAttribute('data-i')); b.classList.toggle('on', k === i); b.classList.toggle('done', k < i); });
    var s = IL_SLIDES[i];
    $('#ilCap').textContent = s.cap || '';
    $('#ilCap').classList.toggle('show', !!s.cap);
    $('#ilCap').style.animation = 'none'; void $('#ilCap').offsetHeight; $('#ilCap').style.animation = '';
    var ex = $('#ilExtra'); ex.innerHTML = ''; ex.className = 'il-extra';
    if (s.dim) $('.il-shade', el).style.opacity = String(s.dim);
    if (s.thumbs) {
      ex.classList.add('ifted');
      ex.innerHTML = '<div class="il-thumbs">' + thumbHTML('outer', null, 'sun') + thumbHTML('inner', null, 'mountain') + thumbHTML('outer', null, 'stair') + '</div>';
    }
    if (s.season) ex.classList.add('season-' + (i % 2 ? 'autumn' : 'spring'));
    if (s.key) {
      ex.innerHTML = '<div class="il-key"><img src="assets/img/scene/prop/key.webp" alt="铺子的旧铜钥匙" draggable="false"></div>' +
        '<div class="il-dlg"><div class="dlg-spk">' + esc(s.spk) + '</div><div class="dlg-line">' + esc(s.line) + '</div></div>';
      Snd.gift();
    }
    if (s.writeSign) {
      ex.innerHTML = '<div class="woodsign writing" id="ilSign"><div class="ws-t">潮汐壳画铺</div><div class="ws-p">一枚壳画，换一个故事。</div></div>';
      Snd.brush(); later(function () { var w = $('#ilSign'); if (w) w.classList.add('done'); }, 1500);
    }
    if (s.sign) {
      ex.innerHTML = '<div class="woodsign hung" id="ilSign"><div class="ws-t">潮汐壳画铺</div><div class="ws-p">一枚壳画，换一个故事。</div></div>' +
        '<div class="il-open">潮汐小铺 · 今日开张</div>';
      Snd.chime();
    }
    if (i === 0) Snd.paper();
    // 自动推进
    if (!ended) loopStop = later(function () { if (!ended) next(); }, s.key ? 5200 : 4200);
  }
  function next() {
    if (ended) return;
    if (idx >= IL_SLIDES.length - 1) return finish();
    show(idx + 1);
  }
  function finish() {
    if (ended) return; ended = true;
    clearTimeout(loopStop); loopStop = null;
    $('#ilSkip').hidden = true;
    $('#ilFoot').hidden = false;
  }
  $('#ilSkip').addEventListener('click', finish);
  $('#ilNext').addEventListener('click', function () {
    Snd.tap(); S.interludeDone = true; S.shopOpen = true; save(); go('shop');
  });
  el.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('button')) return;
    if (!ended) { clearTimeout(loopStop); next(); }
  });
  show(0);
}

/* ---------------- 场 7：潮汐壳画铺（主界面） ---------------- */
function renderShop() {
  if (!S.interludeDone) return go('interlude');
  var el = $('#scr-shop');
  var tags = S.ledger.map(function (it, i) {
    return '<button class="stag" type="button" data-tag="' + i + '" style="--tilt:' + (i % 2 ? 2.4 : -2.2) + 'deg"><span class="st-k">故事签</span><span class="st-t">' + esc(it.title) + '</span><span class="st-s">' + esc(it.teller) + '</span></button>';
  }).join('');
  var ep = S.ep1;
  var letter = '';
  if (!ep.completed) {
    letter = '<button class="letter' + (ep.opened ? ' opened' : '') + '" type="button" id="shLetter">' +
      '<span class="lt-top">新到的故事信</span><span class="lt-title">留给绣娘的《留白》</span><span class="lt-sub">绣娘 · 把绣绷搬到了窗边</span><span class="lt-seal">拆</span></button>';
  } else {
    letter = '<div class="shopdone"><div class="sd-t">今日打烊。</div><div class="sd-s">明天，会是谁带着故事来呢？</div></div>';
  }
  el.innerHTML =
    '<div class="shop" id="shWrap">' +
      '<img class="bg" src="' + IMG + 'shop.webp" alt="" draggable="false">' +
      '<div class="shop-warm"></div>' +
      '<div class="shop-sign"><div class="ss-t">潮汐壳画铺</div><div class="ss-p">一枚壳画，换一个故事。</div></div>' +
      '<div class="wall"><div class="wall-h">故事墙</div><div class="wall-tags">' + (tags || '<div class="wall-empty">还空着</div>') + '</div></div>' +
      '<button class="ledgerbtn" type="button" id="shLedger"><span class="lb-ic">簿</span><span>潮汐故事簿</span><b>' + S.ledger.length + '</b></button>' +
      '<div class="shop-main">' + letter + '</div>' +
      (ep.completed && ep.endingId ? '<div class="lastend" id="shLast">上一封：《留白》· ' + (ep.endingId === 'shop' ? '留在窗边' : '重新起针') + '</div>' : '') +
      '<div class="shop-foot"><button class="about-link" type="button" id="shAbout">关于本作</button></div>' +
    '</div>';
  $$('.stag', el).forEach(function (b) { b.addEventListener('click', openLedger); });
  $('#shLedger').addEventListener('click', function () { Snd.paper(); openLedger(); });
  $('#shAbout').addEventListener('click', openAbout);
  var shl = $('#shLetter');
  if (shl) shl.addEventListener('click', function () { Snd.paper(); ep.opened = true; save(); go('story2'); });
}

/* ---------------- 第一封故事《留白》 ---------------- */
var LB1 = [
  ['绣娘', '开张第一天，我来当你的第一位客人。'],
  ['你', '绣娘要换什么故事？'],
  ['绣娘', '我十八岁那年，想绣一座岠嵎山。老师说山有棱角，线太软，绣不像。']
];
var LB_C1 = [
  { tag: 'ask', label: '“后来，您还绣过山吗？”', reply: ['绣娘', '绣过。绣到第七幅，我才敢留第一针空。'] },
  { tag: 'comfort', label: '“线有线的软。也许不用绣得像。”', reply: ['绣娘', '你倒会宽慰人。那时候，可没人这样告诉我。'] },
  { tag: 'silence', label: '（不说话，只把热茶往她手边推了推）', reply: ['绣娘', '你这孩子，倒不催人。后来我把那块绣布收了起来，十年后才敢再拿出来。'] }
];
var LB2 = [
  ['绣娘', '后来我才懂，山不用绣满。留一点白，光会替你画出它的影子。'],
  ['绣娘', '如今我眼神不济，绣不动大山了。你替我把这座山，留在一枚壳上吧。'],
  ['你', '这回我来画。'],
  ['绣娘', '那你想把这处“留白”，留在哪儿？']
];
var LB_C2 = [
  { tag: 'ridge', label: '“山顶的缺口——让天光落下来。”', sub: '把留白留在山脊' },
  { tag: 'sea', label: '“海面的空处——让潮声进来。”', sub: '把留白留在海面' }
];

function renderStory2() {
  if (!S.shopOpen && !S.interludeDone) return go('interlude');
  var el = $('#scr-story2');
  var ep = S.ep1;
  if (ep.completed) { S.stage = 'shop'; return go('shop'); }
  el.innerHTML =
    '<div class="scene" id="s2Scene">' +
      '<img class="bg" src="' + IMG + 'sew.webp" alt="" draggable="false">' +
      '<div class="shade top"></div>' +
      '<div class="goal" id="s2Goal">故事 ·《留白》</div>' +
      '<div class="tapwrap" id="s2Tap" hidden></div>' +
      '<div class="dlg" id="s2Dlg"><div class="dlg-box"></div></div>' +
      '<div class="choices" id="s2Choices" hidden></div>' +
    '</div>';
  var scene = $('#s2Scene'), dlg = $('#s2Dlg'), tap = $('#s2Tap'), box = $('.dlg-box', dlg), ch = $('#s2Choices');

  function setGoal(t) { $('#s2Goal').textContent = t; }

  function talk(lines, done) {
    ch.hidden = true; tap.hidden = false;
    runLines(scene, lines, { onDone: function () { tap.hidden = true; done(); } });
  }
  function showChoice(prompt, options, onPick) {
    dlg.hidden = true; tap.hidden = true; ch.hidden = false;
    ch.innerHTML = '<div class="ch-prompt">' + esc(prompt) + '</div>' + options.map(function (o, i) {
      return '<button class="choice" type="button" data-tag="' + esc(o.tag) + '" data-i="' + i + '"><span class="ch-i">' + ['甲', '乙', '丙', '丁'][i] + '</span><span class="ch-x">' + esc(o.label) + (o.sub ? '<em>' + esc(o.sub) + '</em>' : '') + '</span></button>';
    }).join('');
    $$('.choice', ch).forEach(function (b) {
      b.addEventListener('click', function () { Snd.tap(); var o = options[Number(b.getAttribute('data-i'))]; onPick(o); });
    });
    ch.scrollIntoView && ch.scrollIntoView({ block: 'nearest' });
  }
  function showReply(spk, text, onNext) {
    ch.hidden = true; tap.hidden = true; dlg.hidden = false;
    box.innerHTML = '<div class="dlg-spk">' + esc(spk) + '</div><div class="dlg-line">' + esc(text) + '</div>' +
      '<div class="cta-row" style="margin-top:12px"><button class="btn btn-primary" type="button" id="s2RepNext">继续 ›</button></div>';
    Snd.tap(); Voice.speak(spk, text);
    $('#s2RepNext').addEventListener('click', function () { Snd.tap(); onNext(); });
  }

  var respond = ep.respond || S.storyChoices.liubai.respond;

  if (!respond) {
    /* 前半：三句 → C1（三选）→ 绣娘回应 → 中段四句 → C2（两选） */
    setGoal('《留白》· 听绣娘讲');
    talk(LB1, function () {
      setGoal('《留白》· 你怎么回应她？');
      showChoice('绣娘停了停，低头抚过旧绣样。', LB_C1, function (o) {
        ep.respond = o.tag; S.storyChoices.liubai.respond = o.tag; ep.storySeen = true; save();
        showReply(o.reply[0], o.reply[1], function () { mid(); });
      });
    });
  } else {
    mid();
  }

  function mid() {
    dlg.hidden = false; ch.hidden = true; tap.hidden = false;
    setGoal('《留白》· 山不用绣满');
    talk(LB2, function () {
      setGoal('《留白》· 把留白留在哪儿？');
      showChoice('那你想把这处“留白”，留在哪儿？', LB_C2, function (o) {
        ep.focus = o.tag; S.storyChoices.liubai.focus = o.tag; ep.storySeen = true; ep.craftDone = false; save();
        S.outerMode = 'liubai'; save();
        go('outer');
      });
    });
  }
}

/* ---------------- 《留白》交画与两个结局 ---------------- */
function renderLibaiGive() {
  if (!S.ep1.craftDone) { S.outerMode = 'liubai'; return go('outer'); }
  var el = $('#scr-libaiGive');
  var ep = S.ep1;
  var isRidge = ep.focus === 'ridge';
  el.innerHTML =
    '<div class="scene" id="lgScene" data-ending="' + (isRidge ? 'shop' : 'stitch') + '">' +
      '<img class="bg" id="lgBg" src="' + IMG + (isRidge ? 'shop.webp' : 'sew.webp') + '" alt="" draggable="false">' +
      '<div class="shade"></div>' +
      '<div class="goal" id="lgGoal">把《岠嵎山影》交给绣娘</div>' +
      '<div class="ending-shell' + (isRidge ? ' bywindow' : ' byframe') + '" id="lgShell">' + thumbHTML('outer', 'liubai') + '<div class="eglow"></div></div>' +
      '<div class="end-title" id="lgTitle" hidden></div>' +
      '<div class="tapwrap" id="lgTap" hidden></div>' +
      '<div class="dlg" id="lgDlg"><div class="dlg-box"></div></div>' +
      '<div class="tagwrite" id="lgTag" hidden><span class="tw-k">故事签</span><span class="tw-t">留白</span><span class="tw-s">绣娘 书</span></div>' +
      '<div class="endnote" id="lgNote" hidden></div>' +
      '<div class="foot" id="lgFoot" hidden></div>' +
    '</div>';
  var scene = $('#lgScene'), dlg = $('#lgDlg'), box = $('#lgDlg .dlg-box');

  var openLine = isRidge ? '你把光留在最高的地方了。' : '海留了空，浪声都进来了。';
  var endLines = isRidge
    ? ['这枚我想留在你这里，挂在小铺窗边。让每个进门的人都看见——山不用绣完，也能有光。', '（她把小样卡收进手帖，笑着走了。）']
    : ['我想把它带回去，挂在绣架旁。也许今晚，我能重新落下第一针。', '第二天清早，绣架旁多了一缕新线。'];

  var lgTap = $('#lgTap');
  function say(spk, text, cb, btnLabel) {
    dlg.hidden = false;
    lgTap.onclick = null; lgTap.style.pointerEvents = 'none'; lgTap.hidden = false;
    box.innerHTML = '<div class="dlg-spk">' + esc(spk) + '</div><div class="dlg-line">' + esc(text) + '</div>' +
      (btnLabel ? '<div class="cta-row" style="margin-top:12px"><button class="btn btn-primary" type="button" id="lgGo"> ' + esc(btnLabel) + ' →</button></div>' : '<div class="dlg-next">轻点继续 ›</div>');
    if (spk === '旁白') Snd.soft(); else { Snd.tap(); Voice.speak(spk, text); }
    box.style.animation = 'none'; void box.offsetHeight; box.style.animation = '';
    if (btnLabel) { $('#lgGo').addEventListener('click', function () { Snd.tap(); lgTap.onclick = null; cb(); }); }
    else {
      lgTap.style.pointerEvents = 'auto';
      lgTap.onclick = function () { lgTap.onclick = null; lgTap.style.pointerEvents = 'none'; cb(); };
    }
  }

  function step0() {
    say('绣娘', openLine, function () {
      say('绣娘', '你看，这里空着，光就进来了。谢谢你，把我的山留住了。', step1);
    });
  }
  function step1() {
    say('绣娘', endLines[0], function () {
      // 结局标题 + 位置变化
      var t = $('#lgTitle'); t.hidden = false;
      t.textContent = isRidge ? '《留在窗边》' : '《重新起针》';
      var sh = $('#lgShell'); sh.classList.add('placed');
      if (!isRidge) sh.classList.add('moved');
      Snd.chime();
      later(function () { step2(); }, 900);
    });
  }
  function step2() {
    say('旁白', endLines[1], function () {
      dlgHidden();
      $('#lgTag').hidden = false; Snd.stamp(); Snd.paper();
      later(function () { step3(); }, 1700);
    });
  }
  function dlgHidden() { $('#lgDlg').hidden = true; }
  function step3() {
    $('#lgTag').hidden = true;
    var nt = $('#lgNote'); nt.hidden = false;
    nt.innerHTML = '潮汐故事簿 · 第二枚：留白。<br>——绣娘，十八岁没绣完的山。';
    Snd.chime();
    var ft = $('#lgFoot'); ft.hidden = false;
    ft.innerHTML = '<button class="btn btn-gold" type="button" id="lgWall">把故事签挂上故事墙 →</button>';
    $('#lgWall').addEventListener('click', finish);
  }
  function finish() {
    if (S.ep1.completed) return go('shop');
    var it = {
      id: 'liubai', title: '留白', teller: '绣娘', theme: '岠嵎山', from: '第一封故事',
      choices: { respond: ep.respond, focus: ep.focus, seal: ep.seal },
      strokes: ep.strokes.slice(), endingId: isRidge ? 'shop' : 'stitch'
    };
    if (!S.ledger.some(function (x) { return x.id === 'liubai'; })) S.ledger.push(it);
    ep.completed = true; ep.endingId = isRidge ? 'shop' : 'stitch';
    S.storyChoices.liubai = { respond: ep.respond, focus: ep.focus };
    S.storyEndings.liubai = ep.endingId;
    save();
    Snd.tap();
    go('shop');
  }
  step0();
}
