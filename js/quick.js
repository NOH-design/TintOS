// 빠른 제어의 상태 (Tint Control과 빠른 제어 위젯이 같이 씀 — TintOS의 desktop.quickActive · brightness · volume처럼).
// 기본: Wi-Fi · 소리 켜짐, 밝기 · 소리 80 %. 모양만 바뀌고 실제 기능은 없음.
(function () {
  var on = { wifi: true, bluetooth: false, sound: true, focus: false, theme: false };
  var levels = { brightness: 80, volume: 80 };
  var subs = [];
  function changed() { subs.forEach(function (f) { f(); }); }
  window.Quick = {
    // (키, 한국어, 영어, 아이콘, 켜고 끄는 칸인지) — Main.qml quickCatalog의 기본 일곱
    TILES: [
      ["wifi", "Wi-Fi", "Wi-Fi", "wifi", true],
      ["bluetooth", "블루투스", "Bluetooth", "bluetooth", true],
      ["sound", "소리", "Sound", "music", true],
      ["focus", "집중 모드", "Focus", "moon", true],
      ["theme", "다크 모드", "Dark mode", "moon", true],
      ["lock", "화면 잠금", "Lock", "lock", false],
      ["capture", "스크린샷", "Screenshot", "image", false],
    ],
    FROM: { brightness: 10, volume: 0 },
    isOn: function (key) { return !!on[key]; },
    toggle: function (key) { if (key in on) { on[key] = !on[key]; changed(); } },
    level: function (key) { return levels[key]; },
    setLevel: function (key, v) { var from = this.FROM[key]; v = Math.max(from, Math.min(100, Math.round(v))); if (v !== levels[key]) { levels[key] = v; changed(); } },
    // 블루투스가 꺼지면 ×, 소리가 꺼지면 음소거 (Main.qml quickIcon)
    icon: function (key, icn) { return key === "bluetooth" && !on.bluetooth ? "x" : key === "sound" && !on.sound ? "muted-speaker" : icn; },
    on: function (f) { subs.push(f); },
  };
})();

// 칸 · 막대를 그리는 것도 여기 (Tint Control의 큰 칸, 위젯의 작은 칸 compact가 같은 모양 — Main.qml QuickTile · TintSlider).
(function () {
  var Q = window.Quick;
  var base = new URL("../", document.currentScript.src).href;
  var icon = function (name) { return base + "icons/" + name + ".svg"; };
  Q.iconUrl = icon;
  // 칸 하나: 큰 칸은 모서리 23, 작은 칸은 12. 마지막 "제어 버튼 추가"는 Tint Control에만.
  Q.tileHTML = function (t, compact) {
    var act = !t[4], key = t[0];
    return '<div class="tile sq' + (compact ? " compact" : "") + (act ? " act" : "") + (key === "add" ? " add" : "") + '" data-key="' + key + '" data-r="' + (compact ? 12 : 23) + '" data-fill="rgba(255,255,255,.82)">' +
      '<svg class="sheen"></svg><div class="col">' +
        '<img class="ico-off" src="' + icon(Q.icon(key, t[3]) + "-grey") + '" alt="">' +
        '<img class="ico-on" src="' + icon(t[3] + "-white") + '" alt="">' +
        '<div class="name" data-ko="' + t[1] + '" data-en="' + t[2] + '"></div>' +
        (t[4] ? '<div class="state"></div>' : "") +
      "</div></div>";
  };
  Q.levelHTML = function (key, icn) {
    return '<div class="level" data-key="' + key + '"><img src="' + icon(icn + "-grey") + '" alt="">' +
      '<div class="slider" data-key="' + key + '"><div class="track"><div class="fill"></div></div><div class="knob"></div></div>' +
      '<div class="pct"></div></div>';
  };
  // 켜진 칸의 유리 빛 (components/GlassSheen.qml)
  var sheenId = 0;
  Q.sheen = function (el) {
    var w = el.offsetWidth, h = el.offsetHeight, svg = el.querySelector("svg.sheen"), id = "sheen" + (++sheenId);
    if (!w || !svg) return;
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    svg.innerHTML = '<defs><linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="' + (w * 0.55) + '" y2="' + h + '">' +
      '<stop offset="0" stop-color="#fff" stop-opacity=".24"/><stop offset=".45" stop-color="#fff" stop-opacity=".07"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' +
      '<path d="' + window.Squircle.shapePath(w, h, +el.dataset.r, 0.5, 0.6) + '" fill="url(#' + id + ')" stroke="rgba(255,255,255,.26)" stroke-width="1"/>';
  };
  // 칸 · 막대를 상태에 맞춤
  Q.paint = function (root) {
    root.querySelectorAll(".tile[data-key]").forEach(function (el) {
      var key = el.dataset.key, t = Q.TILES.filter(function (x) { return x[0] === key; })[0];
      if (!t) return;
      var on = Q.isOn(key);
      el.classList.toggle("on", on);
      var st = el.querySelector(".state");
      if (st) st.textContent = on ? Lang.t("켜짐", "On") : Lang.t("꺼짐", "Off");
      el.querySelector(".ico-off").src = icon(Q.icon(key, t[3]) + "-grey");
      if (on) Q.sheen(el);
    });
    root.querySelectorAll(".slider[data-key]").forEach(function (s) {
      var key = s.dataset.key, from = Q.FROM[key], v = Q.level(key), pos = (v - from) / (100 - from), avail = s.offsetWidth - 12;
      s.querySelector(".fill").style.width = (pos * avail) + "px";
      s.querySelector(".knob").style.left = (6 + pos * (avail - 19)) + "px";
      s.parentNode.querySelector(".pct").textContent = v + "%";
    });
  };
  // 누르기 · 끌기
  Q.bind = function (root) {
    root.querySelectorAll(".tile[data-key]").forEach(function (el) {
      el.addEventListener("click", function () { Q.toggle(el.dataset.key); });
    });
    root.querySelectorAll(".slider[data-key]").forEach(function (s) {
      var key = s.dataset.key;
      function at(e) { var r = s.getBoundingClientRect(), from = Q.FROM[key]; return from + (100 - from) * Math.max(0, Math.min(1, (e.clientX - r.left - 6 - 9.5) / (r.width - 12 - 19))); }
      s.addEventListener("pointerdown", function (e) { s.setPointerCapture(e.pointerId); s.classList.add("drag"); Q.setLevel(key, at(e)); });
      s.addEventListener("pointermove", function (e) { if (s.classList.contains("drag")) Q.setLevel(key, at(e)); });
      s.addEventListener("pointerup", function () { s.classList.remove("drag"); });
    });
  };
})();
