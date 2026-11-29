// 창 1 · 기본 디자인: 테마마다 바탕화면과 창 하나 (클라우드 · 샌드 · 미드나잇).
(function () {
  var base = new URL("../", document.currentScript.src).href;
  var img = function (name) { return base + "img/" + name + ".webp"; };
  var THEMES = [["cloud", "클라우드", "Cloud"], ["sand", "샌드", "Sand"], ["midnight", "미드나잇", "Midnight"]];
  function shot(name, ko, en) {
    return '<figure class="dz-shot"><img src="' + img(name) + '" alt="" loading="lazy">' +
      '<figcaption data-ko="' + ko + '" data-en="' + en + '"></figcaption></figure>';
  }
  Win.register("design", {
    ko: "기본 디자인", en: "Design basics",
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="#3c56dd" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18M9 9v11"/></svg>',
    render: function () {
      return '<div class="dz">' + THEMES.map(function (t) {
        return '<section class="dz-theme"><h3 data-ko="' + t[1] + '" data-en="' + t[2] + '"></h3>' +
          '<div class="dz-row">' + shot("desk-" + t[0], "바탕화면", "Desktop") + shot("window-" + t[0], "창", "Window") + "</div></section>";
      }).join("") + "</div>";
    },
  });
})();
