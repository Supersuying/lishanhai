/* =========================================================
   progress.js — 进度记忆（回到当前段落）与章节重置面板
   ========================================================= */
'use strict';

(function () {
  /* ---------- 1. 续档：优先回到上一次所在的段落 ---------- */
  var _resume = resumeStage;
  resumeStage = function () {
    var st = S.stage;
    // 已经收尾的段落，回铺子
    if ((st === 'story3' || st === 'stairEnd') && S.ep3 && S.ep3.done) return go('shop');
    if ((st === 'story4' || st === 'netGame' || st === 'netEnd') && S.ep4 && S.ep4.done) return go('shop');
    if (st === 'story2' && S.ep1 && S.ep1.completed) return go('shop');
    // 新场景直接回去
    if (st && ['story3', 'stairEnd', 'story4', 'netGame', 'netEnd', 'quiz'].indexOf(st) >= 0) {
      return go(st);
    }
    // 石阶画台中途
    if (S.outerMode === 'stair' && S.ep3 && !S.ep3.done) return go('outer');
    // 留白画台中途
    if (S.outerMode === 'liubai' && S.ep1 && S.ep1.focus && !S.ep1.completed) return go('outer');
    // 铺内
    if (S.interludeDone && st === 'shop') return go('shop');
    return _resume();
  };

  /* ---------- 2. 重来面板 ---------- */
  function openRestart() {
    var ep1 = S.ep1 || {}, ep3 = S.ep3 || {}, ep4 = S.ep4 || {};
    var can1 = !!ep1.completed;
    var can3 = !!ep3.done;
    var can4 = !!ep4.done;

    var wrap = document.createElement('div');
    wrap.className = 'v8-sheet';
    wrap.innerHTML =
      '<div class="s">' +
        '<h4>重来</h4>' +
        '<p class="sub">重来只清掉这一段的过程，已经收下的故事另留在故事簿里。</p>' +
        '<div class="it"><div class="n">从第一章重来<span class="d">清掉全部进度，回到题名页。</span></div>' +
          '<button type="button" data-k="all">重来</button></div>' +
        '<div class="it"><div class="n">重玩《留白》<span class="d">绣娘那一封：重新选回应，重新画一枚山。</span></div>' +
          '<button type="button" data-k="liubai"' + (can1 ? '' : ' disabled') + '>重玩</button></div>' +
        '<div class="it"><div class="n">重玩《第七道石阶》<span class="d">陈阿婆那一封：儿子上门的场面会再来一次。</span></div>' +
          '<button type="button" data-k="stair"' + (can3 ? '' : ' disabled') + '>重玩</button></div>' +
        '<div class="it"><div class="n">重玩《两半的网》<span class="d">林向北那一封：重新接一次网。</span></div>' +
          '<button type="button" data-k="net"' + (can4 ? '' : ' disabled') + '>重玩</button></div>' +
        '<button class="close" type="button">收起</button>' +
      '</div>';
    document.body.appendChild(wrap);

    wrap.addEventListener('click', function (e) {
      if (e.target === wrap || e.target.classList.contains('close')) { wrap.remove(); return; }
      var b = e.target.closest('button[data-k]');
      if (!b || b.disabled) return;
      var k = b.getAttribute('data-k');
      wrap.remove();
      Snd.paper && Snd.paper();
      if (k === 'all') {
        if (!confirm('从第一章重新开始？现在的进度会清掉。')) return;
        resetState();
        go('cover');
        return;
      }
      if (k === 'liubai') {
        S.ep1 = { opened: false, storySeen: false, craftDone: false, completed: false, seal: null, strokes: [], respond: null, focus: null, endingId: null, ridge: false, gazeless: false, dragProg: {} };
        S.outerMode = 'liubai';
        save(); go('story2'); return;
      }
      if (k === 'stair') {
        S.ep3 = { opened: false, c1: null, c2: null, c3: null, endingId: null, done: false };
        save(); go('story3'); return;
      }
      if (k === 'net') {
        S.ep4 = { opened: false, c1: null, c2: null, c3: null, endingId: null, done: false };
        save(); go('story4'); return;
      }
    });
  }
  window.V8Restart = openRestart;

  /* ---------- 3. 铺内与题名页入口 ---------- */
  var _renderShop = renderShop;
  renderShop = function () {
    _renderShop();
    setTimeout(function () {
      var host = document.getElementById('scr-shop');
      if (!host) return;
      if (host.querySelector('#v8RestartBtn')) return;
      var bar = host.querySelector('.v8-shopbtns');
      if (!bar) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.id = 'v8RestartBtn';
      b.textContent = '重来';
      b.addEventListener('click', function () { Snd.paper(); openRestart(); });
      bar.appendChild(b);
    }, 60);
  };

  var _renderCover = renderCover;
  renderCover = function () {
    _renderCover();
    setTimeout(function () {
      var el = document.getElementById('scr-cover');
      if (!el || el.querySelector('#cvRestart')) return;
      var row = el.querySelector('.cover-bottom');
      if (!row) return;
      var d = document.createElement('div');
      d.className = 'cover-row';
      d.innerHTML = '<button class="about-link" type="button" id="cvRestart">从头开始</button>';
      row.appendChild(d);
      document.getElementById('cvRestart').addEventListener('click', function () {
        Snd.paper(); openRestart();
      });
    }, 30);
  };
})();
