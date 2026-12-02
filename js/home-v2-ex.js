// v2 예시 판 (2026-12-01, NOH "v2에 예시를 채운 판"): v2(js/home-v2.js)가 비워 둔 세 자리를 다른 OS 사이트 방식대로 채운 예시.
// NOH가 정할 것의 예시일 뿐 — 글 · 그림 · 순서는 NOH가 고침. v2.html · home-v2.js는 그대로 두고, 이 파일이 그 위에 끼워 넣음.
//  ① 무엇인지 말하는 문장: 이름 아래 한 문장 (Pop!_OS · Zorin처럼 '무엇인가 + 무엇을 했나'). 글은 v1 index.html의 요약 그대로.
//  ② 큰 그림: 단추 아래 실제 바탕화면 한 장, 첫 화면 아래로 걸쳐 보임 (elementary · Pop!_OS · KDE · GNOME처럼 제목 아래).
//  ③ 기능 섹션 넷: 글 · 그림이 좌우로 번갈아 (Pop!_OS · GNOME의 지그재그), 하나는 진한 색 띠 (elementary의 보라 띠 · macOS의 검정처럼).
(function () {
  var base = new URL("../", document.currentScript.src).href;
  var img = function (p) { return base + p; };

  var FEATURES = [
    { id: "f-theme", dark: true,
      ko: "테마 셋", en: "Three themes",
      subKo: "클라우드 · 샌드 · 미드나잇. 바탕화면부터 창까지 함께 바뀝니다.", subEn: "Cloud, Sand and Midnight. The desktop and every window change together.",
      pics: ["img/desk-cloud.webp", "img/desk-sand.webp", "img/desk-midnight.webp"], kind: "fan" },
    { id: "f-squircle",
      ko: "모서리는 모두 스퀴클", en: "Every corner is a squircle",
      subKo: "창 · 단추 · 위젯의 모서리를 같은 곡선으로 맞췄습니다.", subEn: "Windows, buttons and widgets share one corner curve.",
      kind: "squircle" },
    { id: "f-launcher",
      ko: "시작메뉴와 Tint Control", en: "Start menu and Tint Control",
      subKo: "앱 · 즐겨찾기 · 설정을 위 막대 하나에서 엽니다.", subEn: "Apps, favourites and quick settings open from one top bar.",
      pics: ["img/apps/gallery/launcher.webp", "img/apps/gallery/control.webp"], kind: "pair" },
    { id: "f-apps",
      ko: "기본 앱 11개", en: "11 built-in apps",
      subKo: "파일 관리자부터 스크린샷 편집까지 같은 디자인으로 만들었습니다.", subEn: "From the file manager to the screenshot editor, all in one design.",
      pics: ["img/window-cloud.webp"], kind: "one" },
  ];

  // ④ 새 소식 (2026-12-02, 메인 세션이 보낸 빌드 305 ~ 308 정리 — NOH "알아서 하라고 해"): elementary의 'What's New' 카드처럼
  //    그림 + 날짜 · 빌드 + 제목 + 한두 줄. 그림은 메인 세션의 확인 화면 묶음에서 한 칸씩 잘라 냄(img/news/).
  //    S4 종료(빌드 315)는 실기기 확인 전이라 넣지 않음.
  var NEWS = [
    { pic: "img/news/b308-design.png", date: "2026.12.01", build: "308",
      ko: "디자인 판단 28개", en: "28 design decisions",
      subKo: "샌드 · 대비 높이기 테마가 설정과 카드까지 따르고, 글자 크기 150%에서 셸도 함께 커집니다.",
      subEn: "Sand and high-contrast now reach settings and cards, and the shell grows with 150% text." },
    { pic: "img/news/b307-maturity.png", date: "2026.12.01", build: "307",
      ko: "다듬기 80건", en: "80 refinements",
      subKo: "새 기능 없이 셸 · 앱 · 설정 · 시스템을 고르게 점검해 80곳을 고쳤습니다.",
      subEn: "No new features: the shell, apps, settings and the system were checked evenly and 80 spots fixed." },
    { pic: "img/news/b305-disk-update.png", date: "2026.12.01", build: "305",
      ko: "디스크에서 업데이트", en: "Update from a disk",
      subKo: "업데이트 파일(.tintos)을 USB뿐 아니라 컴퓨터 안 디스크의 FAT32 칸에서도 찾아 적용합니다.",
      subEn: "Update files (.tintos) are found and applied from FAT32 partitions on internal disks, not only from USB sticks." },
  ];
  function newsHTML() {
    return '<section class="v-sec x-news" id="news"><div class="v-in">' +
      '<h2 class="v-h2" data-ko="새 소식" data-en="What\'s new"></h2><div class="x-news-row">' +
      NEWS.map(function (n) {
        return '<article class="x-card"><img class="x-card-pic" src="' + img(n.pic) + '" alt="" loading="lazy" width="640" height="400">' +
          '<div class="x-card-meta">' + n.date + ' · <span data-ko="빌드 ' + n.build + '" data-en="Build ' + n.build + '"></span></div>' +
          '<h3 class="x-card-h" data-ko="' + n.ko + '" data-en="' + n.en + '"></h3>' +
          '<p class="x-card-p" data-ko="' + n.subKo + '" data-en="' + n.subEn + '"></p></article>';
      }).join("") + "</div></div></section>";
  }

  // 스퀴클과 일반 둥근 모서리를 나란히 (js/squircle.js의 shapePath, smoothing 0.6)
  function squircleFigure() {
    var w = 220, h = 220, r = 80;
    var sq = window.Squircle ? Squircle.shapePath(w, h, r, 1, 0.6) : "";
    function box(label, inner) {
      return '<figure class="x-sq"><svg viewBox="0 0 ' + w + " " + h + '" aria-hidden="true">' + inner + "</svg><figcaption>" + label + "</figcaption></figure>";
    }
    return '<div class="x-sq-row">' +
      box('<span data-ko="일반 둥근 모서리" data-en="Plain rounded corner"></span>', '<rect x="1" y="1" width="' + (w - 2) + '" height="' + (h - 2) + '" rx="' + r + '" fill="#EEF3FC" stroke="#9AA8C4" stroke-width="2"/>') +
      box('<span data-ko="스퀴클" data-en="Squircle"></span>', '<path d="' + sq + '" fill="#EEF3FC" stroke="#3C56DD" stroke-width="2"/>') +
      "</div>";
  }
  function pics(f) {
    if (f.kind === "squircle") return squircleFigure();
    if (f.kind === "fan") return '<div class="x-fan">' + f.pics.map(function (p, i) { return '<img class="x-shot x-fan' + i + '" src="' + img(p) + '" alt="" loading="lazy">'; }).join("") + "</div>";
    if (f.kind === "pair") return '<div class="x-pair">' + f.pics.map(function (p) { return '<img class="x-shot" src="' + img(p) + '" alt="" loading="lazy">'; }).join("") + "</div>";
    return '<img class="x-shot" src="' + img(f.pics[0]) + '" alt="" loading="lazy" width="1440" height="810">';
  }

  document.addEventListener("DOMContentLoaded", function () {
    var home = document.getElementById("home");
    if (!home) return;
    home.classList.add("ex");
    // ① 문장 · ② 큰 그림
    var name = home.querySelector(".v-name");
    name.insertAdjacentHTML("afterend",
      '<p class="x-lead" data-ko="TintOS는 Arch Linux용 데스크톱입니다. 컴포지터, 셸, 기본 앱을 직접 만들고 하나의 디자인으로 맞췄습니다." ' +
      'data-en="TintOS is a desktop for Arch Linux: its own compositor, shell and built-in apps, all in one design."></p>');
    home.querySelector(".v-actions").insertAdjacentHTML("afterend",
      '<div class="x-hero-pic"><img class="x-shot" src="' + img("img/apps/gallery/desktop-cloud.webp") + '" alt="" width="1440" height="810"></div>');
    // ③ 기능 섹션: 첫 화면 바로 다음
    var html = '<div class="x-feats">' + FEATURES.map(function (f, i) {
      return '<section class="x-feat' + (i % 2 ? " flip" : "") + (f.dark ? " dark" : "") + '" id="' + f.id + '"><div class="v-in x-feat-in">' +
        '<div class="x-txt"><h2 class="x-h2" data-ko="' + f.ko + '" data-en="' + f.en + '"></h2><p class="x-sub" data-ko="' + f.subKo + '" data-en="' + f.subEn + '"></p></div>' +
        '<div class="x-pic">' + pics(f) + "</div></div></section>";
    }).join("") + "</div>" + newsHTML();
    home.querySelector(".v-page main").insertAdjacentHTML("afterbegin", html);
    Lang.apply(home);
    Lang.on(function () { Lang.apply(home); });
  });
})();
