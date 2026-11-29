// 창 2 · 스퀴클: 탭 두 개 — R값 표(그림 · 픽셀 · 적용 범위), 일반과 스퀴클(칸마다 설명). 값과 쓰임은 docs/design/design-system.html과 같음.
(function () {
  var R = [
    [6, "경로 조각", "Path segments"],
    [8, "작은 버튼, 창 버튼", "Small buttons, window buttons"],
    [10, "메뉴 줄, 입력칸, 드롭다운", "Menu rows, text fields, dropdowns"],
    [12, "단추, 검색칸, 계산기 키", "Buttons, search box, calculator keys"],
    [14, "메뉴 판, 드라이브 카드", "Menus, drive cards"],
    [16, "창, 설정 상자, 카드", "Windows, settings boxes, cards"],
    [22, "런처, 전원 카드", "Launcher, power card"],
    [24, "Tint Control, 첫 실행, 안전 모드 카드", "Tint Control, first-run and safe mode cards"],
    [28, "Tint Control의 큰 칸", "Large Tint Control tiles"],
  ];
  function sq(w, h, r) { return window.Squircle.shapePath(w, h, r, 0, 0.6); }
  function row(v) {
    return '<tr><td class="sq-pic"><svg width="98" height="62" viewBox="-1 -1 98 62"><path d="' + sq(96, 60, v[0]) +
      '" fill="#eef3fc" stroke="#3c56dd" stroke-width="1.2"/></svg></td>' +
      '<td class="sq-px">' + v[0] + ' px</td><td data-ko="' + v[1] + '" data-en="' + v[2] + '"></td></tr>';
  }
  function cell(svg, title, text) {
    return '<figure class="sq-c">' + svg + '<figcaption><b data-ko="' + title[0] + '" data-en="' + title[1] + '"></b>' +
      '<span data-ko="' + text[0] + '" data-en="' + text[1] + '"></span></figcaption></figure>';
  }
  Win.register("squircle", {
    ko: "스퀴클", en: "Squircle",
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="#3c56dd" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path transform="translate(10 3)" fill="#eef1fc" d="M 7.120 0.000 c 1.008 0 1.512 0 1.897 0.196 a 1.800 1.800 0 0 1 0.787 0.787 c 0.196 0.385 0.196 0.889 0.196 1.897 L 10.000 7.120 c 0 1.008 0 1.512 -0.196 1.897 a 1.800 1.800 0 0 1 -0.787 0.787 c -0.385 0.196 -0.889 0.196 -1.897 0.196 L 2.880 10.000 c -1.008 0 -1.512 0 -1.897 -0.196 a 1.800 1.800 0 0 1 -0.787 -0.787 c -0.196 -0.385 -0.196 -0.889 -0.196 -1.897 L 0.000 2.880 c 0 -1.008 0 -1.512 0.196 -1.897 a 1.800 1.800 0 0 1 0.787 -0.787 c 0.385 -0.196 0.889 -0.196 1.897 -0.196 Z"/><path transform="translate(6.5 6)" fill="#eef1fc" d="M 5.880 0.000 c 1.792 0 2.688 0 3.373 0.349 a 3.200 3.200 0 0 1 1.398 1.398 c 0.349 0.685 0.349 1.581 0.349 3.373 L 11.000 5.880 c 0 1.792 0 2.688 -0.349 3.373 a 3.200 3.200 0 0 1 -1.398 1.398 c -0.685 0.349 -1.581 0.349 -3.373 0.349 L 5.120 11.000 c -1.792 0 -2.688 0 -3.373 -0.349 a 3.200 3.200 0 0 1 -1.398 -1.398 c -0.349 -0.685 -0.349 -1.581 -0.349 -3.373 L 0.000 5.120 c 0 -1.792 0 -2.688 0.349 -3.373 a 3.200 3.200 0 0 1 1.398 -1.398 c 0.685 -0.349 1.581 -0.349 3.373 -0.349 Z"/><path transform="translate(3 9)" fill="#eef1fc" d="M 6.000 0.000 c 1.302 0 1.952 0 2.489 0.131 a 4.600 4.600 0 0 1 3.380 3.380 c 0.131 0.537 0.131 1.188 0.131 2.489 L 12.000 6.000 c 0 1.302 0 1.952 -0.131 2.489 a 4.600 4.600 0 0 1 -3.380 3.380 c -0.537 0.131 -1.188 0.131 -2.489 0.131 L 6.000 12.000 c -1.302 0 -1.952 0 -2.489 -0.131 a 4.600 4.600 0 0 1 -3.380 -3.380 c -0.131 -0.537 -0.131 -1.188 -0.131 -2.489 L 0.000 6.000 c 0 -1.302 0 -1.952 0.131 -2.489 a 4.600 4.600 0 0 1 3.380 -3.380 c 0.537 -0.131 1.188 -0.131 2.489 -0.131 Z"/></svg>',
    render: function () {
      return Win.tabs([["radii", "R값", "Corner radii"], ["compare", "일반과 스퀴클", "Regular vs squircle"]]) +
        '<div class="sqz win-panel" data-tab="radii"><table class="sq-table"><thead><tr>' +
          '<th data-ko="모양" data-en="Shape"></th><th data-ko="픽셀" data-en="Pixels"></th><th data-ko="적용 범위" data-en="Used for"></th>' +
          "</tr></thead><tbody>" + R.map(row).join("") + "</tbody></table></div>" +
        '<div class="sqz win-panel" data-tab="compare" hidden><div class="sq-cmp">' +
          cell('<svg width="232" height="162" viewBox="-16 -11 232 162"><rect width="200" height="140" rx="48" fill="#eef3fc" stroke="#596b86" stroke-width="1.5"/></svg>',
            ["일반 · R 48", "Regular · R 48"],
            ["직선이 끝나는 자리에서 바로 원호로 꺾임. 이어지는 곳에 꺾인 느낌이 남음",
             "The straight edge turns into an arc all at once, so you can see where they meet"]) +
          cell('<svg width="232" height="162" viewBox="-16 -11 232 162"><path d="' + sq(200, 140, 48) + '" fill="#eef3fc" stroke="#3c56dd" stroke-width="1.5"/></svg>',
            ["스퀴클 · R 48", "Squircle · R 48"],
            ["직선이 끝나기 조금 전부터 천천히 휘기 시작함. 같은 R이어도 이어지는 곳이 보이지 않음. TintOS는 창 틀부터 단추까지 이 모양 (알약 · 원은 제외)",
             "The curve starts a little before the edge ends and bends slowly, so there is no visible seam. TintOS uses it from window frames to buttons (pills and circles aside)"]) +
          cell('<svg width="232" height="162" viewBox="118 -4 88 62"><rect width="200" height="140" rx="48" fill="none" stroke="#e0607e" stroke-width="1.1"/><path d="' + sq(200, 140, 48) + '" fill="none" stroke="#3c56dd" stroke-width=".7"/></svg>',
            ["겹친 모서리", "Both corners overlaid"],
            ["빨강이 일반, 파랑이 스퀴클. 스퀴클이 직선 위에서 더 일찍 휘기 시작함",
             "Red is regular, blue is squircle. The squircle starts to bend earlier along the edge"]) +
        "</div></div>";
    },
  });
})();
