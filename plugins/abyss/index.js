// 낙원탈출 위키 전용 컴포넌트 플러그인
// - 사이드바 로고 제목 (다크/라이트 모드별 로고)
// - 홈 진입 화면: 철문이 열리는 연출 (세션당 1회, 문서로 직접 들어오면 생략)
// - 왼쪽 칸 맨 아래 한 줄 (진입 화면 문구와 같음, PC·태블릿)
// - 문서 사이를 옮길 때 책장 넘김 (View Transitions, Quartz SPA 패치와 짝)
// - 처음부터 접어 두는 단락 (문서 머리에 cssclasses: 접기)
// - 기본 테마를 다크로 (사용자가 직접 바꾼 적이 없을 때)
// - 본문 글꼴 Pretendard 로딩 (Google Fonts에 없어서 따로 불러옴)
// - 제목 글꼴 조선일보명조 미리 불러오기 (quartz/static/fonts)
//
// 빌드 도구 없이 그대로 쓰는 ESM 파일이다. 수정 후 별도 빌드는 필요 없다.

import { jsx, jsxs, Fragment } from "preact/jsx-runtime"

/** quartz.config.yaml 의 이 플러그인 options 로 덮어쓴다. */
let options = {
  // 진입 화면 로고 아래 문구. 비어 있으면 "문구 자리" 표시가 나온다.
  phrase: "",
}

export function init(userOptions) {
  options = { ...options, ...(userOptions ?? {}) }
}

const LOGO_W = 1600
const LOGO_H = 859
// 로고 속 피안화 중심의 가로 위치 (로고 폭 대비 비율). 문틈의 빛줄기가 이 점을 지나도록
// 로고를 옮긴다. logo-bone.webp 의 꽃 한가운데 연분홍 점(766.5px / 1600px)에서 잰 값.
const FLOWER_X = 0.47906

/** Quartz 의 pathToRoot 와 같은 규칙: "a/b" → "..", "index" → "." */
function rootPath(slug) {
  const depth =
    String(slug ?? "")
      .split("/")
      .filter((s) => s !== "").length - 1
  return depth > 0 ? Array(depth).fill("..").join("/") : "."
}

