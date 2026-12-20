/* =========================================================
   narration-policy.js — 旁白策略：角色不设人声，仅旁白；未命中音频时用轻音效
   ========================================================= */
'use strict';
(function () {

  /* ---------- 1) 角色人声全部关闭 ---------- */
  if (window.Voice) {
    window.Voice.speak = function () { return; };
    var _stop = window.Voice.stop;
    window.Voice.stop = function () { try { if (_stop) _stop.call(window.Voice); } catch (e) { } };
  }
  /* v8f 的 speechSynthesis 链：整段停用，避免机械 TTS 冒充 */
  try {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak = function () { };
    }
  } catch (e) { }

  /* ---------- 2) 序章视频静音 ---------- */
  function muteFilm() {
    var v = document.getElementById('pv');
    if (v) { v.muted = true; v.volume = 0; v.setAttribute('muted', ''); }
  }
  setInterval(muteFilm, 400);
  document.addEventListener('click', muteFilm, true);
  setTimeout(muteFilm, 600);

  /* ---------- 3) 旁白轻音效（海浪 + 暖灯），不是人声 ---------- */
  var AC = null;
  function ac() {
    if (AC) return AC;
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; }
    return AC;
  }
  function soundOn() {
    try { return !(window.S && window.S.soundOn === false); } catch (e) { return true; }
  }
  function wave(sec) {
    if (!soundOn()) return;
    var c = ac(); if (!c) return;
    if (c.state === 'suspended') { try { c.resume(); } catch (e) { } }
    var dur = sec || 1.6;
    var buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < d.length; i++) {
      var t = i / c.sampleRate;
      var env = Math.sin(Math.PI * Math.min(1, t / dur));
      d[i] = (Math.random() * 2 - 1) * 0.15 * env * env;
    }
    var src = c.createBufferSource(); src.buffer = buf;
    var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 720; lp.Q.value = 0.6;
    var hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 170;
    var g = c.createGain(); g.gain.value = 0.42;
    src.connect(hp); hp.connect(lp); lp.connect(g); g.connect(c.destination);
    src.start();
  }
  window.Narr = { play: function () { wave(1.7); } };

  /* ---------- 4) 旁白句独立样式 ---------- */
  var css = ''
    + '.dlg.is-narr .dlg-spk{color:#E8C27A!important;letter-spacing:3px;font-size:11.5px!important;}'
    + '.dlg.is-narr .dlg-line{font-style:italic;color:#F1DEB8!important;letter-spacing:.6px;}'
    + '.v8-cast.is-narr{opacity:.9;}'
    + '.narr-note{font-size:11px;line-height:1.7;color:rgba(233,216,180,.62);letter-spacing:.4px;margin:10px 0 0;}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- 5) 旁白行标记 + 轻音效 ---------- */
  var _rl = window.runLines;
  if (typeof _rl === 'function') {
    window.runLines = function (host, lines, opts) {
      var o = opts || {};
      var ol = o.onLine || function () { };
      o.onLine = function (i, ln) {
        try {
          var isN = !!(ln && ln[0] === '旁白');
          var dlgs = document.querySelectorAll('.screen.active .dlg, #scr-story3 .dlg, #scr-story4 .dlg');
          for (var k = 0; k < dlgs.length; k++) dlgs[k].classList.toggle('is-narr', isN);
          if (isN) window.Narr.play((ln && ln[1]) || '');
        } catch (e) { }
        ol(i, ln);
      };
      return _rl.call(this, host, lines, o);
    };
  }

  /* ---------- 6) 说明页/手帖标注 ---------- */
  function tagAbout() {
    var hosts = document.querySelectorAll('#aboutSheet, .about-body, .about, #aboutBody, .ledger-sheet');
    for (var i = 0; i < hosts.length; i++) {
      var a = hosts[i];
      if (!a || a.querySelector('.narr-note')) continue;
      if (!a.textContent || a.textContent.replace(/\s/g, '').length < 8) continue;
      var d = document.createElement('p');
      d.className = 'narr-note';
      d.textContent = '旁白配音为后续录制/替换项：当前为旁白文字 + 轻海浪/暖灯音效；角色台词不设人声。';
      a.appendChild(d);
    }
  }
  setInterval(tagAbout, 1000);
  setTimeout(tagAbout, 1500);

  window.V10C = { version: '1.0', narr: window.Narr };
})();
