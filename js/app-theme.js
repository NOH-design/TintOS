// 창 4 · 테마: 테마 기본 기준표 (덱 5쪽) — 색 · 모서리 · 글자 · 모션을 탭으로.
(function () {
  function sw(hex) { return '<span class="sq" data-r="8" data-fill="' + hex + '" data-stroke="rgba(128,140,160,.35)"></span>'; }
  function group(ko, en, n) { return '<tr class="wt-grp"><td colspan="' + n + '" data-ko="' + ko + '" data-en="' + en + '"></td></tr>'; }
  function head(cols) { return "<thead><tr>" + cols.map(function (c) { return '<th data-ko="' + c[0] + '" data-en="' + c[1] + '"></th>'; }).join("") + "</tr></thead>"; }
  function note(lines) { return '<ul class="wnote">' + lines.map(function (l) { return '<li data-ko="' + l[0] + '" data-en="' + l[1] + '"></li>'; }).join("") + "</ul>"; }

  var BASE = [["강조", "Accent", "#3C56DD"], ["글자", "Text", "#27354D"], ["보조 글자", "Muted text", "#596B86"], ["선", "Line", "#DCE3EF"]];
  var NIGHT = [["위험", "Danger", "#FF8FA3"], ["경고", "Warning", "#FFC27A"], ["성공", "Success", "#74DBA8"], ["링크", "Link", "#A3ADF0"]];
  function colorRow(c) { return '<tr><td class="cz-sw">' + sw(c[2]) + '</td><td class="cz-name" data-ko="' + c[0] + '" data-en="' + c[1] + '"></td><td class="cz-hex">' + c[2] + "</td></tr>"; }

  var R = [[6, "경로 조각", "Path segments"], [8, "작은 버튼", "Small buttons"], [10, "메뉴 줄", "Menu rows"], [12, "검색칸", "Search box"], [14, "카드", "Cards"], [16, "창", "Windows"]];
  function radiusRow(v) {
    return '<tr><td class="tz-pic"><svg width="62" height="44" viewBox="-1 -1 62 44"><path d="' + window.Squircle.shapePath(60, 42, v[0], 0, 0.6) +
      '" fill="#eef3fc" stroke="#3c56dd" stroke-width="1.2"/></svg></td><td class="tz-num">' + v[0] + ' px</td><td data-ko="' + v[1] + '" data-en="' + v[2] + '"></td></tr>';
  }

  var FONTS = [["IBM Plex Sans KR", "본문", "Body text", "틴트OS", "plex"], ["Space Grotesk", "이름 · 로고", "Name and logo", "TintOS", "grotesk"], ["IBM Plex Mono", "터미널 · 코드", "Terminal and code", "$ tint-session", "mono"]];
  function fontRow(f) {
    return '<tr><td class="tz-font">' + f[0] + '</td><td data-ko="' + f[1] + '" data-en="' + f[2] + '"></td><td class="tz-sample ' + f[4] + '">' + f[3] + "</td></tr>";
  }

  var CURVES = [["열기", "Open", [0, 0, .2, 1]], ["닫기", "Close", [.4, 0, 1, 1]], ["이동", "Move", [.2, 0, 0, 1]], ["강조", "Emphasis", [.05, .7, .1, 1]]];
  function curveRow(c) {
    var p = c[2], s = 40, d = "M0 " + s + " C" + (p[0] * s) + " " + ((1 - p[1]) * s) + " " + (p[2] * s) + " " + ((1 - p[3]) * s) + " " + s + " 0";
    return '<tr><td class="tz-pic"><span class="tz-curve sq" data-r="10" data-fill="#eef3fc"><svg width="40" height="40" viewBox="-2 -2 44 44"><path d="' + d +
      '" fill="none" stroke="#3c56dd" stroke-width="2" stroke-linecap="round"/></svg></span></td><td class="cz-name" data-ko="' + c[0] + '" data-en="' + c[1] + '"></td>' +
      '<td class="cz-hex">cubic-bezier(' + p.join(", ") + ")</td></tr>";
  }
  var TIMES = [120, 180, 250, 340, 400];

  Win.register("theme", {
    ko: "테마", en: "Themes",
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="#3c56dd" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 12V3.75A8.25 8.25 0 0 1 19.145 16.125Z" fill="#e9eef9"/><path d="M12 12L19.145 16.125A8.25 8.25 0 0 1 4.855 16.125Z" fill="#ece1d0"/><path d="M12 12L4.855 16.125A8.25 8.25 0 0 1 12 3.75Z" fill="#323b5b"/></svg>',
    render: function () {
      return Win.tabs([["color", "색", "Colours"], ["radius", "모서리", "Corners"], ["type", "글자", "Type"], ["motion", "모션", "Motion"]]) +
        '<div class="wz win-panel" data-tab="color"><table class="wt">' + head([["견본", "Swatch"], ["이름", "Name"], ["값", "Value"]]) + "<tbody>" +
          group("클라우드 기준", "Cloud as the base", 3) + BASE.map(colorRow).join("") +
          group("밤 테마 의미색", "Colours with a meaning, night theme", 3) + NIGHT.map(colorRow).join("") + "</tbody></table>" +
          note([["본문 · 주요 버튼 대비 4.5 이상 (AA)", "Body text and main buttons: contrast 4.5 or more (AA)"]]) + "</div>" +
        '<div class="wz win-panel" data-tab="radius"><table class="wt">' + head([["모양", "Shape"], ["픽셀", "Pixels"], ["쓰임", "Used for"]]) + "<tbody>" +
          R.map(radiusRow).join("") + "</tbody></table>" +
          note([["TintOS 화면은 스퀴클 · Linux 앱 창은 둥근 모서리", "TintOS screens use squircles, Linux app windows use round corners"]]) + "</div>" +
        '<div class="wz win-panel" data-tab="type"><table class="wt">' + head([["글꼴", "Typeface"], ["쓰임", "Used for"], ["보기", "Sample"]]) + "<tbody>" +
          FONTS.map(fontRow).join("") + "</tbody></table></div>" +
        '<div class="wz win-panel" data-tab="motion"><table class="wt">' + head([["곡선", "Curve"], ["이름", "Name"], ["값", "Value"]]) + "<tbody>" +
          CURVES.map(curveRow).join("") + "</tbody></table>" +
          '<div class="tz-times">' + TIMES.map(function (t) { return '<div class="sq" data-r="12" data-fill="#f4f7fd" data-stroke="#dce3ef"><b>' + t + "</b><span>ms</span></div>"; }).join("") + "</div>" +
          note([["180Hz 한 프레임 5.56ms", "One frame at 180Hz: 5.56 ms"], ["움직임 줄이기 설정", "Reduce motion setting"]]) + "</div>";
    },
  });
})();
