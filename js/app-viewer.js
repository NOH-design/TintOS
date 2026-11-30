// 파일 미리보기 (apps/ViewerApp.qml): 위 줄 42(종류 글리프 · 파일 이름 · "앱으로 보기"), 그 아래 그림 · PDF · 글.
// Win.open('viewer', {name, type: 'image' | 'pdf' | 'text', src, text, pages}). 창 이름은 파일 이름 (QML도 그렇게).
// 그림: 맞춰 보이고, 휠로 확대 · 끌어서 옮기기 · 두 번 누르면 다시 맞춤.
// PDF: 브라우저의 PDF 보기를 iframe으로, 아래에 떠 있는 판(‹ 1 / 19 › · − 100% +)이 쪽과 배율을 바꿈.
(function () {
  var base = new URL("../", document.currentScript.src).href;
  function ic(n) { return base + "icons/" + n + ".svg"; }
  function T(ko, en) { return Lang.t(ko, en); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function kind(a) {
    if (!a) return "text";
    if (a.type) return a.type;
    if (/\.(png|jpe?g|gif|bmp|webp)$/i.test(a.name || "")) return "image";
    if (/\.pdf$/i.test(a.name || "")) return "pdf";
    return "text";
  }

  Win.register("viewer", {
    ko: "파일 미리보기", en: "Preview",
    // (인라인 svg: window.js의 최대화가 ".max img"를 바꾸므로, 제목 아이콘은 img가 아니게)
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="#5D7096" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10z"/><path d="M13 3v7h7M8 14h8M8 18h6"/></svg>',
    size: [650, 480],
    render: function (isKo, a) {
      var k = kind(a), body;
      if (k === "image") body = '<div class="vz-pic"><img src="' + esc(a.src) + '" alt="" draggable="false"></div>';
      else if (k === "pdf") body = '<iframe class="vz-pdf" title="PDF"></iframe>' +
        '<div class="vz-panel sq" data-r="12" data-fill="#f9fbff" data-stroke="#dce3ef">' +
          '<span class="k big" data-k="prev">‹</span><span class="pg"></span><span class="k big" data-k="next">›</span><i></i>' +
          '<span class="k" data-k="out">−</span><span class="zm"></span><span class="k" data-k="in">+</span></div>';
      else body = '<pre class="vz-text">' + esc(a && a.text || "") + "</pre>";
      return '<div class="vz">' +
        '<div class="vz-top"><img class="vz-kind" src="' + ic(k === "image" ? "image" : "file") + '" alt="">' +
          '<div class="vz-name">' + esc(a && a.name || "") + "</div>" +
          '<div class="vz-apps sq" data-r="10" data-fill="#eef3fc" data-stroke="#dce3ef"><span data-ko="앱으로 보기" data-en="Open with"></span></div></div>' +
        '<div class="vz-body">' + body + "</div><div class=\"vz-layer\"></div></div>";
    },
    mount: function (body, ctx) {
      var a = ctx.arg, k = kind(a), root = body.querySelector(".vz"), layer = root.querySelector(".vz-layer"), offs = [];
      function on(el, ev, f, o) { el.addEventListener(ev, f, o); offs.push(function () { el.removeEventListener(ev, f, o); }); }
      // 창 이름: 파일 이름 (windowTitleFor)
      if (a && a.name) ctx.win.querySelector(".win-name").textContent = a.name;

      // 앱으로 보기: 이 페이지에는 그 파일을 여는 다른 앱이 없음 (Backend.appsForFile이 빈 때의 메뉴)
      var appsKey = root.querySelector(".vz-apps");
      on(appsKey, "click", function () {
        if (layer.firstChild) { layer.innerHTML = ""; return; }
        layer.innerHTML = '<div class="vz-catch"></div><div class="vz-menu sq" data-r="14" data-fill="#f9fbff" data-stroke="#dce3ef">' +
          '<div class="vz-mrow off sq" data-r="10" data-fill="transparent"><span>' + T("볼 수 있는 앱이 없습니다", "No app can open this") + "</span></div></div>";
        var m = layer.querySelector(".vz-menu");
        m.style.left = Math.max(4, appsKey.offsetLeft + appsKey.offsetWidth - 230) + "px";
        m.style.top = (appsKey.offsetTop + appsKey.offsetHeight + 4) + "px";
        layer.querySelectorAll(".sq").forEach(window.Squircle.draw);
        layer.querySelector(".vz-catch").addEventListener("pointerdown", function () { layer.innerHTML = ""; });
      });

      if (k === "image") {
        // 맞춤(PreserveAspectFit, 여백 14) → 휠로 확대 (포인터 자리를 중심으로), 확대한 동안 끌어서 옮김
        var box = root.querySelector(".vz-pic"), img = box.querySelector("img"), z = 1, x = 0, y = 0, drag = null;
        function apply() { img.style.transform = "translate(" + x + "px," + y + "px) scale(" + z + ")"; box.classList.toggle("zoomed", z > 1); }
        function clamp() {
          var w = box.clientWidth, h = box.clientHeight;
          if (z <= 1) { x = 0; y = 0; return; }
          var mx = (w * z - w) / 2, my = (h * z - h) / 2;
          x = Math.max(-mx, Math.min(mx, x)); y = Math.max(-my, Math.min(my, y));
        }
        on(box, "wheel", function (ev) {
          ev.preventDefault();
          var r = box.getBoundingClientRect(), px = ev.clientX - r.left - r.width / 2, py = ev.clientY - r.top - r.height / 2;
          var nz = Math.max(1, Math.min(8, z * Math.pow(1.0015, -ev.deltaY)));
          x = px - (px - x) * nz / z; y = py - (py - y) * nz / z; z = nz;
          clamp(); apply();
        }, { passive: false });
        on(box, "dblclick", function () { z = 1; x = 0; y = 0; apply(); });
        on(box, "pointerdown", function (ev) { if (z <= 1 || ev.button !== 0) return; drag = [ev.clientX - x, ev.clientY - y]; box.setPointerCapture(ev.pointerId); box.classList.add("grab"); });
        on(box, "pointermove", function (ev) { if (!drag) return; x = ev.clientX - drag[0]; y = ev.clientY - drag[1]; clamp(); apply(); });
        on(box, "pointerup", function () { drag = null; box.classList.remove("grab"); });
      }

      if (k === "pdf") {
        var frame = root.querySelector(".vz-pdf"), page = 1, zoom = 100, pages = a.pages || 0, timer = 0, ro = null;
        function show(now) {
          root.querySelector(".pg").textContent = page + (pages ? " / " + pages : "");
          root.querySelector(".zm").textContent = zoom + "%";
          window.Squircle.draw(root.querySelector(".vz-panel"));
          clearTimeout(timer);
          // (누를 때마다 다시 그리지 않게 잠깐 모아서)
          // 100%는 QML처럼 쪽이 창에 들어맞는 크기: 폭 min(W − 48, (H − 24) / 1.414). 브라우저의 zoom은 쪽의 실제 크기(pt → px) 기준이라 바꿔 줌.
          var go = function () {
            if (frame.clientHeight < 60) { timer = setTimeout(go, 50); return; }   // (아직 자리를 잡기 전)
            var fit = Math.min(frame.clientWidth - 48, (frame.clientHeight - 24) / 1.414) * zoom / 100;
            var real = (a.pageW || 595) * 96 / 72;
            // (#page · #zoom은 처음 열 때만 읽히므로, 바꿀 때마다 새 iframe으로 — 파일은 브라우저 캐시에서)
            var next = document.createElement("iframe");
            next.className = "vz-pdf"; next.title = "PDF";
            next.src = a.src + "#toolbar=0&navpanes=0&page=" + page + "&zoom=" + Math.max(5, Math.round(fit / real * 100));
            frame.replaceWith(next); frame = next;
            if (ro) { ro.disconnect(); ro.observe(frame); }
          };
          if (now) go(); else timer = setTimeout(go, 120);
        }
        on(root.querySelector(".vz-panel"), "click", function (ev) {
          var key = ev.target.dataset && ev.target.dataset.k;
          if (key === "prev") page = Math.max(1, page - 1);
          else if (key === "next") page = pages ? Math.min(pages, page + 1) : page + 1;
          else if (key === "out") zoom = Math.max(50, zoom - 25);
          else if (key === "in") zoom = Math.min(300, zoom + 25);
          else return;
          show();
        });
        show(true);
        // 창 크기가 바뀌면(최대화) 100%도 바뀜
        var size = frame.clientWidth + "x" + frame.clientHeight;
        ro = new ResizeObserver(function () { var s = frame.clientWidth + "x" + frame.clientHeight; if (s !== size) { size = s; show(); } });
        ro.observe(frame);
        offs.push(function () { clearTimeout(timer); ro.disconnect(); });
      }
      return function () { offs.forEach(function (f) { f(); }); };
    },
  });
})();
