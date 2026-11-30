// 파일 관리자 (apps/FilesApp.qml): 왼쪽 목록(내 PC · 드라이브 · 폴더 · 휴지통), 위의 ← → · 경로 · 검색,
// 동작 줄(새 폴더 · 파일 추가 · 잘라내기 · 복사 · 붙여넣기 · 이름 변경 · 삭제 · 압축 풀기 · 압축 만들기),
// 폴더 제목, 카드 격자, 오른쪽의 미리보기 · 최근 파일. 파일은 이 페이지 안의 가짜 디스크(FS)에만 있음.
// 그림 · PDF · 글은 두 번 누르면 파일 미리보기(viewer) 창에서 열림. Win.open('files', {path: 'trash'})는 휴지통에서 시작.
(function () {
  var base = new URL("../", document.currentScript.src).href;
  function ic(n) { return base + "icons/" + n + ".svg"; }
  function pic(n) { return base + "img/apps/gallery/" + n + ".webp"; }
  function T(ko, en) { return Lang.t(ko, en); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  // ── 가짜 디스크 ──
  var HOME = "/home/user", DOCS = HOME + "/Documents", PICS = HOME + "/Pictures", PC = "pc:", TRASH = "trash:";
  function at(y, m, d, h, mi) { return new Date(y, m - 1, d, h, mi).getTime(); }
  function bytesOf(t) { return new TextEncoder().encode(t).length; }
  function file(name, o) {
    o = o || {};
    return { name: name, dir: false, bytes: o.bytes || (o.text !== undefined ? bytesOf(o.text) : 0), mtime: o.mtime || at(2026, 11, 27, 16, 40),
      ctime: o.ctime || o.mtime || at(2026, 11, 20, 10, 0), src: o.src, text: o.text, zip: o.zip, pages: o.pages, pageW: o.pageW, thumb: o.thumb };
  }
  function dir(name, kids, mtime) { return { name: name, dir: true, kids: kids || [], mtime: mtime || at(2026, 11, 27, 16, 40), ctime: at(2026, 11, 2, 9, 30) }; }
  var PICTURES = [
    ["files-cloud", 29246, at(2026, 11, 27, 16, 43)], ["launcher", 24570, at(2026, 11, 27, 3, 51)], ["control", 31308, at(2026, 11, 27, 3, 52)],
    ["settings", 29076, at(2026, 11, 26, 21, 10)], ["files-night", 28654, at(2026, 11, 26, 20, 5)],
    ["desktop-cloud", 18960, at(2026, 11, 23, 14, 2)], ["desktop-sand", 19538, at(2026, 11, 23, 14, 3)], ["desktop-midnight", 19534, at(2026, 11, 23, 14, 4)],
  ];
  var ROOT = dir("", [
    dir("etc", [], at(2026, 11, 20, 9, 0)),
    dir("home", [
      dir("user", [
        dir("Documents", [
          dir("보고서", [file("초안.txt", { text: "1. 무엇을 만들었나\n2. 어떻게 시험했나\n3. 다음에 할 일\n", mtime: at(2026, 11, 25, 18, 20) })], at(2026, 11, 25, 18, 20)),
          file("tintos-portfolio.pdf", { bytes: 15670918, src: base + "pdf/tintos-portfolio.pdf", pages: 19, pageW: 1683.75, thumb: base + "img/apps/files/portfolio-p1.webp", mtime: at(2026, 11, 30, 13, 56) }),
          file("디자인 노트.md", { text: "# 디자인 노트\n\n- 모서리는 스퀴클, 알약과 원만 예외\n- 창 제목 20, 본문 12\n- 강조색은 한 화면에 한 곳\n", mtime: at(2026, 11, 24, 22, 5) }),
          file("회의록.txt", { text: "11월 26일 회의\n\n- 파일 관리자 오른쪽에 미리보기\n- 최근 파일은 미리보기 아래\n- 다음 주에 다시 보기\n", mtime: at(2026, 11, 26, 11, 30) }),
        ], at(2026, 11, 30, 13, 56)),
        dir("Pictures", PICTURES.map(function (p) { return file(p[0] + ".webp", { bytes: p[1], mtime: p[2], src: pic(p[0]) }); }), at(2026, 11, 27, 16, 43)),
        file("sample.png", { bytes: 84173, src: base + "img/window-cloud.webp", mtime: at(2026, 11, 27, 16, 12) }),
        file("계획.md", { text: "# 이번 주\n\n- 아이콘 정리\n- 설정 화면 손보기\n- 스크린샷 찍기\n", mtime: at(2026, 11, 27, 9, 15) }),
        file("메모.txt", { text: "내일 10시 회의", mtime: at(2026, 11, 27, 8, 2) }),
        file("묶음.zip", { bytes: 11981, mtime: at(2026, 11, 26, 17, 48),
          zip: dir("", [dir("그림", [file("sample-2.png", { bytes: 25312, src: base + "img/desk-cloud.webp" })]),
                        file("안내.txt", { text: "이 묶음에는 그림 한 장과 안내 글이 들어 있습니다.\n" })]) }),
      ], at(2026, 11, 27, 16, 43)),
    ], at(2026, 11, 20, 9, 0)),
    dir("usr", [dir("share", [], at(2026, 11, 20, 9, 0))], at(2026, 11, 20, 9, 0)),
  ]);
  // 휴지통: [{id, node, from}]
  var trashId = 0;
  var TRASHED = [
    { id: ++trashId, from: HOME, node: file("옛 메모.txt", { text: "지난주 할 일\n- 바탕화면 아이콘 크기\n- 위젯 간격\n", mtime: at(2026, 11, 19, 20, 40) }) },
    { id: ++trashId, from: DOCS, node: file("초안 1.md", { text: "# 첫 초안\n\n지금은 쓰지 않는 글입니다.\n", mtime: at(2026, 11, 18, 15, 10) }) },
  ];
  var CLIP = { paths: [], cut: false };   // 잘라내기 · 복사 (셸 것: 다른 창에서도 붙여넣기)
  var RECENT = [];                       // 최근 파일 (desktop.recentFiles)

  function sizeText(b) {
    if (b < 1024) return b + " B";
    if (b < 1048576) return (b / 1024).toFixed(1) + " KB";
    if (b < 1073741824) return (b / 1048576).toFixed(1) + " MB";
    return (b / 1073741824).toFixed(1) + " GB";
  }
  function nameOf(p) { if (p.indexOf(TRASH) === 0) { var t = trashItem(p); return t ? t.node.name : ""; } return p.slice(p.lastIndexOf("/") + 1); }
  function parentOf(p) { var i = p.lastIndexOf("/"); return i <= 0 ? "/" : p.slice(0, i); }
  function join(folder, name) { return (folder === "/" ? "" : folder) + "/" + name; }
  function child(n, name) { if (!n || !n.dir) return null; for (var i = 0; i < n.kids.length; i++) if (n.kids[i].name === name) return n.kids[i]; return null; }
  function walk(from, path) {
    var n = from, parts = path.split("/").filter(Boolean);
    for (var i = 0; i < parts.length && n; i++) n = child(n, parts[i]);
    return n;
  }
  function trashItem(p) { var id = +p.slice(TRASH.length + 1); for (var i = 0; i < TRASHED.length; i++) if (TRASHED[i].id === id) return TRASHED[i]; return null; }
  function isZipPath(p) { return p.indexOf("zip:") === 0; }
  function zipParts(p) { var t = p.indexOf("\t"); return { archive: p.slice(4, t), inner: p.slice(t + 1) }; }
  // 경로 → 그 칸 (휴지통 안, 압축 파일 안도)
  function nodeAt(p) {
    if (p.indexOf(TRASH + "/") === 0) { var t = trashItem(p); return t ? t.node : null; }
    if (isZipPath(p)) { var z = zipParts(p), a = walk(ROOT, z.archive); return a && a.zip ? walk(a.zip, z.inner) : null; }
    return walk(ROOT, p);
  }
  function ext(name) { var m = /\.([^.]+)$/.exec(name); return m ? m[1].toLowerCase() : ""; }
  var KINDS = { png: ["PNG 그림", "PNG image"], webp: ["WebP 그림", "WebP image"], jpg: ["JPEG 그림", "JPEG image"], jpeg: ["JPEG 그림", "JPEG image"],
    gif: ["GIF 그림", "GIF image"], md: ["마크다운 문서", "Markdown document"], txt: ["일반 텍스트 문서", "Plain text document"],
    zip: ["ZIP 압축 파일", "Zip archive"], pdf: ["PDF 문서", "PDF document"] };
  function kindOf(n) { if (n.dir) return T("폴더", "Folder"); var k = KINDS[ext(n.name)]; return k ? T(k[0], k[1]) : T("파일", "File"); }
  var IMAGE = /\.(png|jpe?g|gif|webp|bmp|svg)$/i, TEXT = /\.(txt|md|log|json|ini|conf|csv|sh|py|qml|js|c|cpp|h|rs|toml|ya?ml|xml|html|css)$/i;
  function isArchive(p) { return /\.zip$/i.test(p) && !isZipPath(p); }
  function sortKids(list) {
    return list.sort(function (a, b) {
      if (a.dir !== b.dir) return a.dir ? -1 : 1;
      var x = a.name.toLowerCase(), y = b.name.toLowerCase();
      return x < y ? -1 : x > y ? 1 : 0;
    });
  }
  function whenText(ms) {
    var d = new Date(ms), h = d.getHours(), m = ("0" + d.getMinutes()).slice(-2);
    if (Lang.get() === "ko") return d.getFullYear() + "년 " + (d.getMonth() + 1) + "월 " + d.getDate() + "일 " + (h < 12 ? "오전 " : "오후 ") + ((h % 12) || 12) + ":" + m;
    return ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear() + " " + ((h % 12) || 12) + ":" + m + (h < 12 ? " AM" : " PM");
  }
  function measure(n) { // 폴더 속: [바이트, 파일, 폴더]
    var r = [0, 0, 0];
    (n.kids || []).forEach(function (k) { if (k.dir) { var s = measure(k); r[0] += s[0]; r[1] += s[1]; r[2] += s[2] + 1; } else { r[0] += k.bytes; r[1]++; } });
    return r;
  }
  function clone(n) { var c = {}; for (var k in n) c[k] = n[k]; if (n.dir) c.kids = n.kids.map(clone); if (n.zip) c.zip = clone(n.zip); return c; }
  // 같은 이름이 있으면 "이름 (2).확장자" (붙여넣기 · 압축: 둘 다 유지)
  function freeName(folder, name) {
    if (!child(folder, name)) return name;
    var dot = name.lastIndexOf("."), stem = dot > 0 ? name.slice(0, dot) : name, tail = dot > 0 ? name.slice(dot) : "";
    for (var i = 2; ; i++) if (!child(folder, stem + " (" + i + ")" + tail)) return stem + " (" + i + ")" + tail;
  }

  // 왼쪽 목록 (문서 · 사진: 이 디스크에 있는 사용자 폴더만, 스크린샷과 같이)
  var USER = [{ ko: "문서", en: "Documents", path: DOCS, subKo: "문서 폴더", subEn: "Documents folder" },
              { ko: "사진", en: "Pictures", path: PICS, subKo: "사진과 스크린샷", subEn: "Photos and screenshots" }];
  var FAV = [{ ko: "내 PC", en: "This PC", icon: "drive", path: PC, subKo: "폴더와 드라이브", subEn: "Folders and drives" },
             { ko: "내 파일", en: "My files", icon: "folder", path: HOME, subKo: "개인 파일과 문서", subEn: "Your files and documents" }]
    .concat(USER.map(function (u) { return { ko: u.ko, en: u.en, icon: "folder", path: u.path, subKo: u.subKo, subEn: u.subEn }; }),
            [{ ko: "휴지통", en: "Trash", icon: "trash", path: TRASH, subKo: "삭제한 파일", subEn: "Deleted files" }]);
  var DRIVE = { ko: "로컬 디스크 (C:)", en: "Local Disk (C:)", path: "/", used: 164.5, total: 476.9 };

  function crumbs(p) {
    if (p === PC) return [T("내 PC", "This PC")];
    if (isZipPath(p)) { var z = zipParts(p); return crumbs(z.archive).concat(z.inner.split("/").filter(Boolean)); }
    var places = USER.concat([{ ko: "휴지통", en: "Trash", path: TRASH }, { ko: "내 파일", en: "My files", path: HOME }]), best = null;
    places.forEach(function (pl) { if ((p === pl.path || p.indexOf(pl.path + "/") === 0) && (!best || pl.path.length > best.path.length)) best = pl; });
    var out = [T("내 PC", "This PC")], rest = p;
    if (best) { out.push(T(best.ko, best.en)); rest = p.slice(best.path.length); }
    else out.push(T(DRIVE.ko, DRIVE.en));
    return out.concat(rest.split("/").filter(Boolean));
  }
  function placeInfo(p) {
    if (isZipPath(p)) { var z = zipParts(p); return { name: z.inner === "" ? nameOf(z.archive) : z.inner.slice(z.inner.lastIndexOf("/") + 1), sub: T("압축 파일 안 · 바꾸려면 압축 풀기", "Inside an archive · unpack it to make changes") }; }
    for (var i = 0; i < FAV.length; i++) if (FAV[i].path === p) return { name: T(FAV[i].ko, FAV[i].en), sub: T(FAV[i].subKo, FAV[i].subEn) };
    if (p === "/") return { name: T(DRIVE.ko, DRIVE.en), sub: "/" };
    return { name: nameOf(p) || T("로컬 디스크", "Local Disk"), sub: crumbs(p).join(" › ") };
  }
  function entries(p) {
    if (p === PC) {
      return [{ name: T(DRIVE.ko, DRIVE.en), path: "/", directory: true, drive: true, part: DRIVE.used / DRIVE.total,
                size: Lang.get() === "ko" ? DRIVE.total + " GB 중 " + (DRIVE.total - DRIVE.used).toFixed(1) + " GB 남음" : (DRIVE.total - DRIVE.used).toFixed(1) + " GB free of " + DRIVE.total + " GB" },
              { name: T("내 파일", "My files"), path: HOME, directory: true, size: T("폴더", "Folder") }]
        .concat(USER.map(function (u) { return { name: T(u.ko, u.en), path: u.path, directory: true, size: T("폴더", "Folder") }; }));
    }
    if (p === TRASH) return TRASHED.map(function (t) { return { name: t.node.name, path: TRASH + "/" + t.id, directory: t.node.dir, size: t.node.dir ? T("폴더", "Folder") : sizeText(t.node.bytes), node: t.node }; });
    var n = nodeAt(p);
    if (!n || !n.dir) return [];
    var zip = isZipPath(p);
    return sortKids(n.kids.slice()).map(function (k) {
      return { name: k.name, path: zip ? p + (zipParts(p).inner === "" ? "" : "/") + k.name : join(p, k.name), directory: k.dir,
               size: k.dir ? T("폴더", "Folder") : sizeText(k.bytes), node: k, archived: zip };
    });
  }
  function glyphFor(e) {
    if (e.drive) return "drive";
    if (e.directory) return "folder";
    if (IMAGE.test(e.name)) return "image";
    if (/\.(mp3|ogg|flac|wav|m4a)$/i.test(e.name)) return "music";
    if (/\.(mp4|mkv|webm|mov|avi)$/i.test(e.name)) return "video";
    return "file";
  }

  // 가운데를 줄이는 글 (Text.ElideMiddle)
  var cv = document.createElement("canvas").getContext("2d");
  function elideMiddle(text, font, w) {
    cv.font = font;
    if (cv.measureText(text).width <= w) return text;
    var lo = 0, hi = text.length;
    function cut(k) { return text.slice(0, Math.ceil(k / 2)) + "…" + text.slice(text.length - Math.floor(k / 2)); }
    while (lo < hi) { var k = Math.ceil((lo + hi) / 2); if (cv.measureText(cut(k)).width <= w) lo = k; else hi = k - 1; }
    return cut(lo);
  }
  var FONT = "'IBM Plex Sans KR', sans-serif";

  function sq(cls, r, fill, stroke, inner, attrs) {
    return '<div class="' + cls + ' sq" data-r="' + r + '" data-fill="' + fill + '"' + (stroke ? ' data-stroke="' + stroke + '"' : "") + (attrs || "") + ">" + inner + "</div>";
  }

  Win.register("files", {
    ko: "파일 관리자", en: "Files",
    // (인라인 svg: window.js의 최대화가 ".max img"를 바꾸므로, 제목 아이콘은 img가 아니게)
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="#5D7096" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
    size: [980, 600],
    render: function () {
      return '<div class="fz" tabindex="-1">' +
        '<div class="fz-side"><div class="fz-side-col"></div></div>' +
        '<div class="fz-main">' +
          '<div class="fz-nav"></div>' +
          '<div class="fz-search sq" data-r="10" data-fill="transparent"><img src="' + ic("search-grey") + '" alt=""><input type="text" spellcheck="false" data-ko-ph="검색" data-en-ph="Search"></div>' +
          '<div class="fz-acts"></div><div class="fz-head"></div><div class="fz-grid"></div>' +
        '</div><div class="fz-pane"></div><div class="fz-layer"></div></div>';
    },
    mount: function (body, ctx) {
      var root = body.querySelector(".fz");
      var st = ctx.win._files;
      if (!st) st = ctx.win._files = { cur: HOME, back: [], fwd: [], sel: "", picked: [], query: "", arg: undefined };
      if (ctx.arg !== st.arg) {
        st.arg = ctx.arg;
        var want = ctx.arg && ctx.arg.path;
        if (want === "trash") want = TRASH; else if (want === "pc") want = PC;
        if (want) { st.cur = want; st.back = []; st.fwd = []; st.sel = ""; st.picked = []; }
      }
      var $ = function (s) { return root.querySelector(s); };
      var input = $(".fz-search input");
      input.placeholder = T("검색", "Search");
      input.value = st.query;

      function inPc() { return st.cur === PC; }
      function inTrash() { return st.cur === TRASH; }
      function inArchive() { return isZipPath(st.cur); }
      function visible() {
        var q = st.query.trim().toLowerCase(), list = entries(st.cur);
        return q ? list.filter(function (e) { return e.name.toLowerCase().indexOf(q) >= 0; }) : list;
      }
      function entryAt(p) { var l = entries(st.cur); for (var i = 0; i < l.length; i++) if (l[i].path === p) return l[i]; return null; }
      function isPicked(p) { return st.picked.indexOf(p) >= 0; }
      function pick(p, toggle) {
        if (!toggle) { st.picked = [p]; st.sel = p; return; }
        var list = st.picked.filter(function (x) { return x !== p; }), added = list.length === st.picked.length;
        if (added) list.push(p);
        st.picked = list;
        st.sel = list.length ? (added ? p : list[list.length - 1]) : "";
      }
      function chosen() { return st.picked.length ? st.picked.slice() : st.sel ? [st.sel] : []; }

      function navigate(p, keep) {
        if (!keep && p !== st.cur) { st.back.push(st.cur); st.fwd = []; }
        st.cur = p; st.sel = ""; st.picked = [];
        draw();
      }
      function goBack() { if (!st.back.length) return; st.fwd.push(st.cur); navigate(st.back.pop(), true); }
      function goForward() { if (!st.fwd.length) return; st.back.push(st.cur); navigate(st.fwd.pop(), true); }

      // 파일 열기 (desktop.openDocument): 그림 · PDF · 글은 파일 미리보기에서
      function openDoc(p) {
        var n = nodeAt(p);
        if (!n || n.dir) return;
        RECENT = [p].concat(RECENT.filter(function (x) { return x !== p; })).slice(0, 20);
        var name = n.name;
        if (IMAGE.test(name) && n.src) ctx.open("viewer", { name: name, type: "image", src: n.src });
        else if (/\.pdf$/i.test(name) && n.src) ctx.open("viewer", { name: name, type: "pdf", src: n.src, pages: n.pages, pageW: n.pageW });
        else if (n.text !== undefined) ctx.open("viewer", { name: name, type: "text", text: n.text });
        draw();
      }
      function activate(e) {
        if (e.directory) navigate(e.path);
        else if (isArchive(e.path)) navigate("zip:" + e.path + "\t");
        else openDoc(e.path);
      }

      // ── 파일 다루기 ──
      function folderNode() { return inPc() || inTrash() || inArchive() ? null : nodeAt(st.cur); }
      function detach(p) { var par = nodeAt(parentOf(p)), n = nodeAt(p); if (par && n) par.kids.splice(par.kids.indexOf(n), 1); return n; }
      function remove() {
        if (inPc() || inTrash() || inArchive() || !st.sel) return;
        chosen().forEach(function (p) { var n = detach(p); if (n) TRASHED.push({ id: ++trashId, node: n, from: parentOf(p) }); });
        st.sel = ""; st.picked = []; draw();
      }
      function restore() {
        chosen().forEach(function (p) {
          var t = trashItem(p); if (!t) return;
          var to = nodeAt(t.from) || nodeAt(HOME);
          t.node.name = freeName(to, t.node.name); to.kids.push(t.node);
          TRASHED.splice(TRASHED.indexOf(t), 1);
        });
        st.sel = ""; st.picked = []; draw();
      }
      function copy(cut) { if (!st.sel || inPc() || inTrash() || inArchive()) return; CLIP = { paths: chosen(), cut: cut }; draw(); }
      function paste() {
        var to = folderNode();
        if (!to || !CLIP.paths.length) return;
        CLIP.paths.forEach(function (p) {
          var n = nodeAt(p); if (!n) return;
          if (CLIP.cut) {
            if (parentOf(p) === st.cur || (st.cur + "/").indexOf(p + "/") === 0) return;   // 같은 폴더 · 자기 안으로는 아님
            detach(p); n.name = freeName(to, n.name); to.kids.push(n);
          } else { var c = clone(n); c.name = freeName(to, n.name); to.kids.push(c); }
        });
        if (CLIP.cut) CLIP = { paths: [], cut: false };
        draw();
      }
      function compress() {
        var to = folderNode(), list = chosen();
        if (!to || !list.length) return;
        var kids = list.map(function (p) { return clone(nodeAt(p)); }).filter(Boolean);
        var first = nameOf(list[0]), stem = list.length > 1 ? T("압축", "Archive") : first.replace(/\.[^.]+$/, "") || first;
        var z = file(freeName(to, stem + ".zip"), { mtime: Date.now(), zip: dir("", kids) });
        z.bytes = Math.max(180, Math.round(measure(z.zip)[0] * 0.62));
        to.kids.push(z);
        st.picked = [join(st.cur, z.name)]; st.sel = st.picked[0]; draw();
      }
      function extract() {
        var archive = inArchive() ? zipParts(st.cur).archive : st.sel, a = nodeAt(archive), to = nodeAt(parentOf(archive));
        if (!a || !a.zip || !to) return;
        var d = dir(freeName(to, a.name.replace(/\.zip$/i, "")), a.zip.kids.map(clone), Date.now());
        to.kids.push(d);
        var made = join(parentOf(archive), d.name);
        if (inArchive()) { navigate(made); return; }
        st.picked = [made]; st.sel = made; draw();
      }

      // ── 그리기 ──
      function draw() {
        if (!root.isConnected) return;
        var W = root.clientWidth, H = root.clientHeight, paneOn = W >= 900;
        // 왼쪽 목록
        function place(f, icon) {
          var on = st.cur === f.path;
          return sq("fz-place" + (on ? " on" : ""), 12, on ? "#ffffff" : "transparent", on ? "rgba(143,170,216,.62)" : "",
            '<img src="' + ic(icon + "-grey") + '" alt=""><span>' + esc(T(f.ko, f.en)) + "</span>", ' data-place="' + esc(f.path) + '"');
        }
        $(".fz-side-col").innerHTML = place(FAV[0], "drive") +
          '<div class="fz-sec">' + T("드라이브", "Drives") + "</div>" + place(DRIVE, "drive") +
          '<div class="fz-sec">' + T("폴더", "Folders") + "</div>" + FAV.slice(1).map(function (f) { return place(f, f.icon); }).join("");
        // ← → 와 경로
        $(".fz-nav").innerHTML =
          sq("fz-navb" + (st.back.length ? "" : " off"), 10, "transparent", "", "<span>←</span>", ' data-nav="back"') +
          sq("fz-navb" + (st.fwd.length ? "" : " off"), 10, "transparent", "", "<span>→</span>", ' data-nav="fwd"') +
          '<div class="fz-crumbs"><span dir="ltr">' + esc(crumbs(st.cur).join("  ›  ")) + "</span></div>";
        // 동작 줄
        var acts = inPc() ? [] : inArchive() ? [["extract", "압축 풀기", "Unpack", "folder"], ["compress", "압축 만들기", "Compress", "download"]]
          : inTrash() ? [["empty", "휴지통 비우기", "Empty trash", "trash"], ["restore", "복원", "Restore", "restore"]]
          : [["new", "새 폴더", "New folder", "plus"], ["add", "파일 추가", "Add files", "upload"], ["gap"],
             ["cut", "잘라내기", "Cut", "file"], ["copy", "복사", "Copy", "file"], ["paste", "붙여넣기", "Paste", "folder"],
             ["rename", "이름 변경", "Rename", "note"], ["delete", "삭제", "Delete", "trash"],
             ["gap"], ["extract", "압축 풀기", "Unpack", "folder"], ["compress", "압축 만들기", "Compress", "download"]];
        $(".fz-acts").innerHTML = acts.map(function (a) {
          var k = a[0];
          if (k === "gap") return '<div class="fz-gap"></div>';
          var on = ["cut", "copy", "rename", "delete", "restore"].indexOf(k) >= 0 ? st.sel !== ""
            : k === "paste" ? CLIP.paths.length > 0 : k === "empty" ? TRASHED.length > 0
            : k === "extract" ? inArchive() || (st.sel !== "" && st.picked.length <= 1 && isArchive(st.sel))
            : k === "compress" ? !inArchive() && st.sel !== "" : true;
          var strong = k === "new" || k === "add" || k === "restore" || k === "empty" || (inArchive() && k === "extract"), danger = k === "empty";
          return sq("fz-act" + (strong ? " strong" : "") + (danger ? " danger" : "") + (on ? "" : " off"), 10, "transparent", "",
            '<span class="in">' + (danger ? "" : '<img src="' + ic(a[3] + (strong ? "" : "-grey")) + '" alt="">') + "<span>" + T(a[1], a[2]) + "</span></span>", ' data-act="' + k + '"');
        }).join("");
        // 제목
        var info = placeInfo(st.cur), sub = info.sub;
        if (inTrash()) {
          var all = 0; TRASHED.forEach(function (t) { all += t.node.dir ? measure(t.node)[0] : t.node.bytes; });
          sub += " · " + TRASHED.length + T("개", " items") + " · " + sizeText(all);
        }
        $(".fz-head").innerHTML = "<b>" + esc(info.name) + "</b><span>" + esc(sub) + "</span>";
        // 카드
        var grid = $(".fz-grid"), gw = W - 220 - 34 - (paneOn ? 232 : 0);
        grid.style.width = (gw + 12) + "px";   // (오른쪽 12의 틈에 스크롤 막대: QML의 ScrollBar처럼 칸을 줄이지 않게)
        var cols = Math.max(1, Math.floor(gw / 168)), cw = Math.floor(gw / cols), list = visible();
        var nameFont = "750 12px " + FONT;
        grid.innerHTML = list.length ? '<div class="fz-cells" style="width:' + gw + 'px">' + list.map(function (e) {
          var picked = isPicked(e.path), cut = CLIP.cut && CLIP.paths.indexOf(e.path) >= 0;
          return '<div class="fz-cell" style="width:' + cw + 'px">' +
            sq("fz-card" + (cut ? " cut" : ""), 14, picked ? "#eef1fb" : "#ffffff", picked ? "rgba(143,170,216,.62)" : "#e6eaf3",
              sq("gl", 10, "rgba(60,86,221,.12)", "", '<img src="' + ic(glyphFor(e)) + '" alt="">') +
              '<div class="nm">' + esc(elideMiddle(e.name, nameFont, cw - 10 - 28)) + '</div><div class="sz">' + esc(e.size) + "</div>" +
              (e.drive ? '<div class="bar"><i style="width:' + Math.max(2, Math.min(100, e.part * 100)) + '%' + (e.part > .9 ? ";background:#ae718d" : "") + '"></i></div>' : ""),
              ' data-path="' + esc(e.path) + '"') + "</div>";
        }).join("") + "</div>"
          : '<div class="fz-empty">' + (st.query ? T("검색 결과가 없습니다.", "Nothing matches your search.") : T("폴더가 비어 있거나 열 수 없습니다.", "This folder is empty or can't be opened.")) + "</div>";
        // 오른쪽: 미리보기 · 최근 파일 (좁은 창에서는 없음)
        var pane = $(".fz-pane");
        pane.hidden = !paneOn;
        if (paneOn) {
          var ph = Math.round((H - 96) * 0.58), e = st.sel ? entryAt(st.sel) : null, n = e && e.node, html = "";
          html += '<div class="fz-prev" style="height:' + ph + 'px"><h4>' + T("미리보기", "Preview") + "</h4>";
          if (!e) html += '<div class="hint">' + T("파일을 고르면 여기에 보입니다.", "Choose a file to see it here.") + "</div>";
          else {
            var isImg = !e.directory && n && n.src && IMAGE.test(e.name), isTxt = !e.directory && n && n.text !== undefined;
            // (PDF: 첫 쪽 그림 — QML은 pdftoppm으로 만듦)
            var shot = isImg ? n.src : !e.directory && n && n.thumb;
            var inner = shot ? '<img class="pic" src="' + esc(shot) + '" alt="">'
              : isTxt ? '<div class="txt">' + esc(n.text.slice(0, 1400)) + "</div>"
              : '<img class="glyph" src="' + ic(glyphFor(e) + "-grey") + '" alt="">';
            html += sq("fz-pbox", 12, "#eef3fc", "", inner, ' style="height:' + (ph - 42 - 84) + 'px"');
            var line2 = e.directory ? T("폴더", "Folder") : (e.archived ? T("압축 파일 안", "Inside an archive") : kindOf(n)) + " · " + e.size;
            html += '<div class="fz-pinfo" style="top:' + (ph - 84 + 10) + 'px"><b>' + esc(elideMiddle(e.name, "650 13px " + FONT, 199)) + "</b><span>" + esc(line2) + "</span>" +
              (n && !e.drive ? "<span>" + T("수정 ", "Modified ") + esc(whenText(n.mtime)) + "</span>" : "") + "</div>";
          }
          html += '</div><div class="fz-recent" style="top:' + ph + 'px"><h4>' + T("최근 파일", "Recent files") + "</h4>";
          if (!RECENT.length) html += '<div class="hint">' + T("최근에 연 파일이 없습니다.", "No files opened recently.") + "</div>";
          html += '<div class="fz-rlist">' + RECENT.slice(0, 8).map(function (p) {
            var nm = nameOf(p);
            return sq("fz-rrow", 8, "transparent", "", '<img src="' + ic(glyphFor({ name: nm }) + "-grey") + '" alt=""><span>' + esc(elideMiddle(nm, "400 12px " + FONT, 231 - 20 - 34)) + "</span>", ' data-recent="' + esc(p) + '"');
          }).join("") + "</div></div>";
          pane.innerHTML = html;
        }
        searchLook();
        root.querySelectorAll(".fz-side .sq, .fz-nav .sq, .fz-acts .sq, .fz-grid .sq, .fz-pane .sq").forEach(window.Squircle.draw);
      }
      function searchLook() {
        var s = $(".fz-search"), open = st.query !== "" || document.activeElement === input;
        if (s.classList.contains("open") === open && s.querySelector("svg.shape")) return;
        s.classList.toggle("open", open);
        s.dataset.fill = open ? "#f4f6fb" : "transparent";
        window.Squircle.draw(s);
      }

      // ── 메뉴 (TintMenu) ──
      var layer = $(".fz-layer");
      function closeLayer() { layer.innerHTML = ""; root.focus({ preventScroll: true }); }
      function menu(items, x, y, onPick) {
        var html = items.map(function (it, i) {
          if (it.sep) return '<div class="fz-msep"></div>';
          var off = it.enabled === false;
          return sq("fz-mrow" + (it.danger ? " danger" : "") + (off ? " off" : ""), 10, it.danger ? "#ae718d" : "transparent", "",
            '<span class="in">' + (it.icon ? '<img src="' + ic(it.icon + (it.danger ? "-white" : "")) + '" alt="">' : "") + "<span>" + esc(it.text) + "</span></span>" +
            (it.key2 ? '<em>' + esc(it.key2) + "</em>" : ""), ' data-i="' + i + '"');
        }).join("");
        layer.innerHTML = '<div class="fz-catch"></div>' + sq("fz-menu", 14, "#f9fbff", "#dce3ef", html);
        var m = layer.querySelector(".fz-menu");
        m.style.left = Math.max(4, Math.min(x, root.clientWidth - m.offsetWidth - 4)) + "px";
        m.style.top = Math.max(4, Math.min(y, root.clientHeight - m.offsetHeight - 4)) + "px";
        layer.querySelectorAll(".sq").forEach(window.Squircle.draw);
        layer.querySelector(".fz-catch").addEventListener("pointerdown", function (ev) { ev.stopPropagation(); closeLayer(); });
        layer.querySelector(".fz-catch").addEventListener("contextmenu", function (ev) { ev.preventDefault(); });
        m.addEventListener("contextmenu", function (ev) { ev.preventDefault(); });
        m.addEventListener("click", function (ev) {
          var r = ev.target.closest(".fz-mrow"); if (!r || r.classList.contains("off")) return;
          var it = items[+r.dataset.i]; closeLayer(); onPick(it.key);
        });
      }
      function cardMenu(e, x, y) {
        var items = inArchive() ? [{ key: "open", text: T("열기", "Open"), icon: e.directory ? "folder" : "file" }]
          : inTrash() ? [{ key: "restore", text: T("복원", "Restore"), icon: "restore" }]
          : [{ key: "open", text: T("열기", "Open"), icon: e.directory ? "folder" : "file" }, { sep: true },
             { key: "cut", text: T("잘라내기", "Cut"), icon: "file", key2: "Ctrl+X" },
             { key: "copy", text: T("복사", "Copy"), icon: "file", key2: "Ctrl+C" },
             { key: "rename", text: T("이름 변경", "Rename"), icon: "note", key2: "F2" }, { sep: true },
             isArchive(e.path) && st.picked.length <= 1 ? { key: "extract", text: T("압축 풀기", "Unpack"), icon: "folder" }
               : { key: "compress", text: st.picked.length > 1 ? (Lang.get() === "ko" ? st.picked.length + "개 압축 (.zip)" : "Compress " + st.picked.length + " (.zip)") : T("압축 (.zip)", "Compress (.zip)"), icon: "download" },
             { key: "properties", text: T("속성", "Properties"), icon: "info", key2: "Alt+Enter" }, { sep: true },
             { key: "delete", text: T("삭제", "Delete"), icon: "trash", key2: "Del", danger: true }];
        if (inPc()) items = [{ key: "open", text: T("열기", "Open"), icon: "folder" }];
        menu(items, x, y, function (k) {
          if (k === "open") activate(e); else if (k === "cut") copy(true); else if (k === "copy") copy(false);
          else if (k === "rename") askName("rename"); else if (k === "delete") remove(); else if (k === "restore") restore();
          else if (k === "compress") compress(); else if (k === "extract") extract(); else if (k === "properties") showProps(e);
        });
      }
      function placeMenu(x, y) {
        menu([{ key: "paste", text: T("붙여넣기", "Paste"), icon: "file", key2: "Ctrl+V", enabled: CLIP.paths.length > 0 }, { sep: true },
              { key: "undo", text: T("되돌리기", "Undo"), icon: "restore", key2: "Ctrl+Z", enabled: false }, { sep: true },
              { key: "newfolder", text: T("새 폴더", "New folder"), icon: "plus" },
              { key: "selectall", text: T("모두 선택", "Select all"), icon: "file", key2: "Ctrl+A" },
              { key: "refresh", text: T("새로 고침", "Refresh"), icon: "restore" }], x, y, function (k) {
          if (k === "paste") paste(); else if (k === "newfolder") askName("new"); else if (k === "selectall") pickAll(); else if (k === "refresh") draw();
        });
      }
      function pickAll() { var l = visible(); if (!l.length) return; st.picked = l.map(function (e) { return e.path; }); st.sel = l[0].path; draw(); }

      // ── 작은 창: 이름 · 속성 · 휴지통 비우기 ──
      function dialog(html, width) {
        layer.innerHTML = '<div class="fz-dim">' + sq("fz-dlg", 16, "#f9fbff", "#dce3ef", html, ' style="width:' + width + 'px"') + "</div>";
        var dim = layer.querySelector(".fz-dim");
        layer.querySelectorAll(".sq").forEach(window.Squircle.draw);
        dim.addEventListener("contextmenu", function (ev) { ev.preventDefault(); });
        return dim;
      }
      function ub(text, kind, w, act) {
        var fill = kind === "primary" ? "#3c56dd" : kind === "danger" ? "#ae718d" : "#eef3fc";
        return sq("fz-ub" + (kind === "primary" || kind === "danger" ? " fill" : ""), 12, fill, kind ? "" : "#dce3ef", "<span>" + esc(text) + "</span>", ' data-b="' + act + '" style="width:' + w + 'px"');
      }
      function askName(mode) {
        if (mode === "rename" && (!st.sel || inPc() || inTrash() || inArchive())) return;
        if (mode === "new" && !folderNode()) return;
        var dim = dialog("<h3>" + (mode === "new" ? T("새 폴더", "New folder") : T("이름 바꾸기", "Rename")) + '</h3><div class="sp2"></div>' +
          sq("fz-field", 10, "#eef3fc", "#dce3ef", '<input type="text" spellcheck="false">') + '<div class="fz-err" hidden></div><div class="sp8"></div>' +
          '<div class="fz-btns">' + ub(mode === "new" ? T("만들기", "Create") : T("바꾸기", "Rename"), "primary", 150, "ok") + ub(T("취소", "Cancel"), "", 150, "cancel") + "</div>", 380);
        var field = dim.querySelector(".fz-field"), inp = field.querySelector("input"), err = dim.querySelector(".fz-err");
        var old = mode === "rename" ? nameOf(st.sel) : "";
        inp.value = mode === "rename" ? old : T("새 폴더", "New folder");
        inp.placeholder = T("이름", "Name");
        function look(color) { field.dataset.stroke = color; window.Squircle.draw(field); }
        inp.addEventListener("focus", function () { if (err.hidden) look("#3c56dd"); });
        inp.addEventListener("blur", function () { if (err.hidden) look("#dce3ef"); });
        inp.addEventListener("input", function () { err.hidden = true; look("#3c56dd"); });
        inp.focus();
        var dot = mode === "rename" && !(nodeAt(st.sel) || {}).dir ? old.lastIndexOf(".") : -1;
        if (dot > 0) inp.setSelectionRange(0, dot); else inp.select();
        function problem(t) { err.textContent = t; err.hidden = false; look("#ae718d"); window.Squircle.draw(dim.querySelector(".fz-dlg")); }
        function accept() {
          var name = inp.value.trim();
          if (name === "") return problem(T("이름을 입력하세요.", "Type a name."));
          if (name.indexOf("/") >= 0) return problem(T("이름에 / 는 쓸 수 없습니다.", "A name can't contain /."));
          if (mode === "rename" && name === old) return closeLayer();
          var folder = mode === "new" ? folderNode() : nodeAt(parentOf(st.sel));
          if (!folder || child(folder, name)) return problem(mode === "new" ? T("폴더를 만들지 못했습니다. 같은 이름이 이미 있는지 확인하세요.", "Couldn't make the folder. Check whether that name is already taken.")
            : T("이름을 바꾸지 못했습니다. 같은 이름이 이미 있는지 확인하세요.", "Couldn't rename it. Check whether that name is already taken."));
          if (mode === "new") folder.kids.push(dir(name, [], Date.now()));
          else { var n = nodeAt(st.sel), was = st.sel; n.name = name; n.mtime = Date.now(); RECENT = RECENT.map(function (p) { return p === was ? join(parentOf(was), name) : p; }); }
          st.sel = ""; st.picked = [];
          closeLayer(); draw();
        }
        inp.addEventListener("keydown", function (ev) { if (ev.key === "Enter") accept(); else if (ev.key === "Escape") closeLayer(); ev.stopPropagation(); });
        dim.addEventListener("click", function (ev) { var b = ev.target.closest("[data-b]"); if (!b) return; if (b.dataset.b === "ok") accept(); else closeLayer(); });
      }
      function showProps(e) {
        var n = e.node || nodeAt(e.path); if (!n) return;
        var place = e.path.indexOf(TRASH) === 0 ? TRASH : isZipPath(e.path) ? zipParts(e.path).archive : parentOf(e.path);
        var size, contents = "";
        if (n.dir) { var m = measure(n); size = sizeText(m[0]); contents = Lang.get() === "ko" ? "파일 " + m[1] + "개, 폴더 " + m[2] + "개" : m[1] + " files, " + m[2] + " folders"; }
        else size = sizeText(n.bytes) + (Lang.get() === "ko" ? " (" + n.bytes.toLocaleString("ko-KR") + " 바이트)" : " (" + n.bytes.toLocaleString("en-US") + " bytes)");
        var rows = [["위치", "Location", place === TRASH ? T("휴지통", "Trash") : place], ["크기", "Size", size]];
        if (n.dir) rows.push(["내용", "Contains", contents]);
        rows.push(["만든 날짜", "Created", whenText(n.ctime || n.mtime)], ["고친 날짜", "Modified", whenText(n.mtime)], ["소유자", "Owner", "user"], ["권한", "Access", T("읽기 · 쓰기", "Read · write")]);
        var dim = dialog('<div class="fz-ph">' + sq("gl", 12, "rgba(60,86,221,.12)", "", '<img src="' + ic(n.dir ? "folder" : glyphFor(e)) + '" alt="">') +
          "<div><b>" + esc(n.name) + "</b><span>" + esc(kindOf(n)) + '</span></div></div><div class="sp4"></div>' +
          rows.map(function (r) { return sq("fz-prow", 10, "#eef3fc", "", "<span>" + T(r[0], r[1]) + "</span><b>" + esc(r[2]) + "</b>"); }).join("") +
          '<div class="sp6"></div><div class="fz-btns end">' + ub(T("닫기", "Close"), "", 76, "cancel") + "</div>", Math.min(420, root.clientWidth - 40));
        dim.classList.add("props");
        dim.addEventListener("click", function (ev) { if (ev.target === dim || ev.target.closest("[data-b]")) closeLayer(); });
        dim.tabIndex = -1; dim.focus();
        dim.addEventListener("keydown", function (ev) { if (ev.key === "Escape" || ev.key === "Enter") closeLayer(); ev.stopPropagation(); });
      }
      function askEmpty() {
        if (!TRASHED.length) return;
        var all = 0; TRASHED.forEach(function (t) { all += t.node.dir ? measure(t.node)[0] : t.node.bytes; });
        var dim = dialog("<h4>" + T("휴지통을 비울까요?", "Empty the trash?") + "</h4><p>" +
          esc(Lang.get() === "ko" ? "항목 " + TRASHED.length + "개(" + sizeText(all) + ")가 \"완전히\" 지워집니다. 되돌릴 수 없습니다." : TRASHED.length + " items (" + sizeText(all) + ") will be deleted for good. This can't be undone.") +
          '</p><div class="sp6"></div><div class="fz-btns">' + ub(T("비우기", "Empty"), "danger", 96, "ok") + ub(T("취소", "Cancel"), "", 96, "cancel") + "</div>", 360);
        dim.classList.add("small");
        dim.tabIndex = -1; dim.focus();
        dim.addEventListener("keydown", function (ev) { if (ev.key === "Escape") closeLayer(); ev.stopPropagation(); });
        dim.addEventListener("click", function (ev) {
          var b = ev.target.closest("[data-b]"); if (!b) return;
          if (b.dataset.b === "ok") { TRASHED.length = 0; st.sel = ""; st.picked = []; }
          closeLayer(); draw();
        });
      }
      // 파일 추가: 이 브라우저의 파일을 이 폴더에 (페이지 안에서만)
      var picker = document.createElement("input");
      picker.type = "file"; picker.multiple = true;
      picker.addEventListener("change", function () {
        var to = folderNode(); if (!to) return;
        [].slice.call(picker.files).forEach(function (f) {
          var n = file(freeName(to, f.name), { bytes: f.size, mtime: f.lastModified || Date.now() });
          if (IMAGE.test(f.name) || /\.pdf$/i.test(f.name)) n.src = URL.createObjectURL(f);
          if (TEXT.test(f.name) && f.size < 512 * 1024) f.text().then(function (t) { n.text = t; draw(); });
          to.kids.push(n);
        });
        picker.value = ""; draw();
      });

      // ── 누르기 ──
      function point(ev) { var r = root.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; }
      root.addEventListener("click", function (ev) {
        var t = ev.target, el;
        if ((el = t.closest("[data-place]"))) return navigate(el.dataset.place);
        if ((el = t.closest("[data-nav]"))) return el.dataset.nav === "back" ? goBack() : goForward();
        if ((el = t.closest("[data-recent]"))) return openDoc(el.dataset.recent);
        if (t.closest(".fz-search")) { input.focus(); return; }
        if ((el = t.closest("[data-act]"))) {
          if (el.classList.contains("off")) return;
          var k = el.dataset.act;
          if (k === "new") askName("new"); else if (k === "add") picker.click(); else if (k === "cut") copy(true); else if (k === "copy") copy(false);
          else if (k === "paste") paste(); else if (k === "rename") askName("rename"); else if (k === "delete") remove(); else if (k === "restore") restore();
          else if (k === "empty") askEmpty(); else if (k === "extract") extract(); else if (k === "compress") compress();
          return;
        }
        if ((el = t.closest(".fz-card"))) { pick(el.dataset.path, ev.ctrlKey || ev.metaKey); draw(); return; }
        if (t.closest(".fz-grid") && !(ev.ctrlKey || ev.metaKey)) { st.picked = []; st.sel = ""; draw(); }
      });
      root.addEventListener("dblclick", function (ev) {
        var el = ev.target.closest(".fz-card");
        if (!el || inTrash()) return;
        var e = entryAt(el.dataset.path); if (e) activate(e);
      });
      root.addEventListener("contextmenu", function (ev) {
        if (ev.target.closest(".fz-layer") || ev.target.closest("input")) return;
        ev.preventDefault();
        var el = ev.target.closest(".fz-card"), p = point(ev);
        if (el) { var e = entryAt(el.dataset.path); if (!e) return; if (!isPicked(e.path)) pick(e.path, false); draw(); cardMenu(e, p[0], p[1]); }
        else if (ev.target.closest(".fz-grid") && !inPc() && !inTrash() && !inArchive()) placeMenu(p[0], p[1]);
      });
      root.addEventListener("pointerdown", function (ev) { if (!ev.target.closest("input") && !ev.target.closest(".fz-layer")) root.focus({ preventScroll: true }); });
      input.addEventListener("input", function () { st.query = input.value; draw(); });
      input.addEventListener("focus", searchLook);
      input.addEventListener("blur", searchLook);
      input.addEventListener("keydown", function (ev) { if (ev.key === "Escape") { input.value = st.query = ""; input.blur(); draw(); } ev.stopPropagation(); });
      // 글쇠 (Keys.onPressed)
      root.addEventListener("keydown", function (ev) {
        if (layer.firstChild) { if (ev.key === "Escape") closeLayer(); return; }
        var ctrl = ev.ctrlKey || ev.metaKey, k = ev.key, done = true;
        if (inArchive() && !(k === "Backspace" || (ev.altKey && k === "ArrowLeft"))) return;
        if (ev.altKey && k === "Enter" && st.sel && !inTrash()) { var e0 = entryAt(st.sel); if (e0) showProps(e0); }
        else if (ctrl && (k === "a" || k === "A")) pickAll();
        else if ((k === "Backspace" && !ctrl) || (ev.altKey && k === "ArrowLeft")) goBack();
        else if (ev.altKey && k === "ArrowRight") goForward();
        else if (k === "Enter" && st.sel && !inTrash()) { var e1 = entryAt(st.sel); if (e1) activate(e1); }
        else if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].indexOf(k) >= 0) move(k);
        else if (ctrl && (k === "x" || k === "X") && !inTrash()) copy(true);
        else if (ctrl && (k === "c" || k === "C") && !inTrash()) copy(false);
        else if (ctrl && (k === "v" || k === "V") && !inTrash()) paste();
        else if (k === "F2" && st.sel && !inTrash() && !inPc()) askName("rename");
        else if (k === "Delete" && st.sel && !inTrash()) remove();
        else done = false;
        if (done) ev.preventDefault();
      });
      function move(k) {
        var list = visible(); if (!list.length) return;
        var i = -1; list.forEach(function (e, j) { if (e.path === st.sel) i = j; });
        var gw = $(".fz-grid").clientWidth, cols = Math.max(1, Math.floor(gw / Math.floor(gw / Math.max(1, Math.floor(gw / 168))))), n = i;
        if (i < 0 || k === "Home") n = 0; else if (k === "End") n = list.length - 1;
        else if (k === "ArrowLeft") n = i - 1; else if (k === "ArrowRight") n = i + 1; else if (k === "ArrowUp") n = i - cols; else if (k === "ArrowDown") n = i + cols;
        if (n < 0 || n >= list.length) return;
        st.picked = [list[n].path]; st.sel = list[n].path; draw();
        var c = root.querySelectorAll(".fz-cell")[n]; if (c) c.scrollIntoView({ block: "nearest" });
      }

      draw();
      root.focus({ preventScroll: true });
      // 창 크기가 바뀌면(최대화) 칸 수 · 오른쪽 판을 다시
      var lastW = root.clientWidth, lastH = root.clientHeight;
      var ro = new ResizeObserver(function () { if (root.clientWidth !== lastW || root.clientHeight !== lastH) { lastW = root.clientWidth; lastH = root.clientHeight; draw(); } });
      ro.observe(root);
      document.fonts.ready.then(draw);
      return function () { ro.disconnect(); };
    },
  });
})();
