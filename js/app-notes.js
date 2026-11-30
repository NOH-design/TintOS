// 앱 · 메모 (qml-shell/qml/apps/NotesApp.qml, 창 630 × 470): 메뉴 줄(파일 · 편집 · 보기), 오른쪽 노트 / 음성,
// 쓰는 칸, 아래 상태(왼쪽)와 줄 · 칸 · 글자 수(오른쪽). 쓴 것은 마지막 키에서 0.5초 뒤 이 브라우저에 저장
// (localStorage "tintos-notes", 글 그대로), 확대 · 줄 바꿈은 "tintos-notes-view". 안 되면 그냥 넘어감.
// 메뉴와 키는 QML과 같음: 실행 취소 · 다시 실행 · 잘라내기 · 복사 · 붙여넣기 · 모두 선택, 편집 › 찾기 · 바꾸기 · 줄로 이동 ·
// 삭제 · 시간/날짜(F5), 파일 › 새 메모 · 열기 · 저장 · 다른 이름으로 저장, 보기 › 확대 · 축소 · 기본 크기 · 자동 줄 바꿈.
// 웹에서는: 열기 = 이 컴퓨터의 글 파일을 메모로 읽음, 저장 = .txt로 내려받음. 음성 녹음은 할 수 없어 QML이 녹음
// 프로그램이 없을 때 보이는 모양(버튼 흐리게 + 안내 한 줄) 그대로.
(function () {
  var KEY = "tintos-notes", VIEW = "tintos-notes-view";
  function read(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var view = {};
  try { view = JSON.parse(read(VIEW, "{}")) || {}; } catch (e) { view = {}; }
  var S = { mode: "note", barMode: "", query: "", replace: "",
    zoom: Math.max(0.5, Math.min(3, Number(view.zoom) || 1)), wrap: view.wrap !== false };
  function saveView() { write(VIEW, JSON.stringify({ zoom: S.zoom, wrap: S.wrap })); }

  function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  var X = '<svg width="10" height="10" viewBox="0 0 10 10"><path d="M2 2l6 6M8 2L2 8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';

  function btn(cls, ko, en, w) {
    return '<div class="nt-btn sq ' + cls + '" data-r="12" data-fill="#eef3fc" data-stroke="#dce3ef" style="width:' + w + 'px"><span data-ko="' + ko + '" data-en="' + en + '"></span></div>';
  }
  function field(cls, w, ko, en, glyph) {
    return '<div class="nt-field sq ' + cls + '" data-r="10" data-fill="#f4f6fb" data-stroke="transparent" style="width:' + w + '">' +
      (glyph ? '<img class="nt-glyph" src="' + base + 'icons/search-grey.svg" alt="">' : "") +
      '<input type="text" spellcheck="false" data-ko-ph="' + ko + '" data-en-ph="' + en + '">' + (glyph ? '<span class="nt-count"></span>' : "") + "</div>";
  }
  var base = new URL("../", document.currentScript.src).href;

  function render() {
    var fw = "min(260px, calc(100% - 200px))";
    return '<div class="notes" data-mode="' + S.mode + '">' +
      '<div class="nt-menus">' + [["file", "파일", "File"], ["edit", "편집", "Edit"], ["view", "보기", "View"]].map(function (m) {
        return '<div class="nt-mbtn sq" data-r="9" data-fill="transparent" data-menu="' + m[0] + '"><span data-ko="' + m[1] + '" data-en="' + m[2] + '"></span></div>';
      }).join("") + "</div>" +
      '<div class="nt-modes">' + [["note", "노트", "Note"], ["voice", "음성", "Voice"]].map(function (m) {
        return '<div class="nt-mode' + (S.mode === m[0] ? " on" : "") + '" data-m="' + m[0] + '" data-ko="' + m[1] + '" data-en="' + m[2] + '"></div>';
      }).join("") + "</div>" +
      '<div class="nt-rule top"></div>' +
      // 찾기 · 바꾸기 · 줄로 이동 (쓰는 칸 위)
      '<div class="nt-bar" hidden>' +
        '<div class="nt-row find">' + field("q", fw, "찾기", "Find", true) + btn("subtle prev", "이전", "Prev", 52) + btn("subtle next", "다음", "Next", 52) + "</div>" +
        '<div class="nt-row repl">' + field("r", fw, "바꿀 내용", "Replace with") + btn("one", "바꾸기", "Replace", 64) + btn("all", "모두 바꾸기", "Replace all", 84) + "</div>" +
        '<div class="nt-row goto">' + field("g", "180px", "", "") + btn("go", "이동", "Go", 52) + "</div>" +
        '<div class="nt-x sq" data-r="10" data-fill="transparent"><img src="' + base + 'icons/x-grey.svg" alt=""></div>' +
      "</div>" +
      '<textarea class="nt-area" spellcheck="false" data-ko-ph="여기에 메모를 작성하세요..." data-en-ph="Write a note here..."></textarea>' +
      // 쓰는 칸 밖을 눌러도 고른 글이 보이게 (QML persistentSelection): 같은 자리에 고른 부분만 칠한 층
      '<div class="nt-hl" hidden></div>' +
      // 음성: 녹음 버튼 + 목록 (웹은 녹음 불가 — QML의 "녹음 프로그램 없음" 모양)
      '<div class="nt-voice">' +
        '<div class="nv-rec"><div class="nv-key"><i></i></div><div class="nv-text"><b data-ko="새 음성 메모" data-en="New voice memo"></b>' +
          '<span data-ko="웹 데모에서는 녹음할 수 없습니다." data-en="Recording isn\'t available in the web demo."></span></div></div>' +
        '<div class="nt-rule mid"></div>' +
        '<div class="nv-empty" data-ko="녹음한 음성 메모가 없습니다." data-en="No voice memos yet."></div>' +
      "</div>" +
      '<div class="nt-rule foot"></div><div class="nt-status"></div><div class="nt-info"></div>' +
      '<input class="nt-file" type="file" accept=".txt,.md,.log,.json,.csv,.ini,.conf,.qml,.js,.py,.sh,text/*" hidden>' +
    "</div>";
  }

  Win.register("notes", {
    ko: "메모", en: "Notes", size: [630, 470],
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="#5D7096" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-7"/><path d="m12 15 8-8 2 2-8 8-4 1 2-3zM20 7l-2-2M8 8h5M8 12h2"/></svg>',
    render: render,
    mount: function (body, ctx) {
      var root = body.querySelector(".notes"), ta = root.querySelector(".nt-area"), bar = root.querySelector(".nt-bar");
      var qIn = root.querySelector(".nt-field.q input"), rIn = root.querySelector(".nt-field.r input"), gIn = root.querySelector(".nt-field.g input");
      var timer = null, menuEl = null, subEl = null, menuFrom = "";
      function draw(el) { el.querySelectorAll(".sq[data-r]").forEach(window.Squircle.draw); if (el.matches && el.matches(".sq[data-r]")) window.Squircle.draw(el); }
      function placeholders() {
        root.querySelectorAll("[data-ko-ph]").forEach(function (e) { e.placeholder = Lang.t(e.dataset.koPh, e.dataset.enPh); });
        gIn.placeholder = Lang.t("줄 번호 (1–" + lineCount() + ")", "Line (1–" + lineCount() + ")");
      }
      ta.value = read(KEY, "");
      qIn.value = S.query; rIn.value = S.replace;

      // ---- 저장 · 보기 ----
      function save() { clearTimeout(timer); timer = null; write(KEY, ta.value); }
      function applyView() {
        ta.style.fontSize = Math.round(14 * S.zoom) + "px";
        ta.wrap = S.wrap ? "soft" : "off";
        ta.classList.toggle("nowrap", !S.wrap);
        if (hlEl) hl();
      }
      function setZoom(z) { S.zoom = Math.round(Math.max(0.5, Math.min(3, z)) * 10) / 10; saveView(); applyView(); info(); }
      function setWrap(on) { S.wrap = on; saveView(); applyView(); }

      // ---- 아래 줄 ----
      function lineCount() { return ta.value.split("\n").length; }
      function info() {
        var st = root.querySelector(".nt-status"), inf = root.querySelector(".nt-info");
        if (S.mode === "voice") { st.textContent = Lang.t("문서 › 음성 메모에 저장", "Saved to Documents › Voice memos"); inf.textContent = Lang.t("녹음 0개", "0 recordings"); return; }
        var before = ta.value.slice(0, ta.selectionStart), line = before.split("\n").length, col = ta.selectionStart - before.lastIndexOf("\n");
        var zoom = Math.abs(S.zoom - 1) > 0.01 ? "   ·   " + Math.round(S.zoom * 100) + "%" : "";
        st.textContent = Lang.t("변경사항 자동 저장", "Changes are saved automatically");
        inf.textContent = Lang.t("줄 " + line + ", 칸 " + col + "   ·   " + ta.value.length + "자", "Ln " + line + ", Col " + col + "   ·   " + ta.value.length + " chars") + zoom;
      }

      // ---- 편집 ----
      function insert(text) { ta.focus(); if (!document.execCommand("insertText", false, text)) ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, "end"); }
      function replaceAllText(text) { ta.focus(); ta.select(); if (text === "") document.execCommand("delete"); else insert(text); }
      function insertDateTime() {
        var d = new Date(), h = d.getHours(), m = ("0" + d.getMinutes()).slice(-2);
        var date = d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
        insert(Lang.t((h < 12 ? "오전 " : "오후 ") + ((h + 11) % 12 + 1) + ":" + m + " " + date, ((h + 11) % 12 + 1) + ":" + m + " " + (h < 12 ? "AM" : "PM") + " " + date));
      }
      function download() {
        try {
          var a = document.createElement("a"), url = URL.createObjectURL(new Blob([ta.value], { type: "text/plain;charset=utf-8" }));
          a.href = url; a.download = Lang.t("메모", "note") + ".txt"; document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        } catch (e) {}
      }
      function run(key) {
        ta.focus();
        if (key === "undo") document.execCommand("undo");
        else if (key === "redo") document.execCommand("redo");
        else if (key === "cut") document.execCommand("cut");
        else if (key === "copy") document.execCommand("copy");
        else if (key === "paste") {
          try { navigator.clipboard.readText().then(function (t) { if (t) insert(t); }, function () {}); } catch (e) {}
        }
        else if (key === "delete") document.execCommand("delete");
        else if (key === "all") ta.select();
        else if (key === "find" || key === "replace" || key === "goto") { openBar(key); return; }
        else if (key === "time") insertDateTime();
        else if (key === "new") replaceAllText("");
        else if (key === "open") root.querySelector(".nt-file").click();
        else if (key === "save" || key === "saveas") download();
        else if (key === "zoomin") setZoom(S.zoom + 0.1);
        else if (key === "zoomout") setZoom(S.zoom - 0.1);
        else if (key === "zoom0") setZoom(1);
        else if (key === "wrap") setWrap(!S.wrap);
        info();
      }
      root.querySelector(".nt-file").addEventListener("change", function () {
        var f = this.files && this.files[0];
        if (!f) return;
        f.text().then(function (t) { replaceAllText(t); ta.setSelectionRange(0, 0); ta.scrollTop = 0; info(); }, function () {});
        this.value = "";
      });

      // ---- 찾기 · 바꾸기 · 줄로 이동 ----
      function matches() {
        var list = [], q = S.query.toLowerCase(), t = ta.value.toLowerCase();
        if (q === "" || S.barMode === "goto") return list;
        for (var i = t.indexOf(q); i >= 0 && list.length < 10000; i = t.indexOf(q, i + q.length)) list.push(i);
        return list;
      }
      function matchIndex(list) {
        for (var i = 0; i < list.length; ++i) if (list[i] === ta.selectionStart && ta.selectionEnd - ta.selectionStart === S.query.length) return i;
        return -1;
      }
      // 고른 글이 보이게: 잠깐 쓰는 칸에 두고 고른 뒤, 누르던 칸으로 돌아감
      function pick(a, b) {
        var back = document.activeElement;
        ta.focus({ preventScroll: true }); ta.setSelectionRange(a, b);
        if (back && back !== ta && root.contains(back)) back.focus({ preventScroll: true });
        hl();
      }
      function findNext(backward) {
        var list = matches();
        if (!list.length) return refreshBar();
        var from = backward ? ta.selectionStart : ta.selectionEnd, at = -1;
        if (backward) { for (var i = list.length - 1; i >= 0; --i) if (list[i] < from) { at = list[i]; break; } if (at < 0) at = list[list.length - 1]; }
        else { for (var j = 0; j < list.length; ++j) if (list[j] >= from) { at = list[j]; break; } if (at < 0) at = list[0]; }
        pick(at, at + S.query.length);
        refreshBar(); info();
      }
      function replaceOne() {
        var list = matches();
        if (matchIndex(list) < 0) { findNext(false); return; }
        var back = document.activeElement;
        ta.focus({ preventScroll: true }); insert(rIn.value);
        if (back && back !== ta) back.focus({ preventScroll: true });
        findNext(false);
      }
      function replaceAll() {
        var list = matches();
        if (!list.length) return;
        var t = ta.value, out = "", last = 0, q = S.query.length;
        for (var i = 0; i < list.length; ++i) { out += t.slice(last, list[i]) + rIn.value; last = list[i] + q; }
        out += t.slice(last);
        var back = document.activeElement;
        replaceAllText(out);
        if (back && back !== ta) back.focus({ preventScroll: true });
        refreshBar(); info();
      }
      function gotoLine(n) {
        n = Math.max(1, Math.min(lineCount(), n));
        var pos = 0;
        for (var i = 1; i < n; ++i) pos = ta.value.indexOf("\n", pos) + 1;
        closeBar();
        ta.setSelectionRange(pos, pos);
        info();
      }
      function layoutBar() {
        var h = S.barMode === "" ? 0 : S.barMode === "replace" ? 76 : 34;
        bar.hidden = S.barMode === "";
        bar.style.height = h + "px";
        ta.style.top = (h > 0 ? 54 + h + 4 : 45) + "px";
        root.querySelector(".nt-row.find").hidden = !(S.barMode === "find" || S.barMode === "replace");
        root.querySelector(".nt-row.repl").hidden = S.barMode !== "replace";
        root.querySelector(".nt-row.goto").hidden = S.barMode !== "goto";
        draw(bar);
        refreshBar();
      }
      function refreshBar() {
        if (S.barMode === "" || S.barMode === "goto") return;
        var list = matches(), idx = matchIndex(list), c = root.querySelector(".nt-count");
        c.textContent = S.query === "" ? "" : list.length === 0 ? Lang.t("없음", "None") : (idx >= 0 ? (idx + 1) + "/" : "") + list.length;
        c.classList.toggle("none", S.query !== "" && list.length === 0);
        root.querySelectorAll(".nt-btn.prev, .nt-btn.next, .nt-btn.one, .nt-btn.all").forEach(function (b) { b.classList.toggle("off", list.length === 0); });
      }
      function openBar(mode) {
        S.barMode = mode;
        var picked = ta.value.slice(ta.selectionStart, ta.selectionEnd);
        if (mode !== "goto" && picked !== "" && picked.indexOf("\n") < 0) { S.query = picked; qIn.value = picked; }
        layoutBar();
        placeholders();
        setTimeout(function () { if (mode === "goto") { gIn.value = ""; gIn.focus(); } else { qIn.focus(); qIn.select(); } }, 0);
      }
      function closeBar() { S.barMode = ""; layoutBar(); ta.focus(); }

      qIn.addEventListener("input", function () { S.query = qIn.value; findNext(false); });
      rIn.addEventListener("input", function () { S.replace = rIn.value; });
      gIn.addEventListener("input", function () { gIn.value = gIn.value.replace(/[^0-9]/g, ""); });
      qIn.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); findNext(e.shiftKey); } else if (e.key === "Escape") closeBar(); });
      rIn.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); replaceOne(); } else if (e.key === "Escape") closeBar(); });
      gIn.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); gotoLine(Number(gIn.value) || 1); } else if (e.key === "Escape") closeBar(); });
      bar.addEventListener("click", function (e) {
        var b = e.target.closest(".nt-btn");
        if (e.target.closest(".nt-x")) closeBar();
        else if (b && !b.classList.contains("off")) {
          if (b.classList.contains("prev")) findNext(true);
          else if (b.classList.contains("next")) findNext(false);
          else if (b.classList.contains("one")) replaceOne();
          else if (b.classList.contains("all")) replaceAll();
          else if (b.classList.contains("go")) gotoLine(Number(gIn.value) || 1);
        }
      });

      // ---- 메뉴 (TintMenu: 폭 216, 줄 43, 단축키 · ✓ · › 하위 메뉴) ----
      function menuItems() {
        var picked = ta.selectionEnd > ta.selectionStart;
        return [
          { key: "undo", text: ["실행 취소", "Undo"], shortcut: "Ctrl+Z" },
          { key: "redo", text: ["다시 실행", "Redo"], shortcut: "Ctrl+Y" },
          { separator: true },
          { key: "cut", text: ["잘라내기", "Cut"], shortcut: "Ctrl+X", enabled: picked },
          { key: "copy", text: ["복사", "Copy"], shortcut: "Ctrl+C", enabled: picked },
          { key: "paste", text: ["붙여넣기", "Paste"], shortcut: "Ctrl+V", enabled: !!(navigator.clipboard && navigator.clipboard.readText) },
          { key: "all", text: ["모두 선택", "Select all"], shortcut: "Ctrl+A" },
          { separator: true },
          { key: "edit", text: ["편집", "Edit"], children: [
            { key: "find", text: ["찾기", "Find"], shortcut: "Ctrl+F" },
            { key: "replace", text: ["바꾸기", "Replace"], shortcut: "Ctrl+H" },
            { key: "goto", text: ["줄로 이동", "Go to line"], shortcut: "Ctrl+G" },
            { separator: true },
            { key: "delete", text: ["삭제", "Delete"], shortcut: "Del", enabled: picked },
            { key: "time", text: ["시간/날짜", "Time/Date"], shortcut: "F5" }] },
          { key: "file", text: ["파일", "File"], children: [
            { key: "new", text: ["새 메모", "New note"], shortcut: "Ctrl+N" },
            { key: "open", text: ["열기…", "Open…"], shortcut: "Ctrl+O" },
            { key: "save", text: ["저장", "Save"], shortcut: "Ctrl+S" },
            { key: "saveas", text: ["다른 이름으로 저장…", "Save as…"], shortcut: "Ctrl+Shift+S" }] },
          { key: "view", text: ["보기", "View"], children: [
            { key: "zoomin", text: ["확대", "Zoom in"], shortcut: "Ctrl+=" },
            { key: "zoomout", text: ["축소", "Zoom out"], shortcut: "Ctrl+-" },
            { key: "zoom0", text: ["기본 크기 (" + Math.round(S.zoom * 100) + "%)", "Default size (" + Math.round(S.zoom * 100) + "%)"], shortcut: "Ctrl+0" },
            { separator: true },
            { key: "wrap", text: ["자동 줄 바꿈", "Word wrap"], checked: S.wrap }] },
        ];
      }
      function barItems(which) {
        var all = menuItems();
        if (which !== "edit") return all.filter(function (it) { return it.key === which; })[0].children;
        var list = all.filter(function (it) { return !it.children; });
        while (list.length && list[list.length - 1].separator) list.pop();
        return list.concat([{ separator: true }], all.filter(function (it) { return it.key === "edit"; })[0].children);
      }
      // 셸에서처럼 메뉴는 창 밖으로도 나올 수 있음 (QML: 셸 모드에서는 따로 뜨는 창, keepInside 없음) — 화면 안에만 둠
      function menuHeight(list) { var h = 16; list.forEach(function (it, i) { h += (it.separator ? 8 : 43) + (i > 0 ? 4 : 0); }); return h; }
      function buildMenu(list) {
        var m = document.createElement("div");
        m.className = "nt-menu sq"; m.dataset.r = 14; m.dataset.fill = "#f9fbff"; m.dataset.stroke = "#dce3ef";
        m.innerHTML = list.map(function (it, i) {
          if (it.separator) return '<div class="nm-sep"></div>';
          var right = it.children ? '<em class="sub">›</em>' : it.checked ? '<em class="chk">✓</em>' : it.shortcut ? "<em>" + it.shortcut + "</em>" : "";
          return '<div class="nm-row sq' + (it.enabled === false ? " off" : "") + '" data-r="10" data-fill="transparent" data-i="' + i + '"><span>' + esc(Lang.t(it.text[0], it.text[1])) + "</span>" + right + "</div>";
        }).join("");
        m._items = list;
        m.addEventListener("mousedown", function (e) { e.preventDefault(); });
        m.addEventListener("mouseover", function (e) {
          var row = e.target.closest(".nm-row");
          if (!row || m !== menuEl) return;
          var it = list[+row.dataset.i];
          if (it.children && it.enabled !== false) openSub(row); else closeSub();
        });
        m.addEventListener("click", function (e) {
          var row = e.target.closest(".nm-row");
          if (!row) return;
          var it = list[+row.dataset.i];
          if (it.enabled === false) return;
          if (it.children) { openSub(row); return; }
          closeMenu(); run(it.key);
        });
        document.body.appendChild(m);
        draw(m);
        return m;
      }
      function closeSub() { if (subEl) { subEl.remove(); subEl = null; } if (menuEl) menuEl.querySelectorAll(".nm-row.open").forEach(function (r) { r.classList.remove("open"); }); }
      function closeMenu() { closeSub(); if (menuEl) { menuEl.remove(); menuEl = null; } menuFrom = ""; root.querySelectorAll(".nt-mbtn.on").forEach(function (b) { b.classList.remove("on"); }); }
      function openMenu(list, x, y, from) {
        closeMenu();
        menuFrom = from || "";
        menuEl = buildMenu(list);
        menuEl.style.left = Math.max(4, Math.min(x, innerWidth - 216 - 4)) + "px";
        menuEl.style.top = Math.max(4, Math.min(y, innerHeight - menuHeight(list) - 4)) + "px";
        window.Squircle.draw(menuEl);
      }
      function openSub(row) {
        var it = menuEl._items[+row.dataset.i];
        if (subEl && subEl._owner === row) return;
        closeSub();
        row.classList.add("open");
        subEl = buildMenu(it.children); subEl._owner = row;
        var mx = menuEl.offsetLeft, my = menuEl.offsetTop;
        var x = mx + 8 + 216 - 8 - 2;
        if (x + 216 > innerWidth) x = mx + 8 - 216 - 8 + 2;
        var y = my + row.offsetTop - 8, below = y + menuHeight(it.children) - (innerHeight - 4);
        if (below > 0) y -= below;
        subEl.style.left = x + "px"; subEl.style.top = y + "px";
        window.Squircle.draw(subEl);
      }
      function outside(e) { if (menuEl && !e.target.closest(".nt-menu") && !e.target.closest(".nt-mbtn")) closeMenu(); }
      document.addEventListener("pointerdown", outside, true);
      root.addEventListener("mousedown", function (e) {
        if (e.target.closest(".nt-mbtn, .nt-modes, .nt-btn, .nt-x")) e.preventDefault();
      });
      root.addEventListener("click", function (e) {
        var mb = e.target.closest(".nt-mbtn"), md = e.target.closest(".nt-mode");
        if (mb) {
          if (menuFrom === mb.dataset.menu) { closeMenu(); return; }
          var br = mb.getBoundingClientRect();
          openMenu(barItems(mb.dataset.menu), br.left, br.bottom + 2, mb.dataset.menu);
          mb.classList.add("on");
        } else if (md && md.dataset.m !== S.mode) {
          S.mode = md.dataset.m; root.dataset.mode = S.mode;
          root.querySelectorAll(".nt-mode").forEach(function (x) { x.classList.toggle("on", x.dataset.m === S.mode); });
          if (S.mode === "note") { ta.focus(); } else if (S.barMode) { S.barMode = ""; layoutBar(); }
          info();
        }
      });
      ta.addEventListener("contextmenu", function (e) {
        e.preventDefault();
        openMenu(menuItems(), e.clientX, e.clientY, "");
      });

      // 고른 글 칠하기 (쓰는 칸이 포커스를 잃었을 때만)
      var hlEl = root.querySelector(".nt-hl");
      function hl() {
        var a = ta.selectionStart, b = ta.selectionEnd;
        if (document.activeElement === ta || a === b || S.mode !== "note") { hlEl.hidden = true; return; }
        hlEl.hidden = false;
        hlEl.style.top = ta.style.top || "45px";
        hlEl.style.width = ta.clientWidth + "px"; hlEl.style.height = ta.clientHeight + "px";
        hlEl.style.fontSize = ta.style.fontSize;
        hlEl.classList.toggle("nowrap", !S.wrap);
        var v = ta.value;
        hlEl.innerHTML = esc(v.slice(0, a)) + "<mark>" + esc(v.slice(a, b)) + "</mark>" + esc(v.slice(b)) + "\n";
        hlEl.scrollTop = ta.scrollTop; hlEl.scrollLeft = ta.scrollLeft;
      }
      ta.addEventListener("blur", hl); ta.addEventListener("focus", hl);
      ta.addEventListener("scroll", function () { if (!hlEl.hidden) { hlEl.scrollTop = ta.scrollTop; hlEl.scrollLeft = ta.scrollLeft; } });

      // ---- 쓰기 · 키 ----
      ta.addEventListener("input", function () {
        clearTimeout(timer); timer = setTimeout(save, 500);
        info(); if (S.barMode) refreshBar();
      });
      ["keyup", "click", "select", "focus"].forEach(function (ev) { ta.addEventListener(ev, info); });
      document.addEventListener("selectionchange", onSel);
      function onSel() { if (document.activeElement === ta) info(); }
      ta.addEventListener("keydown", function (e) {
        var ctrl = e.ctrlKey || e.metaKey, k = e.key.toLowerCase(), done = true;
        if (e.key === "F3") { if (S.query !== "") findNext(e.shiftKey); else openBar("find"); }
        else if (e.key === "F5") insertDateTime();
        else if (e.key === "Escape" && (menuEl || S.barMode !== "")) { if (menuEl) closeMenu(); else closeBar(); }
        else if (!ctrl) done = false;
        else if (k === "s") download();
        else if (k === "o") root.querySelector(".nt-file").click();
        else if (k === "n") run("new");
        else if (k === "f") openBar("find");
        else if (k === "h") openBar("replace");
        else if (k === "g") openBar("goto");
        else if (k === "y") document.execCommand("redo");
        else if (k === "=" || k === "+") setZoom(S.zoom + 0.1);
        else if (k === "-") setZoom(S.zoom - 0.1);
        else if (k === "0") setZoom(1);
        else done = false;
        if (done) e.preventDefault();
      });
      function onWheel(e) { if (!e.ctrlKey) return; e.preventDefault(); setZoom(S.zoom + (e.deltaY < 0 ? 0.1 : -0.1)); }
      ta.addEventListener("wheel", onWheel, { passive: false });
      function onKeyWin(e) { if (e.key === "Escape" && menuEl) closeMenu(); }
      root.addEventListener("keydown", onKeyWin);

      applyView(); placeholders(); layoutBar(); info();
      if (S.mode === "note") setTimeout(function () { ta.focus({ preventScroll: true }); }, 0);
      return function () {
        save(); closeMenu(); document.removeEventListener("selectionchange", onSel); document.removeEventListener("pointerdown", outside, true);
        // 창을 닫았으면 다음에 노트 쪽, 찾기 줄 없이 (글은 남음)
        setTimeout(function () { if (!ctx.win.isConnected) { S.mode = "note"; S.barMode = ""; } }, 0);
      };
    },
  });
})();
