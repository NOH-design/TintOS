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
    { key: "portfolio", ko: "포트폴리오", en: "Portfolio", subKo: "19쪽 · TintOS 디자인 · 구조 · 역할", subEn: "19 pages · design, structure and roles", date: "2026.11.30",
      pages: Array.from({ length: 19 }, function (_, i) { return "img/doc/portfolio/p" + (i < 9 ? "0" : "") + (i + 1) + ".webp"; }) },
    { key: "tpe", ko: "TPE 문서", en: "TPE document", subKo: "10쪽 · TMS 모션 · TPE 예측 · 측정", subEn: "10 pages · TMS motion, TPE prediction and measurements", date: "2026.12.01",
      pages: Array.from({ length: 10 }, function (_, i) { return "img/doc/tpe/p" + (i < 9 ? "0" : "") + (i + 1) + ".webp"; }) },
  ];
  // 화면 탭: 위 줄 바탕화면 셋, 아래 줄 파일 관리자 셋 (클라우드 · 샌드 · 미드나잇 순)
  var SHOTS = [
    ["img/desk-cloud.webp", "클라우드 · 바탕화면", "Cloud · desktop"], ["img/desk-sand.webp", "샌드 · 바탕화면", "Sand · desktop"],
    ["img/desk-midnight.webp", "미드나잇 · 바탕화면", "Midnight · desktop"], ["img/window-cloud.webp", "클라우드 · 파일 관리자", "Cloud · Files"],
    ["img/window-sand.webp", "샌드 · 파일 관리자", "Sand · Files"], ["img/window-midnight.webp", "미드나잇 · 파일 관리자", "Midnight · Files"],
  ];
  var DOWNLOADS = [
    { ko: "TintOS 1.3 Alpha", en: "TintOS 1.3 Alpha", subKo: "ISO · 빌드 283 · 2.9 GB · 준비 중", subEn: "ISO · build 283 · 2.9 GB · coming soon", icon: "download-grey", date: null, href: null },
    { ko: "포트폴리오 PDF", en: "Portfolio PDF", subKo: "19쪽 · 15.7 MB", subEn: "19 pages · 15.7 MB", icon: "file-grey", date: "2026.11.30", href: "pdf/tintos-portfolio.pdf" },
  ];
  // 정보 탭 (2026-11-30 NOH): 1. 의견 보내기 2. 마지막 업데이트 3. 저작권 4. 출처 5. 개인정보.
  // 전에 있던 버전 · 바탕 · 만든 것 · 테마 · 제작 기간 · 디자인은 다른 문서로 옮길 것 — docs/HANDOFF.md
  var GH = "https://github.com/NOH-design/TintOS";
  var INFO = [
    { ko: "의견 보내기", en: "Feedback", lines: [
      { ko: "GitHub Issues에 남겨 주세요", en: "Leave it in GitHub Issues", href: GH + "/issues" },
      { ko: "저장소 · NOH-design/TintOS", en: "Repository · NOH-design/TintOS", href: GH } ] },
    { ko: "마지막 업데이트", en: "Last updated", lines: [
      { ko: "2026.11.30", en: "2026.11.30" } ] },
    { ko: "저작권", en: "Copyright", lines: [
      { ko: "© 2026 NOH", en: "© 2026 NOH" },
      { ko: "TintOS의 화면과 디자인은 NOH에게 권리가 있습니다", en: "The TintOS screens and design belong to NOH" } ] },
    { ko: "출처", en: "Credits", lines: [
      { ko: "글꼴 · IBM Plex Sans KR · Space Grotesk · IBM Plex Mono (SIL OFL)", en: "Fonts · IBM Plex Sans KR, Space Grotesk, IBM Plex Mono (SIL OFL)" },
      { ko: "포트폴리오 4쪽 dwm 화면 · Anselm Garbe · 퍼블릭 도메인 · Wikimedia Commons", en: "dwm screenshot on portfolio page 4 · Anselm Garbe · public domain · Wikimedia Commons" },
      { ko: "날씨 위젯의 날씨 정보 · Open-Meteo", en: "Weather data in the weather widget · Open-Meteo" } ] },
    { ko: "개인정보", en: "Privacy", lines: [
      { ko: "쿠키와 방문 추적을 쓰지 않습니다", en: "No cookies and no visitor tracking" },
      { ko: "고른 언어 · 테마 · 날씨 도시 · 메모 · 할 일 · 계산기 기록은 이 브라우저에만 저장됩니다", en: "Your language, theme, weather city, notes, to-dos and calculator history stay in this browser" },
      { ko: "글꼴은 Google Fonts에서 받아 옵니다", en: "Fonts are loaded from Google Fonts" },
      { ko: "날씨 위젯은 고른 도시의 날씨를 Open-Meteo에서 받아 옵니다", en: "The weather widget gets the chosen city's weather from Open-Meteo" } ] },
  ];


  var tab = "docs", view = null;   // view: {kind:'doc'|'shots', key, page}

  // 준비 중인 것은 늘 맨 위로
  function soonFirst(list, isOff) { return list.filter(isOff).concat(list.filter(function (x) { return !isOff(x); })); }
  function row(iconName, ko, en, subKo, subEn, attrs, off, date) {
    return '<div class="h-row sq' + (off ? " off" : "") + '" data-r="14" data-fill="transparent" ' + (attrs || "") + '>' +
      '<span class="h-ico sq" data-r="12" data-fill="rgba(223,232,250,.6)"><img src="' + icon(iconName) + '" alt=""></span>' +
      '<span class="h-txt"><b data-ko="' + ko + '" data-en="' + en + '"></b><small data-ko="' + subKo + '" data-en="' + subEn + '"></small></span>' +
      '<span class="h-date"' + (date ? ">" + date : ' data-ko="미정" data-en="TBD">') + "</span></div>";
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
    if (tab === "docs") return '<div class="h-list">' + soonFirst(DOCS, function (d) { return !d.pages; }).map(function (d) {
      return row("file-grey", d.ko, d.en, d.subKo, d.subEn, 'data-doc="' + d.key + '"', !d.pages, d.date);
    }).join("") + "</div>";
    if (tab === "downloads") return '<div class="h-list">' + soonFirst(DOWNLOADS, function (d) { return !d.href; }).map(function (d) {
      return row(d.icon, d.ko, d.en, d.subKo, d.subEn, d.href ? 'data-href="' + d.href + '"' : "", !d.href, d.date);
    }).join("") + "</div>";
    if (tab === "shots") return '<div class="h-grid">' + SHOTS.map(function (s, i) {
      return '<button type="button" class="h-thumb" data-shot="' + (i + 1) + '"><img src="' + img(s[0]) + '" alt="" loading="lazy"><span data-ko="' + s[1] + '" data-en="' + s[2] + '"></span></button>';
    }).join("") + "</div>";
    return '<div class="h-info">' + INFO.map(function (s, i) {
      return '<section><h3><span>' + (i + 1) + '.</span><b data-ko="' + s.ko + '" data-en="' + s.en + '"></b></h3><ul>' + s.lines.map(function (l) {
        return '<li>' + (l.href ? '<a href="' + l.href + '" target="_blank" rel="noopener" data-ko="' + l.ko + '" data-en="' + l.en + '"></a>'
          : '<span data-ko="' + l.ko + '" data-en="' + l.en + '"></span>') + "</li>";
      }).join("") + "</ul></section>";
    }).join("") + "</div>";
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
        '<div class="h-try sq" data-r="28" data-fill="transparent" data-stroke="#C9D3E4" data-bw="0.5">' +
          '<div class="h-try-in"><div class="h-try-head"><div class="h-try-title" data-ko="웹에서 써 보기" data-en="Try it in your browser"></div>' +
          '<div class="h-try-sub" data-ko="바탕화면 · 시작메뉴 · 앱 11개" data-en="Desktop · Start menu · 11 apps"></div></div>' +
          '<button type="button" class="g-start h-start sq" data-r="14" data-fill="#AEB9F5" data-stroke="rgba(60,86,221,.22)"><span data-ko="시작" data-en="Start"></span></button></div></div>' +
        '<div class="h-side">' +
          '<div class="h-lang sq" data-r="12" data-fill="#EEF3FC" data-stroke="#E3E9F4" role="radiogroup" aria-label="Language"><i class="h-knob" aria-hidden="true"></i>' +
            '<button type="button" data-lang="ko">한</button><button type="button" data-lang="en">A</button></div>' +
          '<div class="h-panel">' +
            '<nav class="h-tabs" data-look="1">' + [["docs", "문서", "Documents"], ["downloads", "다운로드", "Downloads"], ["shots", "화면", "Screens"], ["info", "정보", "About"]].map(function (t) {
              return '<button type="button" data-tab="' + t[0] + '" data-ko="' + t[1] + '" data-en="' + t[2] + '"></button>'; }).join("") + "</nav>" +
            '<div class="h-body"></div></div></div></div></section>';

  function paint() {
    var b = home.querySelector(".h-body");
    b.innerHTML = body();
    home.querySelectorAll(".h-tabs button").forEach(function (t) { t.classList.toggle("on", t.dataset.tab === tab); });
    home.querySelectorAll(".h-lang button").forEach(function (t) { t.setAttribute("aria-checked", t.dataset.lang === Lang.get()); });
    home.querySelector(".h-lang").dataset.at = Lang.get();
    Lang.apply(home);
    b.querySelectorAll(".sq").forEach(function (e) { if (window.Squircle) window.Squircle.draw(e); });
  }
  // 쪽 넘기기 (이름이 아래 스크롤 함수 go와 같아 덮여서 ‹ › 가 쪽을 넘기지 못했음 — 2026-11-30 이름을 바꿈)
  function turn(n) {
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
  function onScroll() { if (!raf) raf = requestAnimationFrame(place); if (!anim) settleLater(); }

  // ── #1 ↔ #2 넘어가는 움직임 (넓은 화면): 브라우저 기본 스냅 대신 TintOS 모션 값으로 ──
  // 아래로(하얀 판이 올라옴): 열기 곡선 cubic-bezier(0, 0, .2, 1) 340 ms
  // 위로(하얀 판이 내려감): 기본 곡선 cubic-bezier(.2, 0, 0, 1) 340 ms
  // 휠 · 키 · 터치 · ↓ 단추 한 번에 끝까지 넘어감. 스크롤 막대를 끌다 놓으면 가까운 쪽으로 맞춰 들어감.
  // 판 안에서 스크롤되는 곳(문서 · 목록 등)은 그 안이 먼저. "움직임 줄이기"면 움직임 없이 바로.
  var anim = 0, lockUntil = 0, settleT = 0;
  function wide() { return innerWidth > 900; }
  function endY() { return home.clientHeight * 5 / 6; }
  function bezier(x1, y1, x2, y2) {
    return function (x) {
      var t = x, i, a, b;
      for (i = 0; i < 8; i++) {   // x(t) = x 를 뉴턴법으로
        a = 3 * x1 * (1 - t) * (1 - t) * t + 3 * x2 * (1 - t) * t * t + t * t * t - x;
        b = 3 * x1 * (1 - t) * (1 - 3 * t) + 3 * x2 * t * (2 - 3 * t) + 3 * t * t;
        if (Math.abs(a) < 1e-5 || !b) break;
        t = Math.min(1, Math.max(0, t - a / b));
      }
      return 3 * y1 * (1 - t) * (1 - t) * t + 3 * y2 * (1 - t) * t * t + t * t * t;
    };
  }
  var ENTER = bezier(0, 0, .2, 1), STANDARD = bezier(.2, 0, 0, 1);
  var still = matchMedia("(prefers-reduced-motion: reduce)");
  function go(toEnd) {
    var from = home.scrollTop, to = toEnd ? endY() : 0;
    cancelAnimationFrame(anim); anim = 0;
    if (Math.abs(to - from) < 1) return;
    if (still.matches) { home.scrollTop = to; return; }
    var ease = toEnd ? ENTER : STANDARD, start = performance.now(), dur = 340;
    lockUntil = start + dur + 250;
    (function step(now) {
      var k = Math.min(1, (now - start) / dur);
      home.scrollTop = from + (to - from) * ease(k);
      anim = k < 1 ? requestAnimationFrame(step) : 0;
    })(start);
  }
  // 스크롤 막대를 끌다 멈추면(150 ms 조용하면) 가까운 쪽으로
  function settleLater() {
    clearTimeout(settleT);
    if (!wide()) return;
    settleT = setTimeout(function () {
      var y = home.scrollTop, e = endY();
      if (y > 1 && y < e - 1) go(y > e / 2);
    }, 150);
  }
  // 그 방향으로 더 스크롤할 수 있는 안쪽 칸이 있으면 그 칸이 먼저
  function innerScrolls(target, dy) {
    for (var el = target; el && el !== home; el = el.parentElement) {
      var st = getComputedStyle(el), can = /(auto|scroll)/.test(st.overflowY) && el.scrollHeight > el.clientHeight + 1;
      if (can && (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0)) return true;
    }
    return false;
  }
  function onWheel(e) {
    if (!wide() || e.ctrlKey) return;
    var y = home.scrollTop, e2 = endY(), dy = e.deltaY;
    if (Math.abs(dy) < 2) return;
    var atEnd = y >= e2 - 1;
    if (atEnd && (dy > 0 || innerScrolls(e.target, dy))) return;   // 판에 들어온 뒤: 판 안 스크롤
    e.preventDefault();
    if (performance.now() < lockUntil) return;
    go(dy > 0);
  }
  function onKey(e) {
    if (!wide() || (e.target.closest && e.target.closest("input, textarea")) || home.classList.contains("gone")) return;
    var down = e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !e.shiftKey);
    var up = e.key === "ArrowUp" || e.key === "PageUp" || (e.key === " " && e.shiftKey);
    if (!down && !up) return;
    var atEnd = home.scrollTop >= endY() - 1;
    if ((down && atEnd) || (up && home.scrollTop <= 1)) return;
    if (up && atEnd && e.key === "ArrowUp" && innerScrolls(document.activeElement, -1)) return;
    e.preventDefault(); go(down);
  }
  var touchY = null;

  document.addEventListener("DOMContentLoaded", function () {
    document.body.appendChild(home);
    paint();
    fly = home.querySelector(".h-fly"); down = home.querySelector(".h-down");
    home.addEventListener("scroll", onScroll, { passive: true });
    home.addEventListener("wheel", onWheel, { passive: false });
    addEventListener("keydown", onKey);
    home.addEventListener("touchstart", function (e) { touchY = e.touches[0].clientY; }, { passive: true });
    home.addEventListener("touchmove", function (e) {
      if (!wide() || touchY === null) return;
      var dy = touchY - e.touches[0].clientY, atEnd = home.scrollTop >= endY() - 1;
      if (atEnd && (dy > 0 || innerScrolls(e.target, dy))) return;
      e.preventDefault();
      if (Math.abs(dy) > 30 && performance.now() >= lockUntil) { go(dy > 0); touchY = null; }
    }, { passive: false });
    addEventListener("resize", onScroll);
    place();
    down.addEventListener("click", function () { go(true); });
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
      if (e.target.closest(".h-prev")) { turn(view.page - 1); return; }
      if (e.target.closest(".h-next")) { turn(view.page + 1); return; }
    });
    home.querySelector(".h-body").addEventListener("change", function (e) { if (e.target.matches(".h-page")) turn(+e.target.value); });
    home.addEventListener("keydown", function (e) {
      if (!view || e.target.matches("input")) return;
      if (e.key === "ArrowLeft") { turn(view.page - 1); e.preventDefault(); }
      if (e.key === "ArrowRight") { turn(view.page + 1); e.preventDefault(); }
    });
    Lang.on(function () { paint(); });
    addEventListener("popstate", function () { if (location.hash !== "#try") backHome(); });
    // 주소가 #try면 바로 체험(새로 고침했을 때)
    if (location.hash === "#try" && window.Gate) Gate.open(function () { home.classList.add("gone"); });
  });
})();
