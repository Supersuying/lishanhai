/* =========================================================
   safearea.js — 全局安全区与音乐键定位，保证全站无横向溢出
   ========================================================= */
(function () {
  'use strict';

  function injectUI() {
    var css = ''
      /* 拾壳页：顶部导航右侧给音乐键让出 46px 专属安全区 */
      + '#app.tide-stage .td-trow{padding-right:46px;}'
      + '#app.tide-stage .td-title{min-width:0;overflow:hidden;}'
      + '#app.tide-stage .td-title small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}'
      + '#scr-tide .td-wrap{overflow-x:hidden;}'
      + '#app{overflow:hidden;}'
      + 'html,body{overflow-x:hidden;max-width:100%;}'
      /* 音乐键始终压在内容之上，但位于安全区内 */
      + '#muteBtn{right:12px;top:calc(13px + env(safe-area-inset-top,0px));z-index:60;}'
      + '#scr-tide #muteBtn{z-index:12;}'
      + '#scr-tide .td-top{z-index:11;}'
      /* 剧情“回看”按钮让出右上音乐键安全区 */
      + '.replay-btn{right:12px !important;top:calc(58px + env(safe-area-inset-top,0px)) !important;}'
      + '#scr-quiz .replay-btn{display:none !important;}';
    var st = document.createElement('style');
    st.id = 'v9aStyle';
    st.textContent = css;
    document.head.appendChild(st);
  }

  function markStage() {
    var app = document.getElementById('app');
    if (!app) return;
    var isTide = S && S.stage === 'tide';
    app.classList.toggle('tide-stage', !!isTide);
  }

  injectUI();
  var _go9a = go;
  go = function (id) {
    _go9a(id);
    markStage();
  };
  window.V9Safe = { markStage: markStage };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(markStage, 30); });
  else setTimeout(markStage, 30);
})();