const css = `
/* ── 로고 제목 ───────────────────────────────────────────── */
.abyss-brand {
  margin: 0;
  line-height: 0;
}
.abyss-brand__link {
  display: block;
  background: none !important;
  padding: 0 !important;
  border-radius: 0 !important;
}
.abyss-brand__img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: ${LOGO_W} / ${LOGO_H};
}
.abyss-brand__img--light { display: none; }
:root[saved-theme="light"] .abyss-brand__img--light { display: block; }
:root[saved-theme="light"] .abyss-brand__img--dark { display: none; }
.abyss-sr {
  position: absolute !important;
  width: 1px; height: 1px;
  margin: -1px; padding: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}

/* ── 진입 화면 ───────────────────────────────────────────── */
.abyss-gate { display: none; }
html.abyss-gate-pending .abyss-gate { display: block; }
html.abyss-gate-pending:has(.abyss-gate),
html.abyss-gate-pending:has(.abyss-gate) body { overflow: hidden; }

.abyss-gate {
  --gate-ink: #0a0909;
  --gate-bone: #ece6dd;
  --gate-light: 255, 244, 224;
  --emblem-w: min(78vw, 46rem, 112svh);
  position: fixed;
  inset: 0;
  z-index: 2147483000;
  overflow: hidden;
  cursor: pointer;
  color: var(--gate-bone);
  line-height: 1.5;
  user-select: none;
  -webkit-user-select: none;
  -webkit-tap-highlight-color: transparent;
}
@media (max-width: 800px) {
  .abyss-gate { --emblem-w: min(88vw, 46rem, 112svh); }
}

.abyss-gate__door {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 50%;
  overflow: hidden;
  background-color: var(--gate-ink);
  background-image:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .09 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"),
    radial-gradient(ellipse 60% 45% at 100% 0%, rgba(var(--gate-light), .055), transparent 70%),
    linear-gradient(90deg, #070606 0%, #0e0c0c 70%, #151212 100%);
  will-change: transform;
}
.abyss-gate__door--left { left: 0; }
.abyss-gate__door--right {
  right: 0;
  transform: scaleX(1);
  background-image:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .09 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"),
    radial-gradient(ellipse 60% 45% at 0% 0%, rgba(var(--gate-light), .055), transparent 70%),
    linear-gradient(270deg, #070606 0%, #0e0c0c 70%, #151212 100%);
}
/* 문짝 안쪽 모서리의 아주 옅은 금속 결 */
.abyss-gate__door::after {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  width: 2.5rem;
  pointer-events: none;
}
.abyss-gate__door--left::after {
  right: 0;
  background: linear-gradient(90deg, transparent, rgba(0, 0, 0, .55));
}
.abyss-gate__door--right::after {
  left: 0;
  background: linear-gradient(270deg, transparent, rgba(0, 0, 0, .55));
}

/* 로고는 두 문짝에 반씩 걸쳐 있다가, 문이 열리면 갈라진다.
   문틈(화면 가운데)이 피안화 중심을 지나도록 꽃 위치 기준으로 배치한다. */
.abyss-gate__emblem {
  position: absolute;
  top: 50%;
  width: var(--emblem-w);
  aspect-ratio: ${LOGO_W} / ${LOGO_H};
  transform: translateY(-58%);
  z-index: 1;
}
.abyss-gate__door--left .abyss-gate__emblem { left: calc(100% - var(--emblem-w) * ${FLOWER_X}); }
.abyss-gate__door--right .abyss-gate__emblem { left: calc(var(--emblem-w) * -${FLOWER_X}); }
.abyss-gate__emblem img {
  display: block;
  width: 100%;
  height: 100%;
}

/* 문틈으로 새어 드는 정오의 빛 — 위에서 아래로 옅어진다 */
.abyss-gate__seam {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 50%;
  width: 1px;
  margin-left: -0.5px;
  z-index: 2;
  pointer-events: none;
  background: linear-gradient(
    to bottom,
    rgba(var(--gate-light), .95) 0%,
    rgba(var(--gate-light), .55) 18%,
    rgba(var(--gate-light), .16) 55%,
    rgba(var(--gate-light), 0) 92%
  );
  box-shadow: 0 0 14px 1px rgba(var(--gate-light), .18);
  transform-origin: 50% 0;
  animation: abyss-breathe 4.8s ease-in-out infinite;
}
.abyss-gate__glow {
  position: absolute;
  inset: 0 0 auto 0;
  height: 70%;
  z-index: 2;
  pointer-events: none;
  background: radial-gradient(ellipse 9% 60% at 50% 0%, rgba(var(--gate-light), .07), transparent 75%);
  animation: abyss-breathe 4.8s ease-in-out infinite;
}
.abyss-gate__flash {
  position: absolute;
  inset: 0;
  z-index: 3;
  opacity: 0;
  pointer-events: none;
  background:
    radial-gradient(ellipse 22% 95% at 50% 0%, rgba(var(--gate-light), .95), rgba(var(--gate-light), 0) 72%),
    radial-gradient(ellipse 60% 60% at 50% 45%, rgba(var(--gate-light), .25), transparent 70%);
}

.abyss-gate__ui {
  position: absolute;
  inset: 0;
  z-index: 4;
  pointer-events: none;
  transition: opacity .3s ease;
}
.abyss-gate__phrase {
  position: absolute;
  left: 50%;
  top: calc(50% + var(--emblem-w) * .2255 + 1.5rem);
  transform: translateX(-50%);
  width: max-content;
  max-width: min(36rem, 86vw);
  margin: 0;
  text-align: center;
  word-break: keep-all;
  overflow-wrap: anywhere;
  font-family: var(--headerFont);
  font-size: clamp(.98rem, 2.3vw, 1.2rem);
  letter-spacing: .08em;
  line-height: 1.7;
  color: rgba(236, 230, 221, .78);
}
/* 문구를 아직 정하지 않았을 때 보이는 자리 표시 */
.abyss-gate__phrase.is-placeholder {
  padding: .55rem 1.4rem;
  border: 1px dashed rgba(236, 230, 221, .35);
  font-family: var(--bodyFont);
  font-size: .75rem;
  letter-spacing: .3em;
  color: rgba(236, 230, 221, .45);
}
/* 화면 어디를 눌러도 열리므로 별도 버튼은 없다. 키보드는 Enter·Space·Esc */
.abyss-gate:focus { outline: none; }

/* 여는 중 */
.abyss-gate.is-opening { cursor: default; pointer-events: none; }
.abyss-gate.is-opening .abyss-gate__ui { opacity: 0; }
.abyss-gate.is-opening .abyss-gate__door--left { animation: abyss-door-l 1.45s forwards; }
.abyss-gate.is-opening .abyss-gate__door--right { animation: abyss-door-r 1.45s forwards; }
.abyss-gate.is-opening .abyss-gate__seam { animation: abyss-seam 1s ease-out forwards; }
.abyss-gate.is-opening .abyss-gate__glow { animation: abyss-fadeout .6s ease-out forwards; }
.abyss-gate.is-opening .abyss-gate__flash { animation: abyss-flash 1.3s ease-out .18s forwards; }

/* 빗장이 풀리듯 살짝 벌어졌다가, 무겁게 열린다 */
@keyframes abyss-door-l {
  0% { transform: translateX(0); animation-timing-function: cubic-bezier(.3, 0, .2, 1); }
  12% { transform: translateX(-1.1%); animation-timing-function: cubic-bezier(.4, 0, .6, 1); }
  22% { transform: translateX(-.7%); animation-timing-function: cubic-bezier(.72, 0, .18, 1); }
  100% { transform: translateX(-102%); }
}
@keyframes abyss-door-r {
  0% { transform: translateX(0); animation-timing-function: cubic-bezier(.3, 0, .2, 1); }
  12% { transform: translateX(1.1%); animation-timing-function: cubic-bezier(.4, 0, .6, 1); }
  22% { transform: translateX(.7%); animation-timing-function: cubic-bezier(.72, 0, .18, 1); }
  100% { transform: translateX(102%); }
}
@keyframes abyss-seam {
  0% { opacity: 1; transform: scaleX(1); }
  25% { opacity: 1; transform: scaleX(5); }
  100% { opacity: 0; transform: scaleX(40); }
}
@keyframes abyss-flash {
  0% { opacity: 0; }
  28% { opacity: .9; }
  100% { opacity: 0; }
}
@keyframes abyss-breathe {
  0%, 100% { opacity: .55; }
  50% { opacity: 1; }
}
@keyframes abyss-fadeout { to { opacity: 0; } }
@keyframes abyss-fade-gate { to { opacity: 0; } }

@media (prefers-reduced-motion: reduce) {
  .abyss-gate__seam,
  .abyss-gate__glow { animation: none; }
  .abyss-gate.is-opening { animation: abyss-fade-gate .4s ease forwards; }
  .abyss-gate.is-opening .abyss-gate__door--left,
  .abyss-gate.is-opening .abyss-gate__door--right,
  .abyss-gate.is-opening .abyss-gate__seam,
  .abyss-gate.is-opening .abyss-gate__glow,
  .abyss-gate.is-opening .abyss-gate__flash { animation: none; }
}
`

