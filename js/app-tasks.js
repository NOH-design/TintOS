// 앱 · 작업 관리자 (qml-shell/qml/apps/TasksApp.qml): 왼쪽 위 목록 상자(앱 · 백그라운드 프로그램 · 시작 프로그램),
// 오른쪽에 ∨(CPU · 메모리 · 네트워크), 기본 내용, 목록 바꾸기; 아래에 넓은 그래프.
// 숫자는 예시: 2초마다 조금씩 움직임(QML의 refreshUsage 주기, 그래프는 40칸 = 지난 80초).
// 앱 줄의 ×(닫기)와 백그라운드의 ×(끝내기 → 물음)는 그 줄을 목록에서 뺌. ∧ ∨는 우선순위.
(function () {
  var base = new URL("../", document.currentScript.src).href;
  var icon = function (name) { return base + "icons/" + name + ".svg"; };
  var T = function (ko, en) { return Lang.t(ko, en); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  var GB = 1073741824, MB = 1048576, TOTAL = 15.4 * GB;
  function amount(bytes) {
    return bytes >= GB ? (bytes / GB).toFixed(1) + " GB" : bytes >= MB ? (bytes / MB).toFixed(bytes >= 10 * MB ? 0 : 1) + " MB"
      : bytes >= 1024 ? Math.round(bytes / 1024) + " KB" : Math.round(bytes) + " B";
  }
  // 그래프의 네트워크 눈금 (QML amount: MB · GB는 소수 한 자리)
  function amountAxis(bytes) {
    return bytes >= GB ? (bytes / GB).toFixed(1) + " GB" : bytes >= MB ? (bytes / MB).toFixed(1) + " MB"
      : bytes >= 1024 ? Math.round(bytes / 1024) + " KB" : Math.round(bytes) + " B";
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function drift(v, step, a, b) { return clamp(v + (Math.random() - 0.5) * 2 * step, a, b); }

  // ── 예시 상태 (창을 닫았다 열거나 언어를 바꿔도 이어짐) ─────────────────────
  var S = {
    item: "cpu", view: "apps", adding: false, ending: null, menu: false,
    // 앱: 창 하나에 한 줄. own = 셸의 창(프로세스가 셸 하나라 –, 순서를 못 바꿈)
    apps: [
      { id: 1, ko: "작업 관리자", en: "Task manager", glyph: "grid", own: true, self: true },
      { id: 2, ko: "메모 · 회의 기록", en: "Notes · Meeting notes", glyph: "note", own: true },
      { id: 3, ko: "웹 브라우저", en: "Web browser", glyph: "grid", cpu: 7, base: 7, mem: 486 * MB, nice: 0 },
      { id: 4, ko: "사진 편집기", en: "Photo editor", glyph: "grid", cpu: 3, base: 3, mem: 231 * MB, nice: 5 },
      { id: 5, ko: "음악 플레이어", en: "Music player", glyph: "grid", cpu: 1, base: 1, mem: 74 * MB, nice: 0 },
    ],
    focused: 1,
    background: [
      { name: "tint-qml-shell", count: 1, cpu: 4, base: 4, mem: 512 * MB, own: true },
      { name: "tint-compositor", count: 1, cpu: 2, base: 2, mem: 85 * MB, own: true },
      { name: "pipewire", count: 2, cpu: 1, base: 1, mem: 18.4 * MB },
      { name: "fcitx5", count: 1, cpu: 0, base: 0, mem: 39 * MB },
      { name: "xdg-desktop-portal", count: 3, cpu: 0, base: 0, mem: 31 * MB },
      { name: "wireplumber", count: 1, cpu: 0, base: 0, mem: 24 * MB },
      { name: "NetworkManager", count: 1, cpu: 0, base: 0, mem: 21 * MB },
      { name: "bluetoothd", count: 1, cpu: 0, base: 0, mem: 6.2 * MB },
    ],
    catalog: [
      { id: "messenger", ko: "메신저", en: "Messenger", cko: "메시지 주고받기", cen: "Send and receive messages" },
      { id: "sync", ko: "클라우드 동기화", en: "Cloud sync", cko: "파일을 클라우드와 맞춤", cen: "Keep files in sync" },
      { id: "browser", ko: "웹 브라우저", en: "Web browser", cko: "인터넷 보기", cen: "Browse the web" },
      { id: "music", ko: "음악 플레이어", en: "Music player", cko: "음악 듣기", cen: "Listen to music" },
      { id: "photo", ko: "사진 편집기", en: "Photo editor", cko: "사진 다듬기", cen: "Touch up photos" },
      { id: "mail", ko: "메일", en: "Mail", cko: "메일 읽고 쓰기", cen: "Read and write email" },
    ],
    startup: ["messenger", "sync"],
    history: { cpu: [], mem: [], net: [] },
    now: { cpu: 12, mem: 42.6, net: 48 * 1024 },
  };
  // 처음 40칸(지난 80초)을 채워 둠
  (function () {
    for (var i = 0; i < 40; ++i) tick(true);
  })();
  function tick(silent) {
    var n = S.now;
    n.cpu = drift(n.cpu, 4, 4, 38);
    n.mem = drift(n.mem, 0.35, 40.5, 45.5);
    n.net = Math.random() < 0.08 ? 380 * 1024 + Math.random() * 900 * 1024 : drift(n.net, 26 * 1024, 6 * 1024, 160 * 1024);
    function add(list, v) { list.push(v); if (list.length > 40) list.shift(); }
    add(S.history.cpu, Math.round(n.cpu)); add(S.history.mem, Math.round(n.mem)); add(S.history.net, Math.round(n.net));
    if (silent) return;
    S.apps.forEach(function (a) { if (!a.own) { a.cpu = Math.round(drift(a.cpu, 2, Math.max(0, a.base - 3), a.base + 5)); a.mem = drift(a.mem, 1.2 * MB, a.mem * 0.98, a.mem * 1.02); } });
    S.background.forEach(function (b) { b.cpu = Math.round(drift(b.cpu, 1, Math.max(0, b.base - 1), b.base + 2)); b.mem = drift(b.mem, 0.2 * MB, b.mem * 0.99, b.mem * 1.01); });
  }

  var ITEMS = [["cpu", "CPU", "CPU"], ["mem", "메모리", "Memory"], ["net", "네트워크", "Network"]];
  var VIEWS = [["apps", "앱", "Apps"], ["background", "백그라운드", "Background"], ["startup", "시작 프로그램", "Startup"]];
  var COLS = [56, 76, 64, 74];
  function itemName() { var i = ITEMS.filter(function (x) { return x[0] === S.item; })[0]; return T(i[1], i[2]); }
  function shown(v) { return S.item === "net" ? (v > 0 ? amount(v) + "/s" : "0") : Math.round(v) + "%"; }
  function basics() {
    var list = S.history[S.item], now = list.length ? list[list.length - 1] : 0, top = 0, sum = 0;
    for (var i = 0; i < list.length; ++i) { top = Math.max(top, list[i]); sum += list[i]; }
    var rows = [[T("지금", "Now"), shown(now)], [T("평균", "Average"), shown(list.length ? sum / list.length : 0)], [T("최고", "Peak"), shown(top)]];
    if (S.item === "mem") rows.splice(1, 0, [T("사용", "In use"), amount(TOTAL * S.now.mem / 100) + " / " + amount(TOTAL)]);
    return rows;
  }
  function priority(nice) { return nice < 0 ? T("높음", "High") : nice > 0 ? T("낮음", "Low") : T("보통", "Normal"); }
  function label(a) { return T(a.ko, a.en); }

  // 그린 표시 (QML Canvas와 같은 선): ∧ ∨ × +
  var MARK = {
    up: '<path d="M1.5 7 5 3 8.5 7"/>', down: '<path d="M1.5 3 5 7 8.5 3"/>',
    close: '<path d="M2 2 8 8M8 2 2 8"/>', plus: '<path d="M5 1.5v7M1.5 5h7"/>',
  };
  function mark(kind, ink) {
    return '<svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="' + ink + '" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + MARK[kind] + "</svg>";
  }
  function key(kind, attrs, extra) {
    var danger = kind === "close";
    return '<div class="tk-key sq' + (danger ? " danger" : "") + (extra || "") + '" data-r="8" data-fill="' + (danger ? "rgba(174,113,141,.12)" : "rgba(128,136,178,.14)") + '" ' + attrs + ">" +
      mark(kind, danger ? "#ae718d" : "#27354d") + "</div>";
  }

  // ── 목록 상자의 머리와 줄 ──────────────────────────────────────────────
  function headHTML() {
    var title = S.view === "apps" ? T("앱", "Apps") : S.view === "background" ? T("백그라운드 프로그램", "Background programs") : S.adding ? T("추가할 앱", "Apps to add") : T("시작 프로그램", "Startup programs");
    var right = "";
    if (S.view !== "startup") {
      var cols = S.view === "apps" ? [["CPU", "CPU"], ["메모리", "Memory"], ["우선순위", "Priority"], ["", ""]] : [["CPU", "CPU"], ["메모리", "Memory"], ["", ""]];
      right = '<div class="tk-cols">' + cols.map(function (c, i) {
        return '<span style="width:' + (S.view === "background" && i === 2 ? 34 : COLS[i]) + 'px">' + esc(T(c[0], c[1])) + "</span>";
      }).join("") + "</div>";
    } else {
      right = '<div class="tk-add sq" data-r="8" data-fill="rgba(128,136,178,.14)"><span>' + esc(S.adding ? T("완료", "Done") : T("추가", "Add")) + "</span></div>";
    }
    return '<span class="tk-title">' + esc(title) + "</span>" + right;
  }
  function addRows() { return S.catalog.filter(function (a) { return S.startup.indexOf(a.id) < 0; }); }
  function rowsHTML() {
    var empty = "", html = "";
    if (S.view === "apps") {
      if (!S.apps.length) empty = T("현재 실행 중인 창이 없습니다.", "No windows open.");
      html = S.apps.map(function (a) {
        var on = a.id === S.focused;
        var cells = a.own ? ["–", "–", "–"] : [a.cpu + "%", amount(a.mem), priority(a.nice)];
        return '<div class="tk-row app sq' + (on ? " on" : "") + '" data-id="' + a.id + '" data-r="10" data-fill="' + (on ? "rgba(60,86,221,.12)" : "transparent") + '">' +
          '<img class="tk-glyph" src="' + icon(a.glyph) + '" alt=""><span class="tk-name">' + esc(label(a)) + "</span>" +
          '<div class="tk-cells">' + cells.map(function (c, i) { return '<span style="width:' + COLS[i] + 'px">' + esc(c) + "</span>"; }).join("") +
          '<div class="tk-keys" style="width:' + COLS[3] + 'px">' +
            key("up", 'data-act="up" data-id="' + a.id + '"', a.own ? " off" : "") +
            key("down", 'data-act="down" data-id="' + a.id + '"', a.own ? " off" : "") +
            key("close", 'data-act="close" data-id="' + a.id + '"') +
          "</div></div></div>";
      }).join("");
    } else if (S.view === "background") {
      if (!S.background.length) empty = T("읽는 중입니다.", "Reading…");
      html = S.background.map(function (b, i) {
        return '<div class="tk-row back sq" data-r="10" data-fill="transparent"><span class="tk-name">' + esc(b.name + (b.count > 1 ? "  ×" + b.count : "")) + "</span>" +
          '<div class="tk-cells"><span style="width:' + COLS[0] + 'px">' + b.cpu + '%</span><span style="width:' + COLS[1] + 'px">' + esc(amount(b.mem)) + "</span>" +
          '<div class="tk-endcell">' + (b.own ? "" : key("close", 'data-act="end" data-i="' + i + '"')) + "</div></div></div>";
      }).join("");
    } else {
      var list = S.adding ? addRows() : S.startup.map(function (id) { return S.catalog.filter(function (c) { return c.id === id; })[0]; });
      if (!list.length) empty = S.adding ? T("추가할 수 있는 앱이 없습니다.", "No apps to add.") : T("로그인하면 함께 열릴 앱이 없습니다. \"추가\"로 고르세요.", "No apps open at sign-in. Choose some with \"Add\".");
      html = list.map(function (a) {
        return '<div class="tk-row start sq" data-r="10" data-fill="transparent"><img class="tk-glyph" src="' + icon("grid-grey") + '" alt="">' +
          '<span class="tk-sname">' + esc(T(a.ko, a.en)) + '</span><span class="tk-comment">' + esc(T(a.cko, a.cen)) + "</span>" +
          '<div class="tk-skey">' + (S.adding ? key("plus", 'data-act="add" data-sid="' + a.id + '"') : key("close", 'data-act="remove" data-sid="' + a.id + '"')) + "</div></div>";
      }).join("");
    }
    return (empty ? '<div class="tk-empty">' + esc(empty) + "</div>" : "") + html;
  }
  function basicsHTML() {
    return basics().map(function (r, i) { return '<div class="tk-basic' + (i === 0 ? " first" : "") + '"><span>' + esc(r[0]) + "</span><b>" + esc(r[1]) + "</b></div>"; }).join("");
  }
  function switchHTML() {
    var W = [0.2, 0.36, 0.44];
    return VIEWS.map(function (v, i) {
      var on = S.view === v[0];
      return '<div class="tk-part sq' + (on ? " on" : "") + '" data-view="' + v[0] + '" data-r="9" data-fill="' + (on ? "#ffffff" : "transparent") + '" style="flex:' + W[i] + ' 0 0">' +
        "<span>" + esc(T(v[1], v[2])) + "</span></div>";
    }).join("");
  }
  function menuHTML() {
    return ITEMS.map(function (i) {
      return '<div class="tk-mrow sq" data-item="' + i[0] + '" data-r="10" data-fill="transparent"><span>' + esc(T(i[1], i[2])) + "</span>" +
        (S.item === i[0] ? "<i>✓</i>" : "") + "</div>";
    }).join("");
  }

  function render() {
    var card = 'data-r="14" data-fill="rgba(255,255,255,.8)" data-stroke="#e4e9f3"';
    return '<div class="tk">' +
      '<div class="tk-list sq" ' + card + '><div class="tk-head"></div><div class="tk-scroll"><div class="tk-rows"></div></div></div>' +
      '<div class="tk-side">' +
        '<div class="tk-chooser sq" data-r="12" data-fill="rgba(255,255,255,.8)" data-stroke="#e4e9f3"><span class="tk-item"></span>' + mark("down", "#27354d") + "</div>" +
        '<div class="tk-basics sq" ' + card + '><div class="tk-bhead"><b data-ko="기본 내용" data-en="Overview"></b><span data-ko="지난 80초" data-en="Last 80 seconds"></span></div><div class="tk-brows"></div></div>' +
        '<div class="tk-switch sq" data-r="12" data-fill="rgba(128,136,178,.14)"><div class="tk-parts"></div></div>' +
      "</div>" +
      '<div class="tk-graph sq" ' + card + '><b class="tk-gname"></b><span class="tk-gnow"></span><canvas></canvas></div>' +
      '<div class="tk-menu sq" data-r="14" data-fill="#f9fbff" data-stroke="#dce3ef" hidden></div>' +
      '<div class="tk-dialog" hidden><div class="tk-dcard sq" data-r="16" data-fill="#f9fbff" data-stroke="#dce3ef">' +
        '<div class="tk-dtitle"></div><div class="tk-dbody"></div>' +
        '<div class="tk-dbtns"><div class="tk-btn danger sq" data-r="12" data-fill="#ae718d" data-act="end-now"><svg class="sheen"></svg><span data-ko="끝내기" data-en="End"></span></div>' +
        '<div class="tk-btn sq" data-r="12" data-fill="#eef3fc" data-stroke="#dce3ef" data-act="end-cancel"><span data-ko="취소" data-en="Cancel"></span></div></div>' +
      "</div></div>" +
      "</div>";
  }

  function mount(body, ctx) {
    var root = body.querySelector(".tk"), cv = root.querySelector("canvas");
    function draw(el) { el.querySelectorAll(".sq[data-r]").forEach(window.Squircle.draw); }
    function paintHead() { var h = root.querySelector(".tk-head"); h.innerHTML = headHTML(); draw(h); }
    function paintRows() { var r = root.querySelector(".tk-rows"); r.innerHTML = rowsHTML(); draw(r); }
    function paintSide() {
      root.querySelector(".tk-item").textContent = itemName();
      root.querySelector(".tk-brows").innerHTML = basicsHTML();
      var p = root.querySelector(".tk-parts"); p.innerHTML = switchHTML(); draw(p);
      root.querySelector(".tk-gname").textContent = itemName();
      root.querySelector(".tk-gnow").textContent = basics()[0][1];
    }
    // 숫자만 바뀌는 때: 줄을 다시 만들지 않고 칸의 글자만 (올려 둔 줄의 색이 깜박이지 않게)
    function paintCells() {
      if (S.view === "apps") root.querySelectorAll(".tk-row.app").forEach(function (row) {
        var a = S.apps.filter(function (x) { return x.id === +row.dataset.id; })[0], c = row.querySelectorAll(".tk-cells > span");
        if (a && !a.own) { c[0].textContent = a.cpu + "%"; c[1].textContent = amount(a.mem); c[2].textContent = priority(a.nice); }
      });
      else if (S.view === "background") root.querySelectorAll(".tk-row.back").forEach(function (row, i) {
        var b = S.background[i], c = row.querySelectorAll(".tk-cells > span");
        if (b) { c[0].textContent = b.cpu + "%"; c[1].textContent = amount(b.mem); }
      });
    }
    // ── 그래프 (QML onPaint 그대로) ──
    function paintGraph() {
      var w = cv.clientWidth, h = cv.clientHeight, dpr = window.devicePixelRatio || 1;
      if (!w || !h) return;
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
      var c = cv.getContext("2d");
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
      var list = S.history[S.item], what = S.item;
      var top = what === "net" ? Math.max(1024, Math.max.apply(null, list.length ? list : [0])) : 100;
      var left = 46, gw = w - left, top0 = 8, gh = h - 16;
      c.font = '11px "IBM Plex Sans KR", sans-serif'; c.textBaseline = "middle"; c.textAlign = "right";
      for (var g = 0; g <= 4; ++g) {
        var gy = top0 + gh * g / 4;
        c.strokeStyle = "#dce3ef"; c.lineWidth = 1;
        c.beginPath(); c.moveTo(left, Math.round(gy) + 0.5); c.lineTo(w, Math.round(gy) + 0.5); c.stroke();
        c.fillStyle = "#596b86";
        c.fillText(what === "net" ? amountAxis(top * (4 - g) / 4) : (100 - 25 * g) + "%", left - 8, gy);
      }
      if (list.length < 2) return;
      var step = gw / 39;
      function px(i) { return w - (list.length - 1 - i) * step; }
      function py(i) { return top0 + gh - gh * Math.min(1, list[i] / top); }
      c.beginPath(); c.moveTo(px(0), top0 + gh);
      for (var i = 0; i < list.length; ++i) c.lineTo(px(i), py(i));
      c.lineTo(px(list.length - 1), top0 + gh); c.closePath();
      c.fillStyle = "rgba(60,86,221,.14)"; c.fill();
      c.strokeStyle = "#3c56dd"; c.lineWidth = 2; c.lineJoin = "round"; c.lineCap = "round";
      c.beginPath();
      for (var k = 0; k < list.length; ++k) { if (k === 0) c.moveTo(px(k), py(k)); else c.lineTo(px(k), py(k)); }
      c.stroke();
    }
    function paintAll() { paintHead(); paintRows(); paintSide(); paintGraph(); }
    paintAll();

    // ── ∨ 항목 메뉴 (TintMenu: 폭 224, 줄 43, 고른 것에 ✓) ──
    var menu = root.querySelector(".tk-menu");
    function openMenu(show) {
      S.menu = show; menu.hidden = !show;
      root.querySelector(".tk-chooser").classList.toggle("open", show);
      if (show) { menu.innerHTML = menuHTML(); draw(menu); window.Squircle.draw(menu); }
    }
    // ── 끝내기 물음 (TintDialog) ──
    var dialog = root.querySelector(".tk-dialog");
    function askEnd(b) {
      S.ending = b;
      root.querySelector(".tk-dtitle").textContent = T("\"" + b.name + "\"을(를) 끝낼까요?", "End \"" + b.name + "\"?");
      root.querySelector(".tk-dbody").textContent = T((b.count > 1 ? "프로세스 " + b.count + "개가 함께 끝납니다. " : "") + "이 프로그램을 쓰는 기능이 멈출 수 있습니다.",
        (b.count > 1 ? b.count + " processes will end together. " : "") + "Features that use this program may stop working.");
      dialog.hidden = false; draw(dialog);
      var btn = dialog.querySelector(".tk-btn.danger"); if (window.Quick && Quick.sheen) Quick.sheen(btn);
    }
    function closeDialog() { S.ending = null; dialog.hidden = true; }
    if (S.ending) askEnd(S.ending);
    if (S.menu) openMenu(true);

    root.addEventListener("click", function (e) {
      var t = e.target;
      if (!dialog.hidden) {
        var b = t.closest(".tk-btn");
        if (!b) return;
        if (b.dataset.act === "end-now" && S.ending) { var i = S.background.indexOf(S.ending); if (i >= 0) S.background.splice(i, 1); paintRows(); }
        closeDialog(); return;
      }
      if (t.closest(".tk-chooser")) { openMenu(!S.menu); return; }
      var m = t.closest(".tk-mrow");
      if (m) { S.item = m.dataset.item; openMenu(false); paintSide(); paintGraph(); return; }
      if (S.menu) openMenu(false);
      var part = t.closest(".tk-part");
      if (part) { if (S.view !== part.dataset.view) { S.view = part.dataset.view; S.adding = false; paintHead(); paintRows(); paintSide(); root.querySelector(".tk-scroll").scrollTop = 0; } return; }
      if (t.closest(".tk-add")) { S.adding = !S.adding; paintHead(); paintRows(); return; }
      var k = t.closest(".tk-key");
      if (k) {
        var act = k.dataset.act;
        if (act === "up" || act === "down") {
          var a = S.apps.filter(function (x) { return x.id === +k.dataset.id; })[0];
          if (!a || a.own) return;
          var now = a.nice, next = act === "up" ? (now > 0 ? 0 : -5) : (now < 0 ? 0 : Math.min(19, now + 5));
          if (next !== now) { a.nice = next; paintCells(); }
        } else if (act === "close") {
          var id = +k.dataset.id;
          // 이 창(작업 관리자)의 ×는 이 창을 닫음
          if (S.apps.some(function (x) { return x.id === id && x.self; })) { ctx.close(); return; }
          S.apps = S.apps.filter(function (x) { return x.id !== id; });
          paintRows();
        } else if (act === "end") askEnd(S.background[+k.dataset.i]);
        else if (act === "add") { S.startup.push(k.dataset.sid); paintRows(); }
        else if (act === "remove") { S.startup = S.startup.filter(function (x) { return x !== k.dataset.sid; }); paintRows(); }
        return;
      }
      var row = t.closest(".tk-row.app");
      if (row) { S.focused = +row.dataset.id; paintRows(); }
    });
    function onKey(e) {
      if (e.key !== "Escape") return;
      if (!dialog.hidden) closeDialog(); else if (S.menu) openMenu(false);
    }
    document.addEventListener("keydown", onKey);
    function outside(e) { if (S.menu && !e.target.closest(".tk-menu") && !e.target.closest(".tk-chooser")) openMenu(false); }
    document.addEventListener("pointerdown", outside, true);

    var timer = setInterval(function () { tick(false); paintCells(); paintSide(); paintGraph(); }, 2000);
    // 창 크기가 바뀌면(최대화 · 화면 크기) 그래프를 다시
    var ro = window.ResizeObserver ? new ResizeObserver(function () { paintGraph(); }) : null;
    if (ro) ro.observe(cv);
    return function () {
      clearInterval(timer);
      if (ro) ro.disconnect();
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", outside, true);
    };
  }

  Win.register("tasks", {
    ko: "작업 관리자", en: "Task manager", size: [820, 640],
    // (img가 아닌 svg: 창을 최대화하면 window.js가 ".max img" 첫 그림을 바꿔 끼움)
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="#5D7096" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
    render: render,
    mount: mount,
  });
})();
