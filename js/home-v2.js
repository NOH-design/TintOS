// 소개 페이지 — 다른 버전 v2 (2026-11-30 ~ 12-01, NOH "일단 다른 버전으로 만들어", "일단 만들어봐 내가 할 거 빼고").
// 다른 OS 사이트 7곳(elementary · Pop!_OS · Zorin · KDE · macOS · Vanilla · GNOME)의 공통 뼈대를 따름:
//   ① 위쪽 메뉴 줄 ② 첫 화면 ③ 기능 섹션 ④ 받기 · 문서 ⑤ 맨 아래(링크 · 저작권 · 출처) — 아래로 긴 한 페이지.
// NOH가 정할 것(TintOS를 설명하는 한 문장, 첫 화면의 큰 화면 그림, 기능 섹션 3 ~ 6개)은 넣지 않음.
// 글은 v1(js/home.js)에 이미 있던 것만 씀. v1의 탭 · 하얀 판 · 한 번에 넘어가는 스크롤은 이 판에 없음(보통 스크롤).
// 메뉴나 ↓를 누르면 그 섹션까지 TintOS 모션 값으로 움직임(내려갈 때 열기 곡선, 올라갈 때 기본 곡선, 340 ms).
// 문서 · 화면은 누르면 보기 창(가운데 판)에서 ‹ n / N ›.
// 웹에서 써 보기에 들어가면 주소에 #try를 붙여, 브라우저의 뒤로 가기로 이 페이지에 돌아옴(v1과 같음).
(function () {
  var base = new URL("../", document.currentScript.src).href;
  var icon = function (n) { return base + "icons/" + n + ".svg"; };
  var img = function (p) { return base + p; };

  var DOCS = [
    // 가이드라인 (2026-12-04, docs/TINTOS_GUIDELINE.md b210531 → guideline.html 읽기 쪽): 쪽 그림이 아닌 글 쪽이라 링크로 엶
    { key: "guideline", ko: "TintOS 가이드라인", en: "TintOS guideline", subKo: "디자인 언어 · 컴포넌트 · 화면 동작 · 글쓰기 · 접근성 · 시스템 규칙", subEn: "Design language, components, screens, writing, accessibility and system rules (Korean)", date: "2026.12.04", href: "guideline.html" },
    // 가이드라인 문서 (docs/design/TintOS-가이드라인.pdf): 1–6장과 금지 목록을 근거 없이 줄인 보여 주는 판(A4 18쪽), 쪽 그림으로 넘겨 봄
    { key: "guideline-book", ko: "가이드라인 문서", en: "Guideline document", subKo: "18쪽 · 디자인 언어 · 컴포넌트 · 화면 · 글쓰기 · 접근성", subEn: "18 pages · design language, components, screens, writing, accessibility (Korean)", date: "2026.12.04",
      pages: Array.from({ length: 18 }, function (_, i) { return "img/doc/guideline/p" + (i < 9 ? "0" : "") + (i + 1) + ".webp"; }) },
    { key: "portfolio", ko: "포트폴리오", en: "Portfolio", subKo: "19쪽 · TintOS 디자인 · 구조 · 역할", subEn: "19 pages · design, structure and roles", date: "2026.11.30",
      pages: Array.from({ length: 19 }, function (_, i) { return "img/doc/portfolio/p" + (i < 9 ? "0" : "") + (i + 1) + ".webp"; }) },
    { key: "tpe", ko: "TPE 문서", en: "TPE document", subKo: "10쪽 · TMS 모션 · TPE 예측 · 측정", subEn: "10 pages · TMS motion, TPE prediction and measurements", date: "2026.12.01",
      pages: Array.from({ length: 10 }, function (_, i) { return "img/doc/tpe/p" + (i < 9 ? "0" : "") + (i + 1) + ".webp"; }) },
  ];
  // 화면: 위 줄 바탕화면 셋, 아래 줄 파일 관리자 셋 (클라우드 · 샌드 · 미드나잇 순)
  var SHOTS = [
    ["img/desk-cloud.webp", "클라우드 · 바탕화면", "Cloud · desktop"], ["img/desk-sand.webp", "샌드 · 바탕화면", "Sand · desktop"],
    ["img/desk-midnight.webp", "미드나잇 · 바탕화면", "Midnight · desktop"], ["img/window-cloud.webp", "클라우드 · 파일 관리자", "Cloud · Files"],
    ["img/window-sand.webp", "샌드 · 파일 관리자", "Sand · Files"], ["img/window-midnight.webp", "미드나잇 · 파일 관리자", "Midnight · Files"],
  ];
  var DOWNLOADS = [
    // 빌드 323 (2026-12-04 NOH "이제 이걸 올려 웹페이지에"): GitHub 릴리스 b323 (알파 — 설치 시험 · 실기기 확인 전)
    { ko: "TintOS 1.3 Alpha · ISO", en: "TintOS 1.3 Alpha · ISO", subKo: "빌드 323 · 1.81 GiB · 알파 · 새로 설치", subEn: "Build 323 · 1.81 GiB · alpha · fresh install", icon: "download-grey", date: "2026.12.03",
      href: "https://github.com/NOH-design/TintOS/releases/download/b323/tintos-1.3-alpha1-b323-x86_64.iso" },
    { ko: "USB 업데이트 · 빌드 323", en: "USB update · build 323", subKo: "이미 설치한 기기용 · .tintos와 tint-update · 확인값", subEn: "For installed machines · .tintos, tint-update and checksums", icon: "download-grey", date: "2026.12.03",
      href: "https://github.com/NOH-design/TintOS/releases/tag/b323", ext: true },
    { ko: "포트폴리오 PDF", en: "Portfolio PDF", subKo: "19쪽 · 15.7 MB", subEn: "19 pages · 15.7 MB", icon: "file-grey", date: "2026.11.30", href: "pdf/tintos-portfolio.pdf" },
  ];
  // 정보 (2026-11-30 NOH): 1. 의견 보내기 2. 마지막 업데이트 3. 저작권 4. 출처 5. 개인정보 — v2에서는 맨 아래 줄에 칸으로.
  var GH = "https://github.com/NOH-design/TintOS";
  var INFO = [
    { ko: "의견 보내기", en: "Feedback", lines: [
      { ko: "GitHub Issues에 남겨 주세요", en: "Leave it in GitHub Issues", href: GH + "/issues" },
      { ko: "저장소 · NOH-design/TintOS", en: "Repository · NOH-design/TintOS", href: GH } ] },
    { ko: "마지막 업데이트", en: "Last updated", lines: [
      { ko: "2026.12.03", en: "2026.12.03" } ] },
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
  // 메뉴 순서 (NOH가 고른 구성: 화면 · 문서 · 다운로드 · 정보)
  var MENU = [["shots", "화면", "Screens"], ["docs", "문서", "Documents"], ["downloads", "다운로드", "Downloads"], ["info", "정보", "About"]];

  // 준비 중인 것은 늘 맨 위로
  function soonFirst(list, isOff) { return list.filter(isOff).concat(list.filter(function (x) { return !isOff(x); })); }
  // tag: 받는 줄은 <a download>(진짜 링크), 여는 줄은 role=button, 준비 중은 그냥 칸
  function row(iconName, ko, en, subKo, subEn, attrs, off, date, tag) {
    tag = tag || "div";
    return "<" + tag + ' class="h-row sq' + (off ? " off" : "") + '" data-r="14" data-fill="transparent" ' + (attrs || "") + '>' +
      '<span class="h-ico sq" data-r="12" data-fill="rgba(223,232,250,.6)"><img src="' + icon(iconName) + '" alt=""></span>' +
      '<span class="h-txt"><b data-ko="' + ko + '" data-en="' + en + '"></b><small data-ko="' + subKo + '" data-en="' + subEn + '"></small></span>' +
      '<span class="h-date"' + (date ? ">" + date : ' data-ko="미정" data-en="TBD">') + "</span></" + tag + ">";
  }
  function head(id, ko, en) {
    return '<h2 class="v-h2" id="v-h-' + id + '" data-ko="' + ko + '" data-en="' + en + '"></h2>';
  }

  var GH_SVG = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>';

  var home = document.createElement("div");
  home.id = "home";
  home.className = "v2";
  home.innerHTML =
    '<div class="g-sea h-sea" aria-hidden="true"><i class="s1"></i><i class="s2"></i><i class="s3"></i><i class="s4"></i></div>' +
    // ① 메뉴 줄
    '<header class="h-bar"><div class="h-bar-in">' +
      '<a class="g-brand h-logo" href="#top" aria-label="TintOS"><span class="t">Tint</span><span class="o">OS</span></a>' +
      '<nav class="h-menu">' + MENU.map(function (t) {
        return '<button type="button" data-to="' + t[0] + '" data-ko="' + t[1] + '" data-en="' + t[2] + '"></button>'; }).join("") + "</nav>" +
      '<span class="h-bar-gap"></span>' +
      '<div class="h-lang sq" data-r="12" data-fill="#EEF3FC" data-stroke="#E3E9F4" role="radiogroup" aria-label="Language"><i class="h-knob" aria-hidden="true"></i>' +
        '<button type="button" role="radio" data-lang="ko" aria-label="한국어">한</button><button type="button" role="radio" data-lang="en" aria-label="English">A</button></div>' +
      '<a class="h-gh" href="' + GH + '" target="_blank" rel="noopener" aria-label="GitHub" title="GitHub">' + GH_SVG + '</a>' +
      '<button type="button" class="h-cta sq" data-r="12" data-fill="#3C56DD" data-try="1"><span data-ko="웹에서 써 보기" data-en="Try it in your browser"></span></button>' +
    "</div></header>" +
    // ② 첫 화면: 이름 + 버튼 둘 (무엇인지 한 문장 · 큰 화면 그림은 NOH가 정함 — 넣지 않음)
    '<section class="v-hero" id="top">' +
      '<h1 class="g-brand v-name"><span class="t">Tint</span><span class="o">OS</span></h1>' +
      '<div class="v-actions">' +
        '<button type="button" class="v-btn v-btn-fill sq" data-r="14" data-fill="#3C56DD" data-try="1"><span data-ko="웹에서 써 보기" data-en="Try it in your browser"></span></button>' +
        '<button type="button" class="v-btn v-btn-soft sq" data-r="14" data-fill="#EEF3FC" data-stroke="#D5DEEE" data-to="downloads"><span data-ko="다운로드" data-en="Downloads"></span></button>' +
      "</div>" +
      '<button type="button" class="h-down" data-to="web" data-ko-title="아래로" data-en-title="Scroll down"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v15M6 13l6 6 6-6"/></svg></button>' +
    "</section>" +
    '<div class="v-page"><main>' +
      // 웹에서 써 보기 (v1 왼쪽 칸의 글 그대로)
      '<section class="v-sec v-try" id="web"><div class="v-in">' +
        '<div class="v-try-card sq" data-r="28" data-fill="#F4F7FD" data-stroke="#DCE4F2">' +
          '<div class="v-try-txt"><h2 class="v-h2" data-ko="웹에서 써 보기" data-en="Try it in your browser"></h2>' +
          '<p class="v-sub" data-ko="바탕화면 · 앱 메뉴 · 앱 11개" data-en="Desktop · App menu · 11 apps"></p></div>' +
          '<button type="button" class="v-btn v-btn-fill sq" data-r="14" data-fill="#3C56DD" data-try="1"><span data-ko="시작" data-en="Start"></span></button>' +
        "</div></div></section>" +
      // 화면
      '<section class="v-sec" id="shots"><div class="v-in">' + head("shots", "화면", "Screens") +
        '<div class="v-grid">' + SHOTS.map(function (s, i) {
          return '<button type="button" class="h-thumb" data-shot="' + (i + 1) + '"><img src="' + img(s[0]) + '" alt="" loading="lazy"><span data-ko="' + s[1] + '" data-en="' + s[2] + '"></span></button>';
        }).join("") + "</div></div></section>" +
      // 문서
      '<section class="v-sec" id="docs"><div class="v-in">' + head("docs", "문서", "Documents") +
        '<div class="h-list v-list">' + soonFirst(DOCS, function (d) { return !d.pages && !d.href; }).map(function (d) {
          if (d.href) return row("file-grey", d.ko, d.en, d.subKo, d.subEn, 'href="' + d.href + '"', false, d.date, "a");
          return row("file-grey", d.ko, d.en, d.subKo, d.subEn, 'data-doc="' + d.key + '"' + (d.pages ? ' tabindex="0" role="button"' : ""), !d.pages, d.date);
        }).join("") + "</div></div></section>" +
      // 다운로드
      '<section class="v-sec" id="downloads"><div class="v-in">' + head("downloads", "다운로드", "Downloads") +
        '<div class="h-list v-list">' + soonFirst(DOWNLOADS, function (d) { return !d.href; }).map(function (d) {
          return d.href ? row(d.icon, d.ko, d.en, d.subKo, d.subEn, 'href="' + d.href + '"' + (d.ext ? ' target="_blank" rel="noopener"' : ' download'), false, d.date, "a")
            : row(d.icon, d.ko, d.en, d.subKo, d.subEn, "", true, d.date);
        }).join("") + "</div></div></section></main>" +
      // ⑤ 맨 아래: 정보 다섯 묶음을 칸으로 (제목 '정보'는 메뉴 글과 같고, 읽기 프로그램용으로만)
      '<footer class="v-foot" id="info"><div class="v-in"><h2 class="h-sr" data-ko="정보" data-en="About"></h2>' +
        '<div class="v-foot-top"><span class="g-brand v-foot-name"><span class="t">Tint</span><span class="o">OS</span></span>' +
          '<a class="h-gh" href="' + GH + '" target="_blank" rel="noopener" aria-label="GitHub" title="GitHub">' + GH_SVG + "</a></div>" +
        '<div class="v-cols">' + INFO.map(function (s) {
          return '<section><h3 data-ko="' + s.ko + '" data-en="' + s.en + '"></h3><ul>' + s.lines.map(function (l) {
            return "<li>" + (l.href ? '<a href="' + l.href + '" target="_blank" rel="noopener" data-ko="' + l.ko + '" data-en="' + l.en + '"></a>'
              : '<span data-ko="' + l.ko + '" data-en="' + l.en + '"></span>') + "</li>";
          }).join("") + "</ul></section>";
        }).join("") + "</div></div></footer>" +
    "</div>" +
    // 보기 창: 문서 쪽 · 화면 한 장 (‹ n / N ›)
    '<div class="v-view" hidden><div class="v-view-back"></div><div class="v-view-card sq" data-r="28" data-fill="#FFFFFF" role="dialog" aria-modal="true"><div class="v-view-body"></div></div></div>';

  // ── 보기 창 ──
  var view = null;   // {kind:'doc'|'shots', key, page}
  var viewEl, viewBody, lastFocus = null;
  function viewTotal() { return view.kind === "doc" ? DOCS.filter(function (x) { return x.key === view.key; })[0].pages.length : SHOTS.length; }
  function viewHTML() {
    var top = function (n, total, ko, en) {
      return '<div class="h-view-top"><button type="button" class="h-back" data-ko="‹ ' + ko + '" data-en="‹ ' + en + '"></button>' +
        '<div class="h-pager"><button type="button" class="h-prev" data-ko-title="이전" data-en-title="Previous">‹</button>' +
        '<input class="h-page" type="text" inputmode="numeric" value="' + n + '" data-ko-title="쪽" data-en-title="Page"><span>/ ' + total + '</span>' +
        '<button type="button" class="h-next" data-ko-title="다음" data-en-title="Next">›</button></div>' +
        '<button type="button" class="v-close" data-ko-title="닫기" data-en-title="Close">×</button></div>';
    };
    if (view.kind === "doc") {
      var d = DOCS.filter(function (x) { return x.key === view.key; })[0];
      return top(view.page, d.pages.length, d.ko, d.en) +
        '<div class="h-doc"><img src="' + img(d.pages[view.page - 1]) + '" alt="' + Lang.t(d.ko, d.en) + " " + view.page + " / " + d.pages.length + '"></div>';
    }
    var s = SHOTS[view.page - 1];
    return top(view.page, SHOTS.length, "화면", "Screens") +
      '<div class="h-shot"><img src="' + img(s[0]) + '" alt="' + Lang.t(s[1], s[2]) + '"><div class="h-cap" data-ko="' + s[1] + '" data-en="' + s[2] + '"></div></div>';
  }
  function paintView() {
    if (!view) return;
    viewBody.innerHTML = viewHTML();
    Lang.apply(viewBody);
    var card = viewEl.querySelector(".v-view-card");
    card.setAttribute("aria-label", view.kind === "doc"
      ? (function (d) { return Lang.t(d.ko, d.en); })(DOCS.filter(function (x) { return x.key === view.key; })[0]) : Lang.t("화면", "Screens"));
    if (window.Squircle) Squircle.draw(card);
  }
  function openView(v) {
    lastFocus = document.activeElement;
    view = v; viewEl.hidden = false; home.classList.add("viewing");
    paintView();
    var f = viewEl.querySelector(".h-next"); if (f) f.focus({ preventScroll: true });
  }
  function closeView() {
    if (!view) return;
    view = null; viewEl.hidden = true; home.classList.remove("viewing");
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  // 쪽 넘기기 (v1에서는 이름이 스크롤 함수 go와 같아 덮였던 것 — 따로 둠)
  function turn(n) {
    if (!view) return;
    n = Math.max(1, Math.min(viewTotal(), n | 0 || 1));
    if (n !== view.page) {
      // 누르던 칸(‹ · › · 쪽 입력)에 포커스를 그대로 — 입력 칸으로 옮기면 → 키가 한 번만 먹고, 휴대폰은 자판이 뜸
      var a = document.activeElement, keep = a && viewEl.contains(a)
        ? (a.classList.contains("h-prev") ? ".h-prev" : a.classList.contains("h-page") ? ".h-page" : ".h-next") : ".h-next";
      view.page = n; paintView();
      var f = viewEl.querySelector(keep); if (f) f.focus({ preventScroll: true });
    }
    else viewEl.querySelector(".h-page").value = n;
  }

  // ── 웹에서 써 보기: 언어 고르기(#3)를 띄우고, 거기서 시작하기를 누르면 이 페이지를 닫음 ──
  function openGate() {
    if (!window.Gate) return;
    Gate.open(function () { home.classList.add("gone"); });
    // 포커스를 언어 고르기로 (뒤에 남은 버튼에서 Enter를 다시 누르지 않게)
    var g = document.querySelector('#gate .g-pick button[aria-checked="true"]'); if (g) g.focus();
  }
  function startTry() {
    if (location.hash !== "#try") { try { history.pushState({ try: 1 }, "", "#try"); } catch (e) {} }
    openGate();
  }
  function backHome() {
    home.classList.remove("gone");
    if (window.Gate) Gate.close();
    // 숨어 있던 동안(데스크톱에서) 언어가 바뀌었거나 창 크기가 바뀌었을 수 있음: 다시 그림
    paintLang(); fitBar(); spy();
    // 포커스가 숨은 데스크톱(예: 메모 입력 칸)에 남지 않게 소개 페이지로
    var a = document.activeElement;
    if (a && a !== document.body && !home.contains(a)) { var t = home.querySelector(".v-hero [data-try]"); if (t) t.focus({ preventScroll: true }); else a.blur(); }
  }

  // ── 섹션으로 움직이기: TintOS 모션 값 (내려갈 때 열기 곡선, 올라갈 때 기본 곡선, 340 ms) ──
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
  var bar, anim = 0;
  function barH() { return bar ? bar.offsetHeight : 0; }
  // 메뉴 줄이 #home의 스크롤 막대를 덮지 않게 오른쪽을 막대 폭만큼 비움
  function fitBar() {
    if (!bar || home.classList.contains("gone")) return;
    bar.style.right = (home.offsetWidth - home.clientWidth) + "px";
    menuMore();
  }
  // 메뉴가 줄에 다 안 들어가면(휴대폰 영어 등) 오른쪽 끝을 흐리게 해서 옆으로 더 있다는 것을 보여 줌
  function menuMore() {
    var m = bar.querySelector(".h-menu");
    m.classList.toggle("more", m.scrollLeft + m.clientWidth < m.scrollWidth - 2);
  }
  // 섹션의 자리 (#home 맨 위에서부터) — offsetTop은 .v-page 기준이라 쓰지 않음
  function topOf(el) { return el.getBoundingClientRect().top - home.getBoundingClientRect().top + home.scrollTop; }
  function stopAnim() { if (anim) { cancelAnimationFrame(anim); anim = 0; } }
  function scrollToY(to) {
    stopAnim();
    to = Math.max(0, Math.min(home.scrollHeight - home.clientHeight, to));
    var from = home.scrollTop;
    if (Math.abs(to - from) < 1) return;
    if (still.matches) { home.scrollTop = to; spy(); return; }
    var ease = to > from ? ENTER : STANDARD, start = performance.now(), dur = 340;
    (function step(now) {
      var k = Math.min(1, (now - start) / dur);
      home.scrollTop = from + (to - from) * ease(k);
      anim = k < 1 ? requestAnimationFrame(step) : 0;
      if (k >= 1) spy();   // 끝난 자리에서 메뉴의 고른 칸을 바로 맞춤
    })(start);
  }
  // 메뉴로 고른 섹션은 손으로 스크롤할 때까지 고른 칸으로 둠 (페이지 끝 근처 섹션은 맨 위까지 못 올라오므로)
  var pinned = null;
  function scrollToSection(id) {
    var el = home.querySelector("#" + id);
    pinned = id === "top" ? null : id;
    if (id === "top") scrollToY(0); else if (el) scrollToY(topOf(el) - barH());
    // 키보드 포커스도 그 섹션으로 (다음 Tab이 첫 화면으로 되돌아가지 않게)
    if (el) { el.setAttribute("tabindex", "-1"); el.focus({ preventScroll: true }); }
    if (!raf) raf = requestAnimationFrame(spy);
  }

  // ── 메뉴의 고른 칸: 지금 보이는 섹션 (첫 화면에서는 없음) ──
  var raf = 0;
  function spy() {
    raf = 0;
    if (home.classList.contains("gone")) return;   // 숨어 있으면 크기가 0이라 잴 수 없음
    var line = home.scrollTop + barH() + home.clientHeight * 0.35, cur = null;
    MENU.forEach(function (m) { var el = home.querySelector("#" + m[0]); if (el && topOf(el) <= line) cur = m[0]; });
    // 맨 아래까지 내렸으면 마지막(정보)
    if (home.scrollTop + home.clientHeight >= home.scrollHeight - 2) cur = MENU[MENU.length - 1][0];
    if (pinned) cur = MENU.some(function (m) { return m[0] === pinned; }) ? pinned : cur;
    bar.querySelectorAll(".h-menu button").forEach(function (b) {
      var on = b.dataset.to === cur; b.classList.toggle("on", on);
      if (on) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
    });
    bar.classList.toggle("lifted", home.scrollTop > 4);
  }

  function paintLang() {
    home.querySelectorAll(".h-lang button").forEach(function (t) { t.setAttribute("aria-checked", t.dataset.lang === Lang.get()); });
    home.querySelector(".h-lang").dataset.at = Lang.get();
    Lang.apply(home);
    // 글 폭이 바뀌는 칸(버튼 등)은 스퀴클을 다시 그림
    if (window.Squircle) home.querySelectorAll(".sq").forEach(function (e) { if (e.offsetParent !== null) Squircle.draw(e); });
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.body.appendChild(home);
    bar = home.querySelector(".h-bar");
    viewEl = home.querySelector(".v-view"); viewBody = home.querySelector(".v-view-body");
    paintLang();
    fitBar();
    spy();
    home.addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(spy); }, { passive: true });
    addEventListener("resize", function () { fitBar(); if (!raf) raf = requestAnimationFrame(spy); });
    // 손으로 스크롤하면(휠 · 터치 · 스크롤 막대 · 키) 하던 움직임을 멈추고, 메뉴로 고른 칸도 풂
    function byHand() { stopAnim(); if (pinned) { pinned = null; if (!raf) raf = requestAnimationFrame(spy); } }
    ["wheel", "touchstart"].forEach(function (t) { home.addEventListener(t, byHand, { passive: true }); });
    home.addEventListener("pointerdown", function (e) { if (e.target === home) byHand(); }, { passive: true });   // 스크롤 막대
    addEventListener("keydown", function (e) {
      if (/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| )$/.test(e.key) && !view && !(e.target.matches && e.target.matches("input"))) byHand();
    });

    home.addEventListener("click", function (e) {
      var t;
      if ((t = e.target.closest("[data-try]"))) { startTry(); return; }
      if ((t = e.target.closest("[data-to]"))) { scrollToSection(t.dataset.to); return; }
      if ((t = e.target.closest(".h-logo"))) { e.preventDefault(); scrollToSection("top"); return; }
      if ((t = e.target.closest(".h-lang button[data-lang]"))) { Lang.set(t.dataset.lang); return; }
      if ((t = e.target.closest(".h-thumb[data-shot]"))) { openView({ kind: "shots", page: +t.dataset.shot }); return; }
      if ((t = e.target.closest(".h-row[data-doc]:not(.off)"))) { openView({ kind: "doc", key: t.dataset.doc, page: 1 }); return; }
      // 보기 창
      if (e.target.closest(".v-view-back, .v-close, .h-back")) { closeView(); return; }
      if (e.target.closest(".h-prev")) { turn(view.page - 1); return; }
      if (e.target.closest(".h-next")) { turn(view.page + 1); return; }
    });
    // 목록 줄은 키보드로도 (Enter · Space)
    home.addEventListener("keydown", function (e) {
      if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(".h-row[role=button]")) { e.preventDefault(); e.target.click(); }
    });
    viewEl.addEventListener("change", function (e) { if (e.target.matches(".h-page")) turn(+e.target.value); });
    addEventListener("keydown", function (e) {
      if (!view || home.classList.contains("gone")) return;
      if (e.key === "Escape") { closeView(); e.preventDefault(); return; }
      if (e.target.matches && e.target.matches("input")) return;
      if (e.key === "ArrowLeft") { turn(view.page - 1); e.preventDefault(); }
      if (e.key === "ArrowRight") { turn(view.page + 1); e.preventDefault(); }
    });
    // 보기 창 안에서 Tab이 창 밖으로 나가지 않게
    viewEl.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return;
      var f = [].slice.call(viewEl.querySelectorAll("button, input")).filter(function (x) { return !x.disabled && x.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
      else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
    });
    bar.querySelector(".h-menu").addEventListener("scroll", menuMore, { passive: true });
    Lang.on(function () { paintLang(); paintView(); menuMore(); });
    addEventListener("popstate", function () {
      if (location.hash !== "#try") backHome();
      else if (!home.classList.contains("gone") && document.getElementById("gate") && document.getElementById("gate").hidden) openGate();   // 앞으로 가기
    });
    // 주소가 #try이면 바로 웹에서 써 보기(새로 고침 · 링크로 왔을 때). 이 페이지가 넣은 기록이 아니면
    // 소개 페이지 기록을 하나 밑에 깔아서 뒤로 가기가 사이트 밖으로 나가지 않게 함
    if (location.hash === "#try" && window.Gate) {
      if (!(history.state && history.state.try)) {
        try { history.replaceState(null, "", location.pathname + location.search); history.pushState({ try: 1 }, "", "#try"); } catch (e) {}
      }
      openGate();
    }
  });
})();
