/* =========================================================
   film-music.js — 序章短片的配乐：进入淡入、跳过或结束淡出；画面保持静音
   ========================================================= */
'use strict';
(function () {

  var BGM_SRC = 'assets/v7/audio/bgm_shop.mp3';
  var TARGET = 0.34;
  var bgm = null;
  var fadeIv = null;
  var active = false;

  function soundOn() {
    try { return !(window.S && window.S.soundOn === false); } catch (e) { return true; }
  }
  function clearFade() { if (fadeIv) { clearInterval(fadeIv); fadeIv = null; } }

  function start() {
    if (!soundOn() || bgm) return;
    try {
      bgm = new Audio(BGM_SRC);
      bgm.loop = true;
      bgm.volume = 0;
      bgm.preload = 'auto';
      var p = bgm.play();
      if (p && p.catch) p.catch(function () { try { bgm.pause(); } catch (e) { } bgm = null; active = false; });
      active = true;
      /* 1.4 秒淡入到 0.34，像远处有人轻轻弹琴 */
      var from = 0, t0 = performance.now();
      clearFade();
      fadeIv = setInterval(function () {
        if (!bgm) { clearFade(); return; }
        var k = Math.min(1, (performance.now() - t0) / 1400);
        bgm.volume = from + (TARGET - from) * k;
        if (k >= 1) clearFade();
      }, 40);
    } catch (e) { bgm = null; active = false; }
  }

  function stop() {
    active = false;
    if (!bgm) return;
    var b = bgm;
    bgm = null;
    clearFade();
    var from = b.volume, t0 = performance.now();
    fadeIv = setInterval(function () {
      var k = Math.min(1, (performance.now() - t0) / 700);
      try { b.volume = Math.max(0, from * (1 - k)); } catch (e) { }
      if (k >= 1) { clearInterval(fadeIv); fadeIv = null; try { b.pause(); } catch (e) { } }
    }, 40);
  }

  /* 包装 Film.open：进入播放，结束后停止 */
  if (window.Film && typeof Film.open === 'function') {
    var _open = Film.open;
    Film.open = function (after) {
      start();
      var wrapped = function () {
        stop();
        if (typeof after === 'function') after();
      };
      var r = _open.call(this, wrapped);
      /* 视频一建出来就静音，避免开头一瞬的原声音轨 */
      try {
        var v = document.getElementById('pv');
        if (v) { v.muted = true; v.volume = 0; v.setAttribute('muted', ''); }
      } catch (e) { }
      return r;
    };
  }

  /* 兜底：序章层被隐藏就停 */
  var filmEl = document.getElementById('film');
  if (filmEl && window.MutationObserver) {
    new MutationObserver(function () {
      if (filmEl.hidden) stop();
    }).observe(filmEl, { attributes: true, attributeFilter: ['hidden', 'style', 'class'] });
  }

  /* 静音开关：关掉就停 */
  document.addEventListener('click', function (e) {
    var m = e.target && e.target.closest && e.target.closest('#muteBtn');
    if (m) setTimeout(function () { if (!soundOn()) stop(); }, 60);
  }, true);

  window.V10E = {
    version: '1.0',
    get active() { return active; },
    start: start,
    stop: stop
  };
})();
