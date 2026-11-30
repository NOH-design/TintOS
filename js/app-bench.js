// 앱 · TempleBench (qml-shell/qml/apps/BenchApp.qml): 위에 주요 숫자 카드 넷, 테스트 항목 선택(항목마다 체크),
// 넓은 "선택한 항목으로 테스트", 아래에 테스트 결과(줄을 누르면 잰 값과 설명).
// 값은 모두 SU800 실기기(AMD Radeon 610M, 2560×1440 180 Hz)에서 잰 기록 — docs/TEST_REPORT.md, docs/TMS_INTEGRATION_REPORT.md,
// docs/OPTIMIZATION.md, docs/design/tc-strengths.html. 줄마다 어느 측정인지 적어 둠. 기록에 없는 값은 앱처럼 "--" · "기록 없음".
// "선택한 항목으로 테스트"는 새로 재지 않고, 고른 항목의 기록을 앱의 진행 모습대로 다시 보여 줌.
(function () {
  var T = function (ko, en) { return Lang.t(ko, en); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  // 앱의 순서(왼쪽 열, 그다음 오른쪽), 데스크톱 비교는 처음에 꺼짐
  var TESTS = [["compositor", "컴포지터", "Compositor"], ["motion_100", "모션 1.0", "Motion 1.0"], ["motion_102", "모션 1.02", "Motion 1.02"],
    ["stability", "안정성", "Stability"], ["cpu_gpu", "CPU / GPU", "CPU / GPU"], ["motion_101", "모션 1.01", "Motion 1.01"],
    ["motion_103", "모션 1.03", "Motion 1.03"], ["app_launch", "앱 여는 시간", "App open time"], ["compare", "데스크톱 비교", "Desktop comparison"]];
  var NOT = null; // 기록에 없음

  // ── SU800에서 잰 기록 (항목마다 [이름, 값], 값이 글이면 [한, 영]) ─────────
  var RECORD = {
    compositor: { status: "pass", ko: "Wayland 서버·Tint 제어 소켓 접속 확인", en: "Wayland server and Tint control socket reachable",
      metrics: [["frame_p99_ms", 11.1], ["command_to_first_frame_p50_ms", 0.2]],
      details: [["frame_p99_ms: TempleBench 1.0.1, SU800 1.3 시험 2 · 3회차 (2026-11-13). 쉬는 구간을 빼고 잰 값.", "frame_p99_ms: TempleBench 1.0.1, SU800 1.3 test runs 2 and 3 (2026-11-13), idle gaps left out."],
        ["command_to_first_frame: 창 명령 → 첫 표시 프레임 중앙값, SU800 기준선 native-test (2026-11-13).", "command_to_first_frame: window command to first frame on screen, median. SU800 baseline, native-test (2026-11-13)."]] },
    motion_100: { status: "pass", ko: "실제 모션의 시작·종료 기록 검증", en: "Checks real motion start and end records",
      metrics: [["window_motions", 12], ["frame_intervals", 502], ["frame_interval_ms", 5.56], ["dropped_frames", 0], ["random_use_motions", 389], ["on_time_percent", 99.8]],
      details: [["창 모션 12번(열기 · 닫기 · 최대화) 동안 프레임 간격 502개가 모두 5.56 ms(180 Hz) — SU800 측정 (2026-11-14).", "12 window motions (open, close, maximize): all 502 frame intervals were 5.56 ms (180 Hz). SU800 (2026-11-14)."],
        ["random_use_*: 무작위 사용 중 모션 389개, 99.8% 제때 — SU800 스트레스 시험 (2026-11-13).", "random_use_*: 389 motions during random use, 99.8% on time. SU800 stress test (2026-11-13)."]] },
    motion_102: { status: "pass", ko: "앱 실행 결과에 대한 예측 적중률 검증", en: "Checks how often the launch prediction was right",
      metrics: [["prepared_launches", 3], ["prepared_launch_ms", 0.3], ["unprepared_launches", 35], ["unprepared_launch_ms", 23.7], ["top1_accuracy_percent", 13], ["top3_accuracy_percent", 25]],
      details: [["무작위 사용이라 예측 적중이 낮음 — SU800 스트레스 시험 (2026-11-13).", "Random use, so the prediction was rarely right. SU800 stress test (2026-11-13)."],
        ["통과: TempleBench 1.0 / 1.0.1 7/7, SU800 1.3 시험 2 · 3회차 (2026-11-13).", "Pass: TempleBench 1.0 / 1.0.1, 7/7, SU800 1.3 test runs 2 and 3 (2026-11-13)."]] },
    stability: { status: "pass", ko: "실제 TintOS 프로세스 단기 안정성 관찰", en: "Watches that TintOS processes stay up",
      metrics: [["checks_passed", "5/5"], ["max_windows", 30], ["actions_per_round", ["약 400", "about 400"]], ["compositor_memory_mb", "85 / 85 / 77"], ["panics", 0]],
      details: [["무작위 스트레스 시험 240초 × 2(모션 켬 · 끔), 앱을 무작위로 열고 닫고 끌기 — SU800 (2026-11-13).", "Random stress test, 240 s × 2 (motion on and off): apps opened, closed and dragged at random. SU800 (2026-11-13)."],
        ["compositor_memory_mb: 모션 켬, 시작 / 최고 / 끝. 메모리가 늘지 않음.", "compositor_memory_mb: motion on, start / peak / end. Memory did not grow."]] },
    cpu_gpu: { status: "pass", ko: "실제 Linux CPU·메모리 및 이용 가능한 GPU 센서 측정", en: "Measures real CPU, memory and any GPU sensor",
      metrics: [["system_cpu_percent", NOT], ["gpu_busy_sensor", ["있음", "found"]]],
      details: [["통과: TempleBench 1.0 / 1.0.1 7/7, GPU 사용률 센서 측정됨 — SU800 1.3 시험 2회차 (2026-11-13).", "Pass: TempleBench 1.0 / 1.0.1, 7/7, GPU busy sensor read. SU800 1.3 test run 2 (2026-11-13)."],
        ["CPU 사용률 수치는 이 기록에 남아 있지 않음.", "The CPU figure is not in this record."]] },
    motion_101: { status: "pass", ko: "실제 Adaptive Motion 기록 비교", en: "Compares real adaptive motion records",
      metrics: [["tier_drops", 0], ["shell_gui_stalls", 0], ["draw_p99_ms", 0.37]],
      details: [["약 5분 사용 중 성능 단계 강등 0회, 셸 GUI 스레드 멈춤 0회 — SU800 측정 (2026-11-14, QHD 180 Hz + FHD 60 Hz).", "About 5 minutes of use: 0 tier drops, 0 shell GUI stalls. SU800 (2026-11-14, QHD 180 Hz + FHD 60 Hz)."],
        ["스트레스 시험의 부하 중에도 Normal 유지 (2026-11-13).", "Stayed at Normal under the stress test load (2026-11-13)."]] },
    motion_103: { status: "pass", ko: "실제 공유 전환의 위치 연결 오차 확인", en: "Checks position jumps in shared transitions",
      metrics: [["interrupted_motions", 33], ["handoffs", 13], ["position_jump_px", 0], ["icon_to_window", 126], ["placeholder_to_window", 57]],
      details: [["모션 도중 끼어들어도 위치와 속도를 이어받음 — SU800 스트레스 시험 (2026-11-13).", "Motions taken over mid-way kept their position and speed. SU800 stress test (2026-11-13)."],
        ["위치 불연속 합격 기준: P95 2px 이하 (설계 기준).", "Pass mark for position jumps: P95 of 2 px or less (design rule)."]] },
    app_launch: { status: "pass", ko: "실제로 앱을 연 기록의 시간", en: "Time of real app launches",
      metrics: [["builtin_unprepared_ms", 13.4], ["builtin_prepared_ms", 0.8], ["firefox_first_ms", 1601], ["firefox_preloaded_ms", 924]],
      details: [["내장 앱: 준비 없이 13.4 ms(SU800 native-test, 2026-11-13) → 미리 준비 0.8 ms(TempleBench).", "Built-in apps: 13.4 ms unprepared (SU800 native-test, 2026-11-13), 0.8 ms prepared (TempleBench)."],
        ["Firefox: 처음 1601 ms → 미리 읽은 뒤 924 ms — SU800 1.3 시험 3회차 (2026-11-13).", "Firefox: 1601 ms the first time, 924 ms after preloading. SU800 1.3 test run 3 (2026-11-13)."],
        ["launch_ms: 앱을 열라는 요청부터 창의 첫 화면까지.", "launch_ms: from the request to open an app to the window's first frame."]] },
    compare: { status: "unavailable", ko: "측정 결과가 없음", en: "No result",
      metrics: [], details: [["이 기록에는 데스크톱 비교 결과가 없습니다.", "This record has no desktop comparison."]] },
  };
  var LABEL = { pass: ["통과", "Pass"], partial: ["부분 검증", "Partial"], unavailable: ["검증 불가", "Not verified"], fail: ["실패", "Fail"] };
  var COLOR = { pass: "#3c56dd", partial: "#c08a53", unavailable: "#596b86", fail: "#ae718d" };
  function result(key) { var t = TESTS.filter(function (x) { return x[0] === key; })[0], r = RECORD[key]; return { key: key, ko: t[1], en: t[2], r: r }; }
  function summarize(list) { var s = { pass: 0, partial: 0, unavailable: 0, fail: 0 }; list.forEach(function (x) { s[x.r.status]++; }); return s; }

  var chosen0 = { compositor: true, motion_100: true, motion_102: true, stability: true, cpu_gpu: true, motion_101: true, motion_103: true, app_launch: true, compare: false };
  var S = { chosen: Object.assign({}, chosen0), results: [], summary: null, running: false, motion: false, done: 0, total: 0, error: "", open: "" };
  S.results = TESTS.filter(function (t) { return S.chosen[t[0]]; }).map(function (t) { return result(t[0]); });
  S.summary = summarize(S.results);

  function metric(key, name) {
    for (var i = 0; i < S.results.length; ++i) if (S.results[i].key === key) {
      var m = S.results[i].r.metrics.filter(function (x) { return x[0] === name; })[0];
      return m && m[1] !== null && m[1] !== undefined ? m[1] : null;
    }
    return null;
  }
  function number(v, d) { return v === null || v === undefined ? "--" : Number(v).toFixed(d); }
  function shown(v) { return v === null || v === undefined ? T("기록 없음", "Not recorded") : Array.isArray(v) ? T(v[0], v[1]) : v === true ? T("예", "Yes") : v === false ? T("아니오", "No") : String(v); }

  function cardsHTML() {
    // 첫 카드 (NOH가 고른 안 A, 2026-11-30): 기록 그대로 — TempleBench 1.0.1의 7/7(앱 여는 시간 줄은 그 뒤에 생겨 세지 않음),
    // CPU 칸은 '기록 없음'. (안 B: 8/8 + '첫 프레임 0.2 ms'는 window.BENCH_LOOK = "B"로만 볼 수 있게 남김)
    var look = window.BENCH_LOOK || "A";
    var counted = look === "A" ? S.results.filter(function (x) { return x.key !== "app_launch"; }) : S.results;
    var passed = counted.filter(function (x) { return x.r.status === "pass"; }).length;
    var third = look === "B" ? [T("첫 프레임", "First frame"), number(metric("compositor", "command_to_first_frame_p50_ms"), 1) + " ms"]
      : look === "A" ? [T("CPU 사용량", "CPU use"), T("기록 없음", "Not recorded")]
      : [T("CPU 사용량", "CPU use"), number(metric("cpu_gpu", "system_cpu_percent"), 1) + " %"];
    var cards = [[T("기능 테스트", "Tests passed"), S.summary ? (look === "A" ? passed + "/" + counted.length : S.summary.pass + "/" + S.results.length) : "--/--"],
      [T("프레임 p99", "Frame p99"), number(metric("compositor", "frame_p99_ms"), 2) + " ms"],
      third,
      [T("앱 여는 시간", "App open time"), number(metric("app_launch", "builtin_prepared_ms"), 1) + " ms"]];
    return cards.map(function (c) {
      return '<div class="bn-card sq" data-r="14" data-fill="rgba(255,255,255,.66)" data-stroke="#e6eaf3"><span>' + esc(c[0]) + "</span><b>" + esc(c[1]) + "</b></div>";
    }).join("");
  }
  function picksHTML() {
    return TESTS.map(function (t) {
      var on = S.chosen[t[0]];
      return '<div class="bn-pick sq' + (on ? " on" : "") + '" data-key="' + t[0] + '" data-r="10" data-fill="transparent"><i>' +
        (on ? '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 10.3 8.8 13.6 14.6 7"/></svg>' : "") +
        "</i><span>" + esc(T(t[1], t[2])) + "</span></div>";
    }).join("");
  }
  function buttonText() {
    return S.motion ? T("모션을 만들어 재는 중... · 눌러서 중단", "Making motions to measure… · Click to stop")
      : S.running ? T("테스트 중... " + S.done + "/" + S.total + " · 눌러서 중단", "Testing… " + S.done + "/" + S.total + " · Click to stop")
      : T("선택한 항목으로 테스트", "Test the chosen items");
  }
  var CHEV = { down: '<path d="M1.5 3 5 7 8.5 3"/>', up: '<path d="M1.5 7 5 3 8.5 7"/>' };
  function rowHTML(x) {
    var open = S.open === x.key, r = x.r;
    var lines = r.metrics.map(function (m) { return '<div class="bn-line"><span>' + esc(m[0]) + "</span><b>" + esc(shown(m[1])) + "</b></div>"; }).join("");
    return '<div class="bn-row sq' + (open ? " open" : "") + '" data-key="' + x.key + '" data-r="12" data-fill="#eef3fc"' + (r.status === "fail" ? ' data-stroke="rgba(174,113,141,.55)"' : "") + ">" +
      '<div class="bn-rhead"><div class="bn-rtext"><b>' + esc(T(x.ko, x.en)) + "</b><span>" + esc(T(r.ko, r.en)) + "</span></div>" +
        '<span class="bn-status" style="color:' + COLOR[r.status] + '">' + esc(T(LABEL[r.status][0], LABEL[r.status][1])) + "</span>" +
        '<svg class="bn-chev" width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="#596b86" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + (open ? CHEV.up : CHEV.down) + "</svg></div>" +
      '<div class="bn-more">' + lines + '<p class="bn-details">' + r.details.map(function (d) { return esc(T(d[0], d[1])); }).join("<br>") + "</p></div></div>";
  }
  function resultsHTML() {
    if (!S.results.length) return "";
    var s = S.summary;
    return '<div class="bn-rtitle"><h4>' + esc(T("테스트 결과", "Test results")) + "</h4>" +
      (s ? "<span>" + esc(T("통과 " + s.pass + "  ·  부분 검증 " + s.partial + "  ·  검증 불가 " + s.unavailable + "  ·  실패 " + s.fail,
        "Pass " + s.pass + "  ·  Partial " + s.partial + "  ·  Not verified " + s.unavailable + "  ·  Fail " + s.fail)) + "</span>" : "") + "</div>" +
      S.results.map(rowHTML).join("") +
      (s && !S.running ? '<div class="bn-report">' + esc(T("보고서: SU800 실기기 측정 기록 · 2026-11-13 ~ 14", "Report: measured on the SU800 · 2026-11-13 to 14")) + "</div>" : "");
  }

  function render() {
    return '<div class="bn"><div class="bn-col">' +
      '<div class="bn-cards"></div>' +
      '<h4 class="bn-h" data-ko="테스트 항목 선택" data-en="Choose tests"></h4>' +
      '<div class="bn-picks"></div>' +
      '<p class="bn-note" data-ko="이 창의 값은 SU800 실기기에서 잰 기록입니다. 테스트를 누르면 새로 재지 않고 그 기록을 다시 보여 줍니다." data-en="The values here were measured on the SU800. Testing does not measure again: it plays back that record."></p>' +
      '<p class="bn-error" hidden></p>' +
      '<div class="bn-run sq" data-r="16" data-fill="#3c56dd"><svg class="sheen"></svg><span></span><i class="bn-progress"></i></div>' +
      '<div class="bn-results"></div>' +
      "</div></div>";
  }

  function mount(body) {
    var root = body.querySelector(".bn"), timers = [];
    function draw(el) { el.querySelectorAll(".sq[data-r]").forEach(window.Squircle.draw); }
    function paintCards() { var c = root.querySelector(".bn-cards"); c.innerHTML = cardsHTML(); draw(c); }
    function paintPicks() { var p = root.querySelector(".bn-picks"); p.innerHTML = picksHTML(); p.classList.toggle("busy", S.running); draw(p); }
    function paintButton() {
      var b = root.querySelector(".bn-run");
      b.querySelector("span").textContent = buttonText();
      var bar = b.querySelector(".bn-progress");
      bar.style.display = S.running && S.total > 0 ? "block" : "none";
      bar.style.width = "calc((100% - 32px) * " + (S.total > 0 ? S.done / S.total : 0) + ")";
      var e = root.querySelector(".bn-error"); e.hidden = !S.error; e.textContent = S.error;
    }
    function heights() {
      root.querySelectorAll(".bn-row").forEach(function (row) {
        var more = row.querySelector(".bn-more");
        row.style.height = (row.classList.contains("open") ? 58 + more.offsetHeight + 6 : 58) + "px";
      });
    }
    function paintResults() { var r = root.querySelector(".bn-results"); r.innerHTML = resultsHTML(); heights(); draw(r); }
    function paintAll() { paintCards(); paintPicks(); paintButton(); paintResults(); window.Squircle.draw(root.querySelector(".bn-run")); if (window.Quick && Quick.sheen) Quick.sheen(root.querySelector(".bn-run")); }
    paintAll();

    // 결과 줄을 펼치고 접기: 높이 160 ms (OutCubic), 그 동안 스퀴클 모양을 따라 그림
    function toggle(row) {
      var key = row.dataset.key, was = S.open;
      S.open = was === key ? "" : key;
      root.querySelectorAll(".bn-row").forEach(function (r) {
        var open = r.dataset.key === S.open, chev = r.querySelector(".bn-chev");
        r.classList.toggle("open", open);
        chev.innerHTML = open ? CHEV.up : CHEV.down;
      });
      heights();
      var t0 = performance.now();
      (function follow() {
        root.querySelectorAll(".bn-row").forEach(window.Squircle.draw);
        if (performance.now() - t0 < 200) requestAnimationFrame(follow);
      })();
      later(220, function () { root.querySelectorAll(".bn-row").forEach(window.Squircle.draw); });
    }
    root.addEventListener("transitionend", function (e) { if (e.target.classList.contains("bn-row")) window.Squircle.draw(e.target); });
    function stop() { timers.forEach(clearTimeout); timers = []; }
    function later(ms, f) { timers.push(setTimeout(f, ms)); }
    function finish() { S.running = false; S.motion = false; S.summary = summarize(S.results); paintAll(); }
    // 기록을 다시 보여 줌: 모션 항목이 있으면 먼저 "모션을 만들어 재는 중", 그다음 항목마다 하나씩
    function start() {
      if (S.running) { stop(); S.running = false; S.motion = false; paintAll(); return; }
      var keys = TESTS.filter(function (t) { return S.chosen[t[0]]; }).map(function (t) { return t[0]; });
      if (!keys.length) { S.error = T("테스트 항목을 하나 이상 선택해 주세요.", "Choose at least one test."); paintButton(); return; }
      S.error = ""; S.results = []; S.summary = null; S.open = ""; S.done = 0; S.total = keys.length; S.running = true;
      S.motion = S.chosen.motion_101 || S.chosen.motion_103 || S.chosen.motion_102;
      paintAll();
      var t = S.motion ? 1800 : 300;
      later(t, function () { S.motion = false; paintButton(); });
      keys.forEach(function (k, i) {
        t += 420 + (k === "stability" ? 600 : 0);
        later(t, function () { S.done = i + 1; S.results = S.results.concat([result(k)]); paintCards(); paintButton(); paintResults(); });
      });
      later(t + 250, finish);
    }

    root.addEventListener("click", function (e) {
      var pick = e.target.closest(".bn-pick");
      if (pick) { if (S.running) return; S.chosen[pick.dataset.key] = !S.chosen[pick.dataset.key]; paintPicks(); return; }
      if (e.target.closest(".bn-run")) { start(); return; }
      var head = e.target.closest(".bn-rhead");
      if (head) toggle(head.parentNode);
    });
    // 진행 중에 창을 닫거나 언어를 바꾸면: 진행은 멈추고 그때까지의 결과를 둠
    return function () { if (S.running) { stop(); S.running = false; S.motion = false; } };
  }

  Win.register("bench", {
    ko: "TempleBench", en: "TempleBench", size: [760, 680],
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="#5D7096" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    render: render,
    mount: mount,
  });
})();
