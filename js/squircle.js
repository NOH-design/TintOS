// 스퀴클 모양 (components/Squircle.qml의 shapePath, smoothing 0.6).
// data-r(반경) · data-fill · data-stroke(선, 1 px)가 있는 .sq 칸의 뒤에 svg로 그림.
(function () {
  function shapePath(w, h, r, i, smooth) {
    w -= 2 * i; h -= 2 * i; r = Math.max(0, r - i);
    if (w <= 0 || h <= 0) return "";
    var budget = Math.min(w, h) / 2; r = Math.min(r, budget);
    if (r <= 0.01) return "M " + i + " " + i + " h " + w + " v " + h + " h " + (-w) + " Z";
    var s = Math.max(0, Math.min(smooth, budget / r - 1)), p = Math.min((1 + s) * r, budget), rad = Math.PI / 180;
    var arcMeasure = 90 * (1 - s), arc = Math.sin(arcMeasure / 2 * rad) * r * Math.SQRT2, alpha = (90 - arcMeasure) / 2;
    var p3p4 = r * Math.tan(alpha / 2 * rad), beta = 45 * s, c = p3p4 * Math.cos(beta * rad), d = c * Math.tan(beta * rad);
    var b = (p - arc - c - d) / 3, a = 2 * b;
    function n(v) { return v.toFixed(3); }
    return "M " + n(i + w - p) + " " + n(i)
      + " c " + n(a) + " 0 " + n(a + b) + " 0 " + n(a + b + c) + " " + n(d)
      + " a " + n(r) + " " + n(r) + " 0 0 1 " + n(arc) + " " + n(arc)
      + " c " + n(d) + " " + n(c) + " " + n(d) + " " + n(b + c) + " " + n(d) + " " + n(a + b + c)
      + " L " + n(i + w) + " " + n(i + h - p)
      + " c 0 " + n(a) + " 0 " + n(a + b) + " " + n(-d) + " " + n(a + b + c)
      + " a " + n(r) + " " + n(r) + " 0 0 1 " + n(-arc) + " " + n(arc)
      + " c " + n(-c) + " " + n(d) + " " + n(-(b + c)) + " " + n(d) + " " + n(-(a + b + c)) + " " + n(d)
      + " L " + n(i + p) + " " + n(i + h)
      + " c " + n(-a) + " 0 " + n(-(a + b)) + " 0 " + n(-(a + b + c)) + " " + n(-d)
      + " a " + n(r) + " " + n(r) + " 0 0 1 " + n(-arc) + " " + n(-arc)
      + " c " + n(-d) + " " + n(-c) + " " + n(-d) + " " + n(-(b + c)) + " " + n(-d) + " " + n(-(a + b + c))
      + " L " + n(i) + " " + n(i + p)
      + " c 0 " + n(-a) + " 0 " + n(-(a + b)) + " " + n(d) + " " + n(-(a + b + c))
      + " a " + n(r) + " " + n(r) + " 0 0 1 " + n(arc) + " " + n(-arc)
      + " c " + n(c) + " " + n(-d) + " " + n(b + c) + " " + n(-d) + " " + n(a + b + c) + " " + n(-d)
      + " Z";
  }
  var NS = "http://www.w3.org/2000/svg";
  function draw(el) {
    var w = el.offsetWidth, h = el.offsetHeight, r = +el.dataset.r, bw = el.dataset.stroke ? +(el.dataset.bw || 1) : 0;
    var svg = el.querySelector(":scope > svg.shape");
    if (!svg) { svg = document.createElementNS(NS, "svg"); svg.setAttribute("class", "shape"); svg.appendChild(document.createElementNS(NS, "path")); el.insertBefore(svg, el.firstChild); }
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    var path = svg.firstChild, plain = r <= 0.01 || r * 2 >= Math.min(w, h) - 0.01;
    path.setAttribute("d", plain ? "" : shapePath(w, h, r, bw / 2, 0.6));
    // 원(알약)은 CSS 둥근 모서리로. 숨겨진 채(크기 0) 처음 그려져 이렇게 됐던 칸은, 크기가 생겨 다시 그릴 때 그 배경을 지움
    if (plain) { el.style.borderRadius = r + "px"; el.style.background = el.dataset.fill; el.dataset.plain = "1"; }
    else if (el.dataset.plain) { el.style.borderRadius = ""; el.style.background = ""; delete el.dataset.plain; }
    path.setAttribute("fill", el.dataset.fill || "none");
    path.setAttribute("stroke", el.dataset.stroke || "none");
    path.setAttribute("stroke-width", bw);
  }
  function drawAll() { document.querySelectorAll(".sq[data-r]").forEach(draw); }
  window.Squircle = { draw: draw, drawAll: drawAll, shapePath: shapePath };
  // 단위들이 자기 칸을 넣은 뒤(DOMContentLoaded), 글꼴이 오면 한 번 더, 창 크기가 바뀌면 다시.
  document.addEventListener("DOMContentLoaded", drawAll);
  document.fonts.ready.then(drawAll);
  addEventListener("resize", drawAll);
})();