// <head> 에서 본문보다 먼저 실행된다 (깜빡임 방지).
const beforeDOMLoaded = `
(function () {
  var root = document.documentElement;
  // 1) 기본 테마는 다크. 사용자가 토글로 고른 적이 있으면 그 값을 따른다.
  try {
    if (localStorage.getItem("theme") === null) {
      localStorage.setItem("theme", "dark");
      root.setAttribute("saved-theme", "dark");
    }
  } catch (e) {
    root.setAttribute("saved-theme", "dark");
  }
  // 2) 이번 세션에 아직 문을 열지 않았으면 진입 화면 대기 상태로 둔다.
  //    (진입 화면 마크업은 홈에만 있으므로, 다른 문서에서는 아무것도 보이지 않는다)
  var entered = false;
  try { entered = sessionStorage.getItem("abyss:entered") === "1"; } catch (e) {}
  if (!entered) root.classList.add("abyss-gate-pending");
  // 3) 본문 글꼴 Pretendard
  if (!document.getElementById("abyss-pretendard")) {
    var link = document.createElement("link");
    link.id = "abyss-pretendard";
    link.rel = "stylesheet";
    link.crossOrigin = "anonymous";
    link.href = "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css";
    link.setAttribute("data-persist", "true");
    document.head.appendChild(link);
  }
  // 4) 제목 글꼴 조선일보명조를 미리 받기 시작한다 (진입 화면 문구·제목이 늦게 바뀌지 않도록).
  //    이 스크립트(prescript)는 사이트 맨 위에 있으므로 그 위치를 기준으로 경로를 만든다.
  try {
    var me = document.currentScript && document.currentScript.src;
    if (me && !document.getElementById("abyss-font-preload")) {
      var pre = document.createElement("link");
      pre.id = "abyss-font-preload";
      pre.rel = "preload";
      pre.as = "font";
      pre.type = "font/woff";
      pre.crossOrigin = "anonymous";
      pre.href = me.replace(/[^/]*$/, "") + "static/fonts/ChosunilboMyungjo.woff";
      pre.setAttribute("data-persist", "true");
      document.head.appendChild(pre);
    }
  } catch (e) {}
})();
`

