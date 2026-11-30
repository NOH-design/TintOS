// 소개 페이지 (NOH의 스케치 #1 ~ #5, 2026-11-30).
// #1 첫 화면: 가운데 TintOS, 아래 ↓ — 스크롤하면 #2.
// #2 기본 화면: 위 TintOS와 가로 줄, 왼쪽 '체험' 판(시작 → #3 언어 고르기 → 바탕화면 데모),
//    오른쪽 판: 탭(문서 · 다운로드 · 화면 · 정보) + 오른쪽 위 한|A, 안은 아이콘 + 줄 목록.
// #4 다운로드: 목록. #5 문서: 위에 < n / N >, 아래 문서 쪽.
// 체험에 들어가면 주소에 #try를 붙여, 브라우저의 뒤로 가기로 이 페이지에 돌아옴.
(function () {
  var base = new URL("../", document.currentScript.src).href;
  var icon = function (n) { return base + "icons/" + n + ".svg"; };
  var img = function (p) { return base + p; };

  var DOCS = [
    { key: "portfolio", ko: "포트폴리오", en: "Portfolio", subKo: "19쪽 · TintOS 디자인 · 구조 · 역할", subEn: "19 pages · design, structure and roles",
      pages: Array.from({ length: 19 }, function (_, i) { return "img/doc/portfolio/p" + (i < 9 ? "0" : "") + (i + 1) + ".webp"; }) },
    { key: "tpe", ko: "TPE 문서", en: "TPE document", subKo: "준비 중", subEn: "Coming soon", pages: null },
  ];
  var SHOTS = [
    ["img/desk-cloud.webp", "클라우드 · 바탕화면", "Cloud · desktop"], ["img/window-cloud.webp", "클라우드 · 파일 관리자", "Cloud · Files"],
    ["img/desk-sand.webp", "샌드 · 바탕화면", "Sand · desktop"], ["img/window-sand.webp", "샌드 · 파일 관리자", "Sand · Files"],
    ["img/desk-midnight.webp", "미드나잇 · 바탕화면", "Midnight · desktop"], ["img/window-midnight.webp", "미드나잇 · 파일 관리자", "Midnight · Files"],
  ];
  var DOWNLOADS = [
    { ko: "TintOS 1.3 Alpha", en: "TintOS 1.3 Alpha", subKo: "ISO · 빌드 283 · 2.9 GB · 준비 중", subEn: "ISO · build 283 · 2.9 GB · coming soon", icon: "download-grey", href: null },
    { ko: "포트폴리오 PDF", en: "Portfolio PDF", subKo: "19쪽 · 15.7 MB", subEn: "19 pages · 15.7 MB", icon: "file-grey", href: "pdf/tintos-portfolio.pdf" },
  ];
  var INFO = [
    ["버전", "Version", "TintOS 1.3 Alpha · 빌드 284", "TintOS 1.3 Alpha · build 284"],
    ["바탕", "Base", "Arch Linux", "Arch Linux"],
    ["만든 것", "Built", "컴포지터 · 셸 · 기본 앱", "Compositor, shell and built-in apps"],
    ["테마", "Themes", "클라우드 · 샌드 · 미드나잇", "Cloud, Sand, Midnight"],
    ["제작 기간", "Made in", "35일", "35 days"],
    ["디자인", "Design", "NOH", "NOH"],
  ];

  var tab = "docs", view = null;   // view: {kind:'doc'|'shots', key, page}

  function row(iconName, ko, en, subKo, subEn, attrs, off) {
    return '<div class="h-row sq' + (off ? " off" : "") + '" data-r="14" data-fill="transparent" ' + (attrs || "") + '>' +
      '<span class="h-ico sq" data-r="12" data-fill="rgba(223,232,250,.6)"><img src="' + icon(iconName) + '" alt=""></span>' +
      '<span class="h-txt"><b data-ko="' + ko + '" data-en="' + en + '"></b><small data-ko="' + subKo + '" data-en="' + subEn + '"></small></span>' +
      (off ? "" : '<img class="h-go" src="' + icon("arrow-grey") + '" alt="">') + "</div>";
  }
  function pager(n, total, labelKo, labelEn) {
    return '<div class="h-view-top"><button type="button" class="h-back" data-ko="‹ ' + labelKo + '" data-en="‹ ' + labelEn + '"></button>' +
      '<div class="h-pager"><button type="button" class="h-prev" aria-label="이전">‹</button>' +
      '<input class="h-page" type="text" inputmode="numeric" value="' + n + '" aria-label="쪽"><span>/ ' + total + '</span>' +
      '<button type="button" class="h-next" aria-label="다음">›</button></div><span class="h-spacer"></span></div>';
  }
  function body() {
    if (view && view.kind === "doc") {
      var d = DOCS.filter(function (x) { return x.key === view.key; })[0];
      return pager(view.page, d.pages.length, d.ko, d.en) +
        '<div class="h-doc"><img src="' + img(d.pages[view.page - 1]) + '" alt=""></div>';
    }
    if (view && view.kind === "shots") {
      var s = SHOTS[view.page - 1];
      return pager(view.page, SHOTS.length, "화면", "Screens") +
        '<div class="h-shot"><img src="' + img(s[0]) + '" alt=""><div class="h-cap" data-ko="' + s[1] + '" data-en="' + s[2] + '"></div></div>';
    }
    if (tab === "docs") return '<div class="h-list">' + DOCS.map(function (d) {
      return row("file-grey", d.ko, d.en, d.subKo, d.subEn, 'data-doc="' + d.key + '"', !d.pages);
    }).join("") + "</div>";
    if (tab === "downloads") return '<div class="h-list">' + DOWNLOADS.map(function (d) {
      return row(d.icon, d.ko, d.en, d.subKo, d.subEn, d.href ? 'data-href="' + d.href + '"' : "", !d.href);
    }).join("") + "</div>";
    if (tab === "shots") return '<div class="h-grid">' + SHOTS.map(function (s, i) {
      return '<button type="button" class="h-thumb" data-shot="' + (i + 1) + '"><img src="' + img(s[0]) + '" alt="" loading="lazy"><span data-ko="' + s[1] + '" data-en="' + s[2] + '"></span></button>';
    }).join("") + "</div>";
    return '<dl class="h-info">' + INFO.map(function (r) {
      return '<div><dt data-ko="' + r[0] + '" data-en="' + r[1] + '"></dt><dd data-ko="' + r[2] + '" data-en="' + r[3] + '"></dd></div>';
    }).join("") + '<div><dt>GitHub</dt><dd><a href="https://github.com/NOH-design/TintOS" target="_blank" rel="noopener">NOH-design/TintOS</a></dd></div></dl>';
  }

  var home = document.createElement("div");
  home.id = "home";
  home.innerHTML =
    '<div class="g-sea h-sea" aria-hidden="true"><i class="s1"></i><i class="s2"></i><i class="s3"></i><i class="s4"></i></div>' +
    // #1
    // TintOS 글자 하나: 처음엔 화면 가운데, 스크롤하면 위 6분의 1 칸의 가운데로 올라가며 작아짐 (place())
    '<div class="g-brand h-fly" aria-hidden="true"><span class="t">Tint</span><span class="o">OS</span></div>' +
    '<section class="h-hero"><h1 class="h-sr">TintOS</h1>' +
      '<button type="button" class="h-down" data-ko-title="아래로" data-en-title="Scroll down"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v15M6 13l6 6 6-6"/></svg></button></section>' +
    // #2
    '<section class="h-main">' +
      '<div class="h-cols">' +
        '<div class="h-try sq" data-r="28" data-fill="#F9FBFF" data-stroke="#DCE3EF">' +
          '<div class="h-try-in"><div class="h-try-head"><div class="h-try-title" data-ko="웹에서 써 보기" data-en="Try it in your browser"></div>' +
          '<div class="h-try-sub" data-ko="바탕화면 · 시작메뉴 · 앱 11개" data-en="Desktop · Start menu · 11 apps"></div></div>' +
          '<button type="button" class="g-start h-start sq" data-r="14" data-fill="#AEB9F5" data-stroke="rgba(60,86,221,.22)"><span data-ko="시작" data-en="Start"></span></button></div></div>' +
        '<div class="h-side">' +
          '<div class="h-lang sq" data-r="10" data-fill="#F9FBFF" data-stroke="#DCE3EF" role="radiogroup" aria-label="Language">' +
            '<button type="button" data-lang="ko">한</button><button type="button" data-lang="en">A</button></div>' +
          '<div class="h-panel sq" data-r="28" data-fill="#F9FBFF" data-stroke="#DCE3EF">' +
            '<nav class="h-tabs">' + [["docs", "문서", "Documents"], ["downloads", "다운로드", "Downloads"], ["shots", "화면", "Screens"], ["info", "정보", "About"]].map(function (t) {
              return '<button type="button" data-tab="' + t[0] + '" data-ko="' + t[1] + '" data-en="' + t[2] + '"></button>'; }).join("") + "</nav>" +
            '<div class="h-body"></div></div></div></div></section>';

  function paint() {
    var b = home.querySelector(".h-body");
    b.innerHTML = body();
    home.querySelectorAll(".h-tabs button").forEach(function (t) { t.classList.toggle("on", t.dataset.tab === tab); });
    home.querySelectorAll(".h-lang button").forEach(function (t) { t.setAttribute("aria-checked", t.dataset.lang === Lang.get()); });
    Lang.apply(home);
    b.querySelectorAll(".sq").forEach(function (e) { if (window.Squircle) window.Squircle.draw(e); });
  }
  function go(n) {
    var total = view.kind === "doc" ? DOCS.filter(function (x) { return x.key === view.key; })[0].pages.length : SHOTS.length;
    n = Math.max(1, Math.min(total, n | 0 || 1));
    if (n !== view.page) { view.page = n; paint(); }
    else home.querySelector(".h-page").value = n;
  }

  // 체험: #3(언어 고르기)을 띄우고, 거기서 시작하기를 누르면 이 페이지를 닫음
  function startTry() {
    try { history.pushState({ try: 1 }, "", "#try"); } catch (e) {}
    if (window.Gate) Gate.open(function () { home.classList.add("gone"); });
  }
  function backHome() {
    home.classList.remove("gone");
    if (window.Gate) Gate.close();
  }

  // 스크롤에 따라 TintOS 글자 자리 · 크기, ↓ 흐려짐. 하얀 판이 위 6분의 1 아래까지 올라오면 끝(p = 1).
  var fly, down, raf = 0;
  function place() {
    raf = 0;
    var vh = home.clientHeight, end = vh * 5 / 6, p = Math.max(0, Math.min(1, home.scrollTop / end));
    var e = p * p * (3 - 2 * p);          // 부드럽게 (시작과 끝에서 천천히)
    var y = vh / 2 + (vh / 12 - vh / 2) * e, s = 1 + (0.42 - 1) * e;
    fly.style.transform = "translate(-50%, -50%) translateY(" + y.toFixed(1) + "px) scale(" + s.toFixed(4) + ")";
    down.style.opacity = Math.max(0, 1 - p * 4).toFixed(3);
    down.style.pointerEvents = p > .2 ? "none" : "";
  }
  function onScroll() { if (!raf) raf = requestAnimationFrame(place); }

  document.addEventListener("DOMContentLoaded", function () {
    document.body.appendChild(home);
    paint();
    fly = home.querySelector(".h-fly"); down = home.querySelector(".h-down");
    home.addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    place();
    down.addEventListener("click", function () { home.scrollTo({ top: home.clientHeight * 5 / 6, behavior: "smooth" }); });
    home.querySelector(".h-start").addEventListener("click", startTry);
    home.querySelector(".h-tabs").addEventListener("click", function (e) {
      var t = e.target.closest("button[data-tab]");
      if (t) { tab = t.dataset.tab; view = null; paint(); }
    });
    home.querySelector(".h-lang").addEventListener("click", function (e) {
      var t = e.target.closest("button[data-lang]");
      if (t) Lang.set(t.dataset.lang);
    });
    home.querySelector(".h-body").addEventListener("click", function (e) {
      var r;
      if ((r = e.target.closest(".h-row[data-doc]:not(.off)"))) { view = { kind: "doc", key: r.dataset.doc, page: 1 }; paint(); return; }
      if ((r = e.target.closest(".h-row[data-href]"))) { var a = document.createElement("a"); a.href = r.dataset.href; a.download = ""; document.body.appendChild(a); a.click(); a.remove(); return; }
      if ((r = e.target.closest(".h-thumb"))) { view = { kind: "shots", page: +r.dataset.shot }; paint(); return; }
      if (e.target.closest(".h-back")) { view = null; paint(); return; }
      if (e.target.closest(".h-prev")) { go(view.page - 1); return; }
      if (e.target.closest(".h-next")) { go(view.page + 1); return; }
    });
    home.querySelector(".h-body").addEventListener("change", function (e) { if (e.target.matches(".h-page")) go(+e.target.value); });
    home.addEventListener("keydown", function (e) {
      if (!view || e.target.matches("input")) return;
      if (e.key === "ArrowLeft") { go(view.page - 1); e.preventDefault(); }
      if (e.key === "ArrowRight") { go(view.page + 1); e.preventDefault(); }
    });
    Lang.on(function () { paint(); });
    addEventListener("popstate", function () { if (location.hash !== "#try") backHome(); });
    // 주소가 #try면 바로 체험(새로 고침했을 때)
    if (location.hash === "#try" && window.Gate) Gate.open(function () { home.classList.add("gone"); });
  });
})();
