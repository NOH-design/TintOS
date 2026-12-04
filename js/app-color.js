// 창 3 · 색상: 테마마다 색과 대비 (덱 9 ~ 11쪽 "테마 색 및 대비", 값은 docs/design/palette-all.html과 같음).
(function () {
  var T = [
    { key: "cloud", ko: "클라우드", en: "Cloud", subKo: "밝고 맑은 유리", subEn: "Bright, clear glass", panel: "#F9FBFF", wall: ["#F4F6FA", "#E7EDF6", "#F3EDFA"],
      ui: [["판", "Panel", "#F9FBFF"], ["한 단계 밝은 판", "Lighter panel", "#FBFCFF"], ["칸 · 버튼 바탕", "Field and button fill", "#EEF3FC"], ["선", "Line", "#DCE3EF"], ["보조 버튼", "Secondary button", "#F3F6FD"], ["누르는 중", "Pressed", "#3C56DD", .12]],
      text: [["글자", "Text", "#27354D"], ["두 번째 글자", "Secondary text", "#52617A"], ["보조 글자", "Muted text", "#596B86"], ["강조", "Accent", "#3C56DD", "btn"], ["강조 글자", "Accent text", "#3C56DD"], ["못 누르는 버튼", "Disabled button", "#A2AEC4"]],
      mean: [["위험", "Danger", "#AE718D"], ["경고", "Warning", "#C08A53"], ["성공", "Success", "#2E9E6A"]] },
    { key: "sand", ko: "샌드", en: "Sand", subKo: "따뜻한 베이지", subEn: "Warm beige", panel: "#F9F5EE", wall: ["#F8F2E8", "#F5EBDF", "#F6EFE8"],
      ui: [["판", "Panel", "#F9F5EE"], ["한 단계 밝은 판", "Lighter panel", "#FCF9F4"], ["칸 · 버튼 바탕", "Field and button fill", "#FAF3E9"], ["선", "Line", "#E2D9CD"], ["보조 버튼", "Secondary button", "#F3F6FD"], ["누르는 중", "Pressed", "#A3673E", .12]],
      text: [["글자", "Text", "#27354D"], ["두 번째 글자", "Secondary text", "#52617A"], ["보조 글자", "Muted text", "#596B86"], ["강조", "Accent", "#A3673E", "btn"], ["강조 글자", "Accent text", "#A3673E"], ["못 누르는 버튼", "Disabled button", "#A2AEC4"]],
      mean: [["위험", "Danger", "#AE718D"], ["경고", "Warning", "#C08A53"], ["성공", "Success", "#2E9E6A"]] },
    { key: "night", ko: "미드나잇", en: "Midnight", subKo: "차분한 밤", subEn: "Calm night", panel: "#2D3B56", wall: ["#19263E", "#283452", "#25273F"],
      ui: [["판", "Panel", "#2D3B56"], ["한 단계 밝은 판", "Lighter panel", "#34415E"], ["칸 · 버튼 바탕", "Field and button fill", "#364561"], ["선", "Line", "#62728E"], ["보조 버튼", "Secondary button", "#414F69"], ["누르는 중", "Pressed", "#606BA4", .20]],
      text: [["글자", "Text", "#F2F5FF"], ["두 번째 글자", "Secondary text", "#B1BDD4"], ["보조 글자", "Muted text", "#C6D0E6"], ["강조", "Accent", "#606BA4", "btn"], ["강조 글자", "Accent text", "#A3ADF0"], ["못 누르는 버튼", "Disabled button", "#A2AEC4"]],
      mean: [["위험", "Danger", "#FF8FA3"], ["경고", "Warning", "#FFC27A"], ["성공", "Success", "#74DBA8"]] },
  ];
  // WCAG 2.1 명암비
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); }
  function lum(h) {
    var c = rgb(h).map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); });
    return .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
  }
  function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
  function mix(hex, a, bg) { var f = rgb(hex), g = rgb(bg); return "rgb(" + f.map(function (v, i) { return Math.round(v * a + g[i] * (1 - a)); }).join(",") + ")"; }
  function level(r) { return r >= 7 ? ["aaa", "AAA", "AAA"] : r >= 4.5 ? ["aa", "AA", "AA"] : r >= 3 ? ["lg", "큰 글자", "Large text"] : ["no", "장식", "Decorative"]; }

  function row(t, c, contrast) {
    var hex = c[2], extra = c[3], fill = hex, glyph = "", ink = "", value = hex, cr = "";
    if (typeof extra === "number") { fill = mix(hex, extra, t.panel); value = hex + " · " + Math.round(extra * 100) + "%"; }
    if (contrast) {
      var r, howKo, howEn;
      if (extra === "btn") { r = ratio("#FFFFFF", hex); howKo = "흰 글자"; howEn = "white text"; glyph = "가"; ink = "#fff"; }
      else { r = ratio(hex, t.panel); howKo = "판 위"; howEn = "on panel"; fill = t.panel; ink = hex; glyph = "가"; }
      var l = c[0] === "못 누르는 버튼" ? ["no", "예외", "Exception"] : level(r);
      cr = '<span class="cz-how" data-ko="' + howKo + '" data-en="' + howEn + '"></span><b>' + r.toFixed(1) + " : 1</b>" +
        '<span class="cz-lv ' + l[0] + '" data-ko="' + l[1] + '" data-en="' + l[2] + '"></span>';
    }
    return '<tr><td class="cz-sw"><span class="sq" data-r="8" data-fill="' + fill + '" data-stroke="rgba(128,140,160,.35)"><i style="color:' + ink + '">' + glyph + "</i></span></td>" +
      '<td class="cz-name" data-ko="' + c[0] + '" data-en="' + c[1] + '"></td><td class="cz-hex">' + value + '</td><td class="cz-cr">' + cr + "</td></tr>";
  }
  function group(ko, en) { return '<tr class="wt-grp"><td colspan="4" data-ko="' + ko + '" data-en="' + en + '"></td></tr>'; }
  function panel(t) {
    return '<div class="wz win-panel" data-tab="' + t.key + '">' +
      '<div class="cz-head"><b data-ko="' + t.ko + '" data-en="' + t.en + '"></b><span data-ko="' + t.subKo + '" data-en="' + t.subEn + '"></span></div>' +
      '<div class="cz-bar" style="background:linear-gradient(90deg,' + t.wall.join(",") + ')"></div>' +
      '<div class="cz-wall"><span data-ko="바탕화면 배경" data-en="Desktop background"></span> · ' + t.wall.join(" → ") + "</div>" +
      '<table class="wt cz-table"><thead><tr><th data-ko="견본" data-en="Swatch"></th><th data-ko="이름" data-en="Name"></th><th data-ko="값" data-en="Value"></th><th data-ko="대비" data-en="Contrast"></th></tr></thead><tbody>' +
      group("판과 칸", "Panels and fields") + t.ui.map(function (c) { return row(t, c, false); }).join("") +
      group("글자와 강조", "Text and accent") + t.text.map(function (c) { return row(t, c, true); }).join("") +
      group("뜻을 가진 색", "Colours with a meaning") + t.mean.map(function (c) { return row(t, c, true); }).join("") +
      "</tbody></table>" +
      '<ul class="wnote"><li data-ko="대비: WCAG 2.1 명암비. 글자는 판 위, 강조는 흰 글자를 올린 버튼으로 잼" data-en="Contrast: WCAG 2.1 ratio. Text is measured on the panel, the accent as a button with white text"></li>' +
      '<li data-ko="AAA 7 이상 · AA 4.5 이상 · 큰 글자 3 이상" data-en="AAA 7 or more · AA 4.5 or more · large text 3 or more"></li></ul></div>';
  }
  Win.register("color", {
    ko: "색상", en: "Colours",
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="#3c56dd" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 0 0 0 18c1.1 0 1.8-.8 1.8-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.7 1.8-1.7H17a4 4 0 0 0 4-4c0-4.5-4-8.2-9-8.2z"/><circle cx="7.6" cy="11.4" r=".9" fill="#3c56dd"/><circle cx="9.8" cy="7.4" r=".9" fill="#3c56dd"/><circle cx="14.4" cy="7.4" r=".9" fill="#3c56dd"/></svg>',
    render: function () {
      return Win.tabs(T.map(function (t) { return [t.key, t.ko, t.en]; })) + T.map(panel).join("");
    },
  });
})();