const afterDOMLoaded = `
(function () {
  var KEY = "abyss:entered";
  var OPEN_MS = 1500;
  var REDUCED_MS = 420;

  // ── 책장 넘김: 문서에서 문서로 옮길 때 ──
  // Quartz SPA(quartz/components/scripts/spa.inline.ts, 낙원탈출 패치)가 화면을 새 문서로 바꾸는
  // 순간을 이 함수에 맡긴다. 브라우저의 View Transitions 로 옛 화면을 찍어 두고, 그 사진이 책장처럼
  // 넘어가며 새 문서가 드러난다 (뒤로 가기는 반대로 되돌아와 덮인다). 왼쪽 칸(모바일은 상단 헤더)은
  // 책등처럼 제자리에 있고 그 오른쪽 경계가 넘김 축이다. 모양은 custom.scss "책장 넘김".
  // 지원하지 않는 브라우저나 동작 줄이기 설정에서는 그냥 바뀐다.
  // 문서를 옮기는 순간에는 모바일 메뉴 애니메이션을 끈다 (custom.scss "탐색기" 참고):
  // Quartz 탐색기가 새 문서에서 메뉴 상태를 다시 정하며 잠깐 '열림'으로 계산되는 바람에,
  // 닫히는 애니메이션이 매번 화면을 스쳤다.
  document.addEventListener("prenav", function () {
    document.documentElement.classList.add("abyss-navigating");
  });
  document.addEventListener("nav", function () {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        document.documentElement.classList.remove("abyss-navigating");
      });
    });
  });

  var turning = null;
  window.abyssPageTurn = function (swap, isBack) {
    var root = document.documentElement;
    if (
      typeof document.startViewTransition !== "function" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      swap();
      return Promise.resolve();
    }
    var spine = 0;
    var sidebar = document.querySelector(".sidebar.left");
    var mobile = window.matchMedia("(max-width: 800px)").matches;
    if (sidebar && !mobile) {
      spine = sidebar.getBoundingClientRect().right;
    }
    root.style.setProperty("--abyss-spine", spine + "px");
    root.classList.remove(
      "abyss-turn", "abyss-turn-back", "abyss-turn-m", "abyss-turn-from", "abyss-turn-to"
    );
    root.classList.add(isBack ? "abyss-turn-back" : "abyss-turn");

    // 모바일은 화면 전체가 아니라 문서 칸(#quartz-body)만 찍어 넘긴다. 화면 전체 사진은 크기가
    // "주소창·툴바가 모두 숨었을 때의 화면"이라 툴바 뒤까지 담기는데, 삼성 인터넷은 이 사진을 툴바를
    // 뺀 칸에 욱여넣어 화면이 세로로 찌그러지고(툴바 뒤 내용이 끌려 올라옴) 문서 끝에서는 아래에
    // 빈 띠가 생겼다. 문서 칸 사진은 문서 크기 그대로 찍히므로 툴바와 상관이 없다.
    // 옛 문서 칸과 새 문서 칸에 다른 이름을 줘서, 옛 것은 보던 자리에 그대로 머문 채 넘어가게 한다
    // (이름이 같으면 브라우저가 옛 자리에서 새 자리로 미끄러뜨린다).
    // 문서 칸에는 바탕이 없어서(바탕은 body) 사진 뒤에 같은 바탕을 깐다. 그 위치를 맞추려고
    // 화면 높이와, 문서 칸 안에서 지금 보이는 화면의 윗변 위치를 넘겨 준다 (custom.scss "책장 넘김").
    var body = mobile ? document.getElementById("quartz-body") : null;
    if (body) {
      root.style.setProperty("--abyss-turn-vh", window.innerHeight + "px");
      root.style.setProperty("--abyss-turn-from-top", -body.getBoundingClientRect().top + "px");
      root.classList.add("abyss-turn-m", "abyss-turn-from");
    }

    var t = document.startViewTransition(function () {
      // 새 문서는 맨 위에서 바로 보여야 한다 (부드러운 스크롤이 책장 밑에서 움직이지 않게)
      root.style.scrollBehavior = "auto";
      try {
        swap();
      } finally {
        root.style.scrollBehavior = "";
      }
      if (body) {
        var next = document.getElementById("quartz-body");
        if (next) {
          root.style.setProperty("--abyss-turn-to-top", -next.getBoundingClientRect().top + "px");
        }
        root.classList.remove("abyss-turn-from");
        root.classList.add("abyss-turn-to");
      }
    });
    turning = t;
    t.finished
      .finally(function () {
        if (turning !== t) return;
        turning = null;
        root.classList.remove(
          "abyss-turn", "abyss-turn-back", "abyss-turn-m", "abyss-turn-from", "abyss-turn-to"
        );
      })
      .catch(function () {});
    return t.updateCallbackDone;
  };

  // ── 처음부터 접어 두는 단락 ──
  // 문서 머리에 "cssclasses: 접기" 를 넣으면 개요와 관련 문서를 뺀 큰 단락(##)이 접힌 채로 열린다.
  // 접고 펴는 일은 Obsidian 문법 플러그인(foldHeadings)의 것을 그대로 쓴다: 제목 묶음(.el-h2)과
  // 그 화살표에 is-collapsed 를 달고, 가려지는 문단에 data-fold-hidden 을 단다 (플러그인과 같은 규칙).
  // 링크나 목차로 어느 단락을 찾아오면 그 단락은 펴 둔다. 이런 문서에서는 제목을 눌러도 접고 편다.
  var FOLD_CLASS = "접기";
  var FOLD_KEEP = ["개요", "관련 문서"];

  function headingOf(el) {
    if (/^H[1-6]$/.test(el.tagName)) return el;
    var c = el.firstElementChild;
    return c && /^H[1-6]$/.test(c.tagName) && el.classList.contains("el-" + c.tagName.toLowerCase())
      ? c
      : null;
  }
  function setFolded(block, folded) {
    block.classList.toggle("is-collapsed", folded);
    var mark = headingOf(block).querySelector(".heading-collapse-indicator");
    if (mark) mark.classList.toggle("is-collapsed", folded);
  }
  function refold(view) {
    var below = null;
    Array.prototype.forEach.call(view.children, function (el) {
      var h = headingOf(el);
      var level = h ? Number(h.tagName.charAt(1)) : null;
      if (level !== null && below !== null && level <= below) below = null;
      el.toggleAttribute("data-fold-hidden", below !== null);
      if (below === null && level !== null && el.classList.contains("is-collapsed")) below = level;
    });
  }
  // id 가 가리키는 곳이 접힌 단락 안(또는 접힌 제목 자신)이면 그 단락을 편다
  function reveal(view, id) {
    var el = id ? document.getElementById(id) : null;
    if (!el || !view.contains(el)) return;
    while (el.parentElement !== view) el = el.parentElement;
    var changed = false;
    if (el.classList.contains("is-collapsed")) {
      setFolded(el, false);
      changed = true;
    }
    while (el && el.hasAttribute("data-fold-hidden")) {
      el = el.previousElementSibling;
      if (el && el.classList.contains("is-collapsed")) {
        setFolded(el, false);
        changed = true;
      }
    }
    if (changed) refold(view);
  }
  function hashId(hash) {
    try {
      return decodeURIComponent(hash.slice(1));
    } catch (e) {
      return "";
    }
  }

  document.addEventListener("nav", function () {
    var view = document.querySelector("article." + FOLD_CLASS + " > .markdown-preview-view");
    if (!view) return;
    Array.prototype.forEach.call(view.children, function (el) {
      var h = headingOf(el);
      if (h && h.tagName === "H2" && FOLD_KEEP.indexOf(h.textContent.trim()) < 0) setFolded(el, true);
    });
    refold(view);
    reveal(view, hashId(location.hash));

    function onClick(e) {
      var t = e.target;
      if (!t.closest) return;
      // 같은 문서의 #단락 링크(목차 등): Quartz 가 그리로 옮기기 전에 먼저 편다
      var a = t.closest("a[href]");
      if (a) {
        if (a.hash && a.pathname === location.pathname) reveal(view, hashId(a.hash));
        return;
      }
      // 제목 아무 데나 눌러도 화살표를 누른 것처럼 (화살표 자체는 플러그인이 맡는다)
      var h = t.closest("h1, h2, h3, h4, h5, h6");
      if (!h || !view.contains(h) || t.closest(".heading-collapse-indicator")) return;
      if (String(window.getSelection()).length) return;
      var mark = h.querySelector(".heading-collapse-indicator");
      if (mark) mark.click();
    }
    document.addEventListener("click", onClick);
    if (typeof window.addCleanup === "function") {
      window.addCleanup(function () {
        document.removeEventListener("click", onClick);
      });
    }
  });

  function markEntered() {
    try { sessionStorage.setItem(KEY, "1"); } catch (e) {}
  }

  document.addEventListener("nav", function () {
    var root = document.documentElement;
    var gate = document.querySelector(".abyss-gate");

    // 검색창: 고유명사에 맞춤법 밑줄이 그어지지 않게
    document.querySelectorAll(".search-bar").forEach(function (input) {
      input.spellcheck = false;
      input.setAttribute("autocapitalize", "off");
    });

    // 진입 화면이 없는 문서로 들어왔다면, 이미 들어온 것으로 친다.
    if (!gate) {
      markEntered();
      root.classList.remove("abyss-gate-pending");
      return;
    }
    if (!root.classList.contains("abyss-gate-pending")) return;

    var opened = false;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function open() {
      if (opened) return;
      opened = true;
      markEntered();
      document.removeEventListener("keydown", onKey, true);
      gate.classList.add("is-opening");
      gate.blur();
      window.setTimeout(function () {
        root.classList.remove("abyss-gate-pending");
        gate.classList.remove("is-opening");
      }, reduce ? REDUCED_MS : OPEN_MS);
    }

    function onKey(e) {
      if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        open();
      }
    }

    gate.addEventListener("click", open);
    document.addEventListener("keydown", onKey, true);
    if (typeof window.addCleanup === "function") {
      window.addCleanup(function () {
        gate.removeEventListener("click", open);
        document.removeEventListener("keydown", onKey, true);
      });
    }
    // 스크린리더가 진입 화면을 먼저 읽도록 초점을 준다
    try { gate.focus({ preventScroll: true }); } catch (e) {}
  });
})();
`

