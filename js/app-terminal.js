// 앱 · 터미널 (qml-shell/qml/apps/TerminalApp.qml, 창 690 × 460): 위에 탭 줄("탭 1", + 로 더함, × 로 닫음),
// 아래는 셸 밖에서 창이 보여 주는 줄 모드(데모) 그대로 — "[tint@tintos ~]$" 뒤에 TintOS 명령어만 받음.
// 명령과 답은 QML의 submit() 그대로: help, apps, date, pwd, ls, files, open <app>, theme <light|night|sand>,
// clear, echo <text>, about, whoami. 그 밖은 "명령을 찾을 수 없습니다". bash를 흉내 내지 않음.
// 웹에서 다른 것: open은 이 사이트에 있는 창만 엶(apps도 그것만 보임), ls · pwd는 지어낸 홈 폴더, theme은 light(클라우드)만.
(function () {
  var DEFS = [["files", "파일 관리자", "Files"], ["notes", "메모", "Notes"], ["gallery", "갤러리", "Gallery"], ["settings", "시스템 설정", "Settings"],
    ["calculator", "계산기", "Calculator"], ["devices", "장치 관리자", "Device Manager"], ["bench", "TempleBench", "TempleBench"], ["terminal", "터미널", "Terminal"]];
  var PROMPT = "[tint@tintos ~]$", HOME = "/home/tint";
  function banner() { return "TintOS Terminal [QML 1.1.26.3]\n" + Lang.t("도움말을 보려면 help를 입력하세요.", "Type help to see the commands.") + "\n\n"; }
  var T = { tabs: [], current: 0, made: 0 };
  function newTab() { T.made += 1; T.tabs.push({ number: T.made, history: banner(), draft: "" }); T.current = T.tabs.length - 1; }
  newTab();

  function run(raw, ctx) {
    var input = raw.trim(), a = input.split(/\s+/), cmd = (a[0] || "").toLowerCase(), out = "", tab = T.tabs[T.current];
    var apps = DEFS.filter(function (d) { return Win.has(d[0]); });
    tab.history += PROMPT + " " + input + "\n";
    switch (cmd) {
      case "help": out = Lang.t("명령어: ", "Commands: ") + "help, apps, date, pwd, ls, files, open <app>, theme <light|night|sand>, clear, echo <text>, about, whoami"; break;
      case "apps": out = apps.map(function (d) { return d[0] + "     " + Lang.t(d[1], d[2]); }).join("\n"); break;
      case "date": out = new Date().toLocaleString(Lang.t("ko-KR", "en-US")); break;
      case "pwd": out = HOME; break;
      case "ls": out = Lang.t("데스크톱/   다운로드/   동영상/   문서/   사진/   음악/", "Desktop/   Documents/   Downloads/   Music/   Pictures/   Videos/"); break;
      case "files": out = Lang.t("가져온 파일이 없습니다.", "No imported files."); break;
      case "open":
        if (apps.some(function (d) { return d[0] === a[1]; })) { out = Lang.t("앱 실행: ", "Opening: ") + a[1]; setTimeout(function () { ctx.open(a[1]); }, 0); }
        else out = Lang.t("앱을 찾을 수 없습니다. apps를 입력하세요.", "App not found. Type apps to see the list.");
        break;
      case "theme":
        if (a[1] === "light") out = Lang.t("테마 변경: ", "Theme changed: ") + "light";
        else if (a[1] === "night" || a[1] === "sand") out = Lang.t("웹에서는 light(클라우드)만 있습니다.", "Only light (Cloud) is available on the web.");
        else out = Lang.t("사용: ", "Usage: ") + "theme light|night|sand";
        break;
      case "clear": tab.history = ""; break;
      case "echo": out = a.slice(1).join(" "); break;
      case "whoami": out = "tint"; break;
      case "about": out = "TintOS 1.3 Alpha"; break;
      case "": break;
      default: out = Lang.t("명령을 찾을 수 없습니다: ", "Command not found: ") + cmd;
    }
    if (out) tab.history += out + "\n";
    if (cmd !== "clear") tab.history += "\n";
  }

  var X = '<svg width="8" height="8" viewBox="0 0 8 8"><path d="M1 1l6 6M7 1L1 7" fill="none" stroke="#52617a" stroke-width="1.4" stroke-linecap="round"/></svg>';
  var PLUS = '<svg width="10" height="10" viewBox="0 0 10 10"><path d="M5 1.5v7M1.5 5h7" fill="none" stroke="#27354d" stroke-width="1.5" stroke-linecap="round"/></svg>';
  function tabsHtml() {
    return T.tabs.map(function (t, i) {
      return '<div class="tm-tab' + (i === T.current ? " on" : "") + '" data-i="' + i + '">' +
        '<div class="tm-tabbg sq" data-r="10" data-fill="transparent"></div>' +
        '<span class="tm-name">' + Lang.t("탭 ", "Tab ") + t.number + "</span>" +
        (T.tabs.length > 1 ? '<div class="tm-close sq" data-r="6" data-fill="transparent" data-ko-title="닫기" data-en-title="Close">' + X + "</div>" : "") + "</div>";
    }).join("") + '<div class="tm-plus"><div class="sq" data-r="8" data-fill="transparent" data-ko-title="새 탭" data-en-title="New tab">' + PLUS + "</div></div>";
  }

  Win.register("terminal", {
    ko: "터미널", en: "Terminal", size: [690, 460],
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="#5D7096" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4" width="19" height="16" rx="2"/><path d="m6.5 9 3.5 3-3.5 3M12.5 16.5h5"/></svg>',
    render: function () {
      return '<div class="term"><div class="tm-bar"><div class="tm-tabs">' + tabsHtml() + "</div></div>" +
        '<div class="tm-pane"><div class="tm-out"></div>' +
        '<div class="tm-line"><span class="tm-prompt">' + PROMPT + '</span><input class="tm-in" type="text" spellcheck="false" autocomplete="off" autocapitalize="off"></div></div></div>';
    },
    mount: function (body, ctx) {
      var root = body.querySelector(".term"), tabs = root.querySelector(".tm-tabs"), out = root.querySelector(".tm-out"), inp = root.querySelector(".tm-in");
      function sizeTabs() {
        var w = Math.max(96, Math.min(150, Math.floor((root.clientWidth - 70) / T.tabs.length) - 2));
        tabs.querySelectorAll(".tm-tab").forEach(function (t) { t.style.width = w + "px"; });
      }
      function drawTabs() {
        tabs.innerHTML = tabsHtml();
        Lang.apply(tabs);
        sizeTabs();
        tabs.querySelectorAll(".sq[data-r]").forEach(window.Squircle.draw);
      }
      function show() {
        var t = T.tabs[T.current];
        out.textContent = t.history;
        inp.value = t.draft;
        out.scrollTop = out.scrollHeight;
      }
      function go(i) { T.tabs[T.current].draft = inp.value; T.current = i; drawTabs(); show(); inp.focus(); }
      function closeTab(i) {
        if (T.tabs.length < 2) return;
        T.tabs[T.current].draft = inp.value;
        T.tabs.splice(i, 1);
        if (T.current > i || T.current >= T.tabs.length) T.current = Math.max(0, T.current - 1);
        drawTabs(); show(); inp.focus();
      }
      tabs.addEventListener("click", function (e) {
        var c = e.target.closest(".tm-close"), t = e.target.closest(".tm-tab");
        if (c) { closeTab(+t.dataset.i); return; }
        if (e.target.closest(".tm-plus > .sq")) { T.tabs[T.current].draft = inp.value; newTab(); drawTabs(); show(); inp.focus(); return; }
        if (t && +t.dataset.i !== T.current) go(+t.dataset.i);
      });
      inp.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          run(inp.value, ctx);
          inp.value = ""; T.tabs[T.current].draft = "";
          show();
        }
      });
      inp.addEventListener("input", function () { T.tabs[T.current].draft = inp.value; });
      // 빈 곳을 누르면 입력 줄로 (글을 고르는 중이면 그대로)
      root.querySelector(".tm-pane").addEventListener("mouseup", function () {
        var s = window.getSelection && window.getSelection();
        if (!s || s.isCollapsed) inp.focus({ preventScroll: true });
      });
      function onResize() { sizeTabs(); tabs.querySelectorAll(".sq[data-r]").forEach(window.Squircle.draw); }
      addEventListener("resize", onResize);
      // (최대화하면 창 폭이 바뀜: 탭 폭을 다시)
      var ro = window.ResizeObserver ? new ResizeObserver(onResize) : null;
      if (ro) ro.observe(root);
      drawTabs(); show();
      setTimeout(function () { inp.focus({ preventScroll: true }); }, 0);
      return function () {
        T.tabs[T.current].draft = inp.value; removeEventListener("resize", onResize); if (ro) ro.disconnect();
        // 창을 닫았으면(언어만 바뀐 게 아니면) 다음에 새로 시작: QML도 창을 닫으면 탭과 글이 없어짐
        setTimeout(function () { if (!ctx.win.isConnected) { T.tabs = []; T.current = 0; T.made = 0; newTab(); } }, 0);
      };
    },
  });
})();
