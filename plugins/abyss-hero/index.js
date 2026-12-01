// 낙원탈출 위키 전용: 홈(대문)의 표지 그림
// - 홈(index)에서만 그린다. 다른 문서에는 아무것도 나오지 않는다.
// - 화면 폭에 맞는 크기(960 / 1600 / 2400px)를 브라우저가 골라 받는다.
// - 그림이 어둠 속에서 서서히 밝아진다. 진입 화면(문)이 떠 있는 동안에는 멈춰 있다가
//   문이 열리기 시작할 때 함께 밝아진다.
//
// 그림 자체의 모양만 여기서 정한다. 홈의 배치(제목 숨김, 가운데 놓기, 모바일에서 헤더에
// 붙이기)는 quartz/styles/custom.scss 의 "홈: 표지" 에 있다.
// (이 파일의 CSS 는 Quartz 레이어 안에 들어가서 custom.scss 의 배치 규칙을 이기지 못한다)
//
// 이미지 파일: quartz/static/brand/hero-{960,1600,2400}.webp
// 빌드 도구 없이 그대로 쓰는 ESM 파일이다.

import { jsx } from "preact/jsx-runtime"

const HERO_W = 4639
const HERO_H = 2094
const SIZES = [960, 1600, 2400]

const css = `
.abyss-hero {
  position: relative;
  margin: 0;
  padding: 5px;
  border: 1px solid var(--rule);
  /* 어둠 속에 걸린 판: 아주 옅은 빛이 가장자리로 번진다 */
  box-shadow:
    0 1.5rem 4rem -1.5rem rgba(0, 0, 0, 0.85),
    0 0 7rem -1rem rgba(255, 236, 228, 0.07);
}
:root[saved-theme="light"] .abyss-hero {
  box-shadow: 0 1.5rem 3.5rem -1.75rem rgba(60, 40, 20, 0.32);
}
/* 모서리 재단선 (정보표와 같은 기록 카드 모티프) */
.abyss-hero::before,
.abyss-hero::after {
  content: "";
  position: absolute;
  width: 0.9rem;
  height: 0.9rem;
  pointer-events: none;
}
.abyss-hero::before {
  top: -0.45rem;
  left: -0.45rem;
  border-top: 1px solid var(--accent-solid);
  border-left: 1px solid var(--accent-solid);
}
.abyss-hero::after {
  right: -0.45rem;
  bottom: -0.45rem;
  border-right: 1px solid var(--accent-solid);
  border-bottom: 1px solid var(--accent-solid);
}
.abyss-hero__frame {
  position: relative;
  overflow: hidden;
  line-height: 0;
}
.abyss-hero__img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: ${HERO_W} / ${HERO_H};
  margin: 0;
  border-radius: 0;
  object-fit: cover;
  animation: abyss-hero-develop 1.5s cubic-bezier(0.2, 0.7, 0.2, 1) 0.1s both;
}
@keyframes abyss-hero-develop {
  from {
    filter: brightness(0.3) saturate(0.5);
  }
}
/* 문이 닫혀 있는 동안에는 어두운 채로 기다린다 */
:root.abyss-gate-pending:not(:has(.abyss-gate.is-opening)) .abyss-hero__img {
  animation-play-state: paused;
}
/* 밝은 그림이 어둠 속에서 튀지 않게 가장자리만 살짝 가라앉힌다 */
.abyss-hero__frame::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  box-shadow: inset 0 0 70px rgba(0, 0, 0, 0.28);
}
:root[saved-theme="light"] .abyss-hero__frame::after {
  box-shadow: inset 0 0 50px rgba(60, 40, 20, 0.1);
}

/* 모바일: 테두리 없이 화면 끝까지 */
@media (max-width: 800px) {
  .abyss-hero,
  :root[saved-theme="light"] .abyss-hero {
    margin: 0 -1rem;
    padding: 0;
    border: 0;
    border-bottom: 1px solid var(--rule);
    box-shadow: none;
  }
  .abyss-hero::before,
  .abyss-hero::after {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .abyss-hero__img {
    animation: none;
  }
}
`

export const AbyssHero = () => {
  const Component = ({ fileData, cfg, ctx }) => {
    if (fileData?.slug !== "index") return null
    // 주소는 사이트 루트 기준 절대 경로로 쓴다. Quartz 는 SPA 로 페이지를 옮길 때 src·href 의
    // 상대 경로만 고쳐 주고 srcset 은 그대로 두므로, "./static/…" 이면 하위 폴더 문서
    // (예: 분류/문서)에서 로고를 눌러 홈으로 올 때 "분류/static/…" 을 찾다가 그림이 깨진다.
    // 기본 경로는 Quartz(renderPage)와 같은 규칙: 로컬 미리보기(--serve)는 "", 배포는 baseUrl 의 경로.
    const basePath =
      ctx?.argv?.serve || !cfg?.baseUrl
        ? ""
        : new URL(`https://${cfg.baseUrl}`).pathname.replace(/\/$/, "")
    const src = (w) => `${basePath}/static/brand/hero-${w}.webp`
    const title = cfg?.pageTitle ?? ""
    return jsx("figure", {
      class: "abyss-hero",
      children: jsx("div", {
        class: "abyss-hero__frame",
        children: jsx("img", {
          class: "abyss-hero__img",
          src: src(1600),
          srcset: SIZES.map((w) => `${src(w)} ${w}w`).join(", "),
          // 모바일: 화면 폭 전체 / 태블릿: 탐색기 칸을 뺀 폭 / PC: 탐색기 칸을 뺀 폭, 최대 76rem
          sizes:
            "(max-width: 800px) 100vw, (max-width: 1200px) calc(100vw - 21rem), (max-width: 1584px) calc(100vw - 23rem), 76rem",
          width: HERO_W,
          height: HERO_H,
          alt: `${title} — 붉은 사과를 든 인물 위에 놓인 로고`,
          decoding: "async",
          fetchpriority: "high",
        }),
      }),
    })
  }

  Component.displayName = "AbyssHero"
  Component.css = css
  return Component
}

export default AbyssHero
