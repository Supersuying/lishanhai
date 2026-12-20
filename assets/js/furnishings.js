/* =========================================================
   furnishings.js — 铺里陈设与背包：贝珠购买、自由摆放、场景绘制
   ========================================================= */
'use strict';

(function () {

  if (typeof S === 'undefined') return;
  var V9 = window.V9Attr;
  if (!V9) return;

  function v9() { return V9.v9(); }
  function bag() {
    var v = v9();
    if (!v.decor || typeof v.decor !== 'object') v.decor = {};
    if (!v.first || typeof v.first !== 'object') v.first = {};
    if (!v.placedAt || typeof v.placedAt !== 'object') v.placedAt = {};
    return v;
  }

  /* ---------- 锚点（相对 #v10world 百分比） ---------- */
  /* 坐标对齐 v8k 店铺全景：可见区约 10%–60%，木架在左、门在中、窗/海在右
     s = 物件缩放（木架格子小，地面/案台大） */
  var SLOTS = {
    shelfTop:   { n: '木架上层', x: 17, y: 32, s: 0.66 },
    shelfMid:   { n: '木架中层', x: 25, y: 41, s: 0.68 },
    shelfLow:   { n: '木架下层', x: 19, y: 50, s: 0.78 },
    hang:       { n: '挂绳 · 墙面', x: 23, y: 24, s: 0.70 },
    doorSide:   { n: '门边', x: 35, y: 37, s: 0.80 },
    window:     { n: '窗边', x: 57, y: 40, s: 0.86 },
    counter:    { n: '案台 · 柜台', x: 13, y: 70, s: 1.0 },
    floorCorner:{ n: '地面角', x: 58, y: 71, s: 1.05 },
    floorDoor:  { n: '门口地面', x: 8, y: 85, s: 0.9 }
  };

  /* ---------- 物品（全 SVG 程序化，暖纸 · 灯火金 · 海雾青 · 朱砂 · 蚝壳褐 · 珠母粉） ---------- */
  function svgWrap(inner, w, h) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + inner + '</svg>';
  }

  var ITEMS = [
    {
      k: 'windchime', n: '贝壳风铃', d: '蚝壳串成的风铃，起风时叮的一声，像退潮后水洼回响。',
      px: { pearls: 2 }, attr: { ear: 1 },
      slots: ['hang', 'doorSide', 'window'],
      svg: svgWrap(
        '<path d="M30 4 v8" stroke="#8C5A3C" stroke-width="2"/>' +
        '<rect x="10" y="12" width="40" height="6" rx="3" fill="#8C5A3C"/>' +
        '<path d="M16 18 v10 M30 18 v14 M44 18 v8" stroke="#C9A227" stroke-width="1.4" opacity=".8"/>' +
        '<g fill="#F1E2C6" stroke="#B9A27C" stroke-width="1.2"><path d="M16 28 q-9 8 0 16 q9 -8 0 -16z"/></g>' +
        '<g fill="#E8C6C0" stroke="#B98E88" stroke-width="1.2"><path d="M44 26 q-8 7 0 14 q8 -7 0 -14z"/></g>' +
        '<g fill="#D8E4DC" stroke="#7FA79A" stroke-width="1.2"><path d="M30 32 q-8 8 0 16 q8 -8 0 -16z"/></g>' +
        '<circle cx="30" cy="62" r="4" fill="#E8C27A" stroke="#C9A227" stroke-width="1"/>' +
        '<path d="M30 66 v8" stroke="#8C5A3C" stroke-width="1.4"/>' +
        '<path d="M24 74 h12" stroke="#B0392F" stroke-width="2" stroke-linecap="round"/>', 60, 80)
    },
    {
      k: 'lamp', n: '暖光小灯', d: '薄纸糊的小灯，灯下画壳时，壳脊的纹路看得更清。',
      px: { echo: 1 }, attr: { warm: 1 },
      slots: ['counter', 'shelfMid', 'window'],
      svg: svgWrap(
        '<ellipse cx="30" cy="44" rx="28" ry="30" fill="#F7DC9A" opacity=".28"/>' +
        '<path d="M18 26 q12 -10 24 0 l4 24 h-32z" fill="#F6E7C4" stroke="#C9A227" stroke-width="1.4"/>' +
        '<path d="M24 28 v22 M30 26 v24 M36 28 v22" stroke="#E0C88C" stroke-width="1"/>' +
        '<rect x="12" y="50" width="36" height="6" rx="3" fill="#8C5A3C"/>' +
        '<path d="M16 56 h28 l-3 6 h-22z" fill="#5E3B26"/>' +
        '<circle cx="30" cy="40" r="5" fill="#F4D27C"/>' +
        '<path d="M30 16 v6" stroke="#8C5A3C" stroke-width="1.6"/>' +
        '<circle cx="30" cy="14" r="2.6" fill="#B0392F"/>', 60, 80)
    },
    {
      k: 'frame', n: '蛎画小木框', d: '一枚顺形点睛的小壳画，装进了贝壳褐的木框里。',
      px: { pearls: 2 }, attr: { eye: 1 },
      slots: ['hang', 'shelfMid', 'doorSide'],
      svg: svgWrap(
        '<rect x="10" y="14" width="40" height="50" rx="3" fill="#8C5A3C"/>' +
        '<rect x="14" y="18" width="32" height="42" rx="2" fill="#F4ECD9"/>' +
        '<path d="M18 50 q6 -18 12 -8 q5 -12 12 2 v10 h-24z" fill="#5E8C80"/>' +
        '<path d="M22 44 q4 -6 8 -2 q3 -6 8 0" stroke="#2C4A44" stroke-width="1.4" fill="none"/>' +
        '<circle cx="40" cy="28" r="4" fill="#D9A25A"/>' +
        '<path d="M14 18 h32 v6 h-32z" fill="#B0392F" opacity=".12"/>' +
        '<path d="M30 8 v6" stroke="#C9A227" stroke-width="1.6"/>', 60, 80)
    },
    {
      k: 'jar', n: '海青釉罐', d: '一只上了海青釉的小罐，罐口还搭着一枚润壳。',
      px: { pearls: 3 }, attr: { eye: 1, warm: 1 },
      slots: ['shelfLow', 'counter', 'floorCorner'],
      svg: svgWrap(
        '<ellipse cx="30" cy="68" rx="16" ry="3" fill="#0E1E1A" opacity=".22"/>' +
        '<path d="M22 22 q8 -4 16 0 l2 8 q8 10 8 20 q0 12 -18 12 q-18 0 -18 -12 q0 -10 8 -20z" fill="#3F6E66"/>' +
        '<path d="M22 24 q8 -3 16 0 l1 5 q-9 -4 -18 0z" fill="#284B45"/>' +
        '<path d="M18 50 q0 -10 6 -18" stroke="#BFE0D4" stroke-width="2.4" fill="none" opacity=".55" stroke-linecap="round"/>' +
        '<path d="M20 16 h20 l-2 8 h-16z" fill="#F1E2C6" stroke="#B9A27C" stroke-width="1.2"/>' +
        '<path d="M30 30 q-4 6 0 12 q4 -6 0 -12z" fill="#E8C27A" opacity=".85"/>' +
        '<path d="M16 46 q14 6 28 0" stroke="#F1E2C6" stroke-width="1.2" fill="none" opacity=".7"/>', 60, 80)
    },
    {
      k: 'thread', n: '彩线团', d: '绣娘留下的几团彩线，赭红、海青、贝白，配色的底子。',
      px: { echo: 1 }, attr: { ear: 1 },
      slots: ['shelfMid', 'counter', 'shelfLow'],
      svg: svgWrap(
        '<ellipse cx="30" cy="64" rx="24" ry="4" fill="#0E1E1A" opacity=".18"/>' +
        '<circle cx="21" cy="52" r="12" fill="#B0392F"/><path d="M12 48 q9 -8 18 0 M13 56 q8 6 16 0" stroke="#7F221C" stroke-width="1.4" fill="none"/>' +
        '<circle cx="36" cy="54" r="11" fill="#3F6E66"/><path d="M27 52 q9 -7 18 0 M28 58 q8 6 16 0" stroke="#284B45" stroke-width="1.4" fill="none"/>' +
        '<circle cx="46" cy="44" r="10" fill="#F1E2C6"/><path d="M38 42 q8 -6 16 0 M39 48 q8 5 14 0" stroke="#B9A27C" stroke-width="1.3" fill="none"/>' +
        '<path d="M14 58 q6 8 16 6 q10 6 20 -2" stroke="#C9A227" stroke-width="1.4" fill="none"/>', 60, 80)
    },
    {
      k: 'boat', n: '小木船', d: '旧船板削的小船，船头朝着窗，像还记得潮水的方向。',
      px: { pearls: 3 }, attr: { ear: 1, warm: 1 },
      slots: ['shelfLow', 'counter', 'floorCorner'],
      svg: svgWrap(
        '<ellipse cx="30" cy="66" rx="22" ry="4" fill="#0E1E1A" opacity=".18"/>' +
        '<path d="M10 58 q20 10 40 0 l-4 8 q-16 6 -32 0z" fill="#8C5A3C"/>' +
        '<path d="M14 62 q16 6 32 0" stroke="#5E3B26" stroke-width="1.4" fill="none"/>' +
        '<path d="M30 20 v36" stroke="#5E3B26" stroke-width="2"/>' +
        '<path d="M32 24 q14 10 0 26z" fill="#F4ECD9" stroke="#B9A27C" stroke-width="1.2"/>' +
        '<path d="M28 30 q-10 8 0 16z" fill="#E8C6C0" stroke="#B98E88" stroke-width="1.2"/>' +
        '<path d="M60 20 q4 8 0 20" stroke="#7C9C94" stroke-width="1.4" fill="none" opacity=".6"/>', 60, 80)
    },
    {
      k: 'box', n: '磨石木匣', d: '装着磨壳石的木匣，打开来有细细的贝壳粉味道。',
      px: { echo: 2 }, attr: { eye: 1 },
      slots: ['shelfLow', 'shelfMid', 'floorCorner'],
      svg: svgWrap(
        '<ellipse cx="30" cy="66" rx="22" ry="4" fill="#0E1E1A" opacity=".18"/>' +
        '<rect x="10" y="44" width="40" height="22" rx="3" fill="#8C5A3C"/>' +
        '<rect x="10" y="44" width="40" height="7" rx="3" fill="#A66E4C"/>' +
        '<rect x="25" y="42" width="10" height="6" rx="2" fill="#C9A227"/>' +
        '<ellipse cx="22" cy="30" rx="10" ry="8" fill="#9AA6A0"/>' +
        '<path d="M14 28 q8 -6 16 0" stroke="#5E6A64" stroke-width="1.3" fill="none"/>' +
        '<path d="M40 38 q-7 4 0 4 q7 0 0 -4z" fill="#F1E2C6" stroke="#B9A27C" stroke-width="1"/>' +
        '<path d="M16 54 h28" stroke="#5E3B26" stroke-width="1.2" opacity=".6"/>', 60, 80)
    },
    {
      k: 'grass', n: '干海草束', d: '滩涂边晒干的几束海草，倒挂着，风一过就沙沙响。',
      px: { echo: 1 }, attr: { warm: 1 },
      slots: ['shelfTop', 'hang', 'window'],
      svg: svgWrap(
        '<path d="M30 10 v10" stroke="#8C5A3C" stroke-width="2"/>' +
        '<path d="M20 20 h20 v5 h-20z" fill="#B0392F"/>' +
        '<g stroke="#7C9C6A" stroke-width="2.4" fill="none" stroke-linecap="round">' +
        '<path d="M22 26 q-6 18 -2 38"/><path d="M27 26 q-2 22 2 42"/><path d="M32 26 q3 18 0 36"/>' +
        '<path d="M37 26 q6 16 2 34"/></g>' +
        '<g stroke="#C9B078" stroke-width="1.6" fill="none" stroke-linecap="round">' +
        '<path d="M25 28 q-4 16 0 30"/><path d="M34 28 q4 14 0 28"/></g>' +
        '<path d="M30 68 q-4 6 0 8 q4 -2 0 -8z" fill="#D9A25A"/>', 60, 80)
    },
    {
      k: 'mat', n: '旧船板地垫', d: '两片老船板拼的地垫，踩上去像踩在退潮后的船坞。',
      px: { pearls: 2 }, attr: { warm: 1 },
      slots: ['floorCorner', 'floorDoor', 'counter'],
      svg: svgWrap(
        '<g transform="rotate(-4 30 40)">' +
        '<rect x="6" y="30" width="48" height="24" rx="4" fill="#8C5A3C"/>' +
        '<rect x="6" y="30" width="48" height="8" rx="4" fill="#A66E4C"/>' +
        '<path d="M12 34 h36 M10 44 h40 M14 50 h30" stroke="#5E3B26" stroke-width="1.3" opacity=".7"/>' +
        '<circle cx="11" cy="36" r="1.4" fill="#3A2A1C"/><circle cx="49" cy="36" r="1.4" fill="#3A2A1C"/>' +
        '<circle cx="12" cy="50" r="1.4" fill="#3A2A1C"/><circle cx="48" cy="50" r="1.4" fill="#3A2A1C"/>' +
        '<path d="M24 38 q6 4 12 0" stroke="#E8C6C0" stroke-width="1.4" fill="none"/>' +
        '</g>', 60, 80)
    },
    {
      k: 'screen', n: '留白小屏风', d: '三折小屏风，中间空着一大片纸，留给还没来的故事。',
      px: { pearls: 3 }, attr: { eye: 1, warm: 1 },
      slots: ['floorCorner', 'doorSide', 'window'],
      svg: svgWrap(
        '<ellipse cx="30" cy="70" rx="24" ry="3" fill="#0E1E1A" opacity=".18"/>' +
        '<path d="M6 24 l13 -4 v46 l-13 4z" fill="#F1E2C6" stroke="#8C5A3C" stroke-width="1.4"/>' +
        '<path d="M19 20 l22 0 v46 l-22 0z" fill="#F7EFDC" stroke="#8C5A3C" stroke-width="1.4"/>' +
        '<path d="M41 20 l13 4 v46 l-13 -4z" fill="#EEE0C2" stroke="#8C5A3C" stroke-width="1.4"/>' +
        '<path d="M6 24 l13 -4 l22 0 l13 4" stroke="#5E3B26" stroke-width="2" fill="none"/>' +
        '<path d="M24 58 q6 -22 12 -4" stroke="#3F6E66" stroke-width="1.6" fill="none" opacity=".75"/>' +
        '<path d="M28 58 q3 -10 6 -2" stroke="#B0392F" stroke-width="1.2" fill="none" opacity=".65"/>' +
        '<circle cx="35" cy="34" r="3" fill="#E8C27A" opacity=".8"/>' +
        '<path d="M19 68 h22" stroke="#5E3B26" stroke-width="2"/>', 60, 80)
    },
    {
      k: 'calendar', n: '潮汐日历', d: '手绘的潮汐日历，哪天退得早、哪天涨得快，一看就知道。',
      px: { echo: 1 }, attr: { ear: 1, eye: 1 },
      slots: ['hang', 'shelfTop', 'window'],
      svg: svgWrap(
        '<rect x="12" y="12" width="36" height="52" rx="3" fill="#FBF4E4" stroke="#8C5A3C" stroke-width="1.6"/>' +
        '<rect x="12" y="12" width="36" height="10" rx="3" fill="#B0392F"/>' +
        '<path d="M22 8 v8 M38 8 v8" stroke="#8C5A3C" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M18 34 q7 -8 12 0 q5 6 12 -2" stroke="#3F6E66" stroke-width="1.6" fill="none"/>' +
        '<path d="M18 46 q6 -4 12 0 q6 4 12 0" stroke="#C9A227" stroke-width="1.4" fill="none" stroke-dasharray="3 3"/>' +
        '<circle cx="24" cy="56" r="4" fill="#E8C6C0"/><path d="M24 52 a4 4 0 0 0 0 8z" fill="#B98E88"/>' +
        '<path d="M34 52 h8 M34 56 h8 M34 60 h5" stroke="#8C5A3C" stroke-width="1.2" opacity=".7"/>', 60, 80)
    },
    {
      k: 'conch', n: '海螺摆件', d: '一枚螺旋海螺，凑近了能听见很远很远的海。',
      px: { pearls: 2 }, attr: { ear: 1 },
      slots: ['shelfTop', 'counter', 'window'],
      svg: svgWrap(
        '<ellipse cx="30" cy="66" rx="20" ry="4" fill="#0E1E1A" opacity=".2"/>' +
        '<path d="M12 62 q4 -28 26 -34 q16 -4 14 10 q-2 12 -18 14 q-10 2 -10 10z" fill="#F3E2C8" stroke="#B98E88" stroke-width="1.4"/>' +
        '<path d="M20 56 q4 -14 16 -20" stroke="#D9A25A" stroke-width="2" fill="none"/>' +
        '<path d="M24 58 q6 -10 14 -14" stroke="#B0392F" stroke-width="1.2" fill="none" opacity=".55"/>' +
        '<path d="M44 30 q-6 8 -18 10" stroke="#B9A27C" stroke-width="1.2" fill="none" opacity=".8"/>' +
        '<circle cx="48" cy="40" r="3" fill="#E8C6C0" opacity=".8"/>', 60, 80)
    },
    {
      k: 'curtain', n: '海雾帘', d: '半卷的布帘，海雾青染的，遮住墙角那一小块空。',
      px: { echo: 2 }, attr: { ear: 1, warm: 1 },
      slots: ['doorSide', 'window', 'hang'],
      svg: svgWrap(
        '<path d="M10 10 h40" stroke="#8C5A3C" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M12 12 q4 28 2 40 q6 -2 8 0 q2 -24 4 -40z" fill="#5E8C80"/>' +
        '<path d="M30 12 q4 30 2 42 q6 -2 8 0 q3 -26 4 -42z" fill="#3F6E66"/>' +
        '<path d="M46 12 q3 26 0 38 q4 2 6 0 q2 -22 0 -38z" fill="#7FA79A"/>' +
        '<path d="M15 20 v24 M33 20 v26 M50 20 v22" stroke="#284B45" stroke-width="1" opacity=".5"/>' +
        '<path d="M12 52 q14 4 30 0" stroke="#C9A227" stroke-width="1.4" fill="none"/>', 60, 80)
    }
  ];
  var IMAP = {};
  ITEMS.forEach(function (it) { IMAP[it.k] = it; });

  /* ---------- 样式 ---------- */
  var css = ''
    + '.v9f-layer{position:absolute;inset:0;z-index:3;pointer-events:none;}'
    + '.v9f-it{position:absolute;height:calc(12.5% * var(--k,1));aspect-ratio:3/4;transform:translate(-50%,-50%);pointer-events:auto;cursor:pointer;'
    + 'filter:drop-shadow(0 5px 8px rgba(0,0,0,.42));transition:transform .18s ease,filter .18s ease;}'
    + '.v9f-it:hover{filter:drop-shadow(0 8px 14px rgba(0,0,0,.5)) brightness(1.08);}'
    + '.v9f-it svg{display:block;width:100%;height:100%;}'
    + '.v9f-it::after{content:"";position:absolute;left:8%;right:8%;bottom:-3px;height:6px;border-radius:50%;'
    + 'background:radial-gradient(ellipse,rgba(0,0,0,.45),transparent 70%);}'
    + '.v9f-it .v9f-tag{position:absolute;left:50%;top:-16px;transform:translateX(-50%);white-space:nowrap;font-size:9.5px;'
    + 'padding:1px 6px;border-radius:8px;background:rgba(14,36,34,.86);color:#F3E6C8;border:1px solid rgba(232,194,122,.5);'
    + 'opacity:0;transition:opacity .18s ease;pointer-events:none;font-family:"STKaiti","KaiTi",serif;letter-spacing:1px;}'
    + '.v9f-it:hover .v9f-tag,.v9f-it.sel .v9f-tag{opacity:1;}'
    + '.v9f-it.sel{filter:drop-shadow(0 0 10px rgba(232,194,122,.85));}'
    /* 抽屉 */
    + '.v9f-mask{position:fixed;inset:0;z-index:1600;background:rgba(8,20,24,.72);display:flex;align-items:flex-end;justify-content:center;}'
    + '.v9f-panel{width:100%;max-width:540px;max-height:84vh;display:flex;flex-direction:column;background:linear-gradient(180deg,#FBF5E6,#F0E6CF);'
    + 'color:#2E2A22;border-radius:18px 18px 0 0;box-shadow:0 -12px 40px rgba(0,0,0,.45);overflow:hidden;'
    + 'font-family:"PingFang SC","Microsoft YaHei",sans-serif;}'
    + '.v9f-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:14px 16px 4px;}'
    + '.v9f-head h4{margin:0;font-family:"STKaiti","KaiTi",serif;font-size:17px;letter-spacing:2px;color:#22343A;}'
    + '.v9f-cur{font-size:11px;color:#6B5E48;white-space:nowrap;}'
    + '.v9f-cur b{color:#B0392F;font-size:12.5px;}'
    + '.v9f-sub{margin:0 16px 8px;font-size:11px;line-height:1.65;color:#7A6C54;}'
    + '.v9f-tabs{display:flex;gap:6px;padding:0 16px 8px;}'
    + '.v9f-tabs button{flex:1;padding:7px 4px;border-radius:9px;border:1px solid #D8C9A8;background:#F7EEDB;color:#5E4F38;'
    + 'font-size:11.5px;letter-spacing:1px;font-family:inherit;}'
    + '.v9f-tabs button.on{background:#22343A;color:#F3E6C8;border-color:#22343A;}'
    + '.v9f-list{flex:1;min-height:0;overflow:auto;padding:0 12px 16px;-webkit-overflow-scrolling:touch;}'
    + '.v9f-itm{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:12px;background:#FBF6EA;border:1px solid #E4DAC4;margin-bottom:8px;}'
    + '.v9f-ico{flex:0 0 auto;width:46px;height:58px;border-radius:9px;background:radial-gradient(circle at 50% 40%,#FFF7E4,#EADFC4);'
    + 'display:flex;align-items:center;justify-content:center;border:1px solid #E0D2B4;}'
    + '.v9f-ico svg{width:38px;height:50px;}'
    + '.v9f-inf{flex:1;min-width:0;}'
    + '.v9f-inf b{display:block;font-size:13px;color:#22343A;letter-spacing:1px;}'
    + '.v9f-inf small{display:block;font-size:10.5px;line-height:1.55;color:#7A6C54;margin:2px 0 4px;}'
    + '.v9f-st{display:inline-block;font-size:10px;padding:1px 7px;border-radius:99px;letter-spacing:.5px;}'
    + '.v9f-st.bag{background:#E7EFE9;color:#2F5D52;}'
    + '.v9f-st.placed{background:#F6E3C2;color:#8A5A1E;}'
    + '.v9f-st.no{background:#EDE6D6;color:#8A7C64;}'
    + '.v9f-act{flex:0 0 auto;display:flex;flex-direction:column;gap:5px;align-items:stretch;}'
    + '.v9f-act button{padding:7px 10px;border-radius:9px;border:none;font-size:11.5px;letter-spacing:1px;font-family:inherit;white-space:nowrap;}'
    + '.v9f-act button.pri{background:linear-gradient(180deg,#2C4A44,#173530);color:#F3E6C8;}'
    + '.v9f-act button.alt{background:linear-gradient(180deg,#FDF3DC,#E4CFA2);color:#3A3226;border:1px solid #C9A227;}'
    + '.v9f-act button:disabled{filter:grayscale(.7);opacity:.5;}'
    + '.v9f-pos{display:flex;flex-wrap:wrap;gap:6px;padding:2px 0 8px 56px;}'
    + '.v9f-pos button{padding:7px 10px;border-radius:9px;border:1px dashed #B08A44;background:#FFF9EC;color:#3A3226;font-size:11px;font-family:inherit;letter-spacing:.5px;}'
    + '.v9f-pos button:active{background:#F1E2BE;}'
    + '.v9f-pos em{flex:1 0 100%;font-style:normal;font-size:10px;color:#8A7C64;}'
    + '.v9f-close{margin:6px 16px 14px;padding:11px;border-radius:11px;border:none;background:#22343A;color:#F6EEDC;font-size:13.5px;'
    + 'letter-spacing:2px;font-family:"STKaiti","KaiTi",serif;}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- 场景层 ---------- */
  function paintScene() {
    if (typeof S === 'undefined' || !S) return;
    var world = document.getElementById('v10world');
    if (!world) return;
    var layer = world.querySelector('.v9f-layer');
    if (!layer) {
      layer = document.createElement('div');
      layer.className = 'v9f-layer';
      world.appendChild(layer);
    }
    var v = bag();
    var html = '';
    Object.keys(v.decor).forEach(function (k) {
      if (v.decor[k] !== 'placed') return;
      var it = IMAP[k]; if (!it) return;
      var sl = SLOTS[v.placedAt[k]] || SLOTS.counter;
      html += '<div class="v9f-it" data-k="' + k + '" style="left:' + sl.x + '%;top:' + sl.y + '%;--k:' + (sl.s || 1) + '" title="' + esc(it.n) + '">' +
        it.svg + '<span class="v9f-tag">' + esc(it.n) + ' · 点按收起</span></div>';
    });
    layer.innerHTML = html;
  }

  /* ---------- 属性（首次摆放才给，防刷） ---------- */
  /* 首次摆放：用与全站一致的纸签样式提示（借 v8h 的成就签，但不写进 S.ach） */
  function achToast() {
    try {
      var el = document.createElement('div');
      el.className = 'v8-ach';
      el.innerHTML = '<b>铺里有光</b>第一次把陈设摆进小铺 · 手帖多了一条批注';
      document.body.appendChild(el);
      requestAnimationFrame(function () { el.classList.add('on'); });
      setTimeout(function () { el.classList.remove('on'); setTimeout(function () { el.remove(); }, 500); }, 2400);
    } catch (e) {}
  }

  function grantFirst(k) {
    var v = bag();
    if (v.first[k]) return false;
    var it = IMAP[k]; if (!it || !it.attr) { v.first[k] = true; return false; }
    v.first[k] = true;
    save();
    if (Object.keys(v.first).filter(function (x) { return x !== k; }).length === 0) achToast();
    V9.add(it.attr);
    if (typeof window.V9NoteAdd === 'function') window.V9NoteAdd('陈设：' + it.n + ' 摆上了' + SLOTS[v.placedAt[k]].n);
    return true;
  }

  /* ---------- 购买 / 摆放 / 取下 ---------- */
  function priceText(px) {
    if (px.pearls) return px.pearls + ' 贝珠';
    if (px.echo) return px.echo + ' 故事回声';
    return '—';
  }
  function canAfford(px) {
    var v = bag();
    if (px.pearls) return (v.pearls | 0) >= px.pearls;
    if (px.echo) return (v.echo | 0) >= px.echo;
    return false;
  }
  function buy(k) {
    var it = IMAP[k], v = bag();
    if (!it || v.decor[k]) return false;
    if (!canAfford(it.px)) { toast && toast('还差一点：' + it.n + ' 要 ' + priceText(it.px) + '，去接待客人或拾壳清滩攒攒。'); return false; }
    if (it.px.pearls) v.pearls = (v.pearls | 0) - it.px.pearls;
    if (it.px.echo) v.echo = (v.echo | 0) - it.px.echo;
    v.decor[k] = 'bag';
    save();
    Snd.gift && Snd.gift();
    toast && toast('买下了「' + it.n + '」，先收进背包。');
    return true;
  }
  function place(k, slot) {
    var it = IMAP[k], v = bag();
    if (!it || v.decor[k] !== 'bag') return false;
    if (!SLOTS[slot] || it.slots.indexOf(slot) < 0) return false;
    v.decor[k] = 'placed';
    v.placedAt[k] = slot;
    save();
    Snd.paper && Snd.paper();
    toast && toast('「' + it.n + '」摆在了' + SLOTS[slot].n + '。');
    grantFirst(k);
    paintScene();
    return true;
  }
  function takeDown(k) {
    var v = bag();
    if (v.decor[k] !== 'placed') return false;
    var it = IMAP[k];
    v.decor[k] = 'bag';
    delete v.placedAt[k];
    save();
    Snd.tap && Snd.tap();
    toast && toast('「' + (it ? it.n : '陈设') + '」收回背包了，换个位置再摆。');
    paintScene();
    return true;
  }

  /* ---------- 抽屉 ---------- */
  var openState = { tab: 'all', posFor: null };

  function listHTML() {
    var v = bag();
    var rows = ITEMS.filter(function (it) {
      if (openState.tab === 'bag') return v.decor[it.k] === 'bag';
      if (openState.tab === 'placed') return v.decor[it.k] === 'placed';
      return true;
    });
    if (!rows.length) return '<p style="font-size:11.5px;color:#8A7C64;padding:12px 8px;line-height:1.7">这里还空着。去“全部”挑一件，买下后就能选位置摆出来。</p>';
    return rows.map(function (it) {
      var state = v.decor[it.k] || '';
      var stTxt = state === 'placed' ? ('已摆放 · ' + SLOTS[v.placedAt[it.k]].n) : state === 'bag' ? '在背包' : '还未拥有';
      var stCls = state === 'placed' ? 'placed' : state === 'bag' ? 'bag' : 'no';
      var act = '';
      if (!state) {
        var ok = canAfford(it.px);
        act = '<button type="button" class="pri" data-buy="' + it.k + '"' + (ok ? '' : ' disabled') + '>' +
          (ok ? '' : '') + priceText(it.px) + (ok ? ' 买下' : ' · 差一点') + '</button>';
      } else if (state === 'bag') {
        act = '<button type="button" class="alt" data-pos="' + it.k + '">选位置摆放</button>';
      } else {
        act = '<button type="button" class="alt" data-pos="' + it.k + '">换个位置</button>' +
              '<button type="button" class="pri" data-take="' + it.k + '">取下 · 收回</button>';
      }
      var pos = '';
      if (openState.posFor === it.k && state !== '') {
        pos = '<div class="v9f-pos" data-posrow="' + it.k + '"><em>挑一个合适的位置：</em>' +
          it.slots.map(function (sk) {
            var on = v.placedAt[it.k] === sk;
            return '<button type="button" data-set="' + it.k + '" data-slot="' + sk + '"' + (on ? ' disabled' : '') + '>' +
              SLOTS[sk].n + (on ? ' · 现在' : '') + '</button>';
          }).join('') + '</div>';
      }
      return '<div class="v9f-itm" data-itm="' + it.k + '">' +
        '<div class="v9f-ico">' + it.svg + '</div>' +
        '<div class="v9f-inf"><b>' + esc(it.n) + '</b><small>' + esc(it.d) + '</small>' +
          '<span class="v9f-st ' + stCls + '">' + esc(stTxt) + '</span></div>' +
        '<div class="v9f-act">' + act + '</div>' +
        '</div>' + pos;
    }).join('');
  }

  function closeBag() {
    var m = document.getElementById('v9fSheet');
    if (m) m.remove();
    openState.posFor = null;
  }

  function renderBag() {
    var m = document.getElementById('v9fSheet');
    if (!m) return;
    var v = bag();
    m.querySelector('.v9f-cur').innerHTML = '贝珠 <b>' + (v.pearls | 0) + '</b> · 故事回声 <b>' + (v.echo | 0) + '</b>';
    Array.prototype.forEach.call(m.querySelectorAll('.v9f-tabs button'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-tab') === openState.tab);
    });
    m.querySelector('.v9f-list').innerHTML = listHTML();
  }

  function openBag(tab) {
    if (document.getElementById('v9fSheet')) { renderBag(); return; }
    openState.tab = tab || 'all';
    openState.posFor = null;
    var v = bag();
    var m = document.createElement('div');
    m.className = 'v9f-mask'; m.id = 'v9fSheet';
    m.innerHTML =
      '<div class="v9f-panel">' +
        '<div class="v9f-head"><h4>铺里陈设 · 背包</h4><span class="v9f-cur">贝珠 <b>' + (v.pearls | 0) + '</b> · 故事回声 <b>' + (v.echo | 0) + '</b></span></div>' +
        '<p class="v9f-sub">贝珠与故事回声来自完成客人故事、成就、拾壳与清滩放归。买下后先入背包，再挑木架、窗边、案台或地面角摆出来；摆上后小铺里就真的多出这一件。</p>' +
        '<div class="v9f-tabs"><button type="button" data-tab="all">全部陈设</button><button type="button" data-tab="bag">我的背包</button><button type="button" data-tab="placed">已摆出来</button></div>' +
        '<div class="v9f-list"></div>' +
        '<button type="button" class="v9f-close" id="v9fClose">收起 · 回铺子</button>' +
      '</div>';
    document.body.appendChild(m);
    renderBag();

    m.addEventListener('click', function (e) {
      if (e.target === m || e.target.id === 'v9fClose') { Snd.tap && Snd.tap(); closeBag(); return; }
      var tb = e.target.closest('.v9f-tabs button');
      if (tb) { openState.tab = tb.getAttribute('data-tab'); openState.posFor = null; renderBag(); return; }
      var b = e.target.closest('button');
      if (!b || b.disabled) return;
      if (b.hasAttribute('data-buy')) {
        var k1 = b.getAttribute('data-buy');
        if (buy(k1)) { openState.posFor = k1; openState.tab = 'all'; renderBag(); }
      } else if (b.hasAttribute('data-pos')) {
        var k2 = b.getAttribute('data-pos');
        openState.posFor = (openState.posFor === k2) ? null : k2;
        renderBag();
      } else if (b.hasAttribute('data-set')) {
        var k3 = b.getAttribute('data-set'), sl = b.getAttribute('data-slot');
        if (place(k3, sl)) { closeBag(); }
      } else if (b.hasAttribute('data-take')) {
        takeDown(b.getAttribute('data-take'));
        renderBag();
      }
    });
  }

  window.V8OpenDecor = openBag;
  window.V9Decor = { items: ITEMS, slots: SLOTS, open: openBag, place: place, takeDown: takeDown, buy: buy, paint: paintScene };

  /* ---------- 场景层里的物品点按：弹出小操作条 ---------- */
  document.addEventListener('click', function (e) {
    var it = e.target.closest && e.target.closest('.v9f-it');
    if (!it) {
      var bar = document.getElementById('v9fBar');
      if (bar && !(e.target.closest && e.target.closest('#v9fBar'))) bar.remove();
      return;
    }
    e.preventDefault(); e.stopPropagation();
    var k = it.getAttribute('data-k');
    var bar0 = document.getElementById('v9fBar');
    if (bar0) bar0.remove();
    var v = bag();
    var sl = SLOTS[v.placedAt[k]] || { n: '' };
    var bar = document.createElement('div');
    bar.id = 'v9fBar';
    bar.style.cssText = 'position:fixed;left:50%;bottom:86px;transform:translateX(-50%);z-index:1250;display:flex;gap:8px;align-items:center;'
      + 'padding:8px 10px;border-radius:13px;background:rgba(16,38,43,.94);border:1px solid rgba(232,194,122,.55);'
      + 'color:#F3E6C8;font-size:12px;box-shadow:0 10px 26px rgba(0,0,0,.4);white-space:nowrap;';
    bar.innerHTML = '<span>' + esc(IMAP[k].n) + (sl.n ? ' · ' + esc(sl.n) : '') + '</span>' +
      '<button type="button" data-mv style="padding:6px 9px;border-radius:8px;border:1px solid rgba(232,194,122,.6);background:transparent;color:#F3E6C8;font-size:11.5px;">换位置</button>' +
      '<button type="button" data-tk style="padding:6px 9px;border-radius:8px;border:none;background:linear-gradient(180deg,#FDF3DC,#E4CFA2);color:#3A3226;font-size:11.5px;">取下 · 收回背包</button>';
    bar.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (ev.target.hasAttribute('data-tk')) { takeDown(k); bar.remove(); }
      else if (ev.target.hasAttribute('data-mv')) { bar.remove(); openBag('all'); openState.posFor = k; renderBag(); }
    });
    document.body.appendChild(bar);
  }, true);

  /* ---------- 随店铺重绘补上图层 ---------- */
  var _rs = window.renderShop;
  if (typeof _rs === 'function') {
    window.renderShop = function () {
      var r = _rs.apply(this, arguments);
      setTimeout(paintScene, 100);
      setTimeout(paintScene, 320);
      return r;
    };
  }
  var _go = window.go;
  if (typeof _go === 'function') {
    window.go = function (id) {
      var r = _go.apply(this, arguments);
      if (id === 'shop') { setTimeout(paintScene, 160); setTimeout(paintScene, 420); }
      return r;
    };
  }
  setTimeout(paintScene, 1500);

  /* 兼容：老 v8 测试里点的“铺里陈设”仍能打开新背包 */
  window.V9DecorOpen = openBag;

})();
