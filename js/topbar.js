// 상단바 단위: 이름 · 즐겨찾기 앱 · 상태 아이콘 · 시계 · Tint Control 손잡이를 body에 넣음.
// 그림은 이 파일 기준(../icons)으로 찾아서, 어느 폴더의 페이지에서 불러도 같음.
(function () {
  var base = new URL("../", document.currentScript.src).href;
  var icon = function (name) { return base + "icons/" + name + ".svg"; };
  var SVG = '<svg class="ico" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#63738C" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">';
  var bar = document.createElement("div");
  bar.id = "bar";
  bar.innerHTML =
    '<div id="brand"><span class="t">Tint</span><span class="o">OS</span></div>' +
    '<div id="apps">' +
      // 왼쪽부터: 기본 디자인 · 스퀴클 · 색상 · 테마. 선은 TintOS 아이콘과 같은 1.75 · #63738C.
      // 칸은 스퀴클 12 (TopBarApps.qml의 plate) — 올리면 흰 바탕이 깔리고 그림이 움직임.
      // 기본 디자인: 창 틀 · 위 칸 · 나눈 선 — 올리면 나눈 선이 양옆으로 오감
      '<div class="bar-icon sq layout" data-app="design" data-r="12" data-fill="transparent" data-ko-title="기본 디자인" data-en-title="Design basics">' + SVG +
        '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18"/><path class="split" d="M9 9v11"/></svg></div>' +
      // 스퀴클: R이 다른 스퀴클 셋이 겹침 — 올리면 뒤에서 앞으로 계속 다가옴 (startStack)
      '<div class="bar-icon sq stack" data-app="squircle" data-r="12" data-fill="transparent" data-ko-title="스퀴클" data-en-title="Squircle">' + SVG +
        '<path/><path/><path/><path/></svg></div>' +
      // 색상: 팔레트 — 올리면 점 셋이 R · G · B
      '<div class="bar-icon sq palette" data-app="color" data-r="12" data-fill="transparent" data-ko-title="색상" data-en-title="Colours">' + SVG +
        '<path d="M12 3a9 9 0 0 0 0 18c1.1 0 1.8-.8 1.8-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.7 1.8-1.7H17a4 4 0 0 0 4-4c0-4.5-4-8.2-9-8.2z"/>' +
        '<circle class="dot r" cx="7.6" cy="11.4" r=".9"/><circle class="dot g" cx="9.8" cy="7.4" r=".9"/><circle class="dot b" cx="14.4" cy="7.4" r=".9"/></svg></div>' +
      // 테마: 원을 셋으로 — 올리면 클라우드 · 샌드 · 미드나잇 (설정 › 테마의 견본 색)
      '<div class="bar-icon sq themes" data-app="theme" data-r="12" data-fill="transparent" data-ko-title="테마" data-en-title="Themes">' + SVG +
        '<path class="w cloud" d="M12 12V3.75A8.25 8.25 0 0 1 19.145 16.125Z"/>' +
        '<path class="w sand" d="M12 12L19.145 16.125A8.25 8.25 0 0 1 4.855 16.125Z"/>' +
        '<path class="w night" d="M12 12L4.855 16.125A8.25 8.25 0 0 1 12 3.75Z"/></svg></div>' +
    "</div>" +
    '<div id="right">' +
      '<div id="status">' +
        '<div class="desks"><img src="' + icon("desktops-grey") + '" alt=""></div>' +
        '<img class="st" src="' + icon("wifi-grey") + '" alt="">' +
        '<img class="st" src="' + icon("speaker-grey") + '" alt="">' +
        // 가/A: 화면 언어 (한국어 / 영어). 올리면 옅은 바탕과 선 (StatusIcons.qml의 한/영 단추)
        '<div class="ime sq" data-r="12" data-fill="transparent" data-ko-title="화면 언어: 한국어 (누르면 English)" data-en-title="Language: English (click for 한국어)"><span></span></div>' +
      "</div>" +
      '<div id="clock"><span class="d"></span><span class="h"></span></div>' +
    "</div>";
  var handle = document.createElement("div");
  handle.id = "handle";

  // 시계: Main.qml barDate "M월 d일(ddd)", 24시간 "hh:mm". 영어는 같은 짜임으로 "Nov 29 (Sun)".
  var DAYS = ["일", "월", "화", "수", "목", "금", "토"];
  var DAYS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function two(n) { return (n < 10 ? "0" : "") + n; }
  function tick() {
    var now = new Date();
    bar.querySelector("#clock .d").textContent = Lang.get() === "ko"
      ? (now.getMonth() + 1) + "월 " + now.getDate() + "일(" + DAYS[now.getDay()] + ")"
      : MONTHS_EN[now.getMonth()] + " " + now.getDate() + " (" + DAYS_EN[now.getDay()] + ")";
    bar.querySelector("#clock .h").textContent = two(now.getHours()) + ":" + two(now.getMinutes());
  }
  // 스퀴클 더미: 자리 s(0 = 맨 뒤, 1 = 맨 앞)에 따라 위치 · 크기 · R이 바뀜 (뒤: 10 × 10, R 1.8 → 앞: 12 × 12, R 4.6).
  // 평소에는 s = 0, 0.5, 1에 셋. 올리면 s가 계속 커져서 앞으로 다가오고, 1을 넘으면 사라지고 뒤에서 새로 나옴.
  function stackShape(s) {
    var x = 10 - 7 * s, y = 3 + 6 * s, size = 10 + 2 * s, r = Math.max(0.5, 1.8 + 2.8 * s);
    return { x: x, y: y, size: size, r: r, opacity: s < 0 ? Math.max(0, 1 + s * 4) : s > 1 ? Math.max(0, 1 - (s - 1) * 4) : 1 };
  }
  function drawStack(svg, offset) {
    var paths = svg.querySelectorAll("path"), list = [];
    for (var k = 0; k < paths.length; k++) {
      var s = ((k * 0.5 + offset) % 2 + 2) % 2 - 0.5;       // -0.5 .. 1.5, 0.5씩 떨어져서
      list.push([s, paths[k]]);
    }
    list.sort(function (a, b) { return a[0] - b[0]; });      // 뒤 것부터 그려 앞 것이 가리게
    list.forEach(function (e) {
      var v = stackShape(e[0]), path = e[1];
      path.setAttribute("d", window.Squircle.shapePath(v.size, v.size, v.r, 0, 0.6));
      path.setAttribute("transform", "translate(" + v.x.toFixed(3) + " " + v.y.toFixed(3) + ")");
      path.setAttribute("fill", "#F7F9FD");
      path.setAttribute("opacity", v.opacity.toFixed(3));
      svg.appendChild(path);
    });
  }
  function setupStack() {
    var box = bar.querySelector(".stack"), svg = box.querySelector("svg.ico"), offset = 0, raf = 0, last = 0;
    drawStack(svg, offset);
    function step(now) {
      if (last) offset += (now - last) / 1000 * 0.45;   // 1초에 자리 0.45칸
      last = now;
      drawStack(svg, offset);
      raf = requestAnimationFrame(step);
    }
    box.addEventListener("mouseenter", function () { last = 0; raf = requestAnimationFrame(step); });
    box.addEventListener("mouseleave", function () { cancelAnimationFrame(raf); offset = 0; drawStack(svg, offset); });
  }
  document.addEventListener("DOMContentLoaded", function () {
    document.body.appendChild(bar);
    document.body.appendChild(handle);
    setupStack();
    var ime = bar.querySelector(".ime");
    function showLang() { ime.querySelector("span").textContent = Lang.get() === "ko" ? "가" : "A"; tick(); }
    ime.addEventListener("click", function () { Lang.toggle(); });
    Lang.on(showLang);
    Lang.apply(bar);
    showLang();
    setInterval(tick, 1000);
  });
})();
