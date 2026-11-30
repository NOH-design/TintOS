// 앱 창 단위 (components/WindowFrame.qml). 상단바 아이콘(data-app)을 누르면 그 창이 그 아이콘에서 커지며 열림.
// 제목줄을 끌어 옮김, 두 번 누르면 최대화, ─ 최소화(상단바로), □ 최대화, × 닫기. 열린 창은 상단바 아이콘에 파란 줄.
// 창 안은 Win.register(키, {ko, en, icon, render, size?, mount?})로 따로 넣음 (js/app-*.js).
//   size: [폭, 높이] — 그 앱 창의 기본 크기(QML 값). 없으면 960 × 640. 화면보다 크면 줄임.
//   mount(body, ctx): 창 안을 그린 뒤 부름 — 단추 잇기 · 타이머 등. ctx = {key, arg, win, body, close(), open(key, arg)}.
//     정리할 것이 있으면 함수를 돌려줌(창을 닫거나 언어를 바꿔 다시 그리기 전에 부름).
//   Win.open(키, arg): arg는 그 창에 넘길 것(예: 뷰어에 열 파일). 이미 열린 창이면 arg로 다시 그림.
(function () {
  var base = new URL("../", document.currentScript.src).href;
  var icon = function (name) { return base + "icons/" + name + ".svg"; };
  var apps = {}, wins = {}, zTop = 50;
  var CARD = 'data-r="16" data-fill="rgba(244,247,253,.78)" data-stroke="rgba(143,170,216,.62)"';

  function barIcon(key) { return document.querySelector('.bar-icon[data-app="' + key + '"]'); }
  function marks() {
    var front = null, fz = -1;
    for (var k in wins) if (wins[k].shown && +wins[k].el.style.zIndex > fz) { fz = +wins[k].el.style.zIndex; front = k; }
    document.querySelectorAll(".bar-icon[data-app]").forEach(function (b) {
      var w = wins[b.dataset.app];
      b.classList.toggle("running", !!w);
      b.classList.toggle("front", !!w && w.shown && b.dataset.app === front);
    });
  }
  // 창의 자리: 상단바 아래 가운데, 화면에 맞게 (최대 960 × 640)
  function place(w) {
    if (w.max) { Object.assign(w.el.style, { left: "0px", top: "62px", width: innerWidth + "px", height: (innerHeight - 62) + "px" }); return; }
    var s = apps[w.key].size || [960, 640];
    var W = Math.min(s[0], innerWidth - 80), H = Math.min(s[1], innerHeight - 62 - 40);
    if (w.x === undefined) { w.x = Math.round((innerWidth - W) / 2); w.y = 62 + Math.round((innerHeight - 62 - H) / 2); }
    Object.assign(w.el.style, { left: w.x + "px", top: w.y + "px", width: W + "px", height: H + "px" });
  }
  function shape(w) {
    var el = w.el;
    el.dataset.r = w.max ? 0 : 16;
    window.Squircle.draw(el);
    var clip = el.querySelector(".win-clip");
    clip.style.clipPath = w.max ? "none" : "path('" + window.Squircle.shapePath(el.offsetWidth, el.offsetHeight, 16, 0, 0.6) + "')";
    el.querySelectorAll(".sq[data-r]").forEach(window.Squircle.draw);
  }
  function cleanup(w) { if (typeof w.cleanup === "function") { try { w.cleanup(); } catch (e) {} } w.cleanup = null; }
  function fill(key) {
    var w = wins[key], a = apps[key], body = w.el.querySelector(".win-body");
    cleanup(w);
    w.el.querySelector(".win-name").textContent = Lang.t(a.ko, a.en);
    body.innerHTML = a.render(Lang.get() === "ko", w.arg);
    Lang.apply(w.el);
    setTab(w);
    shape(w);
    if (a.mount) w.cleanup = a.mount(body, { key: key, arg: w.arg, win: w.el, body: body,
      close: function () { hide(key, true); }, open: function (k, arg) { open(k, arg); } });
  }
  // 창 안의 탭 (설정 › 저장 공간의 드라이브 탭과 같은 단추: 높이 30, 모서리 10, 고른 것은 강조색)
  var TAB_ON = ["#3c56dd", "transparent"], TAB_OFF = ["#eef3fc", "#dce3ef"];
  function setTab(w) {
    var tabs = w.el.querySelectorAll(".win-tab");
    if (!tabs.length) return;
    if (!w.tab || !w.el.querySelector('.win-tab[data-tab="' + w.tab + '"]')) w.tab = tabs[0].dataset.tab;
    tabs.forEach(function (t) {
      var on = t.dataset.tab === w.tab, c = on ? TAB_ON : TAB_OFF;
      t.classList.toggle("on", on); t.dataset.fill = c[0]; t.dataset.stroke = c[1];
      if (t.querySelector("svg.shape")) window.Squircle.draw(t);
    });
    w.el.querySelectorAll(".win-panel").forEach(function (p) { p.hidden = p.dataset.tab !== w.tab; });
  }
  // 상단바 아이콘 → 창 (그 아이콘의 가운데에서 작게 시작)
  function fromIcon(w, key) {
    // 상단바 아이콘 → 바탕화면 아이콘 → 화면 위 가운데
    var b = barIcon(key) || document.querySelector('#icons .cell[data-app="' + key + '"]');
    var r = b ? b.getBoundingClientRect() : { left: innerWidth / 2, top: 0, width: 0, height: 0 };
    var x = parseFloat(w.el.style.left), y = parseFloat(w.el.style.top), ww = w.el.offsetWidth, hh = w.el.offsetHeight;
    var dx = r.left + r.width / 2 - (x + ww / 2), dy = r.top + r.height / 2 - (y + hh / 2);
    return "translate(" + dx + "px," + dy + "px) scale(.12)";
  }
  function focus(key) { var w = wins[key]; if (w) { w.el.style.zIndex = ++zTop; marks(); } }
  function open(key, arg) {
    if (!apps[key]) return;
    var w = wins[key];
    if (w && w.shown) { if (arg !== undefined) { w.arg = arg; fill(key); } focus(key); return; }
    if (!w) {
      var a = apps[key], el = document.createElement("div");
      el.className = "win sq";
      el.setAttribute("data-fill", "rgba(255,255,255,.98)");
      el.setAttribute("data-stroke", "rgba(143,170,216,.62)");
      el.innerHTML = '<div class="win-clip"><div class="win-title">' +
        '<div class="win-icon sq" data-r="10" data-fill="rgba(60,86,221,.12)">' + a.icon + "</div>" +
        '<div class="win-name"></div><div class="win-btns">' +
          '<div class="win-btn sq min" data-r="10" data-fill="rgba(255,255,255,.66)" data-stroke="rgba(255,255,255,.48)" data-ko-title="최소화" data-en-title="Minimize"><img src="' + icon("min-grey") + '" alt=""></div>' +
          '<div class="win-btn sq max" data-r="10" data-fill="rgba(255,255,255,.66)" data-stroke="rgba(255,255,255,.48)" data-ko-title="최대화" data-en-title="Maximize"><img src="' + icon("max-grey") + '" alt=""></div>' +
          '<div class="win-btn sq close" data-r="10" data-fill="rgba(255,255,255,.66)" data-stroke="rgba(255,255,255,.48)" data-ko-title="닫기" data-en-title="Close"><img src="' + icon("x-grey") + '" alt=""></div>' +
        '</div></div><div class="win-body"></div></div>';
      document.body.appendChild(el);
      w = wins[key] = { el: el, key: key, shown: false, max: false };
      bind(key);
    }
    if (arg !== undefined) w.arg = arg;
    w.shown = true;
    w.el.style.display = "";
    place(w);
    // 최소화했다 다시 열면 그대로(앱 안의 상태 유지), 처음 열 때나 새 arg가 오면 다시 그림
    if (!w.filled || arg !== undefined) { fill(key); w.filled = true; } else shape(w);
    w.el.style.zIndex = ++zTop;
    // 아이콘에서 나오는 움직임
    w.el.style.transition = "none";
    w.el.classList.add("from-icon"); w.el.style.transform = fromIcon(w, key);
    w.el.offsetWidth;
    w.el.style.transition = "";
    w.el.classList.remove("from-icon"); w.el.style.transform = "";
    marks();
  }
  // 닫기(없앰) · 최소화(숨김): 아이콘 쪽으로 작아지며 사라짐
  function hide(key, remove) {
    var w = wins[key];
    if (!w || !w.shown) return;
    w.shown = false;
    w.el.classList.add("closing"); w.el.style.transform = fromIcon(w, key);
    setTimeout(function () {
      w.el.classList.remove("closing"); w.el.style.transform = "";
      if (remove) { cleanup(w); w.el.remove(); delete wins[key]; } else w.el.style.display = "none";
      marks();
    }, 190);
    marks();
  }
  function toggleMax(key) { var w = wins[key]; w.max = !w.max; w.el.classList.toggle("max", w.max); w.el.querySelector(".win-btn.max img").src = icon(w.max ? "restore-grey" : "max-grey"); place(w); shape(w); }
  function bind(key) {
    var w = wins[key], el = w.el, title = el.querySelector(".win-title");
    el.addEventListener("pointerdown", function () { focus(key); });
    el.querySelector(".close").addEventListener("click", function () { hide(key, true); });
    el.querySelector(".min").addEventListener("click", function () { hide(key, false); });
    el.querySelector(".max").addEventListener("click", function () { toggleMax(key); });
    el.querySelector(".win-body").addEventListener("click", function (e) {
      var t = e.target.closest(".win-tab");
      if (t && t.dataset.tab !== w.tab) { w.tab = t.dataset.tab; setTab(w); el.querySelector(".win-body").scrollTop = 0; }
    });
    title.addEventListener("dblclick", function (e) { if (!e.target.closest(".win-btn")) toggleMax(key); });
    // 제목줄로 끌기: 위는 상단바 아래(62)까지, 적어도 80 px는 화면 안에
    var drag = null;
    title.addEventListener("pointerdown", function (e) {
      if (e.target.closest(".win-btn") || w.max || e.button !== 0) return;
      drag = { x: e.clientX - w.x, y: e.clientY - w.y }; title.setPointerCapture(e.pointerId);
    });
    title.addEventListener("pointermove", function (e) {
      if (!drag) return;
      w.x = Math.max(80 - el.offsetWidth, Math.min(innerWidth - 80, e.clientX - drag.x));
      w.y = Math.max(62, Math.min(innerHeight - 53, e.clientY - drag.y));
      el.style.left = w.x + "px"; el.style.top = w.y + "px";
    });
    title.addEventListener("pointerup", function () { drag = null; });
  }

  window.Win = {
    register: function (key, app) { apps[key] = app; },
    open: open,
    has: function (key) { return !!apps[key]; },
    CARD: CARD,
    // 탭 줄: [[키, 한국어, 영어], ...]
    tabs: function (list) {
      return '<div class="win-tabs">' + list.map(function (t) {
        return '<div class="win-tab sq" data-r="10" data-tab="' + t[0] + '" data-fill="#eef3fc" data-stroke="#dce3ef"><span data-ko="' + t[1] + '" data-en="' + t[2] + '"></span></div>';
      }).join("") + "</div>";
    },
  };
  document.addEventListener("DOMContentLoaded", function () {
    // 상단바 아이콘: 등록된 창이 있으면 열고, 이미 앞에 있으면 최소화
    document.querySelectorAll(".bar-icon[data-app]").forEach(function (b) {
      var run = document.createElement("i"); run.className = "run"; b.appendChild(run);
      b.addEventListener("click", function () {
        var key = b.dataset.app, w = wins[key];
        if (!apps[key]) return;
        if (w && w.shown && b.classList.contains("front")) hide(key, false); else open(key);
      });
    });
    Lang.on(function () { for (var k in wins) fill(k); });
    addEventListener("resize", function () { for (var k in wins) if (wins[k].shown) { place(wins[k]); shape(wins[k]); } });
  });
})();
