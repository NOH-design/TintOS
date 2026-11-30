// 첫 화면: 언어 고르기 (NOH의 스케치, 2026-11-30). 맨 위 TintOS, 그 아래 큰 판 안에 "한국어 / English" 두 칸,
// 그 밑에 시작 단추. 칸을 누르면 알약만 옮겨 가고(글자도 그 언어로), 시작을 눌러야 바탕화면에 들어감.
// 뒤에는 클라우드 · 샌드 색이 너울처럼 천천히 흐름.
// (2026-11-30, 스케치 #3) 페이지를 열면 바로 나오지 않고, 소개 페이지의 '체험 › 시작'에서 Gate.open()으로 띄움.
(function () {
  var gate = document.createElement("div");
  gate.id = "gate";
  gate.innerHTML =
    '<div class="g-sea" aria-hidden="true"><i class="s1"></i><i class="s2"></i><i class="s3"></i><i class="s4"></i></div>' +
    '<div class="g-brand"><span class="t">Tint</span><span class="o">OS</span></div>' +
    '<div class="g-pick sq" data-r="28" data-fill="rgba(255,255,255,.5)" data-stroke="rgba(255,255,255,.75)" role="radiogroup" aria-label="Language">' +
      '<i class="g-knob" aria-hidden="true"></i>' +
      '<button type="button" role="radio" data-lang="ko">한국어</button>' +
      '<button type="button" role="radio" data-lang="en">English</button>' +
    "</div>" +
    '<button type="button" class="g-start sq" data-r="14" data-fill="#AEB9F5" data-stroke="rgba(60,86,221,.22)"><span data-ko="시작하기" data-en="Start"></span></button>';

  var at = Lang.get();
  function show(lang) {
    at = lang;
    gate.querySelector(".g-pick").dataset.at = lang;
    gate.querySelectorAll(".g-pick button").forEach(function (b) {
      var on = b.dataset.lang === lang;
      b.setAttribute("aria-checked", on); b.tabIndex = on ? 0 : -1;
    });
    // 고른 언어가 바로 화면 전체에 (시작 단추의 글자, 뒤의 바탕화면)
    Lang.set(lang);
    Lang.apply(gate);
  }
  var onEnter = null;
  function enter() {
    gate.classList.add("leave");
    if (onEnter) onEnter();
    setTimeout(function () { gate.hidden = true; gate.classList.remove("leave"); }, 420);
  }
  window.Gate = {
    open: function (cb) { onEnter = cb || null; gate.hidden = false; gate.classList.remove("leave"); show(Lang.get()); },
    close: function () { gate.hidden = true; gate.classList.remove("leave"); },
  };

  document.addEventListener("DOMContentLoaded", function () {
    gate.hidden = true;
    document.body.appendChild(gate);
    show(at);
    gate.querySelectorAll(".g-pick button").forEach(function (b) {
      b.addEventListener("click", function () { show(b.dataset.lang); });
    });
    gate.querySelector(".g-start").addEventListener("click", enter);
    gate.addEventListener("keydown", function (e) {
      if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && e.target.closest(".g-pick")) {
        show(e.key === "ArrowLeft" ? "ko" : "en");
        gate.querySelector('.g-pick button[data-lang="' + at + '"]').focus();
        e.preventDefault();
      } else if (e.key === "Enter" && !e.target.closest(".g-start")) { enter(); e.preventDefault(); }
    });
  });
})();
