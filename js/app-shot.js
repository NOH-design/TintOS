// 앱 · 편집 (qml-shell/qml/apps/ShotApp.qml, 예전 이름 "스크린샷 편집"): 위 줄 하나에 도구 여덟
// (자르기 · 회전 · 밝기·대비 · 펜 · 도형 · 글자 · 가리기 · 모자이크), 오른쪽 끝에 저장 · 복사. 아래는 그림.
// 예시 그림 한 장(img/window-cloud.webp)을 엶 — 갤러리의 편집에서 오면 그 그림. 도구는 모두 캔버스에서 동작:
//   자르기 = 남길 곳을 끌어 고름(나머지는 어둡게, 저장할 때 잘림), 회전 = 시계 방향 90°(그린 것도 같이 돎),
//   밝기·대비 = 도구 아래 작은 판의 슬라이더 둘, 펜 = 도구 아래 판의 색 여섯 · 굵기 셋, 도형 · 가리기 · 모자이크 = 끌어서 네모,
//   글자 = 누른 자리에 입력(Enter로 둠, Esc로 버림).
//   저장 = 편집한 그림을 PNG로 내려받고, 앱처럼 그 그림을 새 바탕으로 다시 엶. 복사 = 클립보드에 PNG(브라우저가 허락할 때).
//   Ctrl+Z = 마지막 편집 되돌리기(앱에는 단추가 없어 키로만).
// 동영상 자르기 줄(화면 녹화를 열었을 때)은 넣지 않음 — 예시는 그림 한 장.
(function () {
  var base = new URL("../", document.currentScript.src).href;
  var T = function (ko, en) { return Lang.t(ko, en); };
  var ACCENT = "#3c56dd";
  var TOOLS = [["crop", "자르기", "Crop"], ["turn", "회전", "Rotate"], ["light", "밝기·대비", "Brightness"], ["pen", "펜", "Pen"],
    ["shape", "도형", "Shape"], ["text", "글자", "Text"], ["cover", "가리기", "Cover"], ["mosaic", "모자이크", "Mosaic"]];
  var PEN_COLORS = ["#3c56dd", "#27354d", "#d9534f", "#e8a530", "#2e9e6a", "#ffffff"], PEN_WIDTHS = [2, 4, 7];
  var TEXT_SIZE = 0.04;

  // ── 상태 (창을 닫았다 열거나 언어를 바꿔도 이어짐) ─────────────────────
  var S = { tool: "crop", penColor: PEN_COLORS[0], penWidth: PEN_WIDTHS[1], penOpen: false, lightOpen: false, panelX: 0,
    picture: null, ready: false, drawing: null, typing: null, undo: [] };
  var E; // 편집한 것: 모두 그림(돌린 뒤)의 0 – 1
  function clearEdits() { E = { crop: null, strokes: [], strokeStyles: [], boxes: [], shapes: [], texts: [], mosaics: [], turns: 0, brightness: 0, contrast: 0 }; }
  clearEdits();
  function snapshot() { S.undo.push(JSON.stringify(E)); if (S.undo.length > 100) S.undo.shift(); }
  // 그림 열기: 처음엔 예시 그림, 갤러리 등에서 넘겨받은 그림이 있으면 그것 (Win.open("shot", {src}))
  S.src = "";
  function load(src) {
    if (!src || src === S.src) return;
    S.src = src; S.ready = false; clearEdits(); S.undo = [];
    var img = new Image();
    img.onload = function () { if (S.src !== src) return; S.picture = img; S.ready = true; if (S.repaint) S.repaint(); };
    img.src = src;
  }
  load(base + "img/window-cloud.webp");

  // ── 그리기 ───────────────────────────────────────────────────────────
  function naturalSize() {
    var p = S.picture, w = p ? (p.naturalWidth || p.width) : 0, h = p ? (p.naturalHeight || p.height) : 0;
    return E.turns % 2 ? [h, w] : [w, h];
  }
  // 밝기 · 대비 (MultiEffect처럼: 대비는 가운데 회색에서 벌리고, 밝기는 더함)
  function adjust(c, W, H) {
    if (!E.brightness && !E.contrast) return;
    try {
      var d = c.getImageData(0, 0, W, H), p = d.data, b = E.brightness / 100 * 255, k = 1 + E.contrast / 100;
      for (var i = 0; i < p.length; i += 4) {
        p[i] = (p[i] - 127.5) * k + 127.5 + b; p[i + 1] = (p[i + 1] - 127.5) * k + 127.5 + b; p[i + 2] = (p[i + 2] - 127.5) * k + 127.5 + b;
      }
      c.putImageData(d, 0, 0);
    } catch (e) { /* (파일로 열어 그림을 읽을 수 없을 때는 넘어감) */ }
  }
  // 바탕: 돌린 그림 + 밝기 · 대비
  function baseLayer(W, H) {
    var cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    var c = cv.getContext("2d"), p = S.picture, iw = E.turns % 2 ? H : W, ih = E.turns % 2 ? W : H;
    c.imageSmoothingQuality = "high";
    c.translate(W / 2, H / 2); c.rotate(E.turns * Math.PI / 2); c.drawImage(p, -iw / 2, -ih / 2, iw, ih);
    c.setTransform(1, 0, 0, 1, 0, 0);
    adjust(c, W, H);
    return cv;
  }
  // 그림 위의 것: 모자이크 → 가리기 → 도형 → 펜 → 글자 (QML의 겹친 순서). k = 화면에서 잰 굵기의 배율
  function marks(c, layer, W, H, k, drawing) {
    var d = drawing && S.tool;
    E.mosaics.concat(d === "mosaic" ? [drawing] : []).forEach(function (r) {
      var x = r.x * W, y = r.y * H, w = Math.max(1, r.w * W), h = Math.max(1, r.h * H);
      var sw = Math.max(1, Math.round(w / (10 * k))), sh = Math.max(1, Math.round(h / (10 * k)));
      var small = document.createElement("canvas"); small.width = sw; small.height = sh;
      small.getContext("2d").drawImage(layer, x, y, w, h, 0, 0, sw, sh);
      c.save(); c.imageSmoothingEnabled = false; c.drawImage(small, 0, 0, sw, sh, x, y, w, h); c.restore();
    });
    c.fillStyle = "#263147";
    E.boxes.concat(d === "cover" ? [drawing] : []).forEach(function (r) { c.fillRect(r.x * W, r.y * H, r.w * W, r.h * H); });
    c.strokeStyle = ACCENT; c.lineWidth = 3 * k;
    E.shapes.concat(d === "shape" ? [drawing] : []).forEach(function (r) {
      var x = r.x * W + 1.5 * k, y = r.y * H + 1.5 * k, w = r.w * W - 3 * k, h = r.h * H - 3 * k;
      if (w <= 0 || h <= 0) return;
      c.beginPath();
      if (c.roundRect) c.roundRect(x, y, w, h, Math.min(2.5 * k, w / 2, h / 2)); else c.rect(x, y, w, h);
      c.stroke();
    });
    c.lineCap = "round"; c.lineJoin = "round";
    var lines = E.strokes.concat(d === "pen" ? [drawing] : []);
    lines.forEach(function (line, i) {
      var st = E.strokeStyles[i] || { color: S.penColor, width: S.penWidth };
      c.strokeStyle = st.color; c.lineWidth = st.width * k;
      c.beginPath();
      line.forEach(function (p, j) { if (j === 0) c.moveTo(p.x * W, p.y * H); else c.lineTo(p.x * W, p.y * H); });
      if (line.length === 1) c.lineTo(line[0].x * W + 0.1, line[0].y * H + 0.1);
      c.stroke();
    });
    var size = Math.max(12, H * TEXT_SIZE);
    c.fillStyle = ACCENT; c.textBaseline = "top"; c.font = "600 " + size + 'px "IBM Plex Sans KR", sans-serif';
    E.texts.forEach(function (t) { c.fillText(t.text, t.x * W, t.y * H + size * 0.12); });
  }
  // 저장하는 그림: 원래 크기(돌린 뒤)에 같은 편집, 마지막에 자르기
  function output(stageW) {
    var n = naturalSize(), W = n[0], H = n[1], k = stageW > 0 ? W / stageW : 1;
    var layer = baseLayer(W, H), cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    var c = cv.getContext("2d"); c.drawImage(layer, 0, 0);
    marks(c, layer, W, H, k, null);
    if (!E.crop) return cv;
    var x = Math.round(E.crop.x * W), y = Math.round(E.crop.y * H), w = Math.max(1, Math.round(E.crop.w * W)), h = Math.max(1, Math.round(E.crop.h * H));
    var out = document.createElement("canvas"); out.width = w; out.height = h;
    out.getContext("2d").drawImage(cv, x, y, w, h, 0, 0, w, h);
    return out;
  }

  // ── 화면 ─────────────────────────────────────────────────────────────
  function toolHTML(t) {
    return '<div class="sh-tool sq" data-tool="' + t[0] + '" data-r="10" data-fill="#eef3fc" data-stroke="#dce3ef"><span data-ko="' + t[1] + '" data-en="' + t[2] + '"></span></div>';
  }
  function render() {
    var dots = PEN_COLORS.map(function (c) { return '<i class="sh-dot" data-color="' + c + '"><b style="background:' + c + '"></b></i>'; }).join("");
    var widths = PEN_WIDTHS.map(function (w) { return '<div class="sh-width sq" data-width="' + w + '" data-r="8" data-fill="transparent"><b style="width:' + w * 2 + "px;height:" + w * 2 + 'px"></b></div>'; }).join("");
    var slider = function (key, ko, en) {
      return '<div class="sh-lrow" data-key="' + key + '"><div class="sh-lhead"><b data-ko="' + ko + '" data-en="' + en + '"></b><span></span></div>' +
        '<div class="sh-slider"><div class="sh-track"><div class="sh-fill"></div></div><div class="sh-knob"></div></div></div>';
    };
    return '<div class="sh">' +
      '<div class="sh-top"><div class="sh-tools">' + TOOLS.map(toolHTML).join("") + "</div>" +
        '<div class="sh-acts"><div class="sh-btn primary sq" data-act="save" data-r="10" data-fill="#3c56dd"><svg class="sheen"></svg><span data-ko="저장" data-en="Save"></span></div>' +
        '<div class="sh-btn sq" data-act="copy" data-r="10" data-fill="#eef3fc" data-stroke="#dce3ef"><span data-ko="복사" data-en="Copy"></span></div></div></div>' +
      '<div class="sh-area"><div class="sh-stage"><canvas class="sh-view"></canvas><input class="sh-text" type="text" spellcheck="false" hidden></div></div>' +
      '<div class="sh-pen sq" data-r="14" data-fill="#f9fbff" data-stroke="#dce3ef" hidden><div class="sh-penrow">' + dots + '<i class="sh-sep"></i>' + widths + "</div></div>" +
      '<div class="sh-light sq" data-r="14" data-fill="#f9fbff" data-stroke="#dce3ef" hidden>' + slider("brightness", "밝기", "Brightness") + slider("contrast", "대비", "Contrast") + "</div>" +
      "</div>";
  }

  function mount(body, ctx) {
    if (ctx.arg && ctx.arg.src) load(new URL(ctx.arg.src, location.href).href);
    var root = body.querySelector(".sh"), area = root.querySelector(".sh-area"), stage = root.querySelector(".sh-stage"),
      view = root.querySelector(".sh-view"), field = root.querySelector(".sh-text"), pen = root.querySelector(".sh-pen"), light = root.querySelector(".sh-light");
    var layerCache = null, layerKey = "", sw = 0, shh = 0;
    function draw(el) { el.querySelectorAll(".sq[data-r]").forEach(window.Squircle.draw); }

    // 그림을 칸에 맞춤 (돌린 크기, 가운데)
    function layout() {
      var n = naturalSize(), aw = area.clientWidth, ah = area.clientHeight;
      if (!n[0] || !aw || !ah) return false;
      var fit = Math.min(aw / n[0], ah / n[1]);
      sw = Math.max(1, Math.round(n[0] * fit)); shh = Math.max(1, Math.round(n[1] * fit));
      stage.style.width = sw + "px"; stage.style.height = shh + "px";
      return true;
    }
    function paint() {
      if (!S.ready || !layout()) return;
      var dpr = window.devicePixelRatio || 1, W = Math.round(sw * dpr), H = Math.round(shh * dpr);
      var key = [W, H, E.turns, E.brightness, E.contrast, S.picture.width, S.src].join(",");
      if (key !== layerKey) { layerCache = baseLayer(W, H); layerKey = key; }
      if (view.width !== W || view.height !== H) { view.width = W; view.height = H; }
      var c = view.getContext("2d");
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.drawImage(layerCache, 0, 0);
      marks(c, layerCache, W, H, dpr, S.drawing);
      // 자르기: 남는 곳은 맑게, 나머지는 어둡게 (#59202b43), 흰 테두리 1.5
      var r = S.tool === "crop" && S.drawing ? S.drawing : E.crop;
      if (r && r.w > 0 && r.h > 0) {
        var x = r.x * W, y = r.y * H, w = r.w * W, h = r.h * H;
        c.fillStyle = "rgba(32,43,67,.35)";
        c.fillRect(0, 0, W, y); c.fillRect(0, y + h, W, H - y - h); c.fillRect(0, y, x, h); c.fillRect(x + w, y, W - x - w, h);
        c.strokeStyle = "#fff"; c.lineWidth = 1.5 * dpr; c.strokeRect(x + 0.75 * dpr, y + 0.75 * dpr, w - 1.5 * dpr, h - 1.5 * dpr);
      }
      paintText();
    }
    S.repaint = paint;
    function paintTools() {
      root.querySelectorAll(".sh-tool").forEach(function (k) {
        var on = S.tool === k.dataset.tool || (k.dataset.tool === "light" && S.lightOpen);
        k.classList.toggle("on", on);
        k.dataset.fill = on ? "rgba(60,86,221,.12)" : "#eef3fc"; k.dataset.stroke = on ? ACCENT : "#dce3ef";
        window.Squircle.draw(k);
      });
      stage.classList.toggle("typing", S.tool === "text");
    }
    function paintPanels() {
      pen.hidden = !S.penOpen; light.hidden = !S.lightOpen;
      if (S.penOpen) {
        pen.style.left = S.panelX + "px";
        pen.querySelectorAll(".sh-dot").forEach(function (d) { d.classList.toggle("on", d.dataset.color === S.penColor); });
        pen.querySelectorAll(".sh-width").forEach(function (w) {
          var on = +w.dataset.width === S.penWidth;
          w.dataset.fill = on ? "rgba(60,86,221,.12)" : "transparent"; w.dataset.stroke = on ? ACCENT : "";
          if (!on) delete w.dataset.stroke;
        });
        draw(pen); window.Squircle.draw(pen);
      }
      if (S.lightOpen) {
        light.style.left = S.panelX + "px";
        light.querySelectorAll(".sh-lrow").forEach(function (row) {
          var v = E[row.dataset.key], pos = (v + 100) / 200, s = row.querySelector(".sh-slider"), avail = s.clientWidth - 12;
          row.querySelector(".sh-lhead span").textContent = v;
          s.querySelector(".sh-fill").style.width = pos * avail + "px";
          s.querySelector(".sh-knob").style.left = 6 + pos * (avail - 19) + "px";
        });
        window.Squircle.draw(light);
      }
    }
    // 글자 칸: 누른 자리, 크기는 그림 높이의 4%
    function paintText() {
      field.hidden = !S.typing;
      if (!S.typing) return;
      var size = Math.max(12, shh * TEXT_SIZE), x = S.typing.x * sw;
      Object.assign(field.style, { left: x + "px", top: S.typing.y * shh + "px", width: Math.max(40, sw - x - 4) + "px", fontSize: size + "px", height: Math.round(size * 1.35) + "px" });
    }
    function finishText() {
      if (S.typing && field.value.trim() !== "") { snapshot(); E.texts = E.texts.concat([{ x: S.typing.x, y: S.typing.y, text: field.value }]); }
      S.typing = null; field.value = ""; paint();
    }
    function turn() {
      finishText(); snapshot();
      function p(o) { return { x: 1 - o.y, y: o.x }; }
      function r(o) { return { x: 1 - o.y - o.h, y: o.x, w: o.h, h: o.w }; }
      if (E.crop) E.crop = r(E.crop);
      E.strokes = E.strokes.map(function (s) { return s.map(p); });
      E.boxes = E.boxes.map(r); E.shapes = E.shapes.map(r); E.mosaics = E.mosaics.map(r);
      E.texts = E.texts.map(function (t) { var q = p(t); return { x: q.x, y: q.y, text: t.text }; });
      E.turns = (E.turns + 1) % 4;
      paint();
    }
    function choose(key, el) {
      var x = el.getBoundingClientRect().left - root.getBoundingClientRect().left;
      if (key === "turn") { turn(); return; }
      if (key === "light") { S.panelX = x; S.lightOpen = !S.lightOpen; S.penOpen = false; paintTools(); paintPanels(); return; }
      finishText();
      S.lightOpen = false;
      if (key === "pen") S.panelX = x;
      S.penOpen = key === "pen" && !(S.tool === "pen" && S.penOpen);
      S.tool = key;
      paintTools(); paintPanels();
    }

    // 저장 · 복사
    function save() {
      finishText();
      var cv = output(sw);
      try {
        cv.toBlob(function (blob) {
          if (!blob) return;
          var a = document.createElement("a");
          a.href = URL.createObjectURL(blob); a.download = T("스크린샷.png", "screenshot.png");
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
        }, "image/png");
      } catch (e) { return; }
      // 앱처럼: 저장한 그림을 새 바탕으로, 편집은 비움
      S.picture = cv; clearEdits(); S.undo = []; layerKey = ""; S.drawing = null; paint();
    }
    function copy() {
      finishText();
      try {
        output(sw).toBlob(function (blob) {
          if (blob && navigator.clipboard && window.ClipboardItem) navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]).catch(function () {});
        }, "image/png");
      } catch (e) {}
    }

    // ── 누르기 ──
    root.addEventListener("click", function (e) {
      var k = e.target.closest(".sh-tool");
      if (k) { choose(k.dataset.tool, k); return; }
      var b = e.target.closest(".sh-btn");
      if (b) { if (b.dataset.act === "save") save(); else copy(); return; }
      var d = e.target.closest(".sh-dot");
      if (d) { S.penColor = d.dataset.color; paintPanels(); return; }
      var w = e.target.closest(".sh-width");
      if (w) { S.penWidth = +w.dataset.width; paintPanels(); }
    });
    // 그림 위에서 끌기
    var from = null;
    function at(e) {
      var r = stage.getBoundingClientRect();
      return { x: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), y: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)) };
    }
    function box(p) { return { x: Math.min(from.x, p.x), y: Math.min(from.y, p.y), w: Math.abs(p.x - from.x), h: Math.abs(p.y - from.y) }; }
    view.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 || !S.ready) return;
      S.lightOpen = false; S.penOpen = false; paintTools(); paintPanels();
      from = at(e);
      if (S.tool === "text") {
        e.preventDefault();
        finishText();
        S.typing = { x: from.x, y: Math.max(0, from.y - TEXT_SIZE / 2) };
        paintText(); field.focus();
        return;
      }
      try { view.setPointerCapture(e.pointerId); } catch (_) {}
      S.drawing = S.tool === "pen" ? [{ x: from.x, y: from.y }] : { x: from.x, y: from.y, w: 0, h: 0 };
      paint();
    });
    view.addEventListener("pointermove", function (e) {
      if (!S.drawing) return;
      var p = at(e);
      if (S.tool === "pen") S.drawing = S.drawing.concat([p]); else S.drawing = box(p);
      paint();
    });
    function release() {
      var d = S.drawing; S.drawing = null;
      if (!d) return;
      if (S.tool === "pen") { snapshot(); E.strokeStyles = E.strokeStyles.concat([{ color: S.penColor, width: S.penWidth }]); E.strokes = E.strokes.concat([d]); }
      else if (d.w > 0.01 && d.h > 0.01) {
        snapshot();
        if (S.tool === "crop") E.crop = d;
        else if (S.tool === "cover") E.boxes = E.boxes.concat([d]);
        else if (S.tool === "shape") E.shapes = E.shapes.concat([d]);
        else if (S.tool === "mosaic") E.mosaics = E.mosaics.concat([d]);
      } else if (S.tool === "crop" && E.crop) { snapshot(); E.crop = null; }
      paint();
    }
    view.addEventListener("pointerup", release);
    view.addEventListener("pointercancel", release);
    field.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); finishText(); }
      else if (e.key === "Escape") { e.preventDefault(); S.typing = null; field.value = ""; paintText(); }
    });
    // 밝기 · 대비 슬라이더 (-100 – 100)
    light.querySelectorAll(".sh-slider").forEach(function (s) {
      var key = s.parentNode.dataset.key, drag = false;
      function set(e) {
        var r = s.getBoundingClientRect(), pos = Math.max(0, Math.min(1, (e.clientX - r.left - 6 - 9.5) / (r.width - 12 - 19)));
        var v = Math.round(pos * 200 - 100);
        if (v !== E[key]) { E[key] = v; paintPanels(); paint(); }
      }
      s.addEventListener("pointerdown", function (e) { drag = true; s.classList.add("drag"); try { s.setPointerCapture(e.pointerId); } catch (_) {} snapshot(); set(e); });
      s.addEventListener("pointermove", function (e) { if (drag) set(e); });
      s.addEventListener("pointerup", function () { drag = false; s.classList.remove("drag"); });
    });
    // Ctrl+Z: 이 창이 맨 앞일 때만, 글자를 쓰는 중이 아닐 때
    function front() {
      var top = 0; document.querySelectorAll(".win").forEach(function (w) { if (w.style.display !== "none") top = Math.max(top, +w.style.zIndex || 0); });
      return (+ctx.win.style.zIndex || 0) === top && ctx.win.style.display !== "none";
    }
    function onKey(e) {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "z" || e.shiftKey || !front() || document.activeElement === field) return;
      e.preventDefault();
      if (!S.undo.length) return;
      E = JSON.parse(S.undo.pop()); S.drawing = null; paint();
      if (S.lightOpen) paintPanels();
    }
    document.addEventListener("keydown", onKey);

    paintTools(); paintPanels(); paint();
    var ro = window.ResizeObserver ? new ResizeObserver(function () { paint(); if (S.penOpen || S.lightOpen) paintPanels(); }) : null;
    if (ro) ro.observe(area);
    if (window.Quick && Quick.sheen) Quick.sheen(root.querySelector(".sh-btn.primary"));
    return function () {
      if (S.typing) finishText();
      S.repaint = null;
      if (ro) ro.disconnect();
      document.removeEventListener("keydown", onKey);
    };
  }

  Win.register("shot", {
    ko: "편집", en: "Edit", size: [760, 560],
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="#5D7096" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>',
    render: render,
    mount: mount,
  });
})();
