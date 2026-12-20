/* =========================================================
   voice.js — 角色语音合成（当前版本已停用，仅保留接口以兼容旧存档）
   ========================================================= */
'use strict';

(function () {
  var synth = window.speechSynthesis || null;

  /* ---------- 一、角色音色卡 ----------
     g: 性别（用于挑系统音色）  p: 音高基准  r: 语速基准
     v: 同性别音色池的序号（让同性别角色也能拉开音色）
     w: 音色冷暖（pitch 的额外偏移，模拟共鸣位置）            */
  var ROLE = {
    '小翎':     { g: 'f', p: 1.40, r: 1.06, v: 1 },
    '绣娘':     { g: 'f', p: 0.92, r: 0.86, v: 0 },
    '陈阿婆':   { g: 'f', p: 0.76, r: 0.72, v: 0 },
    '你':       { g: 'm', p: 0.98, r: 0.98, v: 0 },
    '爷爷':     { g: 'm', p: 0.62, r: 0.80, v: 1 },
    '阿蚝伯':   { g: 'm', p: 0.56, r: 0.78, v: 2, wry: true },
    '儿子':     { g: 'm', p: 0.84, r: 1.06, v: 0 },
    '林向北':   { g: 'm', p: 1.00, r: 0.98, v: 1 },
    '曲海生':   { g: 'm', p: 0.72, r: 0.96, v: 2 },
    '爸爸':     { g: 'm', p: 0.80, r: 0.90, v: 1 },
    '小翎爸爸': { g: 'm', p: 0.80, r: 0.90, v: 1 }
  };

  /* 文本情绪（由句子本身推断，不依赖标注） */
  function segEmotion(seg, role) {
    var e = { r: 1.00, p: 1.00, vol: 0.95, gap: 130 };
    if (/？/.test(seg)) {
      if (role && role.wry) {                   // 阿蚝伯：问句不是真问，是逗小辈
        e.p = 1.02; e.r = 1.06; e.gap = 190;
      } else {                                  // 一般疑问：尾音上扬、稍微放慢
        e.p = 1.14; e.r = 0.94; e.gap = 180;
      }
    } else if (/！/.test(seg)) {                // 激动：抬高、加快
      e.p = 1.08; e.r = 1.10; e.vol = 1.0; e.gap = 110;
    } else if (/……|…/.test(seg)) {              // 停顿、说不下去：压低放慢
      e.r = 0.82; e.p = 0.97; e.vol = 0.86; e.gap = 340;
    } else if (/[，、；：]/.test(seg)) {         // 句中逗号：自然换气
      e.gap = 145;
    }
    return e;
  }

  /* 句首语气词与称呼，会让人物更“活” */
  function segNuance(seg, role) {
    var p = 0, r = 0;
    if (/^(……|…)/.test(seg)) { r -= 0.05; p -= 0.02; }
    if (/(吗|呢|吧|啊)$/.test(seg)) p += 0.03;
    if (/^(妈|爸|爷爷|师父)/.test(seg)) { r -= 0.05; p += 0.02; }
    if (/我|您|你/.test(seg) && seg.length <= 4) r -= 0.03;
    return { p: p, r: r };
  }

  /* 按标点切段；冒号后的长句再切一次 */
  function splitSegs(text) {
    var raw = String(text || '').match(/[^，。！？；、：…]+[，。！？；、：…]*/g) || [text];
    var out = [];
    raw.forEach(function (s) {
      s = s.trim();
      if (!s) return;
      if (s.length > 22 && /[，、]/.test(s)) {
        var buf = '';
        for (var ci = 0; ci < s.length; ci++) {
          buf += s.charAt(ci);
          if (s.charAt(ci) === '，' || s.charAt(ci) === '、') { if (buf.trim()) out.push(buf.trim()); buf = ''; }
        }
        if (buf.trim()) out.push(buf.trim());
      } else out.push(s);
    });
    return out.length ? out : [String(text || '')];
  }

  /* ---------- 二、音色池 ---------- */
  var POOL = { m: [], f: [], all: [] };

  function classify(v) {
    var n = (v.name || '') + ' ' + (v.voiceURI || '');
    if (/Kangkang|Yunxi|Yunjian|Yunyang|Yunye|Male|男|Liang|Kangkang/i.test(n)) return 'm';
    if (/Huihui|Xiaoxiao|Xiaoyi|Yaoyao|Female|女|Hanhan|Tingting/i.test(n)) return 'f';
    return '';
  }

  function buildPool() {
    if (!synth) return;
    var vs = synth.getVoices() || [];
    var zh = vs.filter(function (v) {
      return /zh[-_]?(CN|Hans)|Chinese|中文|普通话/i.test((v.lang || '') + ' ' + (v.name || ''));
    });
    if (!zh.length) zh = vs.filter(function (v) { return /^zh/i.test(v.lang || ''); });
    POOL.all = zh;
    POOL.m = zh.filter(function (v) { return classify(v) === 'm'; });
    POOL.f = zh.filter(function (v) { return classify(v) === 'f'; });
  }

  if (synth) {
    buildPool();
    synth.onvoiceschanged = buildPool;
    // 某些浏览器首次返回空，稍后再取一次
    setTimeout(buildPool, 400);
    setTimeout(buildPool, 1500);
  }

  function voiceFor(role) {
    var want = role.g === 'm' ? POOL.m : POOL.f;
    var backup = role.g === 'm' ? POOL.f : POOL.m;
    var list = want.length ? want : (POOL.all.length ? POOL.all : backup);
    if (!list.length) return null;
    return list[(role.v || 0) % list.length];
  }

  /* ---------- 三、播放 ---------- */
  var token = 0;

  function speakChain(segs, role, baseEmo, i, tk) {
    if (tk !== token) return;
    if (i >= segs.length) {
      if (typeof Music !== 'undefined' && Music.duck) Music.duck(false);
      return;
    }
    var seg = segs[i];
    var e = segEmotion(seg, role);
    var n = segNuance(seg, role);

    var u = new SpeechSynthesisUtterance(seg);
    u.lang = 'zh-CN';
    var v = voiceFor(role);
    if (v) u.voice = v;

    u.rate = Math.max(0.5, Math.min(1.5, role.r * e.r + n.r));
    u.pitch = Math.max(0.3, Math.min(2.0, role.p * e.p + n.p));
    u.volume = e.vol;

    u.onend = function () {
      if (tk !== token) return;
      setTimeout(function () { speakChain(segs, role, baseEmo, i + 1, tk); }, e.gap);
    };
    u.onerror = function () {
      if (tk !== token) return;
      setTimeout(function () { speakChain(segs, role, baseEmo, i + 1, tk); }, 60);
    };
    try { synth.speak(u); } catch (err) {
      setTimeout(function () { speakChain(segs, role, baseEmo, i + 1, tk); }, 60);
    }
  }

  var _speak = Voice.speak;
  Voice.speak = function (speaker, text) {
    if (!this.ready) return;
    if (speaker === '旁白') return;
    if (speaker === '你') return;               // 玩家人设：不出声，只做选择

    // 有预先录好的音频 → 直接用
    var id = (typeof VOICE_MAP !== 'undefined') && VOICE_MAP[speaker + '|' + text];
    if (!id && text && /姐姐/.test(text) && typeof VOICE_MAP !== 'undefined') {
      id = VOICE_MAP[speaker + '|' + text.replace(/姐姐/g, '哥哥')];
    }
    if (id) return _speak.call(this, speaker, text);

    if (!synth) return;
    var role = ROLE[speaker] || { g: 'm', p: 1.0, r: 1.0, v: 0 };

    token++;
    var tk = token;
    try { synth.cancel(); } catch (e) {}

    if (typeof Music !== 'undefined' && Music.duck) Music.duck(true);

    var segs = splitSegs(text);
    // 首段稍晚一点起，避免与上一句的 cancel 撞上（部分移动端会静音）
    setTimeout(function () { speakChain(segs, role, null, 0, tk); }, 80);
  };

  var _stop = Voice.stop;
  Voice.stop = function () {
    token++;
    try { if (synth) synth.cancel(); } catch (e) {}
    if (typeof Music !== 'undefined' && Music.duck) Music.duck(false);
    return _stop.call(this);
  };

  /* 供调试/自检：返回当前系统可用的中文音色 */
  window.V8VoiceInfo = function () {
    buildPool();
    return {
      total: POOL.all.length,
      male: POOL.m.map(function (v) { return v.name; }),
      female: POOL.f.map(function (v) { return v.name; }),
      all: POOL.all.map(function (v) { return v.name + ' / ' + v.lang; })
    };
  };
})();