function Gate({ root, title }) {
  const logo = `${root}/static/brand/logo-bone.webp`
  const phrase = String(options.phrase ?? "").trim()
  const emblem = () =>
    jsx("div", {
      class: "abyss-gate__emblem",
      children: jsx("img", {
        src: logo,
        alt: "",
        width: LOGO_W,
        height: LOGO_H,
        loading: "lazy",
        decoding: "async",
        draggable: "false",
      }),
    })
  return jsxs("div", {
    class: "abyss-gate",
    role: "dialog",
    "aria-modal": "true",
    "aria-label": `${title} 입장 — 화면을 누르거나 Enter 키를 누르세요`,
    tabindex: "-1",
    children: [
      jsx("div", {
        class: "abyss-gate__door abyss-gate__door--left",
        "aria-hidden": "true",
        children: emblem(),
      }),
      jsx("div", {
        class: "abyss-gate__door abyss-gate__door--right",
        "aria-hidden": "true",
        children: emblem(),
      }),
      jsx("div", { class: "abyss-gate__glow", "aria-hidden": "true" }),
      jsx("div", { class: "abyss-gate__seam", "aria-hidden": "true" }),
      jsx("div", { class: "abyss-gate__flash", "aria-hidden": "true" }),
      jsxs("div", {
        class: "abyss-gate__ui",
        children: [
          phrase
            ? jsx("p", { class: "abyss-gate__phrase", children: phrase })
            : // ▼ 문구 자리 (PLACEHOLDER): quartz.config.yaml → abyss 플러그인 → options.phrase
              jsx("p", {
                class: "abyss-gate__phrase is-placeholder",
                "data-placeholder": "phrase",
                children: "문구 자리",
              }),
        ],
      }),
    ],
  })
}

