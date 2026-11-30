// 위젯 단위 (Main.qml widgetColumn · WidgetCard · 위젯 추가, components/DayTodos.qml · WeatherCard.qml · MediaCard.qml).
// 처음에는 TintOS 기본과 같이 달력 · 알림. "＋ 위젯 추가"로 빠른 제어 · 작업 관리자 · 클립보드 기록 · 미디어 · 미디어(크게) · 날씨를 더함.
// 할 일만 이 브라우저에 남고(지울 수 있음), 더한 위젯은 새로 열면 기본으로 돌아감.
(function () {
  var base = new URL("../", document.currentScript.src).href;
  var icon = function (name) { return base + "icons/" + name + ".svg"; };
  var T = function (ko, en) { return Lang.t(ko, en); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  // 위젯 종류 (Main.qml widgetKinds의 순서)
  var KINDS = [["quick", "빠른 제어", "Quick controls"], ["calendar", "달력", "Calendar"], ["notices", "알림", "Notifications"],
    ["tasks", "작업 관리자", "Task manager"], ["clipboard", "클립보드 기록", "Clipboard"], ["media", "미디어", "Media"],
    ["mediaLarge", "미디어 (크게)", "Media (large)"], ["weather", "날씨", "Weather"]];
  var S = { on: ["calendar", "notices"], offset: 0, day: dayKey(new Date()), adding: false, picker: false, clips: [], todos: {} };
  try { S.todos = JSON.parse(localStorage.getItem("tintos-todos") || "{}") || {}; } catch (e) { S.todos = {}; }
  function saveTodos() { try { localStorage.setItem("tintos-todos", JSON.stringify(S.todos)); } catch (e) {} }
  function dayKey(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function isOn(key) { return S.on.indexOf(key) >= 0; }
  function missing() { return KINDS.filter(function (k) { return !isOn(k[0]); }); }

  var DAYS = ["일", "월", "화", "수", "목", "금", "토"], DAYS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var CARD = 'data-r="16" data-fill="rgba(244,247,253,.78)" data-stroke="rgba(143,170,216,.62)"';
  var ROW = 'data-r="10" data-fill="rgba(255,255,255,.8)"';
  function card(kind, ko, en, body, extra) {
    return '<div class="card sq w-' + kind + '" ' + CARD + (extra || "") + '><div class="title">' + esc(T(ko, en)) + "</div>" + body + "</div>";
  }

  // ── 달력 + 그날의 할 일 ─────────────────────────────────────────
  function calendarHTML() {
    var now = new Date(), month = new Date(now.getFullYear(), now.getMonth() + S.offset, 1), y = month.getFullYear(), m = month.getMonth();
    var first = month.getDay(), days = new Date(y, m + 1, 0).getDate(), ko = Lang.get() === "ko";
    var grid = (ko ? DAYS : DAYS_EN).map(function (d) { return '<div class="wd">' + d + "</div>"; }).join("");
    for (var i = 0; i < 42; i++) {
      var d = i - first + 1, inMonth = d > 0 && d <= days;
      if (!inMonth) { grid += '<div class="day"></div>'; continue; }
      var key = dayKey(new Date(y, m, d)), today = S.offset === 0 && d === now.getDate(), picked = !today && key === S.day;
      var left = (S.todos[key] || []).filter(function (r) { return !r.done; }).length;
      grid += '<div class="day pick sq' + (today ? " today" : "") + '" data-key="' + key + '" data-r="8" data-fill="' + (today ? "#3c56dd" : "transparent") + '"' +
        (picked ? ' data-stroke="#3c56dd" data-bw="1.5"' : "") + "><span>" + d + "</span>" + (left ? '<i class="dot"></i>' : "") + "</div>";
    }
    var p = S.day.split("-"), rows = S.todos[S.day] || [], done = rows.filter(function (r) { return r.done; }).length;
    var head = ko ? Number(p[1]) + "월 " + Number(p[2]) + "일 할 일" : "To-dos for " + MONTHS[Number(p[1]) - 1].slice(0, 3) + " " + Number(p[2]);
    var list = rows.map(function (r, i) {
      return '<div class="todo' + (r.done ? " done" : "") + '" data-i="' + i + '">' +
        '<div class="box sq" data-r="6" data-fill="' + (r.done ? "#3c56dd" : "transparent") + '"' + (r.done ? "" : ' data-stroke="#52617a" data-bw="1.5"') + ">" +
          (r.done ? '<svg viewBox="0 0 10 10" width="10" height="10"><path d="M1.5 5.2 4 7.8 8.5 2.5" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' : "") + "</div>" +
        '<div class="text">' + esc(r.text) + "</div>" +
        '<div class="off sq" data-r="7" data-fill="rgba(174,113,141,.12)"><svg viewBox="0 0 8 8" width="8" height="8"><path d="M1 1 7 7M7 1 1 7" stroke="#ae718d" stroke-width="1.4" stroke-linecap="round"/></svg></div></div>';
    }).join("");
    var add = S.adding
      ? '<div class="todo-add editing sq" data-r="10" data-fill="#f4f6fb" data-stroke="#3c56dd"><input class="todo-input" placeholder="' + esc(T("할 일 추가", "Add a to-do")) + '"></div>'
      : '<div class="todo-add sq" data-r="10" data-fill="rgba(128,136,178,.14)"><span>' + esc(T("할 일 추가", "Add a to-do")) + "</span></div>";
    return card("calendar", "달력", "Calendar",
      '<div class="cal"><div class="cal-head"><span class="month">' + (ko ? y + "년 " + (m + 1) + "월" : MONTHS[m] + " " + y) + "</span>" +
        '<div class="nav prev sq" data-r="8" data-fill="transparent">‹</div><div class="nav next sq" data-r="8" data-fill="transparent">›</div></div>' +
        '<div class="grid">' + grid + "</div>" +
        '<div class="todos"><div class="rule"></div><div class="head"><span>' + head + "</span>" + (rows.length ? '<span class="count">' + done + " / " + rows.length + "</span>" : "") + "</div>" +
          (rows.length ? list : '<div class="none">' + esc(T("할 일이 없습니다.", "No to-dos.")) + "</div>") +
          '<div class="gap"></div>' + add + "</div></div>");
  }

  // ── 알림 ───────────────────────────────────────────────────────
  function noticesHTML() {
    return card("notices", "알림", "Notifications", '<div class="notice sq" ' + ROW + "><span>" + esc(T("새로운 알림이 없습니다.", "No new notifications.")) + "</span></div>");
  }

  // ── 빠른 제어 (작은 칸 일곱 + 밝기 · 소리) ─────────────────────────
  function quickHTML() {
    return card("quick", "빠른 제어", "Quick controls",
      '<div class="q-wrap"><div class="q-tiles">' + Quick.TILES.map(function (t) { return Quick.tileHTML(t, true); }).join("") + "</div>" +
      '<div class="q-levels">' + Quick.levelHTML("brightness", "sun") + Quick.levelHTML("volume", "speaker") + "</div></div>");
  }

  // ── 작업 관리자 (CPU · 메모리 · 네트워크 줄 + 창 목록) ──────────────
  function tasksHTML() {
    var meter = function (ko, en) { return '<div class="meter"><div class="m-text">' + esc(T(ko, en)) + '</div><div class="m-bar"><div></div></div></div>'; };
    return card("tasks", "작업 관리자", "Task manager",
      '<div class="t-open w-open sq" data-r="8" data-fill="rgba(255,255,255,.8)"><svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="#27354d" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 3 5 7 8.5 3"/></svg></div>' +
      '<div class="meters">' + meter("CPU 0%", "CPU 0%") + meter("메모리 0%", "Memory 0%") + meter("네트워크 0", "Network 0") + "</div>" +
      '<div class="notice center sq" ' + ROW + "><span>" + esc(T("현재 실행 중인 창이 없습니다.", "No windows open.")) + "</span></div>");
  }

  // ── 클립보드 기록 (이 페이지에서 복사한 글이 모임) ─────────────────
  function clipTime(at) {
    var min = Math.floor((Date.now() - at) / 60000);
    return min < 1 ? T("방금", "Just now") : min < 60 ? T(min + "분 전", min + " min ago") : T(Math.floor(min / 60) + "시간 전", Math.floor(min / 60) + " h ago");
  }
  function clipboardHTML() {
    var link = function (t) { return /^(https?|ftp):\/\/\S+$/.test(t.trim()); };
    var rows = S.clips.slice(0, 5).map(function (c, i) {
      return '<div class="clip sq" data-i="' + i + '" data-r="12" data-fill="transparent"><div class="c-ico sq" data-r="10" data-fill="rgba(223,232,250,.6)"><img src="' + icon((link(c.text) ? "arrow" : "note") + "-grey") + '" alt=""></div>' +
        '<div class="c-text"><div class="c-main">' + esc(c.text.trim().replace(/\s+/g, " ").slice(0, 120)) + '</div><div class="c-sub">' + clipTime(c.at) + " · " + (link(c.text) ? T("링크", "Link") : T("텍스트", "Text")) + "</div></div>" +
        '<div class="c-off sq" data-r="8" data-fill="transparent"><img src="' + icon("x-grey") + '" alt=""></div></div>';
    }).join("");
    return card("clipboard", "클립보드 기록", "Clipboard",
      S.clips.length ? '<div class="clips">' + rows + "</div>" : '<div class="notice sq" ' + ROW + "><span>" + esc(T("복사한 것이 여기에 모입니다.", "Things you copy show up here.")) + "</span></div>");
  }

  // ── 미디어 (재생 중인 것이 없을 때의 카드: 바탕 #c9d3ee, 모서리 = 높이 / 6) ─
  function mediaHTML(unit) {
    return '<div class="media" data-unit="' + unit + '" style="width:' + 480 * unit + "px;height:" + 200 * unit + 'px"><canvas></canvas>' +
      '<div class="md-title" style="left:' + 22 * unit + "px;top:" + 18 * unit + "px;width:" + (480 - 80) * unit + "px;font-size:" + Math.max(12, 20 * unit) + 'px">' + esc(T("재생 중인 미디어가 없습니다", "Nothing playing")) + "</div>" +
      '<div class="md-expand" style="right:' + 14 * unit + "px;top:" + 12 * unit + "px;width:" + 30 * unit + "px;height:" + 30 * unit + 'px"></div></div>';
  }
  function drawMedia(el) {
    var unit = +el.dataset.unit, open = el.classList.contains("open"), w = 480 * unit, h = (open ? 640 : 200) * unit, dpr = window.devicePixelRatio || 1;
    el.style.height = h + "px";
    var cv = el.querySelector("canvas"); cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + "px"; cv.style.height = h + "px";
    var c = cv.getContext("2d"); c.scale(dpr, dpr);
    c.save(); c.clip(new Path2D(window.Squircle.shapePath(w, h, open ? 34 * unit : h / 6, 0, 0.6)));
    c.fillStyle = "#c9d3ee"; c.fillRect(0, 0, w, h);
    if (open) { var g = c.createLinearGradient(0, h * 0.54, 0, h); g.addColorStop(0, "rgba(10,14,28,0)"); g.addColorStop(1, "rgba(10,14,28,0.72)"); c.fillStyle = g; c.fillRect(0, h * 0.54, w, h * 0.46); }
    c.restore();
    var ink = open ? "#fff" : "#263147";
    el.querySelector(".md-title").style.color = ink;
    el.querySelector(".md-title").style.display = open ? "none" : "";
    // 표시 (원 없이): 이전 · 재생 · 다음, 360 × 64
    c.save(); c.translate((w - 360 * unit) / 2, open ? h - (22 + 64) * unit : h / 2 + 30 * unit - 32 * unit); c.scale(unit, unit);
    c.fillStyle = ink; c.beginPath();
    c.moveTo(165, 12); c.lineTo(165, 52); c.lineTo(203, 32); c.closePath();
    c.moveTo(62, 17); c.lineTo(62, 47); c.lineTo(40, 32); c.closePath(); c.rect(35, 17, 5, 30);
    c.moveTo(298, 17); c.lineTo(298, 47); c.lineTo(320, 32); c.closePath(); c.rect(320, 17, 5, 30);
    c.fill(); c.restore();
    // 펼치기 표시 (오른쪽 위)
    var ex = el.querySelector(".md-expand");
    ex.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="' + ink + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + (open ? "M3 10 8 5 13 10" : "M3 6 8 11 13 6") + '"/></svg>';
  }

  // ── 날씨 (Open-Meteo, 키 없음 — WeatherCard.qml과 같은 곳) ──────────
  var PLACES = [["서울특별시", "Seoul", 37.5665, 126.978], ["부산광역시", "Busan", 35.1796, 129.0756], ["대구광역시", "Daegu", 35.8714, 128.6014], ["인천광역시", "Incheon", 37.4563, 126.7052],
    ["광주광역시", "Gwangju", 35.1595, 126.8526], ["대전광역시", "Daejeon", 36.3504, 127.3845], ["울산광역시", "Ulsan", 35.5384, 129.3114], ["세종특별자치시", "Sejong", 36.48, 127.289],
    ["경기도", "Gyeonggi", 37.2752, 127.0095], ["강원특별자치도", "Gangwon", 37.8813, 127.7298], ["충청북도", "North Chungcheong", 36.6357, 127.4917], ["충청남도", "South Chungcheong", 36.6588, 126.6728],
    ["전북특별자치도", "North Jeolla", 35.8203, 127.1088], ["전라남도", "South Jeolla", 34.8161, 126.4629], ["경상북도", "North Gyeongsang", 36.576, 128.5056], ["경상남도", "South Gyeongsang", 35.2383, 128.6924],
    ["제주특별자치도", "Jeju", 33.4996, 126.5312]];
  var W = { place: 0, data: null, failed: false, loading: false, beat: 0, menu: false };
  try { var sp = +localStorage.getItem("tintos-weather-place"); if (sp >= 0 && sp < PLACES.length) W.place = sp; } catch (e) {}
  function readWeather() {
    if (W.loading) return;
    W.loading = true;
    var p = PLACES[W.place];
    fetch("https://api.open-meteo.com/v1/forecast?latitude=" + p[2] + "&longitude=" + p[3] +
      "&current=temperature_2m,weather_code,is_day&hourly=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min&timezone=Asia%2FSeoul&timeformat=unixtime&forecast_days=2")
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) {
        var now = new Date(), hours = [], first = j.hourly.time.findIndex(function (t) { return new Date(t * 1000) > now; });
        for (var k = 0; k < 4 && first >= 0; ++k) {
          var i = first + 2 + k * 3;
          if (i >= j.hourly.time.length) break;
          hours.push({ hour: new Date(j.hourly.time[i] * 1000).getHours(), temp: Math.round(j.hourly.temperature_2m[i]), code: j.hourly.weather_code[i], day: j.hourly.is_day[i] === 1 });
        }
        W.data = { temp: Math.round(j.current.temperature_2m), code: j.current.weather_code, day: j.current.is_day === 1,
          high: Math.round(j.daily.temperature_2m_max[0]), low: Math.round(j.daily.temperature_2m_min[0]), hours: hours };
        W.failed = false;
      })
      .catch(function () { W.failed = W.data === null; })
      .then(function () { W.loading = false; if (isOn("weather")) render(); else if (S.picker) renderPicker(); });
  }
  function words(code) {
    return code === 0 ? T("맑음", "Clear") : code <= 2 ? T("구름 조금", "Partly cloudy") : code === 3 ? T("흐림", "Cloudy") : code <= 48 ? T("안개", "Fog")
      : code <= 67 || (code >= 80 && code <= 82) ? T("비", "Rain") : code <= 77 || code === 85 || code === 86 ? T("눈", "Snow") : T("뇌우", "Thunderstorm");
  }
  function skyKind(code, day) { return code <= 1 ? (day ? "sun" : "moon") : code <= 48 ? "cloud" : (code <= 67 || (code >= 80 && code <= 82) || code >= 95) ? "rain" : "snow"; }
  var moonPhase = (function () { var d = (Date.now() - Date.UTC(2000, 0, 6, 18, 14)) / 86400000; return ((d % 29.530588) + 29.530588) % 29.530588 / 29.530588; })();
  function drawSky(cv, kind, t) {
    var size = +cv.dataset.size, dpr = window.devicePixelRatio || 1;
    cv.width = size * dpr; cv.height = size * dpr; cv.style.width = size + "px"; cv.style.height = size + "px";
    var c = cv.getContext("2d"); c.scale(dpr, dpr);
    var w = size, h = size, cx = w / 2, cy = h / 2, r = Math.min(w, h) * 0.36, b = Math.sin(t * Math.PI * 2);
    function cloud(dx, dy, s) {
      c.fillStyle = "#bec8de"; c.beginPath();
      c.arc(cx - r * 0.45 * s + dx, cy + dy, r * 0.55 * s, 0, Math.PI * 2);
      c.arc(cx + r * 0.15 * s + dx, cy - r * 0.25 * s + dy, r * 0.7 * s, 0, Math.PI * 2);
      c.arc(cx + r * 0.7 * s + dx, cy + r * 0.1 * s + dy, r * 0.5 * s, 0, Math.PI * 2);
      c.fill();
    }
    if (kind === "sun") { c.fillStyle = "#f4c48f"; c.beginPath(); c.arc(cx, cy, r * (1 + 0.04 * b), 0, Math.PI * 2); c.fill(); }
    else if (kind === "moon") {
      c.fillStyle = "#d4d9e6"; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill();
      var k = Math.cos(2 * Math.PI * moonPhase), waxing = moonPhase < 0.5;
      c.save(); c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.clip();
      c.fillStyle = "#ece6cd"; c.beginPath(); c.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2, !waxing);
      c.ellipse(cx, cy, Math.abs(k) * r, r, 0, 0, Math.PI * 2); c.fill(k < 0 ? "nonzero" : "evenodd"); c.restore();
    } else {
      cloud(1.5 * b, 0, 1);
      if (kind === "rain" || kind === "snow") {
        c.strokeStyle = "#7896d2"; c.fillStyle = "#9fb0d8"; c.lineWidth = 2; c.lineCap = "round";
        for (var i = 0; i < 3; ++i) {
          var x = cx - r * 0.5 + i * r * 0.5, y = cy + r * 0.75 + 2 * Math.sin((t + i / 3) * Math.PI * 2);
          if (kind === "rain") { c.beginPath(); c.moveTo(x, y); c.lineTo(x - 2, y + 6); c.stroke(); } else { c.beginPath(); c.arc(x, y + 3, 2, 0, Math.PI * 2); c.fill(); }
        }
      }
    }
  }
  function weatherHTML() {
    var p = PLACES[W.place], d = W.data, body;
    if (!d) body = '<div class="wx-wait">' + esc(W.failed ? T("날씨를 가져오지 못했습니다. 인터넷 연결을 확인하세요.", "Couldn't get the weather. Check your connection.") : T("날씨를 가져오는 중입니다.", "Getting the weather…")) + "</div>";
    else {
      var hours = [{ label: T("지금", "Now"), temp: d.temp, code: d.code, day: d.day }].concat(d.hours.map(function (h) {
        return { label: Lang.get() === "ko" ? h.hour + "시" : (h.hour % 12 || 12) + (h.hour < 12 ? " AM" : " PM"), temp: h.temp, code: h.code, day: h.day };
      }));
      body = '<canvas class="sky" data-size="48" data-kind="' + skyKind(d.code, d.day) + '" style="left:12px;top:38px"></canvas>' +
        '<div class="wx-deg">' + d.temp + "°</div>" +
        '<div class="wx-now"><div class="wx-words">' + words(d.code) + '</div><div class="wx-hl">' + T("최고 " + d.high + "° · 최저 " + d.low + "°", "High " + d.high + "° · Low " + d.low + "°") + "</div></div>" +
        '<div class="wx-rule"></div><div class="wx-hours">' + hours.map(function (h) {
          return '<div class="wx-h"><div class="wx-label">' + h.label + '</div><canvas class="sky" data-size="26" data-kind="' + skyKind(h.code, h.day) + '"></canvas><div class="wx-t">' + h.temp + "°</div></div>";
        }).join("") + "</div>";
    }
    var menu = W.menu ? '<div class="wx-menu sq" data-r="12" data-fill="#f9fbff" data-stroke="#dce3ef">' + PLACES.map(function (q, i) {
      return '<div class="wx-item' + (i === W.place ? " on" : "") + '" data-i="' + i + '">' + esc(Lang.get() === "ko" ? q[0] : q[1]) + "</div>";
    }).join("") + "</div>" : "";
    return '<div class="card sq w-weather" ' + CARD + '><div class="title">' + esc(T("날씨", "Weather")) + '</div><div class="wx-place">' + esc(Lang.get() === "ko" ? p[0] : p[1]) + "</div>" + body + menu + "</div>";
  }

  function widgetHTML(key) {
    return key === "calendar" ? calendarHTML() : key === "notices" ? noticesHTML() : key === "quick" ? quickHTML() : key === "tasks" ? tasksHTML()
      : key === "clipboard" ? clipboardHTML() : key === "media" ? mediaHTML(300 / 480) : key === "mediaLarge" ? mediaHTML(1) : weatherHTML();
  }

  // ── 그리기 ─────────────────────────────────────────────────────
  var box = document.createElement("div"); box.id = "widgets";
  var large = document.createElement("div"); large.id = "media-large";
  var picker = document.createElement("div"); picker.id = "widget-picker";
  function finish(root) {
    Lang.apply(root);   // (빠른 제어 칸의 이름은 data-ko / data-en)
    window.Squircle && root.querySelectorAll(".sq[data-r]").forEach(window.Squircle.draw);
    root.querySelectorAll(".media").forEach(drawMedia);
    root.querySelectorAll("canvas.sky").forEach(function (cv) { drawSky(cv, cv.dataset.kind, W.beat); });
    // 날씨: 글은 온도 오른쪽 12, 적어도 124에서 (WeatherCard.qml)
    root.querySelectorAll(".w-weather").forEach(function (c) { var deg = c.querySelector(".wx-deg"), now = c.querySelector(".wx-now"); if (deg && now) now.style.left = Math.max(124, deg.offsetLeft + deg.offsetWidth + 12) + "px"; });
    Quick.paint(root);
  }
  function render() {
    var col = KINDS.filter(function (k) { return isOn(k[0]) && k[0] !== "mediaLarge"; }).map(function (k) {
      // 미디어(작게)는 카드 없이 그 자체가 카드
      return k[0] === "media" ? mediaHTML(300 / 480) : widgetHTML(k[0]);
    }).join("");
    var left = missing();
    if (left.length) col += '<div class="add-widget sq" data-r="16" data-fill="rgba(244,247,253,' + (S.picker ? ".78" : ".4") + ')" data-stroke="rgba(143,170,216,.62)"><span>' + esc(T("＋ 위젯 추가", "＋ Add widget")) + "</span></div>";
    box.innerHTML = col;
    large.innerHTML = isOn("mediaLarge") ? mediaHTML(1) : "";
    finish(box); finish(large);
    Quick.bind(box);
    renderPicker();
    var input = box.querySelector(".todo-input"); if (input) input.focus();
  }
  // 위젯 추가 창: 더할 수 있는 위젯을 실제 모양 그대로 줄여서 (0.62배), 누르면 바탕화면에 놓임
  function renderPicker() {
    var left = missing();
    if (!S.picker || !left.length) { picker.innerHTML = ""; picker.style.display = "none"; return; }
    picker.style.display = "";
    picker.innerHTML = '<div class="wp sq" data-r="16" data-fill="#f9fbff" data-stroke="#dce3ef"><div class="wp-title">' + esc(T("위젯 추가", "Add widget")) + '</div><div class="wp-close">' + esc(T("닫기", "Close")) + '</div>' +
      '<div class="wp-grid">' + left.map(function (k) {
        return '<div class="wp-choice sq" data-key="' + k[0] + '" data-r="14" data-fill="rgba(255,255,255,.8)" data-stroke="#e6eaf3"><div class="wp-view"><div class="wp-scale">' + widgetHTML(k[0]) + '</div></div><div class="wp-name">' + esc(T(k[1], k[2])) + "</div></div>";
      }).join("") + "</div></div>";
    picker.querySelectorAll(".wp-choice").forEach(function (ch) {
      var sc = ch.querySelector(".wp-scale");
      finish(sc);
      var h = Math.min(230, sc.offsetHeight * 0.62 + 46);
      ch.style.height = h + "px";
    });
    var wp = picker.querySelector(".wp");
    wp.style.height = Math.min(innerHeight - 82 - 20, picker.querySelector(".wp-grid").scrollHeight + 62) + "px";
    window.Squircle && picker.querySelectorAll(":scope .wp, :scope .wp-choice").forEach(window.Squircle.draw);
  }

  // ── 누르기 ─────────────────────────────────────────────────────
  function onClick(e) {
    var t = e.target, el;
    if (t.closest(".t-open") && window.Win && Win.has("tasks")) { Win.open("tasks"); return; }  // 작업 관리자 위젯의 ∨ → 작업 관리자 앱
    if ((el = t.closest(".nav"))) { S.offset += el.classList.contains("prev") ? -1 : 1; render(); return; }
    if ((el = t.closest(".day.pick"))) { S.day = el.dataset.key; S.adding = false; render(); return; }
    if ((el = t.closest(".todo .off"))) { var i = +el.parentNode.dataset.i; S.todos[S.day].splice(i, 1); if (!S.todos[S.day].length) delete S.todos[S.day]; saveTodos(); render(); return; }
    if ((el = t.closest(".todo"))) { var r = S.todos[S.day][+el.dataset.i]; r.done = !r.done; saveTodos(); render(); return; }
    if (t.closest(".todo-add") && !S.adding) { S.adding = true; render(); return; }
    if (t.closest(".add-widget")) { S.picker = !S.picker; if (S.picker && !W.data) readWeather(); render(); return; }
    if ((el = t.closest(".md-expand"))) { var m = el.closest(".media"); m.classList.toggle("open"); drawMedia(m); return; }
    if ((el = t.closest(".c-off"))) { S.clips.splice(+el.closest(".clip").dataset.i, 1); render(); return; }
    if ((el = t.closest(".clip"))) { var c = S.clips[+el.dataset.i]; if (navigator.clipboard) navigator.clipboard.writeText(c.text).catch(function () {}); return; }
    if ((el = t.closest(".wx-item"))) { W.place = +el.dataset.i; W.menu = false; W.data = null; try { localStorage.setItem("tintos-weather-place", W.place); } catch (x) {} readWeather(); render(); return; }
    if (t.closest(".wx-place")) { W.menu = !W.menu; render(); return; }
    if (t.closest(".w-weather")) { W.menu = false; breathe(); return; }
  }
  // 날씨를 누르면 하늘이 몇 초 움직임 (3.6초 동안 세 번)
  var breathing = 0;
  function breathe() {
    var start = performance.now();
    cancelAnimationFrame(breathing);
    (function step(now) {
      W.beat = Math.min(3, (now - start) / 1200);
      box.querySelectorAll("canvas.sky").forEach(function (cv) { drawSky(cv, cv.dataset.kind, W.beat); });
      if (W.beat < 3) breathing = requestAnimationFrame(step);
    })(start);
  }
  function addTodo(text) {
    text = text.trim();
    if (text) { (S.todos[S.day] = S.todos[S.day] || []).push({ text: text, done: false }); saveTodos(); }
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.body.appendChild(large);
    document.body.appendChild(picker);
    document.body.appendChild(box);
    render();
    box.addEventListener("click", onClick);
    large.addEventListener("click", onClick);
    picker.addEventListener("click", function (e) {
      if (e.target.closest(".wp-close")) { S.picker = false; render(); return; }
      var ch = e.target.closest(".wp-choice");
      if (ch) { S.on.push(ch.dataset.key); S.on.sort(function (a, b) { return KINDS.findIndex(function (k) { return k[0] === a; }) - KINDS.findIndex(function (k) { return k[0] === b; }); }); if (!missing().length) S.picker = false; if (ch.dataset.key === "weather") readWeather(); render(); }
    });
    box.addEventListener("keydown", function (e) {
      if (!e.target.classList.contains("todo-input")) return;
      if (e.key === "Enter") { addTodo(e.target.value); e.target.value = ""; render(); }
      if (e.key === "Escape") { S.adding = false; render(); }
    });
    box.addEventListener("focusout", function (e) {
      if (e.target.classList.contains("todo-input")) setTimeout(function () { if (S.adding && document.activeElement && !document.activeElement.classList.contains("todo-input")) { addTodo(e.target.value); S.adding = false; render(); } }, 0);
    });
    // 이 페이지에서 복사한 글 → 클립보드 기록 (같은 것은 맨 위로)
    document.addEventListener("copy", function () {
      // (바탕화면 글은 OS처럼 고를 수 없게 해 두어서, 주로 입력칸에서 고른 글)
      var a = document.activeElement, text = a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA") && a.selectionStart !== a.selectionEnd
        ? a.value.slice(a.selectionStart, a.selectionEnd).trim() : String(window.getSelection() || "").trim();
      if (!text) return;
      S.clips = [{ text: text, at: Date.now() }].concat(S.clips.filter(function (c) { return c.text !== text; })).slice(0, 20);
      if (isOn("clipboard")) render();
    });
    Quick.on(function () { Quick.paint(box); if (S.picker) renderPicker(); });
    Lang.on(render);
    addEventListener("resize", function () { if (S.picker) renderPicker(); });
    setInterval(function () { if (isOn("weather")) readWeather(); }, 30 * 60 * 1000);
    setInterval(function () { if (isOn("clipboard") && S.clips.length) render(); }, 60 * 1000);
  });
})();
