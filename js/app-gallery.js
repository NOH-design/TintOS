// 갤러리 (apps/GalleryApp.qml): 위 줄 44(오른쪽에 편집 · 사진 추가), 그림을 날짜별로 모아 칸 142 × 145.
// 칸을 누르면 한 장 보기: 큰 그림, 아래에 ‹ 이전 · n / N · 다음 › · 배경으로 설정 · 외부에서 열기, 위 줄 왼쪽에 "‹ 모아보기".
// 그림은 TintOS 스크린샷(img/apps/gallery/). 사진 추가 › 파일에서는 이 브라우저의 그림을 이 페이지 안에만 더함.
(function () {
  var base = new URL("../", document.currentScript.src).href;
  function ic(n) { return base + "icons/" + n + ".svg"; }
  function T(ko, en) { return Lang.t(ko, en); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function at(y, m, d, h, mi) { return new Date(y, m - 1, d, h, mi).getTime(); }
  // 사진 폴더 (파일 관리자의 Pictures와 같은 것), 새것부터
  var IMAGES = [
    ["files-cloud", at(2026, 11, 27, 16, 43)], ["control", at(2026, 11, 27, 3, 52)], ["launcher", at(2026, 11, 27, 3, 51)],
    ["settings", at(2026, 11, 26, 21, 10)], ["files-night", at(2026, 11, 26, 20, 5)],
    ["desktop-midnight", at(2026, 11, 23, 14, 4)], ["desktop-sand", at(2026, 11, 23, 14, 3)], ["desktop-cloud", at(2026, 11, 23, 14, 2)],
  ].map(function (p) { return { name: p[0] + ".webp", src: base + "img/apps/gallery/" + p[0] + ".webp", time: p[1] }; });

  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function dayTitle(ms) {
    var d = new Date(ms), same = d.getFullYear() === new Date().getFullYear();
    if (Lang.get() === "ko") return (same ? "" : d.getFullYear() + "년 ") + (d.getMonth() + 1) + "월 " + d.getDate() + "일";
    return MONTHS[d.getMonth()] + " " + d.getDate() + (same ? "" : ", " + d.getFullYear());
  }
  function days() {
    var list = [], last = "";
    IMAGES.forEach(function (it, i) {
      var d = new Date(it.time), key = d.getFullYear() + "-" + d.getMonth() + "-" + d.getDate();
      if (key !== last) { list.push({ title: dayTitle(it.time), items: [] }); last = key; }
      list[list.length - 1].items.push(i);
    });
    return list;
  }
  // 칸 이름: 가운데를 줄임 (ElideMiddle)
  var cv = document.createElement("canvas").getContext("2d");
  function elideMiddle(text, w) {
    cv.font = "400 12px 'IBM Plex Sans KR', sans-serif";
    if (cv.measureText(text).width <= w) return text;
    var lo = 0, hi = text.length;
    function cut(k) { return text.slice(0, Math.ceil(k / 2)) + "…" + text.slice(text.length - Math.floor(k / 2)); }
    while (lo < hi) { var k = Math.ceil((lo + hi) / 2); if (cv.measureText(cut(k)).width <= w) lo = k; else hi = k - 1; }
    return cut(lo);
  }
  function key(cls, glyph, ko, en, attrs) {
    return '<div class="gz-key ' + cls + ' sq" data-r="10" data-fill="transparent"' + (attrs || "") + '><span class="in"><img src="' + ic(glyph + "-grey") + '" alt="">' +
      '<span data-ko="' + ko + '" data-en="' + en + '"></span></span></div>';
  }
  function ub(ko, en, w, act) {
    return '<div class="gz-ub sq" data-r="12" data-fill="#eef3fc" data-stroke="#dce3ef" data-b="' + act + '" style="width:' + w + 'px"><span data-ko="' + ko + '" data-en="' + en + '"></span></div>';
  }
  function tileClip() { return "path('" + window.Squircle.shapePath(130, 111, 8, 0, 0.6) + "')"; }

  Win.register("gallery", {
    ko: "갤러리", en: "Gallery",
    // (인라인 svg: window.js의 최대화가 ".max img"를 바꾸므로, 제목 아이콘은 img가 아니게)
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="#5D7096" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>',
    size: [790, 530],
    render: function () {
      return '<div class="gz">' +
        '<div class="gz-top"><span class="gz-back" data-ko="‹ 모아보기" data-en="‹ All photos"></span>' +
          '<div class="gz-keys">' + key("edit", "note", "편집", "Edit") + key("add", "plus", "사진 추가", "Add photos") + "</div></div>" +
        '<div class="gz-area">' +
          '<div class="gz-days"></div>' +
          '<div class="gz-none"><img src="' + ic("image-grey") + '" alt=""><b data-ko="아직 사진이 없습니다" data-en="No photos yet"></b>' +
            '<span data-ko="사진 폴더에 이미지를 넣으면 이곳에서 볼 수 있습니다." data-en="Put images in the Pictures folder to see them here."></span></div>' +
          '<div class="gz-one"><div class="gz-big"><img alt="" draggable="false">' +
            '<div class="gz-bad"><img src="' + ic("image-grey") + '" alt=""><b data-ko="이 그림을 열 수 없습니다" data-en="Can\'t open this picture"></b>' +
            '<span data-ko="파일이 손상됐거나 이 형식을 읽는 기능이 없습니다. &quot;외부에서 열기&quot;로 다른 앱에서 열어 볼 수 있습니다." data-en="The file may be damaged, or this format isn\'t supported. Try &quot;Open outside&quot; to use another app."></span></div></div>' +
            '<div class="gz-row">' + ub("‹ 이전", "‹ Previous", 78, "prev") + '<span class="gz-count"></span>' + ub("다음 ›", "Next ›", 78, "next") +
              ub("배경으로 설정", "Set as wallpaper", 104, "wall") + ub("외부에서 열기", "Open outside", 99, "out") + "</div></div>" +
        '</div><div class="gz-layer"></div></div>';
    },
    mount: function (body, ctx) {
      var root = body.querySelector(".gz"), $ = function (s) { return root.querySelector(s); };
      var st = ctx.win._gallery || (ctx.win._gallery = { sel: -1 });
      var layer = $(".gz-layer"), bigImg = $(".gz-big > img");

      function drawGrid() {
        var clip = tileClip();
        $(".gz-days").innerHTML = days().map(function (d) {
          return '<div class="gz-day"><h4>' + esc(d.title) + '</h4><div class="gz-flow">' + d.items.map(function (i) {
            var it = IMAGES[i];
            return '<div class="gz-tile sq" data-r="12" data-fill="#eef3fc" data-stroke="#dce3ef" data-i="' + i + '">' +
              '<div class="gz-pic" style="clip-path:' + clip + '"><img src="' + esc(it.src) + '" alt="" loading="lazy" draggable="false"></div>' +
              "<span>" + esc(elideMiddle(it.name, 130)) + "</span></div>";
          }).join("") + "</div></div>";
        }).join("");
        $(".gz-days").querySelectorAll(".sq").forEach(window.Squircle.draw);
      }
      function show() {
        var one = st.sel >= 0 && st.sel < IMAGES.length;
        root.classList.toggle("single", one);
        root.classList.toggle("empty", !one && IMAGES.length === 0);
        var edit = $(".gz-key.edit");
        edit.classList.toggle("off", !one);
        if (one) {
          var it = IMAGES[st.sel];
          if (bigImg.getAttribute("src") !== it.src) { root.classList.remove("bad"); bigImg.src = it.src; }
          $(".gz-count").textContent = (st.sel + 1) + " / " + IMAGES.length;
          $(".gz-row").querySelectorAll(".sq").forEach(window.Squircle.draw);
        }
        root.querySelectorAll(".gz-top .sq").forEach(window.Squircle.draw);
      }
      bigImg.addEventListener("error", function () { root.classList.add("bad"); });
      bigImg.addEventListener("load", function () { root.classList.remove("bad"); });

      // 사진 추가 › 파일에서 (이 페이지 안에만) · 카메라로 (카메라가 있을 때만: 여기서는 없음)
      var picker = document.createElement("input");
      picker.type = "file"; picker.accept = "image/*"; picker.multiple = true;
      picker.addEventListener("change", function () {
        var now = Date.now();
        [].slice.call(picker.files).forEach(function (f) { IMAGES.unshift({ name: f.name, src: URL.createObjectURL(f), time: now }); });
        if (st.sel >= 0) st.sel += picker.files.length;
        picker.value = ""; drawGrid(); show();
      });
      function addMenu() {
        var k = $(".gz-key.add");
        layer.innerHTML = '<div class="gz-catch"></div><div class="gz-menu sq" data-r="14" data-fill="#f9fbff" data-stroke="#dce3ef">' +
          '<div class="gz-mrow sq" data-r="10" data-fill="transparent" data-m="files"><span>' + T("파일에서", "From files") + "</span></div>" +
          '<div class="gz-mrow off sq" data-r="10" data-fill="transparent"><span>' + T("카메라로", "With the camera") + "</span></div></div>";
        // (자리는 offset으로: 창이 열리며 커지는 동안에도 맞게)
        var m = layer.querySelector(".gz-menu"), x = 0, y = 0;
        for (var e = k; e && e !== root; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
        m.style.left = Math.max(4, x + k.offsetWidth - 160) + "px";
        m.style.top = (y + k.offsetHeight + 4) + "px";
        layer.querySelectorAll(".sq").forEach(window.Squircle.draw);
        layer.querySelector(".gz-catch").addEventListener("pointerdown", function () { layer.innerHTML = ""; });
        m.addEventListener("click", function (ev) { var r = ev.target.closest("[data-m]"); if (!r) return; layer.innerHTML = ""; picker.click(); });
      }

      root.addEventListener("click", function (ev) {
        var t = ev.target, el;
        if (t.closest(".gz-back")) { st.sel = -1; show(); return; }
        if ((el = t.closest(".gz-tile"))) { st.sel = +el.dataset.i; show(); return; }
        if (t.closest(".gz-key.add")) { addMenu(); return; }
        // 편집: 열린 그림을 편집 앱(shot)으로 (QML: desktop.openApp("shot", {path}))
        if ((el = t.closest(".gz-key.edit"))) {
          if (!el.classList.contains("off") && IMAGES[st.sel] && Win.has("shot")) ctx.open("shot", { name: IMAGES[st.sel].name, src: IMAGES[st.sel].src });
          return;
        }
        if ((el = t.closest("[data-b]"))) {
          var b = el.dataset.b, it = IMAGES[st.sel];
          if (b === "prev") st.sel = Math.max(0, st.sel - 1);
          else if (b === "next") st.sel = Math.min(IMAGES.length - 1, st.sel + 1);
          else if (b === "wall" && it) { var w = document.getElementById("wall"); if (w) w.style.background = "url(\"" + it.src + "\") center / cover no-repeat"; }
          else if (b === "out" && it) window.open(it.src, "_blank", "noopener");
          show();
        }
      });
      // 창 크기가 바뀌면(최대화) 칸 모서리를 다시
      var ro = new ResizeObserver(function () { root.querySelectorAll(".gz-top .sq, .gz-row .sq").forEach(window.Squircle.draw); });
      ro.observe(root);
      drawGrid();
      show();
      return function () { ro.disconnect(); };
    },
  });
})();
