// 바탕화면 아이콘 단위: 파일 관리자 · 메모 · 갤러리 · 설정 · 터미널 · 휴지통 (DesktopIcons.qml의 기본 순서), 한 칸씩 111 아래로.
// 두 번 누르면 그 앱의 창이 열림(DesktopIcons.qml의 onDoubleClicked), 휴지통은 파일 관리자의 휴지통으로.
(function () {
  var base = new URL("../", document.currentScript.src).href;
  var apps = [["files", "파일 관리자", "Files"], ["notes", "메모", "Notes"], ["gallery", "갤러리", "Gallery"], ["settings", "설정", "Settings"], ["terminal", "터미널", "Terminal"]];
  var box = document.createElement("div");
  box.id = "icons";
  var html = "";
  apps.forEach(function (a, i) {
    html += '<div class="cell" data-app="' + a[0] + '" style="top:' + i * 111 + 'px"><div class="art"><img src="' + base + "app-icons/" + a[0] + '.png" alt=""></div><div class="label" data-ko="' + a[1] + '" data-en="' + a[2] + '"></div></div>';
  });
  html += '<div class="cell" data-app="trash" style="top:' + apps.length * 111 + 'px"><img class="glyph" src="' + base + 'icons/trash-grey.svg" alt=""><div class="label" data-ko="휴지통" data-en="Trash"></div></div>';
  box.innerHTML = html;
  box.addEventListener("dblclick", function (e) {
    var c = e.target.closest(".cell[data-app]");
    if (!c || !window.Win) return;
    if (c.dataset.app === "trash") Win.open("files", { path: "trash" }); else Win.open(c.dataset.app);
  });
  document.addEventListener("DOMContentLoaded", function () { document.body.appendChild(box); Lang.apply(box); });
})();