export const Abyss = () => {
  const Component = ({ fileData, cfg, displayClass }) => {
    const root = rootPath(fileData?.slug)
    const title = cfg?.pageTitle ?? ""
    const isHome = fileData?.slug === "index"
    const motto = String(options.phrase ?? "").trim()
    const brandClass = ["abyss-brand", displayClass].filter(Boolean).join(" ")
    const img = (variant, extra) =>
      jsx("img", {
        class: `abyss-brand__img abyss-brand__img--${extra}`,
        src: `${root}/static/brand/logo-${variant}-sm.webp`,
        alt: "",
        width: 640,
        height: 344,
        loading: "lazy",
        decoding: "async",
      })

    return jsxs(Fragment, {
      children: [
        jsx("h2", {
          class: brandClass,
          children: jsxs("a", {
            class: "abyss-brand__link",
            href: root,
            children: [
              jsx("span", { class: "abyss-sr", children: title }),
              img("bone", "dark"),
              img("ink", "light"),
            ],
          }),
        }),
        isHome ? jsx(Gate, { root, title }) : null,
        motto
          ? jsx("p", {
              class: "abyss-motto",
              // 문장 단위로 줄을 나눈다 ("…않아." / "한 줄기의…")
              children: motto
                .split(/(?<=[.!?…])\s+/)
                .map((line) => jsx("span", { class: "abyss-motto__line", children: line })),
            })
          : null,
      ],
    })
  }

  Component.displayName = "Abyss"
  Component.css = css
  Component.beforeDOMLoaded = beforeDOMLoaded
  Component.afterDOMLoaded = afterDOMLoaded
  return Component
}

export default Abyss
