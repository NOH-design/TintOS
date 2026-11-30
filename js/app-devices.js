// 앱 · 장치 관리자 (qml-shell/qml/apps/DevicesApp.qml): 왼쪽에 몇 개가 동작하는지 고리와 "7 / 8", 한 줄 상태,
// 오른쪽에 장치 내용 — 동작하지 않는 장치가 먼저("장치 이상 / 미설치"), 그다음 "정상". 항상 펼쳐 둠.
// 장치는 예시(지어낸 일반 이름): 실제 앱은 PCI 장치(lspci)를 읽고, 커널 드라이버가 잡은 것을 "정상"으로 봄.
(function () {
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  // [이름, 제조사, 종류(한), 종류(영), PCI ID, 드라이버, 동작]
  var LIST = [
    ["Host Bridge H400", "Generic Devices", "호스트 브리지", "Host bridge", "1f3a:0400", "pcieport", true],
    ["Integrated Graphics G7", "Generic Devices", "그래픽", "Graphics", "1f3a:0a17", "simpledrm", true],
    ["USB 3.2 xHCI Controller", "Generic Devices", "USB 컨트롤러", "USB controller", "1f3a:1532", "xhci_hcd", true],
    ["HD Audio Controller", "Generic Devices", "소리", "Audio", "1f3a:2a10", "snd_hda_intel", true],
    ["Gigabit Ethernet Controller", "Example Networks", "유선 네트워크", "Wired network", "2c41:8125", "r8169", true],
    ["NVMe SSD Controller", "Example Storage", "저장 장치 컨트롤러", "Storage controller", "3e07:5010", "nvme", true],
    ["SATA AHCI Controller", "Generic Devices", "저장 장치 컨트롤러", "Storage controller", "1f3a:3a02", "ahci", true],
    ["Wi-Fi 6 Wireless Adapter", "Example Networks", "무선 네트워크", "Wireless network", "2c41:c822", "", false],
  ].map(function (d) { return { name: d[0], vendor: d[1], ko: d[2], en: d[3], id: d[4], driver: d[5], ok: d[6] }; });

  function row(d) {
    return '<div class="dv-row sq' + (d.ok ? "" : " bad") + '" data-r="12" data-fill="#eef3fc"' + (d.ok ? "" : ' data-stroke="rgba(174,113,141,.55)"') + ">" +
      '<div class="dv-text"><b>' + esc(d.name) + "</b>" +
        '<span data-ko="' + esc(d.ko + " · " + d.vendor) + '" data-en="' + esc(d.en + " · " + d.vendor) + '"></span>' +
        '<span data-ko="' + esc("PCI ID " + d.id + (d.driver ? " · 드라이버 " + d.driver : "")) + '" data-en="' + esc("PCI ID " + d.id + (d.driver ? " · driver " + d.driver : "")) + '"></span></div>' +
      '<span class="dv-state" data-ko="' + (d.ok ? "정상" : "미설치") + '" data-en="' + (d.ok ? "Working" : "Not installed") + '"></span></div>';
  }
  function render() {
    var broken = LIST.filter(function (d) { return !d.ok; }), fine = LIST.filter(function (d) { return d.ok; });
    var list = "";
    if (broken.length) list += '<div class="dv-head bad"><span data-ko="장치 이상 / 미설치" data-en="Problems / not installed"></span>  ' + broken.length + "</div>" + broken.map(row).join("");
    if (fine.length) list += '<div class="dv-head"><span data-ko="정상" data-en="Working"></span>  ' + fine.length + "</div>" + fine.map(row).join("");
    var card = 'data-r="16" data-fill="rgba(255,255,255,.66)" data-stroke="#e6eaf3"';
    return '<div class="dv">' +
      '<div class="dv-sum sq" ' + card + '><canvas class="dv-ring" width="150" height="150"></canvas>' +
        '<div class="dv-count"><div><b>' + (LIST.length - broken.length) + "</b><small>/ " + LIST.length + "</small></div>" +
        '<span class="' + (broken.length ? "bad" : "") + '" data-ko="' + (broken.length ? "조치 필요" : "이상 없음") + '" data-en="' + (broken.length ? "Needs attention" : "All working") + '"></span></div></div>' +
      '<div class="dv-main sq" ' + card + '><h3 data-ko="장치 내용" data-en="Devices"></h3><div class="dv-scroll"><div class="dv-list">' + list + "</div></div></div>" +
      "</div>";
  }
  function mount(body) {
    var cv = body.querySelector(".dv-ring"), dpr = window.devicePixelRatio || 1;
    cv.width = 150 * dpr; cv.height = 150 * dpr;
    var c = cv.getContext("2d"), broken = LIST.filter(function (d) { return !d.ok; }).length, part = LIST.length ? (LIST.length - broken) / LIST.length : 1;
    c.scale(dpr, dpr);
    c.lineWidth = 16; c.lineCap = "round";
    c.strokeStyle = broken > 0 ? "rgba(174,113,141,.30)" : "rgba(128,136,178,.22)";
    c.beginPath(); c.arc(75, 75, 60, 0, Math.PI * 2); c.stroke();
    if (part > 0) {
      c.strokeStyle = "#3c56dd";
      c.beginPath(); c.arc(75, 75, 60, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(0.9999, part)); c.stroke();
    }
  }
  Win.register("devices", {
    ko: "장치 관리자", en: "Device manager", size: [670, 490],
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="#5D7096" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="10" rx="2.5"/><path d="M7 12h6"/><circle cx="17" cy="12" r=".8"/></svg>',
    render: render,
    mount: mount,
  });
})();
