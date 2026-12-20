/* =========================================================
   narration.js — 旁白播放：统一音色、播放时压低背景音乐、切页即停
   ========================================================= */
'use strict';
(function () {

  var list = window.V10NARR || [];
  var MAP = {};
  function norm(s) {
    return String(s || '')
      .replace(/^旁白[:：]?/, '')
      .replace(/[\s，。！？、；：""''…—·（）()《》〈〉「」『』,.!?;:]/g, '');
  }
  for (var i = 0; i < list.length; i++) MAP[norm(list[i].t)] = list[i];

  var cur = null;
  function soundOn() {
    try { return !(window.S && window.S.soundOn === false); } catch (e) { return true; }
  }
  function duck(on) {
    try { if (window.Music && Music.duck) Music.duck(on); } catch (e) { }
  }
  function stopVoice() {
    if (cur) {
      try { cur.pause(); cur.currentTime = 0; } catch (e) { }
      cur = null;
    }
    duck(false);
  }

  function lookup(txt) {
    var key = norm(txt);
    if (!key) return null;
    if (MAP[key]) return MAP[key];
    for (var k in MAP) {
      if (k && (k.indexOf(key) >= 0 || key.indexOf(k) >= 0)) return MAP[k];
    }
    return null;
  }

  var fallbackWave = (window.Narr && typeof window.Narr.play === 'function') ? window.Narr.play : function () { };

  window.Narr = window.Narr || {};
  window.Narr.play = function (txt) {
    if (!soundOn()) return;
    var hit = lookup(txt);
    if (!hit) { fallbackWave(); return; }
    stopVoice();
    try {
      cur = new Audio(hit.f);
      cur.volume = 0.92;
      cur.preload = 'auto';
      duck(true);
      cur.addEventListener('ended', function () { cur = null; duck(false); });
      cur.play().catch(function () { duck(false); });
    } catch (e) { duck(false); }
  };
  window.Narr.stop = stopVoice;

  /* 切页停旁白，避免上一页的声音拖到下一页 */
  var _go = window.go;
  if (typeof _go === 'function') {
    window.go = function (id) {
      try { stopVoice(); } catch (e) { }
      return _go.apply(this, arguments);
    };
  }

  /* 静音开关切换时立刻停 */
  document.addEventListener('click', function (e) {
    var m = e.target && e.target.closest && e.target.closest('#muteBtn');
    if (m) setTimeout(function () { if (!soundOn()) stopVoice(); }, 60);
  }, true);

  window.V10D = { version: '1.0', lines: list.length, stop: stopVoice };
})();
