// 앱 · 계산기 (qml-shell/qml/apps/CalculatorApp.qml): 일반 · 공학용 · 단위 변환, 오른쪽 위 기록.
// 계산은 QML의 evaluate()를 그대로 옮김(괄호, 2π · 3(4+1) 같은 곱, sin cos tan ln log √ x² xʸ π e ! %, DEG/RAD).
// 키보드도 됨(창 안을 누른 뒤): 숫자 . + - * / ( ) ! % ^ Enter = Backspace Esc.
// 기록은 이 브라우저에 남김(QML은 calculator.json): localStorage "tintos-calculator", 안 되면 그냥 넘어감.
(function () {
  var KEY = "tintos-calculator", ERR = "오류";
  var S = { mode: "basic", expression: "", lastLine: "", degrees: true, historyOpen: false, history: [],
    unitKind: 0, unitFrom: 1, unitTo: 2, unitValue: "" };
  try { var saved = JSON.parse(localStorage.getItem(KEY) || "[]"); if (Array.isArray(saved)) S.history = saved; } catch (e) {}
  function store() { try { localStorage.setItem(KEY, JSON.stringify(S.history)); } catch (e) {} }

  // ---- 계산 (QML evaluate 그대로) ----
  function evaluate(text) {
    var s = text.replace(/\s+/g, ""), i = 0;
    function peek() { return i < s.length ? s[i] : ""; }
    function number() {
      var m = /^(\d+(\.\d*)?|\.\d+)/.exec(s.slice(i));
      if (!m) throw new Error("number");
      i += m[0].length;
      return Number(m[0]);
    }
    function factorial(n) {
      if (n < 0 || n > 170 || Math.floor(n) !== n) throw new Error("factorial");
      var v = 1;
      for (var k = 2; k <= n; ++k) v *= k;
      return v;
    }
    function angle(v) { return S.degrees ? v * Math.PI / 180 : v; }
    function primary() {
      var c = peek();
      if (c === "(") { i++; var v = sum(); if (peek() === ")") i++; return v; }
      if (c === "π") { i++; return Math.PI; }
      if (c === "e") { i++; return Math.E; }
      if (c === "√") { i++; var r = unary(); if (r < 0) throw new Error("root"); return Math.sqrt(r); }
      var f = /^(sin|cos|tan|ln|log)/.exec(s.slice(i));
      if (f) {
        i += f[0].length;
        var a = unary();
        if (f[0] === "sin") return Math.sin(angle(a));
        if (f[0] === "cos") return Math.cos(angle(a));
        if (f[0] === "tan") return Math.tan(angle(a));
        if (a <= 0) throw new Error("log");
        return f[0] === "ln" ? Math.log(a) : Math.log(a) / Math.LN10;
      }
      return number();
    }
    function postfix() {
      var v = primary();
      for (;;) {
        if (peek() === "!") { i++; v = factorial(v); }
        else if (peek() === "%") { i++; v = v / 100; }
        else if (peek() === "²") { i++; v = v * v; }
        else return v;
      }
    }
    function power() { var b = postfix(); if (peek() === "^") { i++; return Math.pow(b, unary()); } return b; }
    function unary() {
      if (peek() === "−" || peek() === "-") { i++; return -unary(); }
      if (peek() === "+") { i++; return unary(); }
      return power();
    }
    function product() {
      var v = unary();
      for (;;) {
        var c = peek();
        if (c === "×") { i++; v *= unary(); }
        else if (c === "÷") { i++; var d = unary(); if (d === 0) throw new Error("zero"); v /= d; }
        else if (c === "(" || c === "π" || c === "√" || /[a-z]/.test(c)) v *= power();
        else return v;
      }
    }
    function sum() {
      var v = product();
      for (;;) {
        if (peek() === "+") { i++; v += product(); }
        else if (peek() === "−" || peek() === "-") { i++; v -= product(); }
        else return v;
      }
    }
    var result = sum();
    if (i < s.length || !isFinite(result)) throw new Error("rest");
    return result;
  }
  function pretty(x) { return String(Number(x.toPrecision(12))); }
  function remember(line, result) {
    S.history = [{ line: line, result: result }].concat(S.history).slice(0, 50);
    store();
  }
  function press(k) {
    if (S.mode === "units") { pressUnit(k); return; }
    if (k === "C") { S.expression = ""; S.lastLine = ""; }
    else if (k === "⌫") {
      if (S.expression === ERR) S.expression = "";
      else { var word = /(sin\(|cos\(|tan\(|ln\(|log\()$/.exec(S.expression); S.expression = S.expression.slice(0, word ? -word[0].length : -1); }
    }
    else if (k === "=") {
      if (S.expression === "" || S.expression === ERR) return;
      var line = S.expression;
      try { S.expression = pretty(evaluate(line)); S.lastLine = line + " ="; if (S.expression !== line) remember(line, S.expression); }
      catch (e) { S.expression = ERR; S.lastLine = line + " ="; }
    }
    else if (k === "DEG" || k === "RAD") S.degrees = !S.degrees;
    else {
      var add = k === "x²" ? "²" : k === "xʸ" ? "^" : /^(sin|cos|tan|ln|log)$/.test(k) ? k + "(" : k === "√" ? "√(" : k;
      if (S.expression === ERR) S.expression = "";
      if (S.lastLine !== "" && /^[0-9.(πe√a-z]/.test(add)) S.expression = "";
      S.lastLine = "";
      S.expression += add;
    }
  }

  // ---- 단위 변환 (QML kinds 그대로, 이름만 영어를 더함) ----
  var KINDS = [
    { name: "길이", en: "Length", units: [["mm", "밀리미터", 0.001, "Millimeters"], ["cm", "센티미터", 0.01, "Centimeters"], ["m", "미터", 1, "Meters"], ["km", "킬로미터", 1000, "Kilometers"], ["in", "인치", 0.0254, "Inches"], ["ft", "피트", 0.3048, "Feet"], ["yd", "야드", 0.9144, "Yards"], ["mi", "마일", 1609.344, "Miles"]] },
    { name: "무게", en: "Weight", units: [["mg", "밀리그램", 0.000001, "Milligrams"], ["g", "그램", 0.001, "Grams"], ["kg", "킬로그램", 1, "Kilograms"], ["t", "톤", 1000, "Tonnes"], ["oz", "온스", 0.028349523125, "Ounces"], ["lb", "파운드", 0.45359237, "Pounds"], ["근", "근 (600 g)", 0.6, "Geun (600 g)"]] },
    { name: "온도", en: "Temperature", units: [["℃", "섭씨", 1, "Celsius"], ["℉", "화씨", 1, "Fahrenheit"], ["K", "켈빈", 1, "Kelvin"]] },
    { name: "넓이", en: "Area", units: [["㎡", "제곱미터", 1, "Square meters"], ["평", "평", 3.305785, "Pyeong"], ["ha", "헥타르", 10000, "Hectares"], ["㎢", "제곱킬로미터", 1000000, "Square km"], ["ft²", "제곱피트", 0.09290304, "Square feet"], ["ac", "에이커", 4046.8564224, "Acres"]] },
    { name: "부피", en: "Volume", units: [["mL", "밀리리터", 0.001, "Milliliters"], ["L", "리터", 1, "Liters"], ["㎥", "세제곱미터", 1000, "Cubic meters"], ["gal", "갤런 (미국)", 3.785411784, "Gallons (US)"]] },
    { name: "속도", en: "Speed", units: [["m/s", "초속 미터", 1, "Meters/second"], ["km/h", "시속 킬로미터", 0.2777777777778, "Km/hour"], ["mph", "시속 마일", 0.44704, "Miles/hour"], ["kn", "노트", 0.5144444444444, "Knots"]] },
    { name: "데이터", en: "Data", units: [["B", "바이트", 1, "Bytes"], ["KB", "킬로바이트", 1024, "Kilobytes"], ["MB", "메가바이트", 1048576, "Megabytes"], ["GB", "기가바이트", 1073741824, "Gigabytes"], ["TB", "테라바이트", 1099511627776, "Terabytes"]] },
  ];
  function unitList() { return KINDS[S.unitKind].units; }
  function unitLabel(u) { return Lang.t(u[1], u[3]) + "  " + u[0]; }
  function unitResult() {
    var v = Number(S.unitValue === "" || S.unitValue === "." || S.unitValue === "−" ? "0" : S.unitValue.replace("−", "-"));
    if (!isFinite(v)) return "0";
    var list = unitList(), from = list[Math.min(S.unitFrom, list.length - 1)], to = list[Math.min(S.unitTo, list.length - 1)], out;
    if (KINDS[S.unitKind].name === "온도") {
      var c = from[0] === "℃" ? v : from[0] === "℉" ? (v - 32) * 5 / 9 : v - 273.15;
      out = to[0] === "℃" ? c : to[0] === "℉" ? c * 9 / 5 + 32 : c + 273.15;
    } else out = v * from[2] / to[2];
    return String(Number(out.toPrecision(10)));
  }
  function pressUnit(k) {
    if (k === "C") S.unitValue = "";
    else if (k === "⌫") S.unitValue = S.unitValue.slice(0, -1);
    else if (k === "⇅") { var f = S.unitFrom; S.unitFrom = S.unitTo; S.unitTo = f; }
    else if (k === "±") S.unitValue = S.unitValue.indexOf("−") === 0 ? S.unitValue.slice(1) : "−" + S.unitValue;
    else if (k === "." ? S.unitValue.indexOf(".") < 0 : /^[0-9]$/.test(k)) { if (S.unitValue.length < 15) S.unitValue += k; }
  }

  // ---- 그리기 ----
  function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  var KEY_FILL = "rgba(255,255,255,.81)", TINT_FILL = "rgba(226,233,253,.68)", EDGE = "#e4e9f3";
  function key(label, kind, extra) {
    var fill = kind === "eq" ? "#3c56dd" : kind === "tint" ? TINT_FILL : KEY_FILL;
    return '<div class="ck sq ' + (kind || "") + (extra ? " " + extra : "") + '" data-r="12" data-fill="' + fill + '"' + (kind === "eq" ? "" : ' data-stroke="' + EDGE + '"') +
      ' data-k="' + esc(label) + '"><span>' + esc(label) + "</span></div>";
  }
  function shown() { return S.expression === ERR ? Lang.t(ERR, "Error") : (S.expression || "0"); }
  function modes() {
    return '<div class="calc-modes">' + [["basic", "일반", "Basic", 56], ["science", "공학용", "Scientific", 70], ["units", "단위 변환", "Units", 94]].map(function (m) {
      return '<div class="calc-mode' + (S.mode === m[0] ? " on" : "") + '" data-mode="' + m[0] + '" style="width:' + m[3] + 'px" data-ko="' + m[1] + '" data-en="' + m[2] + '"></div>';
    }).join("") + "</div>" +
      (S.mode !== "units" ? '<div class="calc-hbtn' + (S.historyOpen ? " on" : "") + '" data-ko="기록" data-en="History"></div>' : "");
  }
  function sums() {
    var sci = S.mode === "science", html = '<div class="calc-sums">' +
      '<div class="calc-display sq" data-r="14" data-fill="rgba(255,255,255,.66)" data-stroke="' + EDGE + '">' +
        '<div class="cd-deg"' + (sci ? "" : " hidden") + ">" + (S.degrees ? "DEG" : "RAD") + "</div>" +
        '<div class="cd-line"><bdi></bdi></div><div class="cd-expr"><bdi></bdi></div></div>' +
      '<div class="calc-keys' + (sci ? " sci" : "") + '"' + (S.historyOpen ? " hidden" : "") + ">";
    var main = ["7", "8", "9", "÷", "4", "5", "6", "×", "1", "2", "3", "−", "C", "0", ".", "+"].concat(sci ? ["⌫"] : ["(", ")", "⌫", "="]);
    var left = ["sin", "cos", "tan", "ln", "log", "√", "x²", "xʸ", "π", "(", ")", "e", S.degrees ? "DEG" : "RAD", "!", "%"];
    for (var r = 0; r < 5; r++) {
      if (sci) for (var a = 0; a < 3; a++) html += key(left[r * 3 + a], "tint", "small");
      for (var b = 0; b < 4; b++) {
        var k = main[r * 4 + b];
        if (k === undefined) continue;
        html += key(k, k === "=" ? "eq" : /^[÷×−+()]$/.test(k) ? "tint" : "");
      }
    }
    if (sci) html += key("=", "eq", "wide");
    html += "</div>";
    if (S.historyOpen) {
      html += '<div class="calc-hist sq" data-r="14" data-fill="' + KEY_FILL + '" data-stroke="' + EDGE + '">';
      if (!S.history.length) html += '<div class="ch-empty" data-ko="계산한 기록이 없습니다." data-en="No calculations yet."></div>';
      else {
        html += '<div class="ch-list">' + S.history.map(function (h, i) {
          return '<div class="ch-row sq" data-r="10" data-fill="transparent" data-i="' + i + '"><div class="ch-line"><bdi>' + esc(h.line) + ' =</bdi></div><div class="ch-res"><bdi>' + esc(h.result) + "</bdi></div></div>";
        }).join("") + "</div>" +
          '<div class="ch-clear sq" data-r="10" data-fill="rgba(174,113,141,.12)" data-ko="기록 지우기" data-en="Clear history"></div>';
      }
      html += "</div>";
    }
    return html + "</div>";
  }
  var CHEV = '<svg class="cc-chev" width="10" height="10" viewBox="0 0 10 10"><path d="M1.5 3L5 7l3.5-4" fill="none" stroke="#27354d" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function chooser(what, label, cls) {
    return '<div class="calc-chooser sq ' + cls + '" data-r="10" data-fill="rgba(128,136,178,.14)" data-ask="' + what + '"><span>' + esc(label) + "</span>" + CHEV + "</div>";
  }
  function units() {
    var list = unitList(), html = '<div class="calc-units">' +
      chooser("kind", Lang.t(KINDS[S.unitKind].name, KINDS[S.unitKind].en), "kind") +
      '<div class="calc-ucard sq" data-r="14" data-fill="rgba(255,255,255,.66)" data-stroke="' + EDGE + '">' +
        chooser("from", unitLabel(list[S.unitFrom]), "from") + '<div class="cu-val from"><bdi></bdi></div>' +
        '<div class="cu-rule"></div>' +
        chooser("to", unitLabel(list[S.unitTo]), "to") + '<div class="cu-val to"><bdi></bdi></div>' +
      '</div><div class="calc-ukeys">';
    ["7", "8", "9", "⌫", "4", "5", "6", "C", "1", "2", "3", "⇅", "±", "0", ".", ""].forEach(function (k) {
      html += k === "" ? "<i></i>" : key(k, /^[⌫C⇅±]$/.test(k) ? "tint" : "");
    });
    return html + "</div></div>";
  }
  function inner() { return modes() + (S.mode === "units" ? units() : sums()) ; }

  Win.register("calculator", {
    ko: "계산기", en: "Calculator", size: [394, 530],
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="#5D7096" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2.5" width="14" height="19" rx="2"/><rect x="8" y="5.5" width="8" height="4" rx=".5"/><path d="M8.5 13h1M14.5 13h1M8.5 17h1M14.5 17h1"/></svg>',
    render: function () { return '<div class="calc" tabindex="-1">' + inner() + "</div>"; },
    mount: function (body, ctx) {
      var root = body.querySelector(".calc"), menuWhat = "";
      function draw(el) { el.querySelectorAll(".sq[data-r]").forEach(window.Squircle.draw); }
      function rebuild() { root.innerHTML = inner(); Lang.apply(root); draw(root); update(); }
      function update() {
        var line = root.querySelector(".cd-line bdi");
        if (line) {
          line.textContent = S.lastLine;
          var ex = root.querySelector(".cd-expr");
          ex.classList.toggle("low", S.lastLine !== "");
          ex.firstChild.textContent = shown();
          var deg = root.querySelector(".cd-deg"); deg.textContent = S.degrees ? "DEG" : "RAD";
          var dk = root.querySelector('.ck[data-k="DEG"], .ck[data-k="RAD"]');
          if (dk) { dk.dataset.k = S.degrees ? "DEG" : "RAD"; dk.lastChild.textContent = dk.dataset.k; }
        }
        var from = root.querySelector(".cu-val.from bdi");
        if (from) {
          from.textContent = S.unitValue || "0";
          root.querySelector(".cu-val.to bdi").textContent = unitResult();
          var list = unitList();
          root.querySelector(".calc-chooser.from span").textContent = unitLabel(list[S.unitFrom]);
          root.querySelector(".calc-chooser.to span").textContent = unitLabel(list[S.unitTo]);
        }
      }
      function doPress(k) {
        var wasLen = S.history.length;
        press(k);
        if (S.historyOpen && S.history.length !== wasLen) rebuild(); else update();
      }
      // 단위 메뉴 (TintMenu: 폭 200, 줄 43, 고른 것에 ✓). 셸에서처럼 창 밖으로도 나올 수 있음 (화면 안에만 둠)
      var menu = null;
      function closeMenu() { if (menu) { menu.remove(); menu = null; } menuWhat = ""; }
      function ask(what, item) {
        if (menu && menuWhat === what) { closeMenu(); return; }
        closeMenu();
        menuWhat = what;
        var list = what === "kind" ? KINDS.map(function (k, i) { return [Lang.t(k.name, k.en), i === S.unitKind]; })
          : unitList().map(function (u, i) { return [unitLabel(u), i === (what === "from" ? S.unitFrom : S.unitTo)]; });
        var m = menu = document.createElement("div");
        m.className = "calc-menu sq"; m.dataset.r = 14; m.dataset.fill = "#f9fbff"; m.dataset.stroke = "#dce3ef";
        m.innerHTML = list.map(function (it, i) {
          return '<div class="cm-row sq" data-r="10" data-fill="transparent" data-i="' + i + '"><span>' + esc(it[0]) + "</span>" + (it[1] ? "<b>✓</b>" : "") + "</div>";
        }).join("");
        m.addEventListener("mousedown", function (e) { e.preventDefault(); });
        m.addEventListener("click", function (e) {
          var t = e.target.closest(".cm-row");
          if (!t) return;
          var i = +t.dataset.i;
          if (menuWhat === "kind") { if (i !== S.unitKind) { S.unitKind = i; S.unitFrom = 0; S.unitTo = Math.min(1, unitList().length - 1); } closeMenu(); rebuild(); }
          else { if (menuWhat === "from") S.unitFrom = i; else S.unitTo = i; closeMenu(); update(); }
          root.focus({ preventScroll: true });
        });
        document.body.appendChild(m);
        var ir = item.getBoundingClientRect(), h = list.length * 43 + (list.length - 1) * 4 + 16;
        m.style.left = Math.max(4, Math.min(ir.left, innerWidth - 200 - 4)) + "px";
        m.style.top = Math.max(4, Math.min(ir.bottom + 4, innerHeight - h - 4)) + "px";
        draw(m); window.Squircle.draw(m);
      }
      function outside(e) { if (menu && !e.target.closest(".calc-menu") && !e.target.closest(".calc-chooser")) closeMenu(); }
      document.addEventListener("pointerdown", outside, true);
      root.addEventListener("click", function (e) {
        var t;
        if ((t = e.target.closest(".calc-mode"))) { S.mode = t.dataset.mode; S.historyOpen = false; rebuild(); }
        else if (e.target.closest(".calc-hbtn")) { S.historyOpen = !S.historyOpen; rebuild(); }
        else if ((t = e.target.closest(".ck"))) doPress(t.dataset.k);
        else if ((t = e.target.closest(".calc-chooser"))) ask(t.dataset.ask, t);
        else if ((t = e.target.closest(".ch-row"))) {
          var h = S.history[+t.dataset.i];
          S.expression = h.result; S.lastLine = h.line + " ="; S.historyOpen = false; rebuild();
        }
        else if (e.target.closest(".ch-clear")) { S.history = []; store(); rebuild(); }
        root.focus({ preventScroll: true });
      });
      root.addEventListener("keydown", function (e) {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        var k = e.key, done = true;
        if (k === "Escape" && menu) closeMenu();
        else if (/^[0-9.]$/.test(k)) doPress(k);
        else if (k === "+") doPress("+");
        else if (k === "-") doPress(S.mode === "units" ? "±" : "−");
        else if (k === "*") doPress("×");
        else if (k === "/") doPress("÷");
        else if (k === "(" || k === ")" || k === "!" || k === "%") doPress(k);
        else if (k === "^") doPress("xʸ");
        else if (k === "Enter" || k === "=") doPress("=");
        else if (k === "Backspace") doPress("⌫");
        else if (k === "Escape") doPress("C");
        else done = false;
        if (done) e.preventDefault();
      });
      update();
      setTimeout(function () { root.focus({ preventScroll: true }); }, 0);
      return function () {
        closeMenu(); document.removeEventListener("pointerdown", outside, true);
        // 창을 닫았으면 다음에 처음 모양으로 (기록은 남김)
        setTimeout(function () { if (!ctx.win.isConnected) { S.mode = "basic"; S.expression = ""; S.lastLine = ""; S.degrees = true; S.historyOpen = false; S.unitKind = 0; S.unitFrom = 1; S.unitTo = 2; S.unitValue = ""; } }, 0);
      };
    },
  });
})();
