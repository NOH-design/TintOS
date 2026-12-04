// 창 · 설정 (qml/apps/SettingsApp.qml). 왼쪽 240에 "설정" · 설정 검색 · 아홉 구역, 오른쪽에 그 구역의 상자들.
// 스위치 · 막대 · 고르기 · 단추는 components/TintSwitch · TintSlider · TintSelect · UiButton과 같은 모양이고 이 창 안에서만 움직임
// (실제 시스템은 건드리지 않음). Wi-Fi · 블루투스 · 밝기 · 소리 · 집중 모드는 Tint Control(js/quick.js)과 같은 상태를 씀.
// 테마: 디스플레이 › 배경 및 테마에서 클라우드 · 샌드 · 미드나잇 → <html data-theme>, 바탕화면(#wall), localStorage "tintos-theme".
//   다른 단위는 window.Theme = {get, set(key), on(f)}로 따라올 수 있음. Tint Control의 "다크 모드" 칸과도 이어짐.
(function () {
  var base = new URL("../", document.currentScript.src).href;

  // ── 테마 ──
  var THEME_KEY = "tintos-theme", THEMES = { cloud: 1, sand: 1, midnight: 1 }, theme = "cloud", lastDay = "cloud", themeSubs = [];
  try { var saved = localStorage.getItem(THEME_KEY), savedDay = localStorage.getItem(THEME_KEY + "-day"); if (THEMES[saved]) theme = saved; if (savedDay === "cloud" || savedDay === "sand") lastDay = savedDay; } catch (e) {}
  function applyTheme() { document.documentElement.dataset.theme = theme; if (theme !== "midnight") lastDay = theme; }
  applyTheme();
  function setTheme(k) {
    if (!THEMES[k] || k === theme) return;
    theme = k; applyTheme();
    try { localStorage.setItem(THEME_KEY, k); if (k !== "midnight") localStorage.setItem(THEME_KEY + "-day", k); } catch (e) {}
    syncQuick();
    themeSubs.forEach(function (f) { try { f(k); } catch (e) {} });
    if (live) { drawNav(); drawPage(); }
  }
  window.Theme = { get: function () { return theme; }, set: setTheme, on: function (f) { themeSubs.push(f); } };
  var Q = window.Quick;
  function syncQuick() { if (Q && Q.isOn("theme") !== (theme === "midnight")) Q.toggle("theme"); }
  document.addEventListener("DOMContentLoaded", function () {
    syncQuick();
    if (Q) Q.on(function () {
      var dark = Q.isOn("theme");
      if (dark !== (theme === "midnight")) setTheme(dark ? "midnight" : lastDay);
      if (live) quickChanged();
    });
  });
  function dark() { return theme === "midnight"; }
  function wallUrl(k) { return k === "cloud" ? base + "wallpaper-cloud.png" : base + "img/apps/settings/wallpaper-" + k + ".jpg"; }

  // ── 글 ──
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;"); }
  function t(ko, en) { return ' data-ko="' + esc(ko) + '" data-en="' + esc(en === undefined ? ko : en) + '"'; }
  function T(ko, en) { return Lang.t(ko, en === undefined ? ko : en); }
  function ic(name) { return base + "icons/" + name + (dark() ? "-white" : "-grey") + ".svg"; }
  function plain(name) { return base + "icons/" + name + (dark() ? "-white" : "") + ".svg"; }
  function size(b) { return b < 1048576 ? (b / 1024).toFixed(1) + " KB" : b < 1073741824 ? (b / 1048576).toFixed(1) + " MB" : (b / 1073741824).toFixed(1) + " GB"; }
  function clock(n) { return ("0" + Math.floor(n / 60)).slice(-2) + ":" + ("0" + (n % 60)).slice(-2); }

  var SECTIONS = [
    ["display", "디스플레이", "Display", "sun"],
    ["personal", "개인 설정", "Personal", "settings"],
    ["sound", "소리 및 알림", "Sound and notifications", "speaker"],
    ["network", "네트워크 및 연결", "Connections", "wifi"],
    ["language", "언어 및 시간", "Language and time", "clock"],
    ["apps", "앱 및 저장 공간", "Apps and storage", "folder"],
    ["input", "입력장치 및 접근성", "Input and accessibility", "keyboard"],
    ["system", "시스템 및 정보", "System and about", "info"],
    ["update", "업데이트", "Updates", "download"],
  ];
  // 설정 검색 (Main.qml settingsIndex): 제목 · 구역 · 찾는 말
  var INDEX = [
    ["배경 및 테마", "Background and theme", "display", "테마 배경 사진 단색 클라우드 미드나잇 샌드 theme wallpaper photo color cloud midnight sand"],
    ["자동 배경 설정", "Automatic background", "display", "시간 일출 일몰 time sunrise sunset"],
    ["밝기", "Brightness", "display", "다크 모드 화면 밝기 dark mode screen"],
    ["화면 배율", "Display scale", "display", "배율 크기 모니터 scale size monitor"],
    ["주사율", "Refresh rate", "display", "Hz 헤르츠 VRR 가변 주사율 hertz variable"],
    ["야간 모드", "Night light", "display", "블루라이트 색온도 blue light color temperature"],
    ["화면 잠금 및 끄기", "Screen lock and off", "display", "자동 잠금 절전 auto lock sleep"],
    ["작업 공간", "Workspaces", "personal", "데스크톱 가상 데스크톱 카드 배치 desktop virtual cards layout"],
    ["바탕화면 위젯", "Desktop widgets", "personal", "달력 알림 작업 관리자 클립보드 미디어 음악 calendar notifications tasks clipboard media music"],
    ["상단바", "Top bar", "personal", "상태 아이콘 네트워크 소리 배터리 한/영 status icons network sound battery"],
    ["시스템 볼륨", "System volume", "sound", "소리 음량 출력 장치 스피커 헤드폰 sound volume output speakers headphones"],
    ["마이크", "Microphone", "sound", "입력 장치 녹음 input recording"],
    ["알림", "Notifications", "sound", "집중 모드 focus"],
    ["Wi-Fi", "Wi-Fi", "network", "와이파이 무선 인터넷 wireless internet"],
    ["블루투스", "Bluetooth", "network", "bluetooth"],
    ["언어", "Language", "language", "한국어 입력기 한글 한/영 korean input"],
    ["날짜와 시간", "Date and time", "language", "시간대 24시간 시계 time zone clock"],
    ["앱 설치", "Install apps", "apps", "프로그램 설치 추가 받기 내려받기 제거 삭제 install remove program download"],
    ["TintOS 기본 앱", "TintOS apps", "apps", "파일 관리자 메모 갤러리 계산기 터미널 files notes gallery calculator terminal"],
    ["기본 앱", "Default apps", "apps", "웹 브라우저 사진 텍스트 web browser photos text"],
    ["앱 권한", "App permissions", "apps", "카메라 마이크 스크린샷 허용 거부 camera microphone screenshot allow deny"],
    ["마우스", "Mouse", "input", "속도 가속 왼손잡이 포인터 speed acceleration left-handed pointer"],
    ["키보드", "Keyboard", "input", "키 반복 속도 단축키 바꾸기 key repeat shortcuts"],
    ["터치패드", "Touchpad", "input", "탭 스크롤 tap scroll"],
    ["접근성", "Accessibility", "input", "움직임 줄이기 모션 애니메이션 글자 크기 대비 커서 크기 reduce motion animation text size contrast cursor"],
    ["시스템 정보", "System information", "system", "버전 커널 빌드 version kernel build"],
    ["도움말", "Help", "system", "단축키 한국어 입력 shortcuts korean input"],
    ["업데이트", "Updates", "update", "패키지 packages"],
  ];
  function sectionOf(key) { return SECTIONS.filter(function (s) { return s[0] === key; })[0]; }

  // ── 상태 (이 창 안에서만; 창을 닫았다 열어도 남음) ──
  var S = {
    section: "display", query: "",
    wallMode: "theme", wallColor: "#dde6f4", photo: "", photoName: "", fit: "fill", tone: true,
    autoBg: false, preview: 720, sunOpen: false, sun: { sunrise: 420, solarNoon: 720, sunset: 1140 },
    brightLink: "linked", res: "1920x1080", rate: 60, vrr: 0, trial: null, scale: 0,
    night: false, kelvin: 4000, idle: { lock: 300, off: 600 },
    cards: "row", widgets: { quick: true, calendar: true, notices: true, tasks: true, clipboard: false, media: true, mediaLarge: false, weather: true },
    barSide: "top", sideColumn: true, barOpen: false, barIcons: { network: true, sound: true, battery: true, ime: true },
    sink: "speakers", systemSounds: true, source: "builtin", sourceVol: 70, urgent: true, noticeQuery: "",
    apps: { TintOS: {}, Firefox: {}, fcitx5: {}, NetworkManager: {} },
    wifiOpen: true, wifiAsking: "", wifiError: "", wifiBusy: "", btOpen: false, btScanning: false, btBusy: "", netOpen: false,
    networks: [
      { ssid: "Home-5G", signal: 82, active: true, secure: true, known: true },
      { ssid: "Studio_2G", signal: 55, active: false, secure: true, known: false },
      { ssid: "Cafe_Free", signal: 38, active: false, secure: false, known: false },
    ],
    devices: [{ name: "무선 헤드폰", en: "Wireless headphones", connected: true }, { name: "무선 마우스", en: "Wireless mouse", connected: false }],
    appLang: "ko", hangul: "Dubeolsik", layout: "", ntp: true, hour24: false, zone: "Asia/Seoul",
    storageAt: 0, appSide: "install", packageQuery: "", appQuery: "", browser: "firefox", photoApp: "builtin", textApp: "builtin",
    perms: { cam: "ask", mic: "ask", screen: "yes" }, removed: {},
    mouseSpeed: 50, accel: true, leftHanded: false, repeat: 40, keysOpen: false, keyWaiting: "", keyErrorAt: "", keyError: "", keys: {},
    touchTap: true, natural: true, reduced: false, textPercent: 100, contrast: false, cursor: 1, zoom: 1, colorFilter: "none", reader: false,
    helpLang: null, helpOpen: {}, dlg: null,
    upd: { pending: 12, system: "2026/11/20", build: "2026/11/27" },
  };
  function quickOn(k) { return Q ? Q.isOn(k) : false; }
  function quickSet(k, on) { if (Q && Q.isOn(k) !== on) Q.toggle(k); }
  function level(k) { return Q ? Q.level(k) : 80; }

  // ── 조각 ──
  var SQ = ' data-fill="#fff" data-stroke="#fff"';
  function sq(cls, r, attrs, inner) { return '<div class="' + cls + ' sq" data-r="' + r + '"' + SQ + (attrs || "") + ">" + (inner || "") + "</div>"; }
  function btn(ko, en, o) {
    o = o || {};
    var cls = "st-btn" + (o.primary ? " primary" : "") + (o.subtle ? " subtle" : "") + (o.off ? " off" : "");
    return sq(cls, o.r || 12, (o.act ? ' data-act="' + esc(o.act) + '"' : "") + ' style="width:' + (o.w || 96) + "px;height:" + (o.h || 38) + 'px"',
      (o.primary ? '<svg class="sheen"></svg>' : "") + "<span" + t(ko, en) + "></span>");
  }
  function sw(id, on, extra) { return '<div class="st-sw' + (on ? " on" : "") + (extra || "") + '" data-sw="' + id + '" role="switch" aria-checked="' + !!on + '"><i></i></div>'; }
  function fold(open, act) { return '<span class="st-fold" data-act="' + act + '"' + t(open ? "접기 ⌃" : "펼치기 ⌄", open ? "Hide ⌃" : "Show ⌄") + "></span>"; }
  function keycap(k, h22) { return sq("st-key" + (h22 ? " h22" : ""), 6, "", "<span>" + esc(k) + "</span>"); }
  // 줄: 이름(ko, en), 설명 [ko, en] (8자 이하면 조절 옆에), 조절
  function line(ko, en, note, ctrl, cls) {
    var beside = note && note.besideAlways !== false && String(note[0]).length <= 8;
    var noteAttr = note ? (note.out ? ' data-out="' + note.out + '"' : t(note[0], note[1])) : "";
    var noteText = note && note.out ? esc(note[0]) : "";
    return '<div class="st-line' + (note && !beside ? " tall" : "") + (cls ? " " + cls : "") + '"><div class="lt"><b' + t(ko, en) + "></b>" +
      (note && !beside ? "<span" + noteAttr + ">" + noteText + "</span>" : "") + '</div><div class="hold">' +
      (note && beside ? '<span class="note"' + noteAttr + ">" + noteText + "</span>" : "") + (ctrl || "") + "</div></div>";
  }
  function box(ko, en, inner, corner) {
    return sq("st-box", 16, "", '<div class="st-bc"><div class="st-bt under"' + t(ko, en) + "></div>" + inner + "</div>" + (corner ? '<div class="st-corner">' + corner + "</div>" : ""));
  }
  function panel(inner, cls, gap, attrs) { return sq("st-box " + (cls || ""), 16, attrs || "", '<div class="st-bc" style="gap:' + gap + 'px">' + inner + "</div>"); }
  function title(ko, en) { return '<div class="st-bt"' + t(ko, en) + "></div>"; }
  function desc(ko, en) { return '<div class="st-desc"' + t(ko, en) + "></div>"; }

  // 막대: from · to · step, 값 읽기 · 쓰기, 옆 글자(out)
  var SL = {
    preview: { from: 0, to: 1439, step: 1, get: function () { return S.preview; }, set: function (v) { S.preview = v; paintSky(); }, out: function () { return clock(S.preview); } },
    sunrise: { from: 240, to: 660, step: 15, get: function () { return S.sun.sunrise; }, set: function (v) { S.sun.sunrise = v; paintSky(); }, out: function () { return clock(S.sun.sunrise); } },
    solarNoon: { from: 600, to: 900, step: 15, get: function () { return S.sun.solarNoon; }, set: function (v) { S.sun.solarNoon = v; paintSky(); }, out: function () { return clock(S.sun.solarNoon); } },
    sunset: { from: 960, to: 1380, step: 15, get: function () { return S.sun.sunset; }, set: function (v) { S.sun.sunset = v; paintSky(); }, out: function () { return clock(S.sun.sunset); } },
    brightness: { from: 10, to: 100, step: 1, get: function () { return level("brightness"); }, set: function (v) { if (Q) Q.setLevel("brightness", v); }, out: function () { return level("brightness") + "%"; } },
    kelvin: { from: 3000, to: 5500, step: 100, get: function () { return S.kelvin; }, set: function (v) { S.kelvin = v; paintWarm(); }, out: function () { return S.kelvin + " K"; } },
    idleLock: { from: 0, to: 4, step: 1, get: function () { return idleAt("lock"); }, set: function (v) { S.idle.lock = IDLE.lock[v][0]; }, out: function () { return idleCaption("lock"); } },
    idleOff: { from: 0, to: 4, step: 1, get: function () { return idleAt("off"); }, set: function (v) { S.idle.off = IDLE.off[v][0]; }, out: function () { return idleCaption("off"); } },
    volume: { from: 0, to: 100, step: 1, get: function () { return level("volume"); }, set: function (v) { if (Q) Q.setLevel("volume", v); }, out: function () { return level("volume") + "%"; } },
    sourceVol: { from: 0, to: 100, step: 1, get: function () { return S.sourceVol; }, set: function (v) { S.sourceVol = v; }, out: function () { return S.sourceVol + "%"; } },
    mouseSpeed: { from: 0, to: 100, step: 1, get: function () { return S.mouseSpeed; }, set: function (v) { S.mouseSpeed = v; } },
    repeat: { from: 10, to: 60, step: 1, get: function () { return S.repeat; }, set: function (v) { S.repeat = v; } },
    textPercent: { from: 100, to: 150, step: 5, get: function () { return S.textPercent; }, set: function (v) { S.textPercent = v; }, out: function () { return S.textPercent + "%"; } },
  };
  function slider(id, w) {
    var c = SL[id], p = (c.get() - c.from) / (c.to - c.from);
    return '<div class="st-sl' + (w ? "" : " st-grow") + '" data-sl="' + id + '" style="--p:' + p.toFixed(4) + (w === "full" ? ";width:100%" : w ? ";width:" + w + "px" : "") + '"><div class="tr"><div class="fi"></div></div><div class="kn"></div></div>';
  }
  function out(id) { return '<span data-out="' + id + '">' + esc(SL[id].out()) + "</span>"; }

  // 고르기: [값, 한국어, 영어]
  var ZONES = [["UTC", "UTC (협정 세계시)", "UTC (Coordinated Universal Time)"], ["Asia/Seoul", "서울 (UTC+9)", "Seoul (UTC+9)"], ["Asia/Tokyo", "도쿄 (UTC+9)", "Tokyo (UTC+9)"],
    ["Asia/Shanghai", "상하이 (UTC+8)", "Shanghai (UTC+8)"], ["Asia/Singapore", "싱가포르 (UTC+8)", "Singapore (UTC+8)"], ["Europe/London", "런던 (UTC+0)", "London (UTC+0)"],
    ["Europe/Paris", "파리 (UTC+1)", "Paris (UTC+1)"], ["Europe/Berlin", "베를린 (UTC+1)", "Berlin (UTC+1)"], ["America/New_York", "뉴욕 (UTC−5)", "New York (UTC−5)"],
    ["America/Chicago", "시카고 (UTC−6)", "Chicago (UTC−6)"], ["America/Los_Angeles", "로스앤젤레스 (UTC−8)", "Los Angeles (UTC−8)"]];
  var PERM = [["yes", "허용", "Allow"], ["no", "거부", "Deny"], ["ask", "매번 묻기", "Ask every time"]];
  function field(key) { return { get: function () { return S[key]; }, set: function (v) { S[key] = v; } }; }
  var SELS = {
    res: { opts: [["1920x1080", "1920 × 1080"], ["1600x900", "1600 × 900"], ["1280x720", "1280 × 720"]], get: function () { return S.res; }, set: function (v) { startTrial("res", v); } },
    rate: { opts: [[60, "60 Hz"], [120, "120 Hz"], [144, "144 Hz"]], get: function () { return S.rate; }, set: function (v) { startTrial("rate", v); } },
    vrr: { opts: [[0, "끄기", "Off"], [1, "전체 화면에서만", "Full screen only"], [2, "항상", "Always"]], get: function () { return S.vrr; }, set: function (v) { S.vrr = v; } },
    sink: { opts: [["speakers", "스피커 (내장 오디오)", "Speakers (built-in audio)"], ["headphones", "헤드폰", "Headphones"], ["hdmi", "모니터 (HDMI)", "Monitor (HDMI)"]], get: function () { return S.sink; }, set: function (v) { S.sink = v; } },
    source: { opts: [["builtin", "내장 마이크", "Built-in microphone"], ["usb", "USB 마이크", "USB microphone"]], get: function () { return S.source; }, set: function (v) { S.source = v; } },
    appLang: { opts: [["ko", "한국어"], ["en", "English"]], get: function () { return S.appLang; }, set: function (v) { S.appLang = v; } },
    hangul: { opts: [["Dubeolsik", "두벌식", "Dubeolsik"], ["Sebeolsik Final", "세벌식 최종", "Sebeolsik Final"], ["Sebeolsik 390", "세벌식 390", "Sebeolsik 390"], ["Sebeolsik Noshift", "세벌식 순아래", "Sebeolsik Noshift"], ["Romaja", "로마자", "Romaja"]], get: function () { return S.hangul; }, set: function (v) { S.hangul = v; } },
    layout: { opts: [["", "한국어 (기본)", "Korean (default)"], ["gb", "영국", "UK"], ["de", "독일", "German"], ["fr", "프랑스", "French"], ["jp", "일본", "Japanese"], ["us:dvorak", "드보락", "Dvorak"]], get: function () { return S.layout; }, set: function (v) { S.layout = v; } },
    zone: { opts: ZONES, get: function () { return S.zone; }, set: function (v) { S.zone = v; } },
    browser: { opts: [["firefox", "Firefox"], ["chromium", "Chromium"]], get: function () { return S.browser; }, set: function (v) { S.browser = v; } },
    photoApp: { opts: [["builtin", "파일 미리보기", "File preview"], ["system", "시스템 기본 앱", "System default app"]], get: function () { return S.photoApp; }, set: function (v) { S.photoApp = v; } },
    textApp: { opts: [["builtin", "메모", "Notes"], ["system", "시스템 기본 앱", "System default app"]], get: function () { return S.textApp; }, set: function (v) { S.textApp = v; } },
    cam: { opts: PERM, get: function () { return S.perms.cam; }, set: function (v) { S.perms.cam = v; } },
    mic: { opts: PERM, get: function () { return S.perms.mic; }, set: function (v) { S.perms.mic = v; } },
    screen: { opts: PERM, get: function () { return S.perms.screen; }, set: function (v) { S.perms.screen = v; } },
    cursor: { opts: [[1, "보통", "Normal"], [1.5, "크게", "Large"], [2, "아주 크게", "Extra large"]], get: function () { return S.cursor; }, set: function (v) { S.cursor = v; } },
    zoom: { opts: [[1, "끄기", "Off"], [1.5, "1.5배", "1.5×"], [2, "2배", "2×"], [3, "3배", "3×"], [4, "4배", "4×"]], get: function () { return S.zoom; }, set: function (v) { S.zoom = v; } },
    colorFilter: { opts: [["none", "끄기", "Off"], ["gray", "흑백", "Greyscale"], ["protan", "적색약 보정", "Red-weak (protan)"], ["deutan", "녹색약 보정", "Green-weak (deutan)"], ["tritan", "청색약 보정", "Blue-weak (tritan)"]], get: function () { return S.colorFilter; }, set: function (v) { S.colorFilter = v; } },
  };
  function select(id, w) {
    var c = SELS[id], v = c.get(), cur = c.opts.filter(function (o) { return o[0] === v; })[0];
    return sq("st-sel", 10, ' data-sel="' + id + '" style="width:' + w + 'px" tabindex="0"',
      "<span" + (cur ? t(cur[1], cur[2]) : "") + '></span><svg class="chev" viewBox="0 0 10 6"><path d="M1 1 5 5 9 1" fill="none" style="stroke:var(--subtle)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>');
  }

  // ── 디스플레이 ──
  var IDLE = {
    lock: [[60, "1분", "1 min"], [300, "5분", "5 min"], [900, "15분", "15 min"], [1800, "30분", "30 min"], [0, "안 함", "Never"]],
    off: [[300, "5분", "5 min"], [600, "10분", "10 min"], [1800, "30분", "30 min"], [3600, "1시간", "1 hour"], [0, "안 함", "Never"]],
  };
  function idleAt(k) { var l = IDLE[k]; for (var i = 0; i < l.length; i++) if (l[i][0] === S.idle[k]) return i; return l.length - 1; }
  function idleCaption(k) { var c = IDLE[k][idleAt(k)]; return T(c[1], c[2]); }
  var THEME_CARDS = [["cloud", "클라우드", "Cloud", "밝고 맑은 유리", "Bright, clear glass", "#e9eef9"], ["midnight", "미드나잇", "Midnight", "차분한 밤", "Calm night", "#323b5b"],
    ["sand", "샌드", "Sand", "따뜻한 베이지", "Warm beige", "#ece1d0"]];
  var CLOUDS = [[0.12, 0.62, 0.26, 0.32, 0.43], [0.35, 0.42, 0.36, 0.40, 0.53], [0.65, 0.68, 0.40, 0.38, 0.50], [0.88, 0.50, 0.32, 0.36, 0.45]];
  function pDisplay() {
    var h = "";
    // 배경 및 테마: 테마 카드 셋, 배경(테마 기본 · 단색 · 사진)
    var modes = [["theme", "테마 기본", "Theme"], ["color", "단색", "Colour"], ["image", "사진", "Photo"]];
    var bg = title("배경 및 테마", "Background and theme") +
      '<div class="st-themes">' + THEME_CARDS.map(function (c) {
        return sq("st-tcard" + (theme === c[0] ? " on" : ""), 14, ' data-act="theme:' + c[0] + '"',
          '<div class="swatch sq" data-r="10" data-fill="' + c[5] + '" data-stroke="rgba(130,143,169,.12)"></div><div class="nm"' + t(c[1], c[2]) + '></div><div class="sb"' + t(c[3], c[4]) + "></div>");
      }).join("") + "</div>" +
      '<div class="st-between st-r38"><span class="st-l15"' + t("배경", "Background") + '></span><div class="st-btns">' +
        modes.map(function (m) { return btn(m[1], m[2], { w: 82, primary: S.wallMode === m[0], act: "wallmode:" + m[0] }); }).join("") + "</div></div>";
    if (S.wallMode === "color") bg += pickerHTML();
    if (S.wallMode === "image") {
      bg += '<div class="st-photo"><div class="st-thumb"' + (S.photo ? ' style="background-image:url(' + S.photo + ')"' : "") + '></div><div class="info"><span' +
        (S.photoName ? ">" + esc(S.photoName) : t("사진을 고르세요", "Choose a photo") + ">") + '</span><div class="st-btns">' +
        btn("사진 고르기…", "Choose photo…", { w: 104, act: "photo" }) + '<span style="width:10px"></span>' +
        [["fill", "채우기", "Fill"], ["fit", "맞추기", "Fit"], ["center", "가운데", "Center"]].map(function (f) { return btn(f[1], f[2], { w: 70, primary: S.fit === f[0], act: "fit:" + f[0] }); }).join("") +
        "</div></div></div>" +
        '<div class="st-between" style="height:34px"><span class="st-v13"' + t("테마에 맞춰 사진 톤 조정 (미드나잇에서 어둡게)", "Match the photo to the theme (darker in Midnight)") + "></span>" + sw("tone", S.tone) + "</div>";
    }
    h += panel(bg, "p21", 16);
    // 자동 배경 설정: 하늘 미리보기와 시간
    var ticks = ["00:00", "06:00", "12:00", "18:00", "23:59"].map(function (x, i) { return "<span" + (i && i < 4 ? ' style="left:' + (i * 25) + '%"' : "") + ">" + x + "</span>"; }).join("");
    var auto = '<div class="st-between st-r28">' + title("자동 배경 설정", "Automatic background") +
        '<div class="st-use"><span' + t("사용", "On") + "></span>" + sq("st-check" + (S.autoBg ? " on" : ""), 4, ' data-act="autobg"', "<b>✓</b>") + "</div></div>" +
      '<div class="st-sky"><div class="orb"><i></i></div><div class="clouds">' +
        CLOUDS.map(function (c) { return '<i style="left:' + c[0] * 100 + "%;top:" + c[1] * 100 + "%;width:" + c[2] * 100 + "%;height:" + c[3] * 100 + "%;background:rgba(255,255,255," + c[4] + ')"></i>'; }).join("") +
        '</div><div class="gloss"></div></div>' +
      '<div class="st-between st-r24"><span class="st-l15"' + t("시간 미리보기", "Preview a time") + '></span><span class="st-v13">' + out("preview") + "</span></div>" +
      slider("preview", "full") + '<div class="st-ticks">' + ticks + "</div>" +
      sq("st-expand", 10, ' data-act="sunopen"', "<span" + t("시간대 지정", "Set the times") + "></span>" + fold(S.sunOpen, "sunopen"));
    if (S.sunOpen) auto += [["sunrise", "일출", "Sunrise"], ["solarNoon", "정오", "Noon"], ["sunset", "일몰", "Sunset"]].map(function (r) {
      return '<div class="st-trow"><div class="st-between st-r22"><span class="st-l15"' + t(r[1], r[2]) + '></span><span class="st-v13">' + out(r[0]) + "</span></div>" + slider(r[0], "full") + "</div>";
    }).join("");
    h += panel(auto, "p21", 12);
    // 밝기
    var linked = S.brightLink === "linked";
    h += panel(title("밝기", "Brightness") +
      desc("모니터 밝기를 바꿉니다. 35% 아래로 내리면 미드나잇, 55% 위로 올리면 낮 테마가 됩니다.", "Changes the monitor brightness. Below 35% the theme turns to Midnight, above 55% back to the day theme.") +
      '<div style="display:flex;align-items:center;gap:12px"><img src="' + plain("sun") + '" alt="" style="width:22px;height:22px">' + slider("brightness") +
        '<span class="st-t12" style="width:58px">' + out("brightness") + "</span></div>" +
      '<div class="st-line h44"><div class="lt"><b class="strong"' + t("다크 모드와 밝기", "Dark mode and brightness") + "></b><span class=\"n12\"" +
        (linked ? t("가변: 다크 모드를 켜면 20%, 끄면 80%로 바뀝니다.", "Linked: dark mode on sets 20%, off sets 80%.") : t("고정: 다크 모드를 바꿔도 밝기는 그대로입니다.", "Fixed: brightness stays when dark mode changes.")) +
        '></span></div><div class="hold" style="gap:6px">' +
        btn("가변", "Linked", { w: 62, primary: linked, act: "link:linked" }) + btn("고정", "Fixed", { w: 62, primary: !linked, act: "link:fixed" }) + "</div></div>", "p21", 10);
    // 해상도 및 주사율 (+ 15초 확인 띠)
    var tr = S.trial;
    h += box("해상도 및 주사율", "Resolution and refresh rate",
      line("주 모니터 해상도", "Main monitor resolution", null, select("res", 160)) +
      line("주 모니터 주사율", "Main monitor refresh rate", null, select("rate", 160)) +
      line("가변 주사율(VRR)", "Variable refresh rate (VRR)", null, select("vrr", 160)) +
      '<div class="st-desc" style="padding-bottom:4px"' + t("게임이나 영상의 속도에 모니터가 맞춰 화면 끊김을 줄입니다. 지원하는 모니터(FreeSync, G-Sync 호환)에서만 동작합니다.",
        "The monitor follows the speed of games and videos, so the picture tears less. Only on monitors that support it (FreeSync, G-Sync compatible).") + "></div>" +
      (tr ? sq("st-strip", 12, "", '<span data-out="trial">' + esc(trialText()) + '</span><div class="st-btns">' +
        btn("유지", "Keep", { w: 64, h: 30, r: 10, primary: true, act: "trial:keep" }) + btn("되돌리기", "Revert", { w: 76, h: 30, r: 10, act: "trial:revert" }) + "</div>") : ""));
    // 화면 배율
    var res = S.res.split("x");
    h += panel('<div style="display:flex;flex-direction:column;gap:4px">' + title("화면 배율", "Display scale") +
        desc("글자와 창을 함께 키웁니다. 자동은 모니터의 크기와 해상도에 맞춰 고릅니다.", "Makes text and windows larger together. Auto picks a size for the monitor and its resolution.") + "</div>" +
      '<div class="st-line h44"><div class="lt"><b class="strong"' + t("주 모니터", "Main monitor") + '></b><span class="n12">' + res[0] + " × " + res[1] + " · " +
        T("지금 ", "now ") + (S.scale ? Math.round(S.scale * 100) : 100) + '%</span></div><div class="hold" style="gap:6px">' +
        [[0, "자동", "Auto"], [1, "100%"], [1.25, "125%"], [1.5, "150%"], [1.75, "175%"], [2, "200%"]].map(function (f) {
          return btn(f[1], f[2], { w: f[0] === 0 ? 54 : 58, primary: S.scale === f[0], act: "scale:" + f[0] });
        }).join("") + "</div></div>", "p21", 12);
    // 야간 모드
    h += sq("st-box", 16, ' style="height:' + (S.night ? 142 : 84) + 'px;padding:21px"',
      '<div style="display:flex;flex-direction:column;gap:4px">' + title("야간 모드", "Night light") +
        desc("화면의 푸른빛을 줄여 밤에 눈이 편하도록 색을 따뜻하게 바꿉니다.", "Cuts the blue light and warms the colours so the screen is easier on the eyes at night.") + "</div>" +
      '<div style="position:absolute;right:20px;top:22px">' + sw("night", S.night) + "</div>" +
      (S.night ? '<div style="position:absolute;left:21px;right:21px;top:93px;display:flex;align-items:center;gap:12px">' +
        sq("st-warm", 10, "") + '<span class="st-desc"' + t("따뜻하게", "Warmer") + "></span>" + slider("kelvin") +
        '<span class="st-desc"' + t("덜 따뜻하게", "Less warm") + '></span><span class="st-t12" style="width:46px;text-align:right;font-weight:650;color:var(--subtle)">' + out("kelvin") + "</span></div>" : ""));
    // 화면 잠금 및 끄기
    h += panel('<div style="display:flex;flex-direction:column;gap:4px">' + title("화면 잠금 및 끄기", "Screen lock and off") +
        desc("입력이 없으면 화면을 잠그거나 끕니다. 그 10초 전부터 화면이 어두워지며, 마우스를 움직이면 취소됩니다.", "With no input the screen locks or turns off. It dims 10 seconds before; moving the mouse cancels it.") + "</div>" +
      [["idleLock", "자동 잠금", "Auto lock"], ["idleOff", "화면 끄기", "Screen off"]].map(function (r) {
        return '<div style="height:40px;display:flex;align-items:center"><span class="st-t12" style="width:100px"' + t(r[1], r[2]) + "></span>" + slider(r[0]) +
          '<span class="st-t12" style="width:64px;text-align:right;font-weight:650">' + out(r[0]) + "</span></div>";
      }).join("") +
      '<div class="st-dotline"><i></i><span' + t("잠긴 화면은 1분 뒤에 꺼집니다. 절전 전에는 항상 잠급니다.", "A locked screen turns off after a minute. It always locks before sleep.") + "></span></div>", "p21", 12);
    return h;
  }
  function trialText() {
    var tr = S.trial; if (!tr) return "";
    return tr.kind === "res" ? T("이 해상도을 유지할까요? " + tr.sec + "초 뒤 되돌립니다.", "Keep this resolution? It goes back in " + tr.sec + " s.")
                             : T("이 주사율을 유지할까요? " + tr.sec + "초 뒤 되돌립니다.", "Keep this refresh rate? It goes back in " + tr.sec + " s.");
  }
  var trialTimer = null;
  function startTrial(kind, v) {
    var key = kind === "res" ? "res" : "rate";
    if (S.trial) endTrial(false);
    S.trial = { kind: kind, before: S[key], sec: 15 };
    S[key] = v;
    trialTimer = setInterval(function () {
      if (!S.trial) return;
      S.trial.sec -= 1;
      if (S.trial.sec <= 0) { endTrial(false); if (live && S.section === "display") drawPage(); return; }
      if (live) live.root.querySelectorAll('[data-out="trial"]').forEach(function (e) { e.textContent = trialText(); });
    }, 1000);
  }
  function endTrial(keep) {
    clearInterval(trialTimer); trialTimer = null;
    if (S.trial && !keep) S[S.trial.kind === "res" ? "res" : "rate"] = S.trial.before;
    S.trial = null;
  }
  // 단색: 채도 · 밝기 판, 색상 띠, 견본과 코드 (components/ColorPicker.qml)
  function hsv(hex) {
    var r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, h = 0;
    if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [((h * 60) + 360) % 360 / 360, mx ? d / mx : 0, mx];
  }
  function hex(h, s, v) {
    var i = Math.floor(h * 6), f = h * 6 - i, p = v * (1 - s), q = v * (1 - f * s), u = v * (1 - (1 - f) * s), m = [[v, u, p], [q, v, p], [p, v, u], [p, q, v], [u, p, v], [v, p, q]][i % 6];
    return "#" + m.map(function (x) { return ("0" + Math.round(x * 255).toString(16)).slice(-2); }).join("");
  }
  function pickerHTML() {
    var c = hsv(S.wallColor);
    return '<div class="st-picker"><div><div class="st-sv" data-pick="sv" style="background:' + hex(c[0], 1, 1) + '"><i style="left:' + c[1] * 100 + "%;top:" + (1 - c[2]) * 100 + "%;background:" + S.wallColor + '"></i></div>' +
      '<div class="st-hue" data-pick="hue"><i style="left:' + c[0] * 100 + "%;background:" + hex(c[0], 1, 1) + '"></i></div></div>' +
      '<div>' + sq("st-swatch", 14, ' style="--c:' + S.wallColor + '"').replace('data-fill="#fff" data-stroke="#fff"', 'data-fill="' + S.wallColor + '" data-stroke="rgba(130,143,169,.12)"') +
      sq("st-code", 10, "", '<input value="' + S.wallColor + '" spellcheck="false" maxlength="7">') + "</div></div>";
  }
  function applyWall() {
    var wall = document.getElementById("wall");
    if (!wall) return;
    wall.style.background = ""; wall.style.filter = "";
    if (S.wallMode === "color") wall.style.background = S.wallColor;
    else if (S.wallMode === "image" && S.photo) {
      wall.style.background = "#1b2234 url(" + S.photo + ") center / " + (S.fit === "fill" ? "cover" : S.fit === "fit" ? "contain" : "auto") + " no-repeat";
      if (S.tone && theme === "midnight") wall.style.filter = "brightness(.62)";
      else if (S.tone && theme === "sand") wall.style.filter = "sepia(.18)";
    }
  }
  themeSubs.push(applyWall);
  function paintSky() {
    if (!live) return;
    var sky = live.root.querySelector(".st-sky");
    if (!sky) return;
    var tt = S.preview, rise = S.sun.sunrise, noon = S.sun.solarNoon, down = S.sun.sunset, day = tt >= rise && tt < down;
    var p = day ? (tt <= noon ? (tt - rise) / Math.max(1, noon - rise) * 0.5 : 0.5 + (tt - noon) / Math.max(1, down - noon) * 0.5)
                : ((tt >= down ? tt - down : 1440 - down + tt) / Math.max(1, 1440 - down + rise));
    var along = Math.max(0, Math.min(1, p)), h = sky.offsetHeight || 175;
    sky.classList.toggle("night", !day);
    sky.style.background = day ? "linear-gradient(#89b8dc 0%, #d7e9f4 75%, #f4e5dc 100%)" : "linear-gradient(#172644 0%, #405171 82%, #7585a0 100%)";
    var orb = sky.querySelector(".orb");
    orb.style.left = "calc(" + (8 + along * 84).toFixed(3) + "% - 14.5px)";
    orb.style.top = (h * (0.74 - 0.50 * Math.sin(along * Math.PI)) - 14.5) + "px";
    orb.style.background = day ? "#fff1c5" : "#e8efff";
    sky.querySelector(".clouds").style.opacity = day ? 0.72 : 0.28;
  }
  function paintWarm() {
    if (!live) return;
    var el = live.root.querySelector(".st-warm > svg.shape path"), tt = (S.kelvin - 3000) / 2500;
    if (el) el.style.fill = "rgb(255," + Math.round(180 + 64 * tt) + "," + Math.round(107 + 127 * tt) + ")";
  }

  // ── 개인 설정 ──
  var WIDGETS = [["quick", "빠른 제어", "Quick controls"], ["calendar", "달력", "Calendar"], ["notices", "알림", "Notifications"], ["tasks", "작업 관리자", "Task manager"],
    ["clipboard", "클립보드 기록", "Clipboard history"], ["media", "미디어", "Media"], ["mediaLarge", "미디어 (크게)", "Media (large)"], ["weather", "날씨", "Weather"]];
  function pPersonal() {
    var h = "";
    h += panel(title("가상 데스크톱", "Virtual desktops") +
      '<div class="st-desc"' + t("창을 여러 화면에 나눠 놓고 번갈아 쓸 수 있습니다. 상단바의 기기 아이콘이나 Ctrl + Alt + ← / → 로 옮겨 갑니다.",
        "Spread windows over several screens and switch between them, with the device icon on the top bar or Ctrl + Alt + ← / →.") + "></div>" +
      '<div class="st-t12" style="padding-top:4px"' + t("데스크톱을 고르는 화면의 모양", "How the desktop picker looks") + "></div>" +
      '<div class="st-choices">' + [["row", "가로 카드", "Row of cards"], ["stack", "플립", "Flip"], ["fan", "부채꼴", "Fan"]].map(function (c) {
        return sq("st-choice" + (S.cards === c[0] ? " on" : ""), 14, ' data-act="cards:' + c[0] + '" data-kind="' + c[0] + '"',
          '<div class="stage">' + [0, 1, 2].map(function (i) { return '<div class="mini" data-i="' + i + '">' + MINI_WINDOWS[i].map(function (r) {
            return '<b style="left:' + r[0] + "%;top:" + r[1] + "%;width:" + r[2] + "%;height:" + r[3] + '%"></b>'; }).join("") + "</div>"; }).join("") +
          '</div><div class="cap"' + t(c[1], c[2]) + "></div>");
      }).join("") + "</div>", "", 10);
    h += panel(title("바탕화면 위젯", "Desktop widgets") +
      desc("Tint Control의 카드를 바탕화면에 꺼내 둡니다. 카드를 끌어 원하는 자리로 옮깁니다.", "Puts Tint Control cards on the desktop. Drag a card to move it.") +
      '<div style="padding-top:6px">' + WIDGETS.map(function (w) { return line(w[1], w[2], null, sw("widget:" + w[0], S.widgets[w[0]]), "h36"); }).join("") + "</div>", "p17", 4);
    var bar = title("상단바", "Top bar") +
      '<div class="st-between" style="height:42px"><span class="st-t12"' + t("바 위치", "Bar position") + '></span><div class="st-btns">' +
        btn("위", "Top", { w: 72, h: 30, r: 10, primary: S.barSide === "top", act: "barside:top" }) + btn("왼쪽", "Left", { w: 72, h: 30, r: 10, primary: S.barSide === "left", act: "barside:left" }) + "</div></div>" +
      (S.barSide === "left" ? line("오른쪽 위젯 열", "Widget column on the right", null, sw("sideColumn", S.sideColumn), "h36") : "") +
      '<div class="st-between" style="height:36px;cursor:pointer" data-act="baropen"><span class="st-t12"' + t("상태 아이콘", "Status icons") + "></span>" + fold(S.barOpen, "baropen") + "</div>";
    if (S.barOpen) bar += [["network", "네트워크", "Network"], ["sound", "소리", "Sound"], ["battery", "배터리", "Battery"], ["ime", "한/영", "Korean / English"]].map(function (r) {
      return '<div class="st-line h36" style="padding-left:12px"><div class="lt"><b' + t(r[1], r[2]) + '></b></div><div class="hold">' + sw("baricon:" + r[0], S.barIcons[r[0]]) + "</div></div>";
    }).join("");
    h += panel(bar, "", 4);
    return h;
  }
  // 미리보기 카드 안의 창 (데스크톱 1 · 2 · 3): [x, y, 폭, 높이] %
  var MINI_WINDOWS = [[[16, 22, 46, 56]], [[8, 18, 40, 50], [52, 34, 40, 52]], []];

  // ── 소리 및 알림 ──
  var APP_LABEL = { fcitx5: ["한글 입력기 (Fcitx)", "Korean input (Fcitx)"], NetworkManager: ["네트워크 (NetworkManager)", "Network (NetworkManager)"], TintOS: ["TintOS", "TintOS"], Firefox: ["Firefox", "Firefox"] };
  function pSound() {
    var h = "";
    h += panel(title("시스템 볼륨", "System volume") +
      '<div style="display:flex;align-items:center;gap:12px"><img src="' + plain("speaker") + '" alt="" style="width:22px;height:22px">' + slider("volume") +
        '<span class="st-t12" style="width:62px">' + out("volume") + "</span></div>" +
      line("출력 장치", "Output device", null, select("sink", 240)) +
      '<div class="st-line h44"><div class="lt"><b' + t("시스템 소리", "System sounds") + "></b><span" + t("알림·경고·스크린샷·로그인 때 소리를 냅니다", "Plays a sound for notifications, warnings, screenshots and sign-in") + '></span></div><div class="hold">' + sw("systemSounds", S.systemSounds) + "</div></div>", "", 10);
    h += box("마이크", "Microphone",
      line("입력 장치", "Input device", null, select("source", 240)) +
      line("입력 크기", "Input level", { 0: S.sourceVol + "%", out: "sourceVol" }, slider("sourceVol", 200)));
    var q = S.noticeQuery.trim().toLowerCase();
    var apps = Object.keys(S.apps).filter(function (a) { var l = APP_LABEL[a] || [a, a]; return !q || (a + " " + l[0] + " " + l[1]).toLowerCase().indexOf(q) >= 0; });
    var n = '<div class="st-between" style="height:30px">' + title("알림", "Notifications") +
        sq("st-find w170", 10, "", '<img src="' + ic("search") + '" alt=""><input data-input="noticeQuery" value="' + esc(S.noticeQuery) + '" placeholder="' + esc(T("앱 검색", "Search apps")) + '">') + "</div>" +
      line("집중 모드", "Focus mode", null, sw("focus", quickOn("focus")), "h36") +
      line("긴급 알림은 집중 모드에서도 표시", "Show urgent notifications in focus mode", null, sw("urgent", S.urgent), "h36");
    n += apps.map(function (a) {
      var st = S.apps[a], on = !st.muted, l = APP_LABEL[a] || [a, a];
      var row = '<div class="st-line h36"><div class="lt" style="cursor:pointer" data-act="appopen:' + a + '"><b' + t(l[0], l[1]) + '></b></div><div class="hold" style="gap:20px">' +
        fold(!!st.open, "appopen:" + a) + sw("app:" + a, on) + "</div></div>";
      if (st.open) row += [["banner", "화면에 카드 표시", "Show a card on screen", "끄면 Tint Control의 목록에만 쌓입니다", "When off, they only collect in Tint Control"],
                            ["priority", "집중 모드에서도 표시", "Show in focus mode too", "집중 모드일 때도 카드로 알립니다", "Shows a card even in focus mode"]].map(function (o) {
        var v = o[0] === "banner" ? st.banner !== false : !!st.priority;
        return '<div class="st-line h44" style="padding-left:16px;opacity:' + (on ? 1 : 0.45) + '"><div class="lt"><b' + t(o[1], o[2]) + "></b><span" + t(o[3], o[4]) + '></span></div><div class="hold">' +
          sw("appopt:" + a + ":" + o[0], v, on ? "" : " off-dim") + "</div></div>";
      }).join("");
      return row;
    }).join("");
    h += panel(n, "", 4);
    return h;
  }

  // ── 네트워크 및 연결 ──
  function radioCard(key, ko, en, dko, den, icon, on, open) {
    return sq("st-radio", 16, ' style="padding:16px"', '<img src="' + plain(icon) + '" alt=""><div class="col"><div class="st-bt"' + t(ko, en) + "></div>" + desc(dko, den) + "</div>" + sw(key, on) +
      (on ? fold(open, key + "open") : "")).replace('class="st-radio sq"', 'class="st-radio st-box sq"');
  }
  function pNetwork() {
    var h = "", wifi = quickOn("wifi"), bt = quickOn("bluetooth");
    h += radioCard("wifi", "Wi-Fi", "Wi-Fi", "무선 네트워크를 켜거나 끕니다", "Turns wireless networking on or off", "wifi", wifi, S.wifiOpen);
    if (S.wifiOpen && wifi) h += box("Wi-Fi 네트워크", "Wi-Fi networks", S.networks.map(function (n) {
      var asking = S.wifiAsking === n.ssid, status = S.wifiBusy === n.ssid ? ["연결하는 중", "Connecting"] : n.active ? ["연결됨", "Connected"] : n.secure ? ["암호 필요", "Password needed"] : ["", ""];
      return '<div><div class="st-wifi"><img src="' + ic("wifi") + '" alt="" style="opacity:' + (0.4 + 0.6 * Math.min(1, n.signal / 70)).toFixed(2) + '"><b class="' + (n.active ? "on" : "") + '">' + esc(n.ssid) + "</b>" +
        '<div class="st-btns" style="gap:8px;align-items:center"><span class="st-state"' + t(status[0], status[1]) + "></span>" +
        (n.known && !n.active ? btn("지우기", "Forget", { w: 60, h: 30, r: 10, subtle: true, act: "forget:" + n.ssid }) : "") +
        (!n.active ? btn("연결", "Connect", { w: 60, h: 30, r: 10, act: "connect:" + n.ssid }) : "") + "</div></div>" +
        (asking ? '<div class="st-pass"><div class="st-field">' + sq(S.wifiError ? "err" : "", 10, "", '<input type="password" data-input="wifiPass" placeholder="' + esc(T("네트워크 암호", "Network password")) + '">') +
          (S.wifiError ? "<span>" + esc(S.wifiError) + "</span>" : "") + "</div>" +
          btn("연결", "Connect", { w: 64, h: 43, primary: true, act: "pass:" + n.ssid }) + btn("취소", "Cancel", { w: 64, h: 43, act: "passcancel" }) + "</div>" : "") + "</div>";
    }).join(""));
    h += radioCard("bluetooth", "블루투스", "Bluetooth", "블루투스를 켜거나 끕니다", "Turns Bluetooth on or off", "bluetooth", bt, S.btOpen);
    if (S.btOpen && bt) h += box("블루투스 기기", "Bluetooth devices", S.devices.map(function (d, i) {
      var busy = S.btBusy === String(i);
      var note = busy ? null : d.connected ? ["연결됨", "Connected"] : d.fresh ? ["새 기기", "New device"] : null;
      return line(d.name, d.en, note, btn(busy ? "연결 중…" : d.connected ? "끊기" : "연결", busy ? "Connecting…" : d.connected ? "Disconnect" : "Connect",
        { w: busy || (d.connected && Lang.get() === "en") ? 84 : 60, h: 30, r: 10, act: "bt:" + i, off: S.btBusy !== "" && !busy }));
    }).join(""), btn(S.btScanning ? "검색 중…" : "기기 검색", S.btScanning ? "Searching…" : "Find devices", { w: 120, h: 32, r: 10, act: "scan", off: S.btScanning }));
    var info = '<div class="st-between" style="height:26px;cursor:pointer" data-act="netopen">' + title("연결 정보", "Connection details") + fold(S.netOpen, "netopen") + "</div>";
    if (S.netOpen) info += [["연결", "Connection", wifi ? "Wi-Fi (wlan0) · Home-5G" : T("유선 (enp3s0)", "Wired (enp3s0)")], ["IP 주소", "IP address", "192.168.0.24"],
      ["게이트웨이", "Gateway", "192.168.0.1"], ["DNS", "DNS", "192.168.0.1"], ["MAC 주소", "MAC address", "02:4F:1A:3C:7E:91"]].map(function (r) {
      return sq("st-cell h36", 10, "", '<span class="k" style="width:116px"' + t(r[0], r[1]) + '></span><span class="v">' + esc(r[2]) + "</span>");
    }).join("");
    h += panel(info, "", 6);
    return h;
  }

  // ── 언어 및 시간 ──
  function pLanguage() {
    return box("언어", "Language",
        line("표시 언어", "Display language", ["한국어", "English"]) +
        line("앱 언어", "App language", ["Firefox 같은 Linux 앱의 메뉴 언어 · 다음 로그인부터", "Menu language of Linux apps such as Firefox · from the next sign-in"], select("appLang", 160)) +
        line("한글 자판", "Korean keyboard", null, select("hangul", 160)) +
        line("키보드 배열", "Keyboard layout", ["자판 글자가 찍힌 모양", "The letters printed on the keys"], select("layout", 160)) +
        line("한/영 전환 키", "Korean / English key", ["한/영 키가 없는 키보드에서는 오른쪽 Alt 키", "Right Alt on keyboards without a Han/Eng key"], keycap("한/영"))) +
      box("날짜와 시간", "Date and time",
        line("시간 자동 맞춤", "Set time automatically", null, sw("ntp", S.ntp)) +
        line("24시간 표시", "24-hour clock", null, sw("hour24", S.hour24)) +
        line("시간대", "Time zone", null, select("zone", 220)));
  }

  // ── 앱 및 저장 공간 ──
  var DRIVES = [
    { ko: "로컬", en: "Local", total: 256e9, used: 91e9, free: 165e9, items: [["firefox", "firefox", 268e6], ["linux-firmware", "linux-firmware", 251e6], ["qt6-base", "qt6-base", 92e6], ["mesa", "mesa", 74e6], ["noto-fonts-cjk", "noto-fonts-cjk", 68e6]] },
    { ko: "USB 메모리", en: "USB drive", total: 32e9, used: 12.4e9, free: 19.6e9, items: [["사진", "Photos", 6.1e9], ["동영상", "Videos", 4.2e9], ["문서", "Documents", 1.3e9], ["음악", "Music", 0.8e9]] },
  ];
  var PACKAGES = [
    ["firefox", "Firefox", "133.0.3-1", "웹 브라우저", "Web browser", true], ["chromium", "Chromium", "131.0.6778.139-1", "웹 브라우저", "Web browser"],
    ["thunderbird", "Thunderbird", "128.5.2-1", "메일", "Mail"], ["libreoffice-fresh", "LibreOffice", "24.8.3-4", "오피스 (문서 · 표 · 발표)", "Office (documents, sheets, slides)"],
    ["vlc", "VLC", "3.0.21-6", "동영상 · 음악 플레이어", "Video and music player"], ["gimp", "GIMP", "2.10.38-3", "사진 편집", "Photo editing"],
    ["inkscape", "Inkscape", "1.4-5", "벡터 그림", "Vector drawing"], ["krita", "Krita", "5.2.6-3", "그림 그리기", "Painting"], ["blender", "Blender", "4.3.1-1", "3D 제작", "3D creation"],
    ["obs-studio", "OBS Studio", "30.2.3-3", "방송 · 화면 녹화", "Streaming and screen recording"], ["kdenlive", "Kdenlive", "24.12.0-1", "동영상 편집", "Video editing"],
    ["audacity", "Audacity", "3.7.0-1", "소리 편집", "Audio editing"], ["discord", "Discord", "0.0.76-1", "음성 · 채팅", "Voice and chat"],
    ["telegram-desktop", "Telegram", "5.9.0-1", "메신저", "Messenger"], ["steam", "Steam", "1.0.0.81-2", "게임", "Games"], ["code", "Code - OSS", "1.95.3-1", "코드 편집기", "Code editor"],
    ["qbittorrent", "qBittorrent", "5.0.2-1", "토렌트", "Torrents"], ["okular", "Okular", "24.12.0-1", "PDF · 문서 보기", "PDF and document viewer"],
  ];
  var installed = { firefox: true };
  var BUILTIN = [["files", "파일 관리자", "Files", "folder", ""], ["notes", "메모", "Notes", "note", "-purple"], ["gallery", "갤러리", "Gallery", "image", "-teal"],
    ["settings", "설정", "Settings", "settings", "-grey"], ["calculator", "계산기", "Calculator", "calculator", "-orange"], ["devices", "장치 관리자", "Device manager", "drive", "-grey"],
    ["bench", "TempleBench", "TempleBench", "clock", "-grey"], ["terminal", "터미널", "Terminal", "terminal", "-grey"]];
  var LINUX = [["firefox", "Firefox", "웹 브라우저", "Web browser"], ["mpv", "mpv", "동영상 플레이어", "Video player"]];
  function pApps() {
    var h = "", d = DRIVES[S.storageAt], part = d.used / d.total;
    h += panel('<div style="display:flex;align-items:center;gap:14px">' + title("저장 공간", "Storage") + '<div class="st-btns">' +
        DRIVES.map(function (x, i) { return btn(x.ko, x.en, { w: i ? 96 : 64, h: 30, r: 10, primary: S.storageAt === i, act: "drive:" + i }); }).join("") + "</div></div>" +
      '<div style="display:flex;gap:14px">' +
        sq("st-tank", 14, "", '<canvas></canvas><div class="used"><b>' + size(d.used) + "</b><span>/ " + size(d.total) + '</span></div><div class="left"' +
          t(size(d.free) + " 남음", size(d.free) + " free") + "></div>") +
        sq("st-usage", 14, "", '<div class="st-bar"><i style="width:' + Math.max(1, part * 100).toFixed(1) + '%"></i></div><div class="st-desc"' +
          t(Math.round(part * 100) + "% 사용 중", Math.round(part * 100) + "% used") + "></div>" +
          d.items.map(function (it) { return '<div class="st-item"><span' + t(it[0], it[1]) + "></span><span>" + size(it[2]) + "</span></div>"; }).join("")) +
      "</div>", "", 12);
    h += '<div style="height:34px;display:flex"><div class="st-seg">' + [["install", "설치", "Install"], ["remove", "제거", "Remove"]].map(function (s) {
      return '<div class="' + (S.appSide === s[0] ? "on" : "") + '" data-act="side:' + s[0] + '"' + t(s[1], s[2]) + "></div>";
    }).join("") + "</div></div>";
    if (S.appSide === "install") {
      var q = S.packageQuery.trim().toLowerCase();
      var list = PACKAGES.filter(function (p) { return !q || (p[0] + " " + p[1] + " " + p[3] + " " + p[4]).toLowerCase().indexOf(q) >= 0; });
      h += panel('<div class="st-between" style="height:32px"><span class="st-bt"' + t("설치할 수 있는 앱  " + list.length + "개", "Apps to install  " + list.length) + "></span>" +
          sq("st-find", 10, "", '<img src="' + ic("search") + '" alt=""><input data-input="packageQuery" value="' + esc(S.packageQuery) + '" placeholder="' + esc(T("앱 검색", "Search apps")) + '">') + "</div>" +
        (list.length ? "" : desc("찾는 앱이 없습니다.", "No apps found.")) +
        list.map(function (p) {
          return sq("st-pkg", 12, "", '<img src="' + ic("download") + '" alt=""><div class="txt"><div><b>' + esc(p[1]) + "</b><em>" +
            esc((p[1].toLowerCase() !== p[0] ? p[0] + "  " : "") + p[2]) + "</em></div><span" + t(p[3], p[4]) + "></span></div>" +
            (installed[p[0]] ? '<span class="done"' + t("설치됨", "Installed") + "></span>" : btn("설치", "Install", { w: 56, h: 30, r: 10, primary: true, act: "install:" + p[0] })));
        }).join(""), "", 6);
    } else {
      var aq = S.appQuery.trim().toLowerCase();
      var apps = BUILTIN.map(function (a) { return { key: a[0], ko: a[1], en: a[2], icon: base + "icons/" + a[3] + (dark() ? "-white" : a[4]) + ".svg", sko: "TintOS 기본 앱", sen: "TintOS app" }; })
        .concat(LINUX.filter(function (l) { return !S.removed[l[0]]; }).map(function (l) { return { key: l[0], ko: l[1], en: l[1], icon: ic("grid"), sko: l[2], sen: l[3], linux: true }; }))
        .filter(function (a) { return !aq || (a.ko + " " + a.en + " " + a.sko + " " + a.sen).toLowerCase().indexOf(aq) >= 0; });
      h += panel('<div class="st-between" style="height:32px"><span class="st-bt"' + t("설치된 앱  " + apps.length + "개", "Installed apps  " + apps.length) + "></span>" +
          sq("st-find", 10, "", '<img src="' + ic("search") + '" alt=""><input data-input="appQuery" value="' + esc(S.appQuery) + '" placeholder="' + esc(T("앱 검색", "Search apps")) + '">') + "</div>" +
        apps.map(function (a) {
          return sq("st-pkg", 12, "", '<img class="app" src="' + a.icon + '" alt=""><div class="txt"><b' + t(a.ko, a.en) + "></b><span" + t(a.sko, a.sen) + '></span></div><div class="st-btns">' +
            (a.linux ? btn("제거", "Remove", { w: 56, h: 30, r: 10, subtle: true, act: "remove:" + a.key }) : "") + btn("열기", "Open", { w: 56, h: 30, r: 10, act: "open:" + a.key }) + "</div>");
        }).join("") + (apps.length ? "" : desc("찾는 앱이 없습니다.", "No apps found.")), "", 6);
    }
    h += box("기본 앱", "Default apps",
      line("웹 브라우저", "Web browser", null, select("browser", 220)) + line("사진", "Photos", null, select("photoApp", 220)) + line("텍스트", "Text", null, select("textApp", 220)));
    h += box("앱 권한", "App permissions",
      line("Firefox — 카메라", "Firefox — Camera", null, select("cam", 140)) + line("Firefox — 마이크", "Firefox — Microphone", null, select("mic", 140)) +
      line("OBS Studio — 화면 공유", "OBS Studio — Screen sharing", null, select("screen", 140)));
    return h;
  }

  // ── 입력장치 및 접근성 ──
  var KEY_ACTIONS = [["launcher", "앱 메뉴", "App menu", "Ctrl+K"], ["notes", "메모", "Notes", "Ctrl+Alt+N"], ["import", "파일 가져오기", "Import files", "Ctrl+O"],
    ["show_desktop", "바탕화면 보기", "Show desktop", "Super+D"], ["control", "Tint Control", "Tint Control", "Super+`"], ["clipboard", "클립보드 기록", "Clipboard history", "Super+V"],
    ["overview", "모든 창 보기", "All windows", "Super+W"], ["screenshot", "스크린샷", "Screenshot", "Print"], ["close_window", "창 닫기", "Close window", "Alt+F4"]];
  var FIXED_KEYS = [["F1", "설정", "Settings"], ["Alt+Tab", "창 전환", "Switch windows"], ["Esc", "열린 패널 닫기", "Close the open panel"], ["Super+←/→/↑/↓", "창 배치", "Snap window"],
    ["Super+=/-", "화면 확대", "Zoom"], ["Ctrl+Alt+←/→", "가상 데스크톱 옮기기", "Move between desktops"], ["Ctrl+Alt+P", "성능 표시", "Performance overlay"], ["Ctrl+Alt+Backspace", "세션 끝내기", "End the session"]];
  var FIXED_OWNER = { "Super+L": ["화면 잠금", "Lock the screen"], "F1": ["설정", "Settings"], "Alt+Tab": ["창 전환", "Switch windows"], "Escape": ["열린 패널 닫기", "Close the open panel"],
    "Ctrl+Alt+P": ["성능 표시", "Performance overlay"], "Ctrl+Alt+Backspace": ["세션 끝내기", "End the session"] };
  function keysFor(k) { if (S.keys[k]) return S.keys[k]; return KEY_ACTIONS.filter(function (a) { return a[0] === k; })[0][3]; }
  function pInput() {
    var keyRows = "";
    if (S.keysOpen) {
      keyRows = KEY_ACTIONS.map(function (a) {
        var waiting = S.keyWaiting === a[0], wrong = S.keyErrorAt === a[0];
        return '<div style="display:flex;flex-direction:column;gap:2px;padding-bottom:5px">' +
          sq("st-cell h36" + (waiting ? " wait" : wrong ? " wrong" : ""), 10, ' data-act="key:' + a[0] + '" style="cursor:pointer"', "<span" + t(a[1], a[2]) + '></span><div class="st-keys">' +
            (waiting ? '<span style="color:var(--muted)"' + t("새 키를 누릅니다 · Esc 취소", "Press the new keys · Esc to cancel") + "></span>" : keysFor(a[0]).split("+").map(function (k) { return keycap(k, true); }).join("")) + "</div>") +
          (wrong ? '<div class="st-err">' + esc(S.keyError) + "</div>" : "") + "</div>";
      }).join("") + FIXED_KEYS.map(function (f) {
        return '<div style="padding-bottom:2px">' + sq("st-cell h36 dim", 10, "", "<span" + t(f[1], f[2]) + '></span><div class="st-keys">' + f[0].split("+").map(function (k) { return keycap(k, true); }).join("") + "</div>") + "</div>";
      }).join("") + '<div style="height:4px"></div>';
    }
    return box("마우스", "Mouse",
        line("속도", "Speed", null, slider("mouseSpeed", 220)) + line("가속", "Acceleration", null, sw("accel", S.accel)) +
        line("왼손잡이(버튼 바꾸기)", "Left-handed (swap buttons)", null, sw("leftHanded", S.leftHanded))) +
      box("키보드", "Keyboard",
        line("키 반복 속도", "Key repeat rate", null, slider("repeat", 220)) +
        line("단축키", "Shortcuts", ["줄을 누르고 새 키를 누르면 바뀝니다. 흐린 줄은 바꿀 수 없는 키입니다.", "Click a row, then press the new keys. Faded rows can't be changed."], fold(S.keysOpen, "keysopen")) + keyRows) +
      box("터치패드", "Touchpad",
        line("탭하여 누르기", "Tap to click", null, sw("touchTap", S.touchTap)) + line("자연스러운 스크롤", "Natural scrolling", null, sw("natural", S.natural)) +
        line("세 손가락 위로 쓸기", "Three-finger swipe up", ["모든 창 보기", "All windows"]) + line("세 손가락 아래로 쓸기", "Three-finger swipe down", ["바탕 화면 보기", "Show desktop"]) +
        line("세 손가락 옆으로 쓸기", "Three-finger swipe sideways", ["작업 공간 이동", "Switch workspace"])) +
      box("접근성", "Accessibility",
        line("움직임 줄이기", "Reduce motion", null, sw("reduced", S.reduced)) +
        line("글자 크기", "Text size", { 0: S.textPercent + "%", out: "textPercent" }, slider("textPercent", 220)) +
        line("대비 높이기", "Increase contrast", null, sw("contrast", S.contrast)) +
        line("커서 크기", "Cursor size", null, select("cursor", 140)) +
        line("화면 확대", "Zoom", ["Super + = 키로 더, Super + - 키로 덜, Super + Esc 키로 끕니다", "Super + = for more, Super + - for less, Super + Esc to turn off"], select("zoom", 140)) +
        line("색 보정", "Colour filters", ["색을 구별하기 어려울 때 화면 전체의 색을 바꿉니다", "Shifts the colours of the whole screen when they are hard to tell apart"], select("colorFilter", 160)) +
        line("화면 읽기", "Screen reader", ["화면의 글자를 소리로 읽어 줍니다 (Orca)", "Reads the text on screen aloud (Orca)"], sw("reader", S.reader)));
  }

  // ── 시스템 및 정보 (+ 도움말) ──
  var HELP = [
    ["한국어 입력", "Korean input", "오른쪽 Alt(한/영 키)로 한글과 영문을 바꿉니다. 입력기는 처음부터 들어 있습니다.", "Right Alt (the Han/Eng key) switches between Korean and English. The input method is part of the system.",
      [["오른쪽 Alt", "한글 / 영문 전환", "Switch Korean / English"]]],
    ["앱 설치와 삭제 (Arch Linux)", "Installing and removing apps (Arch Linux)", "TintOS는 Arch Linux 위에서 돕니다. 앱은 터미널에서 pacman으로 설치합니다.", "TintOS runs on Arch Linux. Apps are installed with pacman in a terminal.",
      [["pacman -Ss 단어", "앱 찾기", "Search for an app"], ["sudo pacman -S 이름", "설치", "Install"], ["sudo pacman -Rns 이름", "삭제", "Remove"]]],
    ["업데이트", "Updates", "설정 › 업데이트의 버튼이나 아래 명령으로 시스템 전체를 최신으로 바꿉니다.", "Settings › Updates, or the command below, brings the whole system up to date.",
      [["sudo pacman -Syu", "시스템 업데이트", "Update the system"]]],
    ["문제가 생기면", "When something goes wrong", "점검 명령이 최근 세션을 읽고 항목마다 정상·확인을 알려 줍니다. 화면이 멈추면 세션을 끝낼 수 있습니다(저장하지 않은 작업은 사라집니다).",
      "The check reads the last session and marks each item OK or to check. If the screen hangs you can end the session (unsaved work is lost).",
      [["tint-check", "세션 점검", "Check the session"], ["Ctrl + Alt + Backspace", "세션 끝내기", "End the session"]]],
  ];
  function pSystem() {
    var en = (S.helpLang || Lang.get()) === "en";
    var h = '<div class="st-page">' +
      sq("st-box p20", 16, "", '<div class="st-bc" style="gap:8px"><div class="st-brand"><b>Tint</b><span>OS</span></div><div class="st-t12"' +
        t("1.3 Alpha · 빌드 323 · 디자인 1.1.26.3", "1.3 Alpha · Build 323 · Design 1.1.26.3") + "></div></div>") +
      '<div class="st-sub"' + t("시스템 정보", "System information") + "></div>" +
      [["빌드", "Build", "323 · 34bbfd4 · 2026-12-03 20:58"], ["운영체제", "Operating system", "Arch Linux"], ["커널", "Kernel", "linux 6.17.9-arch1-1"],
       ["아키텍처", "Architecture", "x86_64"], ["호스트", "Host", "tintos-pc"]].map(function (r) {
        return sq("st-cell h43", 10, "", '<span class="k"' + t(r[0], r[1]) + '></span><span class="v">' + esc(r[2]) + "</span>");
      }).join("") +
      '<div class="st-sub pad"' + t("라이선스", "Licences") + "></div>" +
      [["프로그램", "Program", "MIT 라이선스 · © 2026 NOH", "MIT License · © 2026 NOH", true], ["디자인·아이콘", "Design and icons", "CC BY 4.0 · © 2026 NOH", "CC BY 4.0 · © 2026 NOH", true],
       ["글꼴", "Fonts", "Space Grotesk, IBM Plex Sans KR · SIL Open Font License 1.1", "Space Grotesk, IBM Plex Sans KR · SIL Open Font License 1.1", true],
       ["포함된 프로그램", "Included programs", "Linux, Firefox 등 · 각 프로그램의 라이선스", "Linux, Firefox and more · each under its own licence", false]].map(function (r) {
        return sq("st-cell h43 st-lic", 10, "", '<span class="k"' + t(r[0], r[1]) + '></span><span class="v"' + t(r[2], r[3]) + "></span>" +
          btn(r[4] ? "전문 보기" : "폴더 열기", r[4] ? "Read" : "Open folder", { w: 84, h: 31, r: 9, subtle: true }));
      }).join("") + "</div>";
    h += '<div class="st-page"><div class="st-sub pad"' + t("도움말", "Help") + '></div><div class="st-btns">' +
      btn("한국어", "한국어", { w: 78, primary: !en, act: "help:ko" }) + btn("English", "English", { w: 78, primary: en, act: "help:en" }) + "</div>" +
      HELP.map(function (tp, i) {
        var open = !!S.helpOpen[i];
        return panel('<div class="st-between" style="height:24px;cursor:pointer" data-act="topic:' + i + '"><span class="st-bt">' + esc(en ? tp[1] : tp[0]) + "</span>" + fold(open, "topic:" + i) + "</div>" +
          (open ? '<div class="st-desc" style="line-height:1.5">' + esc(en ? tp[3] : tp[2]) + "</div>" + tp[4].map(function (r) {
            return sq("st-cell h36 st-help-row", 10, "", '<span class="v">' + esc(r[0]) + '</span><span class="d">' + esc(en ? r[2] : r[1]) + "</span>");
          }).join("") : ""), "p21", 8);
      }).join("") +
      sq("st-box", 16, ' style="height:72px;padding:0 20px 0 21px;display:flex;align-items:center;justify-content:space-between"',
        '<div style="display:flex;flex-direction:column;gap:3px"><span class="st-bt">' + (en ? "More about Arch Linux" : "Arch Linux 더 알아보기") + '</span><span class="st-desc">wiki.archlinux.org</span></div>' +
        btn(en ? "Open Arch Wiki" : "Arch Wiki 열기", en ? "Open Arch Wiki" : "Arch Wiki 열기", { w: 140, act: "wiki" })) + "</div>";
    return h;
  }

  // ── 업데이트 ──
  var UPDATES = [
    { g: "security", name: "openssl", from: "3.4.0-1", to: "3.4.1-1", kind: "multiple issues", sev: "High", adv: "AVG-2841" },
    { g: "security", name: "curl", from: "8.11.0-1", to: "8.11.1-1", kind: "information disclosure", sev: "Medium", adv: "AVG-2856" },
    { g: "driver", name: "mesa", from: "1:24.2.7-1", to: "1:24.3.0-1", ko: "그래픽 드라이버", en: "Graphics drivers" },
    { g: "driver", name: "linux-firmware", from: "20241111-1", to: "20241210-1", ko: "장치 펌웨어", en: "Device firmware" },
    { g: "other", name: "firefox", from: "133.0-1", to: "133.0.3-1", ko: "웹 브라우저", en: "Web browser" },
    { g: "other", name: "qt6-base", from: "6.8.0-1", to: "6.8.1-1", ko: "화면을 그리는 Qt 라이브러리", en: "The Qt library that draws the screen" },
    { g: "other", name: "pipewire", from: "1:1.2.6-1", to: "1:1.2.7-1", ko: "소리", en: "Sound" },
    { g: "other", name: "noto-fonts-cjk", from: "20230817-1", to: "20240730-1", ko: "한중일 글꼴", en: "Chinese, Japanese and Korean fonts" },
    { g: "other", name: "python", from: "3.12.7-1", to: "3.12.8-1", ko: "파이썬", en: "Python" },
    { g: "other", name: "systemd", from: "256.8-1", to: "256.10-1", ko: "시스템 관리", en: "System manager" },
    { g: "other", name: "networkmanager", from: "1.50.0-1", to: "1.50.1-1", ko: "네트워크", en: "Network" },
    { g: "other", name: "fcitx5", from: "5.1.11-1", to: "5.1.12-1", ko: "한글 입력기", en: "Korean input method" },
  ];
  var FIXES = { "multiple issues": ["여러 보안 문제를 고칩니다", "Fixes several security flaws"], "information disclosure": ["정보가 새어 나갈 수 있는 문제를 고칩니다", "Fixes a flaw that could leak information"] };
  var SEV = { Critical: "매우 높음", High: "높음", Medium: "보통", Low: "낮음" };
  function day(d) { var p = d.split("/"); return [p[0] + "년 " + Number(p[1]) + "월 " + Number(p[2]) + "일", p[0] + "-" + p[1] + "-" + p[2]]; }
  function pUpdate() {
    var u = S.upd, a = day(u.system), b = day(u.build), list = u.pending ? UPDATES : [];
    var count = [u.pending + "개", String(u.pending)];
    var dayText = u.pending ? [a[0] + "  →  " + b[0], a[1] + "  →  " + b[1]] : [b[0], b[1]];
    var h = '<div class="st-h13"' + t("시스템 업데이트", "System update") + "></div>" +
      sq("st-box st-upd", 16, "", '<div class="st-kv"><div><span' + t("받을 업데이트", "Updates") + "></span><b" + t(count[0], count[1]) + '></b></div><div><span' + t("패키지 날짜", "Package date") + "></span><b" + t(dayText[0], dayText[1]) + "></b></div></div>" +
        btn("업데이트 시작", "Start update", { w: 150, primary: true, act: "update" }));
    if (list.length) {
      var rows = "", first = true;
      ["security", "driver", "other"].forEach(function (g) {
        var l = list.filter(function (p) { return p.g === g; });
        if (!l.length) return;
        var names = { security: ["보안 업데이트", "Security updates"], driver: ["드라이버 업데이트", "Driver updates"], other: ["그 밖의 업데이트", "Other updates"] }[g];
        rows += '<div class="st-uh' + (first ? " first" : "") + '"' + t(names[0] + " " + l.length, names[1] + " " + l.length) + "></div>";
        first = false;
        rows += l.map(function (p) {
          var sec = p.g === "security", why = sec ? FIXES[p.kind] : [p.ko, p.en];
          return '<div class="st-ui"><div class="a">' + (sec ? '<span class="badge"' + t("보안", "Security") + "></span>" : "") + "<b>" + esc(p.name) + '</b></div><span class="ver">' + esc(p.from + "  →  " + p.to) + "</span>" +
            '<span class="why' + (sec ? "" : " full") + '"' + t(why[0], why[1]) + "></span>" +
            (sec ? '<span class="adv"' + t("심각도 " + SEV[p.sev] + " · " + p.adv, "Severity " + p.sev.toLowerCase() + " · " + p.adv) + "></span>" : "") + "</div>";
        }).join("");
      });
      h += '<div class="st-h13" style="padding-top:12px"' + t("업데이트 내용", "What is in it") + "></div>" + sq("st-ulist", 16, "", '<div class="in">' + rows + "</div>");
    }
    return h;
  }

  // ── 설치 · 업데이트 창 (SettingsApp.qml installDialog; 관리자 암호 단계는 뺌) ──
  var dlgTimer = null;
  function dlgHTML() {
    var d = S.dlg; if (!d) return "";
    var titleText = d.kind === "update" ? ["시스템 업데이트", "System update"] : [d.name + " 설치", "Install " + d.name];
    var body = "";
    if (d.step === "plan") {
      var rows = d.kind === "update" ? [["받을 업데이트", "Updates", S.upd.pending + "개", String(S.upd.pending)], ["패키지 날짜", "Package date", day(S.upd.build)[0], day(S.upd.build)[1]]]
        : [["같이 설치되는 것", "Installed with it", d.extra ? d.extra + "개" : "없음", d.extra ? String(d.extra) : "None"], ["내려받는 크기", "Download size", d.down, d.down], ["설치 뒤 차지하는 공간", "Space after install", d.room, d.room]];
      body = rows.map(function (r) { return sq("st-cell h36", 10, "", "<span" + t(r[0], r[1]) + "></span><b" + t(r[2], r[3]) + "></b>"); }).join("") +
        (d.kind === "update" ? '<p class="s12"' + t("끝날 때까지 컴퓨터를 끄지 마세요. 끝나면 다시 시작하는 것이 좋습니다.", "Keep the computer on until it finishes. Restarting afterwards is best.") + "></p>" : "");
    } else if (d.step === "running") {
      body = '<div style="display:flex;flex-direction:column;gap:10px;padding-top:4px"><p data-out="stage">' + esc(stageText()) + '</p><div class="st-prog"><i style="width:' + (d.part * 100).toFixed(1) + '%"></i></div></div>';
    } else {
      body = "<p" + (d.kind === "update" ? t("업데이트했습니다. 다시 시작하면 모두 적용됩니다.", "Updated. Restart to apply everything.") : t("설치했습니다.", "Installed.")) + "></p>";
    }
    var left = d.step === "plan" ? btn(d.kind === "update" ? "업데이트" : "설치", d.kind === "update" ? "Update" : "Install", { w: 150, primary: true, act: "dlg:go" })
      : d.step === "done" && d.kind === "update" ? btn("다시 시작", "Restart", { w: 150, primary: true, act: "dlg:close" }) : "<span></span>";
    var right = d.step === "running" ? btn("취소", "Cancel", { w: 150, act: "dlg:stop", off: d.part > 0.5 })
      : btn(d.step === "done" ? (d.kind === "update" ? "나중에" : "닫기") : "취소", d.step === "done" ? (d.kind === "update" ? "Later" : "Close") : "Cancel", { w: 150, act: "dlg:close" });
    return '<div class="st-dlg">' + sq("st-dlg-card", 16, "", "<h3" + t(titleText[0], titleText[1]) + "></h3>" + body + '<div class="st-dlg-btns">' + left + right + "</div>") + "</div>";
  }
  function stageText() {
    var d = S.dlg, p = d.part;
    if (p < 0.5) return T("내려받는 중…", "Downloading…");
    if (p < 0.55) return T("확인하는 중…", "Checking…");
    if (p < 0.95) { var of = d.kind === "update" ? S.upd.pending : d.extra + 1, at = Math.max(1, Math.round((p - 0.55) / 0.4 * of));
      return d.kind === "update" ? T("업데이트하는 중… (" + at + "/" + of + ")", "Updating… (" + at + "/" + of + ")") : T("설치하는 중… (" + at + "/" + of + ")", "Installing… (" + at + "/" + of + ")"); }
    return T("마무리하는 중…", "Finishing…");
  }
  function runDlg() {
    clearInterval(dlgTimer);
    dlgTimer = setInterval(function () {
      var d = S.dlg;
      if (!d || d.step !== "running") { clearInterval(dlgTimer); return; }
      d.part = Math.min(1, d.part + (d.kind === "update" ? 0.018 : 0.03));
      if (d.part >= 1) {
        clearInterval(dlgTimer); d.step = "done";
        if (d.kind === "install") installed[d.name] = true; else S.upd.pending = 0;
        if (live) drawPage();
        return;
      }
      if (live) {
        var bar = live.root.querySelector(".st-prog i"), st = live.root.querySelector('[data-out="stage"]');
        if (bar) bar.style.width = (d.part * 100).toFixed(1) + "%";
        if (st) st.textContent = stageText();
        var stop = live.root.querySelector('.st-dlg [data-act="dlg:stop"]');
        if (stop && d.part > 0.5 && !stop.classList.contains("off")) { stop.classList.add("off"); }
      }
    }, 100);
  }

  var PAGES = { display: pDisplay, personal: pPersonal, sound: pSound, network: pNetwork, language: pLanguage, apps: pApps, input: pInput, system: pSystem, update: pUpdate };

  // ── 그리기 ──
  var live = null;
  function render() {
    return '<div class="stz"><div class="st-side"><div class="st-side-col"><div class="st-side-title"' + t("설정", "Settings") + "></div>" +
      sq("st-search", 12, "", '<img src="' + ic("search") + '" alt=""><input class="st-q" spellcheck="false">') +
      '<div style="height:2px"></div><div class="st-nav"></div></div></div>' +
      '<div class="st-main"><div class="st-col"><div class="st-head"><h1></h1></div><div class="st-page"></div></div></div><div class="st-over"></div></div>';
  }
  function drawShapes(root) {
    root.querySelectorAll(".sq[data-r]").forEach(window.Squircle.draw);
    root.querySelectorAll(".st-btn.primary > svg.sheen").forEach(sheen);
  }
  var sheenId = 0;
  function sheen(svg) {
    var el = svg.parentNode, w = el.offsetWidth, h = el.offsetHeight, id = "stsheen" + (++sheenId);
    if (!w) return;
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    svg.innerHTML = '<defs><linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="' + (w * 0.55) + '" y2="' + h + '">' +
      '<stop offset="0" stop-color="#fff" stop-opacity=".24"/><stop offset=".45" stop-color="#fff" stop-opacity=".07"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' +
      '<path d="' + window.Squircle.shapePath(w, h, +el.dataset.r, 0.5, 0.6) + '" fill="url(#' + id + ')" stroke="rgba(255,255,255,.26)" stroke-width="1"/>';
  }
  function drawNav() {
    var root = live.root, nav = root.querySelector(".st-nav"), q = S.query.trim().toLowerCase(), h = "";
    root.querySelector(".st-search img").src = ic("search");
    if (q) {
      var found = INDEX.filter(function (e) { var s = sectionOf(e[2]); return (e[0] + " " + e[1] + " " + e[3] + " " + s[1] + " " + s[2]).toLowerCase().indexOf(q) >= 0; });
      h = found.map(function (e) { var s = sectionOf(e[2]);
        return sq("st-row st-found", 14, ' data-act="go:' + e[2] + '"', "<b" + t(e[0], e[1]) + "></b><span" + t(s[1], s[2]) + "></span>"); }).join("") ||
        '<div class="st-none"' + t("찾은 설정이 없습니다.", "No settings found.") + "></div>";
    } else {
      h = SECTIONS.map(function (s) {
        return sq("st-row" + (S.section === s[0] ? " on" : ""), 14, ' data-act="go:' + s[0] + '"', '<img src="' + ic(s[3]) + '" alt=""><span' + t(s[1], s[2]) + "></span>");
      }).join("");
    }
    nav.innerHTML = h;
    Lang.apply(nav);
    drawShapes(nav);
    root.querySelector(".st-q").placeholder = T("설정 검색", "Search settings");
  }
  function drawPage(keepScroll) {
    var root = live.root, page = root.querySelector(".st-page"), main = root.querySelector(".st-main"), s = sectionOf(S.section), top = main.scrollTop;
    closePop();
    var head = root.querySelector(".st-head h1");
    head.setAttribute("data-ko", s[1]); head.setAttribute("data-en", s[2]);
    page.className = "st-page" + (S.section === "display" ? " wide" : "") + (S.section === "system" ? " sys" : "");
    page.style.gap = S.section === "system" ? "18px" : "";
    page.innerHTML = PAGES[S.section]();
    var over = root.querySelector(".st-over");
    over.innerHTML = dlgHTML();
    Lang.apply(root.querySelector(".st-head")); Lang.apply(page); Lang.apply(over);
    drawShapes(page); drawShapes(over);
    paintSky(); paintWarm();
    main.scrollTop = keepScroll === false ? 0 : top;
  }
  function quickChanged() {
    // Tint Control에서 바뀐 것: 막대 · 스위치만 맞춤 (네트워크 구역은 다시 그림)
    var root = live.root;
    if (S.section === "network") { drawPage(); return; }
    ["brightness", "volume"].forEach(function (id) { paintSlider(id); });
    var f = root.querySelector('[data-sw="focus"]');
    if (f) setSw(f, quickOn("focus"));
  }
  function paintSlider(id) {
    var c = SL[id], p = (c.get() - c.from) / (c.to - c.from);
    live.root.querySelectorAll('[data-sl="' + id + '"]').forEach(function (e) { e.style.setProperty("--p", p.toFixed(4)); });
    if (c.out) live.root.querySelectorAll('[data-out="' + id + '"]').forEach(function (e) { e.textContent = c.out(); });
  }
  function setSw(el, on) { el.classList.toggle("on", on); el.setAttribute("aria-checked", on); }

  // ── 고르기 판 (TintSelect의 Popup: 아래 4, 폭 160 이상, 안쪽 6, 모서리 14) ──
  var pop = null;
  function closePop() {
    if (!pop) return;
    pop.el.remove(); pop.owner.classList.remove("open");
    document.removeEventListener("pointerdown", pop.away, true); document.removeEventListener("keydown", pop.keys, true);
    pop = null;
  }
  function openPop(owner) {
    var id = owner.dataset.sel, c = SELS[id], r = owner.getBoundingClientRect(), v = c.get();
    closePop();
    var el = document.createElement("div");
    el.className = "st-pop sq"; el.dataset.r = 14; el.dataset.fill = "#fff"; el.dataset.stroke = "#fff";
    el.style.width = Math.max(r.width, 160) + "px";
    el.innerHTML = c.opts.map(function (o, i) {
      return '<div class="st-opt sq' + (o[0] === v ? " cur" : "") + '" data-r="10" data-fill="#fff" data-i="' + i + '"><span' + t(o[1], o[2]) + "></span>" + (o[0] === v ? "<em>✓</em>" : "") + "</div>";
    }).join("");
    document.body.appendChild(el);
    Lang.apply(el);
    var h = el.offsetHeight, top = r.bottom + 4;
    if (top + h > innerHeight - 8) top = Math.max(8, r.top - 4 - h);
    el.style.left = r.left + "px"; el.style.top = top + "px";
    el.querySelectorAll(".sq[data-r]").forEach(window.Squircle.draw); window.Squircle.draw(el);
    owner.classList.add("open");
    var cursor = Math.max(0, c.opts.map(function (o) { return o[0]; }).indexOf(v));
    function choose(i) { var o = c.opts[i]; closePop(); if (o && o[0] !== c.get()) { c.set(o[0]); drawPage(); } }
    function mark() { el.querySelectorAll(".st-opt").forEach(function (o, i) { o.classList.toggle("cur", i === cursor); }); }
    el.addEventListener("click", function (e) { var o = e.target.closest(".st-opt"); if (o) choose(+o.dataset.i); });
    pop = {
      el: el, owner: owner,
      away: function (e) { if (!el.contains(e.target) && !owner.contains(e.target)) closePop(); },
      keys: function (e) {
        if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closePop(); owner.focus(); }
        else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); cursor = (cursor + (e.key === "ArrowDown" ? 1 : -1) + c.opts.length) % c.opts.length; mark(); }
        else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(cursor); }
      },
    };
    document.addEventListener("pointerdown", pop.away, true); document.addEventListener("keydown", pop.keys, true);
  }

  // ── 누르기 ──
  var SW = {
    tone: function (v) { S.tone = v; applyWall(); }, night: function (v) { S.night = v; drawPage(); },
    sideColumn: function (v) { S.sideColumn = v; }, systemSounds: function (v) { S.systemSounds = v; }, urgent: function (v) { S.urgent = v; },
    focus: function (v) { quickSet("focus", v); }, wifi: function (v) { quickSet("wifi", v); drawPage(); }, bluetooth: function (v) { quickSet("bluetooth", v); drawPage(); },
  };
  function toggleSwitch(el) {
    var id = el.dataset.sw, on = !el.classList.contains("on"), p = id.split(":");
    setSw(el, on);
    if (SW[id]) SW[id](on);
    else if (p[0] === "widget") S.widgets[p[1]] = on;
    else if (p[0] === "baricon") S.barIcons[p[1]] = on;
    else if (p[0] === "app") { S.apps[p[1]].muted = !on; drawPage(); }
    else if (p[0] === "appopt") S.apps[p[1]][p[2]] = on;
    else S[id] = on;
  }
  var ACT = {
    go: function (k) { S.section = k; S.query = ""; live.root.querySelector(".st-q").value = ""; S.keyWaiting = ""; drawNav(); drawPage(false); },
    theme: function (k) { setTheme(k); },
    wallmode: function (m) {
      if (m === "image" && !S.photo) { ACT.photo(); return; }
      S.wallMode = m; applyWall(); drawPage();
    },
    photo: function () {
      var input = document.createElement("input");
      input.type = "file"; input.accept = "image/*";
      input.onchange = function () {
        var f = input.files && input.files[0]; if (!f) return;
        if (S.photo) URL.revokeObjectURL(S.photo);
        S.photo = URL.createObjectURL(f); S.photoName = f.name; S.wallMode = "image"; applyWall(); if (live) drawPage();
      };
      input.click();
    },
    fit: function (f) { S.fit = f; applyWall(); drawPage(); },
    autobg: function () { S.autoBg = !S.autoBg; drawPage(); },
    sunopen: function () { S.sunOpen = !S.sunOpen; drawPage(); },
    link: function (m) { S.brightLink = m; drawPage(); },
    trial: function (k) { endTrial(k === "keep"); drawPage(); },
    scale: function (f) { S.scale = +f; drawPage(); },
    cards: function (k) { S.cards = k; live.root.querySelectorAll(".st-choice").forEach(function (c) { c.classList.toggle("on", c.dataset.kind === k); }); },
    barside: function (k) { S.barSide = k; drawPage(); },
    baropen: function () { S.barOpen = !S.barOpen; drawPage(); },
    appopen: function (a) { S.apps[a].open = !S.apps[a].open; drawPage(); },
    wifiopen: function () { S.wifiOpen = !S.wifiOpen; drawPage(); },
    bluetoothopen: function () { S.btOpen = !S.btOpen; drawPage(); },
    netopen: function () { S.netOpen = !S.netOpen; drawPage(); },
    connect: function (ssid) {
      var n = S.networks.filter(function (x) { return x.ssid === ssid; })[0];
      S.wifiError = "";
      if (n.secure && !n.known) { S.wifiAsking = ssid; drawPage(); var i = live.root.querySelector('[data-input="wifiPass"]'); if (i) i.focus(); return; }
      joinWifi(ssid);
    },
    pass: function (ssid) {
      var i = live.root.querySelector('[data-input="wifiPass"]');
      if (!i || !i.value) { S.wifiError = T("암호를 입력하세요.", "Enter the password."); drawPage(); return; }
      S.wifiAsking = ""; joinWifi(ssid);
    },
    passcancel: function () { S.wifiAsking = ""; S.wifiError = ""; drawPage(); },
    forget: function (ssid) { S.networks.forEach(function (n) { if (n.ssid === ssid) n.known = false; }); drawPage(); },
    scan: function () {
      S.btScanning = true; drawPage();
      setTimeout(function () {
        S.btScanning = false;
        if (!S.devices.some(function (d) { return d.fresh; })) S.devices.push({ name: "무선 키보드", en: "Wireless keyboard", connected: false, fresh: true });
        if (live && S.section === "network") drawPage();
      }, 2200);
    },
    bt: function (i) {
      var d = S.devices[+i];
      if (d.connected) { d.connected = false; drawPage(); return; }
      S.btBusy = String(i); drawPage();
      setTimeout(function () { S.btBusy = ""; d.connected = true; d.fresh = false; if (live && S.section === "network") drawPage(); }, 1300);
    },
    drive: function (i) { S.storageAt = +i; tankLevel = null; drawPage(); },
    side: function (k) { S.appSide = k; drawPage(); },
    install: function (name) {
      var p = PACKAGES.filter(function (x) { return x[0] === name; })[0], n = name.length;
      S.dlg = { kind: "install", name: name, step: "plan", part: 0, extra: n % 4 + 1, down: (12 + n * 7) + " MB", room: (40 + n * 23) + " MB", title: p[1] };
      drawPage();
    },
    update: function () { if (!S.upd.pending) return; S.dlg = { kind: "update", step: "plan", part: 0 }; drawPage(); },
    dlg: function (k) {
      if (k === "go") { S.dlg.step = "running"; S.dlg.part = 0; drawPage(); runDlg(); }
      else if (k === "stop") { clearInterval(dlgTimer); S.dlg = null; drawPage(); }
      else { S.dlg = null; drawPage(); }
    },
    remove: function (k) { S.removed[k] = true; drawPage(); },
    open: function (k) { if (window.Win && Win.has(k) && k !== "settings") live.ctx.open(k); },
    keysopen: function () { S.keysOpen = !S.keysOpen; S.keyWaiting = ""; drawPage(); },
    key: function (k) { S.keyErrorAt = ""; S.keyError = ""; S.keyWaiting = S.keyWaiting === k ? "" : k; drawPage(); },
    help: function (l) { S.helpLang = l; drawPage(); },
    topic: function (i) { S.helpOpen[i] = !S.helpOpen[i]; drawPage(); },
    wiki: function () { window.open("https://wiki.archlinux.org/", "_blank", "noopener"); },
  };
  function joinWifi(ssid) {
    S.wifiBusy = ssid; drawPage();
    setTimeout(function () {
      S.wifiBusy = "";
      S.networks.forEach(function (n) { n.active = n.ssid === ssid; if (n.active) n.known = true; });
      if (live && S.section === "network") drawPage();
    }, 1200);
  }
  // 단축키: 줄을 누르고 새 키 (Ctrl · Alt · Super 중 하나와 함께; 쓰고 있는 키는 안 됨)
  function keyName(e) {
    var k = e.key;
    if (/^(Control|Alt|Shift|Meta|OS|AltGraph|HangulMode|Process)$/.test(k)) return "";
    var name = k === "PrintScreen" ? "Print" : k === " " ? "Space" : /^Arrow/.test(k) ? { ArrowLeft: "Left", ArrowRight: "Right", ArrowUp: "Up", ArrowDown: "Down" }[k] : k.length === 1 ? k.toUpperCase() : k;
    var mods = (e.ctrlKey ? "Ctrl+" : "") + (e.altKey ? "Alt+" : "") + (e.shiftKey ? "Shift+" : "") + (e.metaKey ? "Super+" : "");
    return mods + name;
  }
  function onKey(e) {
    if (!S.keyWaiting || !live) return;
    e.preventDefault(); e.stopPropagation();
    if (e.key === "Escape") { S.keyWaiting = ""; drawPage(); return; }
    var keys = keyName(e); if (!keys) return;
    var action = S.keyWaiting; S.keyWaiting = "";
    if (keys.indexOf("+") < 0 && !/^(F\d+|Print)$/.test(keys)) { S.keyErrorAt = action; S.keyError = T("Ctrl, Alt, Super 중 하나와 함께 누릅니다", "Use it with Ctrl, Alt or Super"); drawPage(); return; }
    var owner = FIXED_OWNER[keys] || null;
    KEY_ACTIONS.forEach(function (a) { if (a[0] !== action && keysFor(a[0]) === keys) owner = [a[1], a[2]]; });
    if (owner) { S.keyErrorAt = action; S.keyError = T("\"" + owner[0] + "\"이(가) 쓰고 있습니다", "\"" + owner[1] + "\" already uses it"); drawPage(); return; }
    S.keyErrorAt = ""; S.keys[action] = keys; drawPage();
  }

  // ── 움직임: 저장 공간의 물결, 데스크톱 고르기 카드 ──
  var raf = 0, tankLevel = null;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!live) return;
    var root = live.root, still = S.reduced;
    var cv = root.querySelector(".st-tank canvas");
    if (cv) drawTank(cv, still ? 0 : (now % 5200) / 5200 * Math.PI * 2);
    var choices = root.querySelectorAll(".st-choice");
    if (choices.length) {
      var tt = still ? 0.25 : (now % 3200) / 3200, wall = wallBackground();
      choices.forEach(function (c) { placeMinis(c, tt, wall); });
    }
  }
  function cssVar(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
  function rgba(hexc, a) { var x = hexc.replace("#", ""); if (x.length === 3) x = x.replace(/(.)/g, "$1$1"); return "rgba(" + parseInt(x.slice(0, 2), 16) + "," + parseInt(x.slice(2, 4), 16) + "," + parseInt(x.slice(4, 6), 16) + "," + a + ")"; }
  function drawTank(cv, phase) {
    var w = cv.offsetWidth, h = cv.offsetHeight, dpr = window.devicePixelRatio || 1;
    if (!w) return;
    if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.clipPath = "path('" + window.Squircle.shapePath(w, h, 14, 0, 0.6) + "')"; }
    var d = DRIVES[S.storageAt], part = d.used / d.total;
    tankLevel = tankLevel === null ? part : tankLevel + (part - tankLevel) * 0.08;
    var c = cv.getContext("2d"), fill = part > 0.9 ? cssVar("--st-danger") : cssVar("--accent");
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
    var top = h * (1 - Math.max(0.03, Math.min(0.97, tankLevel)));
    function wave(h0, turns, shift, alpha) {
      c.beginPath(); c.moveTo(0, h);
      for (var x = 0; x <= w; x += 6) c.lineTo(x, top + h0 * Math.sin(x / w * Math.PI * 2 * turns + shift) + h0 * 0.4 * Math.sin(x / w * Math.PI * 2 * turns * 2.1 - shift * 2));
      c.lineTo(w, h); c.closePath(); c.fillStyle = rgba(fill, alpha); c.fill();
    }
    wave(6, 1.1, -phase + 1.7, 0.14);
    wave(5, 1.4, phase, 0.24);
  }
  function wallBackground() {
    if (S.wallMode === "color") return S.wallColor;
    if (S.wallMode === "image" && S.photo) return "url(" + S.photo + ") center / cover";
    return "url(" + wallUrl(theme) + ") center / cover";
  }
  function placeMinis(card, tt, wall) {
    var kind = card.dataset.kind, W = 178, H = 104, mw = 78, mh = Math.round(78 * innerHeight / innerWidth);
    card.querySelectorAll(".mini").forEach(function (m) {
      var i = +m.dataset.i, at = (tt * 3 + i) % 3, x, y, z, op, sc = 1, rot = 0, flip = 0;
      if (kind === "row") { x = W / 2 - mw / 2 + (at - 1.5) * 52; y = (H - mh) / 2; z = 2 - Math.abs(at - 1.5); sc = 1 - Math.abs(at - 1.5) * 0.22; }
      else if (kind === "stack") { x = W / 2 - mw / 2; y = (H - mh) / 2 + 10 - at * 7; z = at; flip = at > 2 ? -(at - 2) * 60 : 0; }
      else { x = W / 2 - mw / 2 + (at - 1.5) * 30; y = (H - mh) / 2 + Math.abs(at - 1.5) * 10; z = at; rot = (at - 1.5) * 14; }
      op = kind === "stack" ? (at > 2 ? 1 - (at - 2) : 1) : Math.max(0, Math.min(1, at / 0.5, (3 - at) / 0.5));
      if (m.dataset.wall !== wall) { m.style.background = wall; m.dataset.wall = wall; }
      m.style.height = mh + "px";
      m.style.transformOrigin = kind === "stack" ? "50% 100%" : "50% 50%";
      m.style.transform = "translate(" + x.toFixed(2) + "px," + y.toFixed(2) + "px) rotate(" + rot.toFixed(2) + "deg) scale(" + sc.toFixed(3) + ") rotateX(" + flip.toFixed(2) + "deg)";
      m.style.zIndex = Math.round(z * 10);
      m.style.opacity = op.toFixed(3);
    });
  }

  function mount(body, ctx) {
    var root = body.querySelector(".stz");
    live = { root: root, ctx: ctx };
    drawNav(); drawPage(false);
    var search = root.querySelector(".st-q"), sbox = root.querySelector(".st-search");
    search.value = S.query;
    search.addEventListener("input", function () { S.query = search.value; drawNav(); });
    search.addEventListener("keydown", function (e) { if (e.key === "Escape") { search.value = ""; S.query = ""; drawNav(); } });
    search.addEventListener("focus", function () { sbox.classList.add("focus"); });
    search.addEventListener("blur", function () { sbox.classList.remove("focus"); });
    root.addEventListener("click", function (e) {
      var s = e.target.closest(".st-sw");
      if (s && root.contains(s)) { toggleSwitch(s); return; }
      var se = e.target.closest(".st-sel");
      if (se) { if (pop && pop.owner === se) closePop(); else openPop(se); return; }
      var a = e.target.closest("[data-act]");
      if (!a || !root.contains(a)) return;
      var v = a.dataset.act, i = v.indexOf(":"), name = i < 0 ? v : v.slice(0, i), arg = i < 0 ? "" : v.slice(i + 1);
      if (ACT[name]) { e.stopPropagation(); ACT[name](arg, a); }
    });
    root.addEventListener("keydown", function (e) {
      var se = e.target.closest && e.target.closest(".st-sel");
      if (se && (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") && !pop) { e.preventDefault(); openPop(se); }
      if (e.target.dataset && e.target.dataset.input === "wifiPass" && e.key === "Enter") ACT.pass(S.wifiAsking);
      if (e.target.closest && e.target.closest(".st-code") && e.key === "Enter") {
        var v = e.target.value.trim();
        if (/^#[0-9a-fA-F]{6}$/.test(v)) { S.wallColor = v.toLowerCase(); applyWall(); drawPage(); }
      }
    });
    // 검색칸 (알림의 앱 · 설치 · 설치된 앱): 글자마다 그 구역만 다시 그리고 칸에 커서를 돌려줌
    root.addEventListener("input", function (e) {
      var k = e.target.dataset && e.target.dataset.input;
      if (!k || k === "wifiPass") return;
      S[k] = e.target.value;
      var at = e.target.selectionStart;
      drawPage();
      var again = root.querySelector('[data-input="' + k + '"]');
      if (again) { again.focus(); again.setSelectionRange(at, at); }
    });
    root.addEventListener("focusin", function (e) { var f = e.target.closest(".st-find, .st-field > div"); if (f) f.classList.add("focus"); });
    root.addEventListener("focusout", function (e) { var f = e.target.closest(".st-find, .st-field > div"); if (f) f.classList.remove("focus"); });
    // 막대 끌기
    var drag = null;
    root.addEventListener("pointerdown", function (e) {
      var s = e.target.closest(".st-sl");
      var pk = e.target.closest("[data-pick]");
      if (pk) { drag = { pick: pk }; pk.setPointerCapture(e.pointerId); movePick(pk, e); return; }
      if (!s) return;
      drag = { s: s, id: s.dataset.sl }; s.setPointerCapture(e.pointerId); s.classList.add("drag"); moveSlider(drag, e);
    });
    root.addEventListener("pointermove", function (e) { if (drag && drag.s) moveSlider(drag, e); else if (drag && drag.pick) movePick(drag.pick, e); });
    function end() { if (drag && drag.s) drag.s.classList.remove("drag"); if (drag && drag.pick) drawPage(); drag = null; }
    root.addEventListener("pointerup", end); root.addEventListener("pointercancel", end);
    root.querySelector(".st-main").addEventListener("scroll", closePop);
    document.addEventListener("keydown", onKey, true);
    cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
    return function () {
      closePop(); cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKey, true);
      live = null;
    };
  }
  function moveSlider(d, e) {
    var c = SL[d.id], r = d.s.getBoundingClientRect();
    var f = Math.max(0, Math.min(1, (e.clientX - r.left - 6 - 9.5) / (r.width - 12 - 19)));
    var v = Math.round((c.from + f * (c.to - c.from)) / c.step) * c.step;
    v = Math.max(c.from, Math.min(c.to, v));
    if (v !== c.get()) { c.set(v); }
    paintSlider(d.id);
  }
  function movePick(el, e) {
    var r = el.getBoundingClientRect(), c = hsv(S.wallColor);
    if (el.dataset.pick === "sv") { c[1] = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); c[2] = Math.max(0, Math.min(1, 1 - (e.clientY - r.top) / r.height)); }
    else c[0] = Math.max(0, Math.min(0.999, (e.clientX - r.left) / r.width));
    if (el.dataset.pick === "sv" && c[1] === 0) c[0] = hsv(S.wallColor)[0];
    S.wallColor = hex(c[0], c[1], c[2]);
    var pk = el.closest(".st-picker"), sv = pk.querySelector(".st-sv"), hue = pk.querySelector(".st-hue");
    sv.style.background = hex(c[0], 1, 1);
    var si = sv.querySelector("i"); si.style.left = c[1] * 100 + "%"; si.style.top = (1 - c[2]) * 100 + "%"; si.style.background = S.wallColor;
    var hi = hue.querySelector("i"); hi.style.left = c[0] * 100 + "%"; hi.style.background = hex(c[0], 1, 1);
    var swp = pk.querySelector(".st-swatch > svg.shape path"); if (swp) swp.setAttribute("fill", S.wallColor);
    var code = pk.querySelector(".st-code input"); if (code) code.value = S.wallColor;
    applyWall();
  }

  Win.register("settings", {
    ko: "설정", en: "Settings",
    icon: '<img src="' + base + 'icons/settings.svg" alt="">',
    size: [960, 690],
    render: render,
    mount: mount,
  });
})();
