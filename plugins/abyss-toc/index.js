// 낙원탈출 위키 전용: 태블릿·모바일 목차 버튼
// - PC(1200px 이상)는 오른쪽 칸에 목차가 늘 떠 있으므로 이 버튼은 숨는다.
// - 그보다 좁은 화면: 오른쪽 아래 "목차" 버튼을 누르면 목차가 버튼 위로 펼쳐지고, 다시 누르면 닫힌다.
//   항목을 누르거나, 목차 바깥을 누르거나, Esc 를 눌러도 닫힌다.
// - 항목은 table-of-contents 플러그인이 모은 제목(fileData.toc)을 그대로 쓴다. 지금 읽는 곳의
//   붉은 선도 그 플러그인의 스크립트가 칠해 준다 (a[data-for] 를 문서 전체에서 찾기 때문).
// - 목차가 없는 문서(소제목이 하나뿐이거나 enableToc: false)에는 아무것도 나오지 않는다.
//
// 모양은 quartz/styles/custom.scss 의 "목차 버튼" 에 있다.
// (이 파일의 CSS 는 Quartz 레이어 안에 들어가서 custom.scss 의 링크·목록 규칙을 이기지 못한다)
//
// 빌드 도구 없이 그대로 쓰는 ESM 파일이다.

import { jsx, jsxs } from "preact/jsx-runtime"

const PANEL_ID = "abyss-toc-panel"
const TITLE_ID = "abyss-toc-title"

const svg = (cls, d) =>
  jsx("svg", {
    class: cls,
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "1.75",
    "stroke-linecap": "square",
    "aria-hidden": "true",
    children: jsx("path", { d }),
  })

const afterDOMLoaded = `
(function () {
  document.addEventListener("nav", function () {
    var root = document.querySelector(".abyss-toc");
    if (!root) return;
    var button = root.querySelector(".abyss-toc__button");
    var list = root.querySelector(".abyss-toc__list");
    if (!button || !list) return;

    function isOpen() {
      return root.classList.contains("is-open");
    }
    function setOpen(open) {
      root.classList.toggle("is-open", open);
      button.setAttribute("aria-expanded", open ? "true" : "false");
      if (!open) return;
      // 긴 목차: 지금 읽는 곳(붉은 선의 마지막 항목)이 목록 가운데쯤 오게
      var read = list.querySelectorAll("a.in-view");
      var last = read[read.length - 1];
      if (last) list.scrollTop = last.offsetTop - list.clientHeight / 2;
    }

    function onButton() {
      setOpen(!isOpen());
    }
    function onList(e) {
      if (e.target.closest("a")) setOpen(false);
    }
    function onKey(e) {
      if (e.key === "Escape" && isOpen()) {
        setOpen(false);
        button.focus();
      }
    }
    function onOutside(e) {
      if (isOpen() && !root.contains(e.target)) setOpen(false);
    }

    button.addEventListener("click", onButton);
    list.addEventListener("click", onList);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onOutside);
    if (typeof window.addCleanup === "function") {
      window.addCleanup(function () {
        button.removeEventListener("click", onButton);
        list.removeEventListener("click", onList);
        document.removeEventListener("keydown", onKey);
        document.removeEventListener("pointerdown", onOutside);
      });
    }
  });
})();
`

export const AbyssToc = () => {
  const Component = ({ fileData }) => {
    const toc = fileData?.toc
    if (!Array.isArray(toc) || toc.length === 0) return null

    return jsxs("div", {
      class: "abyss-toc",
      children: [
        jsxs("button", {
          type: "button",
          class: "abyss-toc__button",
          "aria-controls": PANEL_ID,
          "aria-expanded": "false",
          children: [
            // 접혀 있을 때: 들여 쓴 줄 (목차 모양) / 펼쳤을 때: ×
            svg("abyss-toc__icon abyss-toc__icon--open", "M4 6h16M9 12h11M9 18h11"),
            svg("abyss-toc__icon abyss-toc__icon--close", "M6.5 6.5l11 11M17.5 6.5l-11 11"),
            jsx("span", { class: "abyss-toc__label", children: "목차" }),
          ],
        }),
        jsxs("nav", {
          class: "abyss-toc__panel",
          id: PANEL_ID,
          "aria-labelledby": TITLE_ID,
          children: [
            jsx("p", { class: "abyss-toc__title", id: TITLE_ID, children: "목차" }),
            jsx("ul", {
              class: "toc-content abyss-toc__list",
              children: toc.map((entry) => {
                const slug = String(entry.slug)
                return jsx(
                  "li",
                  {
                    class: `depth-${entry.depth}`,
                    children: jsx("a", {
                      href: `#${slug}`,
                      "data-for": slug,
                      children: String(entry.text),
                    }),
                  },
                  slug,
                )
              }),
            }),
          ],
        }),
      ],
    })
  }

  Component.displayName = "AbyssToc"
  Component.afterDOMLoaded = afterDOMLoaded
  return Component
}

export default AbyssToc
