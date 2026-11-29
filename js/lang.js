// 화면 언어: 한국어(가) / 영어(A). 상단바의 가/A를 누르면 바뀜.
// 처음에는 브라우저 언어를 따르고, 고른 것은 이 브라우저에 기억함(안 되면 그냥 넘어감).
// 글자는 data-ko / data-en, 마우스를 올리면 나오는 이름은 data-ko-title / data-en-title로 적어 두면 Lang.apply()가 바꿈.
// 날짜처럼 그때그때 만드는 글은 Lang.on(함수)로 다시 만듦.
(function () {
  var KEY = "tintos-lang", cur = null, subs = [];
  try { cur = localStorage.getItem(KEY); } catch (e) {}
  if (cur !== "ko" && cur !== "en") cur = /^ko\b/i.test(navigator.language || "") ? "ko" : "en";
  function apply(root) {
    root = root || document;
    // (root 자신도: querySelectorAll은 안쪽만 찾음)
    var self = root.matches ? [root] : [];
    self.concat([].slice.call(root.querySelectorAll("[data-ko]"))).filter(function (e) { return e.dataset && e.dataset.ko !== undefined; })
      .forEach(function (e) { e.textContent = cur === "ko" ? e.dataset.ko : e.dataset.en; });
    self.concat([].slice.call(root.querySelectorAll("[data-ko-title]"))).filter(function (e) { return e.dataset && e.dataset.koTitle !== undefined; }).forEach(function (e) {
      var t = cur === "ko" ? e.dataset.koTitle : e.dataset.enTitle;
      e.title = t; e.setAttribute("aria-label", t);
    });
  }
  window.Lang = {
    get: function () { return cur; },
    t: function (ko, en) { return cur === "ko" ? ko : en; },
    set: function (l) {
      if (l !== "ko" && l !== "en" || l === cur) return;
      cur = l;
      try { localStorage.setItem(KEY, l); } catch (e) {}
      document.documentElement.lang = l;
      apply();
      subs.forEach(function (f) { f(l); });
    },
    toggle: function () { this.set(cur === "ko" ? "en" : "ko"); },
    on: function (f) { subs.push(f); },
    apply: apply,
  };
  document.documentElement.lang = cur;
})();
