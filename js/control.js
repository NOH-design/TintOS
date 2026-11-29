// Tint Control 단위: 상단바 가운데 손잡이를 누르면 위에서 내려옴. 빠른 제어 8칸 · 밝기 · 소리 · 작업관리자 · 알림.
// 기본 상태는 TintOS와 같음: Wi-Fi · 소리 켜짐, 밝기 · 소리 80 %.
(function () {
  var base = new URL("../", document.currentScript.src).href;
  var icon = function (name) { return base + "icons/" + name + ".svg"; };
  // 칸 · 막대 · 상태는 js/quick.js (빠른 제어 위젯과 같이 씀). 여기는 일곱 칸 + 제어 버튼 추가.
  var tiles = Quick.TILES.map(function (t) { return Quick.tileHTML(t, false); }).join("") +
    Quick.tileHTML(["add", "제어 버튼 추가", "Add control", "grid", false], false);
  var CARD = 'data-r="16" data-fill="rgba(255,255,255,.66)" data-stroke="rgba(255,255,255,.48)"';
  var panel = document.createElement("div");
  panel.id = "control";
  panel.innerHTML =
    '<div class="panel sq" data-r="24" data-top-square="1" data-fill="#fbfcff">' +
      '<div class="cc-head">' +
        '<div class="cc-title"><img src="' + icon("grid-grey") + '" alt="">Tint Control</div>' +
        '<div class="cc-clock sq" data-r="10" data-fill="transparent"><span class="d"></span><span class="h"></span></div>' +
        '<div class="cc-close sq" data-r="8" data-fill="transparent" data-ko-title="닫기" data-en-title="Close"><img src="' + icon("x-grey") + '" alt=""></div>' +
      "</div>" +
      '<div class="cc-body">' +
        '<div class="quick sq" data-r="28" data-fill="#f9fafb" data-stroke="rgba(255,255,255,.48)">' +
          '<div class="q-title" data-ko="빠른 제어" data-en="Quick controls"></div>' +
          '<div class="tiles">' + tiles + "</div>" +
          '<div class="levels">' + Quick.levelHTML("brightness", "sun") + Quick.levelHTML("volume", "speaker") + "</div>" +
        "</div>" +
        '<div class="tasks sq" ' + CARD + '>' +
          '<div class="card-title" data-ko="작업관리자" data-en="Task manager"></div>' +
          '<div class="t-open sq" data-r="8" data-fill="rgba(255,255,255,.8)"><svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="#27354d" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 3 5 7 8.5 3"/></svg></div>' +
          '<div class="t-count sq" data-r="8" data-fill="rgba(60,86,221,.12)"><span>0</span></div>' +
          '<div class="t-empty" data-ko="현재 실행 중인 창이 없습니다." data-en="No windows open."></div>' +
        "</div>" +
        '<div class="notices sq" ' + CARD + '>' +
          '<div class="card-title" data-ko="알림" data-en="Notifications"></div>' +
          '<div class="n-clear" data-ko="모두 지우기" data-en="Clear all"></div>' +
          '<div class="n-empty sq" data-r="10" data-fill="rgba(255,255,255,.8)"><img src="' + icon("info-grey") + '" alt=""><span data-ko="새로운 알림이 없습니다." data-en="No new notifications."></span></div>' +
        "</div>" +
      "</div>" +
      '<div class="cc-grab"></div>' +
    "</div>";
  var hotspot = document.createElement("div");
  hotspot.id = "hotspot";

  // 자리: 가운데에서 왼쪽으로 12 (Main.qml controlPanel x)
  function place() {
    var W = innerWidth, w = Math.min(804, W - 24);
    panel.style.width = w + "px";
    panel.style.left = Math.max(0, Math.round((W - w) / 2) - 12) + "px";
    panel.querySelector(".quick").style.width = (w - 38 - 257) + "px";
  }
  // 시계 (상단바와 같은 쓰기)
  var DAYS = ["일", "월", "화", "수", "목", "금", "토"], DAYS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function two(n) { return (n < 10 ? "0" : "") + n; }
  function tick() {
    var now = new Date();
    panel.querySelector(".cc-clock .d").textContent = Lang.get() === "ko"
      ? (now.getMonth() + 1) + "월 " + now.getDate() + "일(" + DAYS[now.getDay()] + ")"
      : MONTHS_EN[now.getMonth()] + " " + now.getDate() + " (" + DAYS_EN[now.getDay()] + ")";
    panel.querySelector(".cc-clock .h").textContent = two(now.getHours()) + ":" + two(now.getMinutes());
  }

  function open(yes) {
    panel.classList.toggle("open", yes);
    if (yes) { window.Squircle.drawAll(); Quick.paint(panel); }
  }
  document.addEventListener("DOMContentLoaded", function () {
    document.body.appendChild(panel);
    var handle = document.getElementById("handle");
    // (손잡이가 바로 뒤에 와야 #hotspot:hover ~ #handle이 먹음)
    if (handle) handle.parentNode.insertBefore(hotspot, handle); else document.body.appendChild(hotspot);
    place();
    Lang.apply(panel);
    Quick.bind(panel);
    Quick.paint(panel);
    Quick.on(function () { if (panel.classList.contains("open")) Quick.paint(panel); });
    tick(); setInterval(tick, 1000);
    hotspot.addEventListener("click", function () { open(!panel.classList.contains("open")); });
    panel.querySelector(".cc-close").addEventListener("click", function () { open(false); });
    // 바깥을 누르거나 Esc: 닫힘
    document.addEventListener("pointerdown", function (e) { if (panel.classList.contains("open") && !panel.contains(e.target) && e.target !== hotspot) open(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") open(false); });
    addEventListener("resize", function () { place(); if (panel.classList.contains("open")) Quick.paint(panel); });
    Lang.on(function () { Quick.paint(panel); tick(); });
  });
})();
