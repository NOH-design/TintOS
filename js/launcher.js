// 앱 메뉴 (Main.qml의 launcher). 상단바의 TintOS 글자를 누르면 열림.
// 왼쪽: 브랜드 · 전원 · 검색 · 즐겨찾기 · 설치된 앱, 오른쪽: 미리보기(또는 전원 옵션).
// 열 때 판은 왼쪽 18 px에서 들어오고, 상단바의 TintOS 글자가 판 안의 자리로 내려옴.
(function () {
  var base = new URL("../", document.currentScript.src).href;
  var icon = function (name) { return base + "icons/" + name + ".svg"; };
  // 앱 목록 (definitions): 키, 목록 이름(한/영), 아이콘
  var APPS = [
    ["files", "파일 관리자", "Files", "folder"],
    ["notes", "메모", "Notes", "note-purple"],
    ["gallery", "갤러리", "Gallery", "image-teal"],
    ["settings", "설정", "Settings", "settings-grey"],
    ["calculator", "계산기", "Calculator", "calculator-orange"],
    ["devices", "장치 관리자", "Device manager", "drive-grey"],
    ["bench", "TempleBench", "TempleBench", "clock-grey"],
    ["terminal", "터미널", "Terminal", "terminal-grey"],
  ];
  var SEARCH = { files: "파일 폴더 files", notes: "메모 notes", gallery: "갤러리 사진 이미지 gallery photos", settings: "설정 시스템 테마 settings",
    calculator: "계산기 calculator", devices: "장치 관리자 드라이버 devices", bench: "templebench 속도 측정 bench", terminal: "터미널 명령어 terminal" };
  // 즐겨찾기 1 ~ 6: 포트폴리오 PDF의 그 쪽으로 (차례의 항목, 디자인 시스템에서 주요 기능을 따로 뺌)
  var PDF = base + "pdf/tintos-portfolio.pdf";
  var FAVS = [
    ["개요", "Overview", 3],
    ["Rice와 차이점", "Rice vs. TintOS", 4],
    ["디자인 시스템", "Design system", 5],
    ["주요 기능", "Key features", 12],
    ["구조와 성능", "Structure and performance", 14],
    ["역할과 결정", "Roles and decisions", 18],
  ].map(function (f, i) { return { key: "fav" + (i + 1), ko: f[0], en: f[1], page: f[2], num: i + 1 }; });
  var POWER = [["power-grey", "종료", "Shut down"], ["restart-grey", "다시 시작", "Restart"], ["moon-grey", "절전", "Sleep"],
    ["logout-grey", "로그아웃", "Log out"], ["lock-grey", "화면 잠금", "Lock screen"]];

  var el, brandShift, list, field, selected = "files", query = "", power = false, closing = 0;

  function entry(key) {
    for (var i = 0; i < APPS.length; i++) if (APPS[i][0] === key) return { key: key, ko: APPS[i][1], en: APPS[i][2], icon: APPS[i][3] };
    for (var j = 0; j < FAVS.length; j++) if (FAVS[j].key === key) return FAVS[j];
    return null;
  }
  function shown() {
    var q = query.trim().toLowerCase();
    return APPS.filter(function (a) { return !q || (a[1] + " " + a[2] + " " + SEARCH[a[0]]).toLowerCase().indexOf(q) >= 0; });
  }
  function favIcon(f) { return '<span class="l-num">' + f.num + "</span>"; }

  function renderList() {
    var q = query.trim(), apps = shown(), h = "";
    if (!q) {
      h += '<div class="l-head" data-ko="즐겨찾기" data-en="Favourites"></div><div class="l-favs">' + FAVS.map(function (f) {
        return '<div class="l-fav sq' + (selected === f.key ? " sel" : "") + '" data-key="' + f.key + '" data-r="12" data-fill="rgba(223,232,250,.6)">' + favIcon(f) +
          '<span class="l-tag sq" data-r="10" data-fill="#f9fbff" data-stroke="#dce3ef"><span data-ko="' + f.ko + '" data-en="' + f.en + '"></span></span></div>';
      }).join("") + "</div>";
    }
    if (apps.length) h += '<div class="l-head" data-ko="' + (q ? "앱" : "설치된 앱") + '" data-en="' + (q ? "Apps" : "Installed apps") + '"></div>';
    h += apps.map(function (a) {
      return '<div class="l-row sq' + (selected === a[0] ? " sel" : "") + '" data-key="' + a[0] + '" data-r="12" data-fill="transparent">' +
        '<span class="l-ico sq" data-r="10" data-fill="rgba(223,232,250,.6)"><img src="' + icon(a[3]) + '" alt=""></span>' +
        '<span class="l-name" data-ko="' + a[1] + '" data-en="' + a[2] + '"></span><img class="l-go" src="' + icon("arrow-grey") + '" alt=""></div>';
    }).join("");
    if (!apps.length) h += '<div class="l-none" data-ko="검색 결과가 없습니다." data-en="No results."></div>';
    list.innerHTML = h;
    Lang.apply(list);
    list.querySelectorAll(".sq").forEach(window.Squircle.draw);
  }
  function renderPreview() {
    var e = entry(selected) || entry("files"), pane = el.querySelector(".l-preview");
    pane.querySelector(".l-big").innerHTML = e.icon ? '<img src="' + icon(e.icon) + '" alt="">' : favIcon(e);
    var t = pane.querySelector(".l-title");
    t.textContent = Lang.t(e.ko, e.en);
    // 한 줄에 안 들어가면 글자를 줄임 (HorizontalFit, 최소 20)
    t.style.fontSize = "35px";
    for (var s = 35; s > 20 && t.scrollWidth > t.clientWidth; s--) t.style.fontSize = s + "px";
    // 앱이면 최근 파일 · 앱 열기, 즐겨찾기(PDF)면 그 쪽 · PDF 열기
    pane.querySelector(".l-recent").textContent = e.page ? "PDF" : Lang.t("최근 파일", "Recent files");
    pane.querySelector(".l-empty").textContent = e.page ? Lang.t("포트폴리오 · " + e.page + "쪽", "Portfolio · page " + e.page)
      : Lang.t("이 앱에서 최근 사용한 항목이 없습니다.", "Nothing opened in this app yet.");
    pane.querySelector(".l-open span").textContent = e.page ? Lang.t("PDF 열기", "Open PDF") : Lang.t("앱 열기", "Open app");
  }
  // 열기: 즐겨찾기는 PDF를 그 쪽에서 새 탭으로, 앱은 그 앱의 창(js/app-*.js)으로
  function launch(key) {
    var e = entry(key);
    if (e && e.page) window.open(PDF + "#page=" + e.page, "_blank", "noopener");
    open(false);
    if (e && !e.page && window.Win && Win.has(key)) Win.open(key);
  }
  function select(key) {
    selected = key;
    list.querySelectorAll("[data-key]").forEach(function (r) { r.classList.toggle("sel", r.dataset.key === key); });
    renderPreview();
  }
  function step(n) {
    var keys = shown().map(function (a) { return a[0]; });
    if (!keys.length) return;
    var i = keys.indexOf(selected);
    select(keys[Math.max(0, Math.min(keys.length - 1, (i < 0 ? 0 : i + n)))]);
    var r = list.querySelector('[data-key="' + selected + '"]');
    if (r) r.scrollIntoView({ block: "nearest" });
  }
  function setPower(on) {
    power = on;
    el.classList.toggle("power", on);
    var b = el.querySelector(".l-power");
    b.dataset.fill = on ? "rgba(60,86,221,.12)" : "rgba(255,255,255,.66)";
    b.dataset.stroke = on ? "#3c56dd" : "rgba(255,255,255,.48)";
    window.Squircle.draw(b);
    el.querySelector(".l-mode").textContent = on ? Lang.t("전원", "Power") : Lang.t("미리보기", "Preview");
  }

  function size() {
    var w = Math.min(652, innerWidth), h = Math.max(Math.min(425, innerHeight - 62 - 10), Math.round(innerHeight / 2) - 62);
    el.style.width = w + "px"; el.style.height = h + "px";
    // 판: 스퀴클 22, 왼쪽은 각진 모서리 (화면 끝에서 나옴)
    var svg = el.querySelector("svg.l-shape");
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    svg.innerHTML = '<path d="' + window.Squircle.shapePath(w, h, 22, 0, 0.6) + '"/><rect width="24" height="' + h + '"/>';
  }
  function isOpen() { return el.classList.contains("open"); }
  function open(yes) {
    if (yes === isOpen()) return;
    var bar = document.getElementById("brand");
    clearTimeout(closing);
    if (yes) {
      query = ""; field.value = ""; selected = "files"; setPower(false);
      size(); renderList(); renderPreview();
      el.querySelectorAll(":scope > .sq, .l-preview-frame .sq").forEach(window.Squircle.draw);
      // 글자는 상단바 자리(가운데 31)에서: 판 안의 자리는 위에서 34, 오른쪽으로 9
      el.classList.remove("closing");
      el.style.visibility = "visible";
      brandShift.style.transition = "none";
      brandShift.style.transform = "translate(27px," + (31 - (62 + 34)) + "px)";
      el.offsetWidth;
      brandShift.style.transition = "";
      el.classList.add("open");
      brandShift.style.transform = "";
      if (bar) bar.classList.add("away");
      setTimeout(function () { field.focus(); }, 0);
    } else {
      el.classList.remove("open"); el.classList.add("closing");
      brandShift.style.transform = "translate(0," + (31 - (62 + 34)) + "px)";
      if (bar) bar.classList.remove("away");
      closing = setTimeout(function () { el.classList.remove("closing"); el.style.visibility = "hidden"; }, 190);
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    el = document.createElement("div");
    el.id = "launcher";
    el.innerHTML =
      '<svg class="l-shape" aria-hidden="true"></svg>' +
      '<div class="l-brand" data-ko-title="닫기" data-en-title="Close"><span class="shift"><span class="t">Tint</span><span class="o">OS</span></span></div>' +
      '<div class="l-power sq" data-r="12" data-fill="rgba(255,255,255,.66)" data-stroke="rgba(255,255,255,.48)" data-ko-title="전원" data-en-title="Power"><img src="' + icon("power-grey") + '" alt=""></div>' +
      '<div class="l-mode"></div>' +
      '<div class="l-search sq" data-r="12" data-fill="rgba(255,255,255,.8)" data-stroke="rgba(143,170,216,.62)"><img src="' + icon("search-grey") + '" alt="">' +
        '<input type="text" spellcheck="false" autocomplete="off"></div>' +
      '<div class="l-list"></div>' +
      '<div class="l-preview-frame sq" data-r="16" data-fill="rgba(255,255,255,.66)" data-stroke="rgba(255,255,255,.48)">' +
        '<div class="l-pane l-preview"><div class="l-hero"><div class="l-big sq" data-r="12" data-fill="rgba(255,255,255,.66)" data-stroke="rgba(255,255,255,.75)"></div></div>' +
          '<div class="l-title"></div><div class="l-recent"></div><div class="l-empty"></div>' +
          '<div class="l-open sq" data-r="10" data-fill="#3c56dd" data-stroke="#5a72ff"><span></span><img src="' + icon("arrow-white") + '" alt=""></div></div>' +
        '<div class="l-pane l-powers"><div class="l-phead" data-ko="전원 옵션" data-en="Power options"></div>' + POWER.map(function (p) {
          return '<div class="l-prow sq" data-r="12" data-fill="#f9fbff" data-stroke="#dce3ef"><span><img src="' + icon(p[0]) + '" alt=""><b data-ko="' + p[1] + '" data-en="' + p[2] + '"></b></span></div>';
        }).join("") + "</div></div>";
    document.body.appendChild(el);
    brandShift = el.querySelector(".l-brand .shift");
    list = el.querySelector(".l-list");
    field = el.querySelector(".l-search input");
    el.style.visibility = "hidden";
    function words() {
      field.placeholder = Lang.t("앱이나 기능 검색...", "Search apps and features...");
      el.querySelector(".l-mode").textContent = power ? Lang.t("전원", "Power") : Lang.t("미리보기", "Preview");
    }
    Lang.apply(el); words();
    Lang.on(function () { words(); if (isOpen()) { renderList(); renderPreview(); } });

    var bar = document.getElementById("brand");
    if (bar) bar.addEventListener("click", function () { open(!isOpen()); });
    el.querySelector(".l-brand").addEventListener("click", function () { open(false); });
    el.querySelector(".l-power").addEventListener("click", function () { setPower(!power); });
    el.querySelector(".l-open").addEventListener("click", function () { launch(selected); });
    list.addEventListener("click", function (e) { var r = e.target.closest("[data-key]"); if (r) select(r.dataset.key); });
    list.addEventListener("dblclick", function (e) { var r = e.target.closest("[data-key]"); if (r) launch(r.dataset.key); });
    field.addEventListener("input", function () {
      query = field.value; var keys = shown().map(function (a) { return a[0]; });
      if (keys.length && keys.indexOf(selected) < 0) selected = keys[0];
      renderList(); renderPreview();
    });
    field.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { step(1); e.preventDefault(); }
      else if (e.key === "ArrowUp") { step(-1); e.preventDefault(); }
      else if (e.key === "PageDown") { step(8); e.preventDefault(); }
      else if (e.key === "PageUp") { step(-8); e.preventDefault(); }
      else if (e.key === "Enter" && shown().length) launch(selected);
    });
    // 바깥을 누르거나 Esc: 닫힘
    document.addEventListener("pointerdown", function (e) { if (isOpen() && !el.contains(e.target) && !(bar && bar.contains(e.target))) open(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") open(false); });
    addEventListener("resize", function () { if (isOpen()) size(); });
  });
})();
