// The choreography is driven by data-stage / data-active selectors and 40 keyframe timelines, so it ships as one
// stylesheet. Unlayered on purpose: it must win over the studio components' base-layer styles on the same elements
export const STYLES = `
@font-face {
  font-family: 'Fundra Sans Fallback';
  src: local('Arial'), local('ArialMT');
  font-weight: 400 500;
  size-adjust: 103%;
  ascent-override: 103.5%;
  descent-override: 29.1%;
  line-gap-override: 0%;
}

@font-face {
  font-family: 'Fundra Sans Fallback';
  src: local('Arial Bold'), local('Arial-BoldMT');
  font-weight: 600 800;
  size-adjust: 100.6%;
  ascent-override: 106%;
  descent-override: 29.8%;
  line-gap-override: 0%;
}

@font-face {
  font-family: 'Fundra Display Fallback';
  src: local('Arial'), local('ArialMT');
  font-weight: 400 500;
  size-adjust: 94.4%;
  ascent-override: 95.3%;
  descent-override: 21.2%;
  line-gap-override: 0%;
}

@font-face {
  font-family: 'Fundra Display Fallback';
  src: local('Arial Bold'), local('Arial-BoldMT');
  font-weight: 600 800;
  size-adjust: 92.9%;
  ascent-override: 96.9%;
  descent-override: 21.5%;
  line-gap-override: 0%;
}

.fd-root {
  --fd-nav-space: 69px;
  --font-fd-sans: 'Manrope', 'Fundra Sans Fallback', ui-sans-serif, system-ui, sans-serif;
  --font-fd-display: 'Anek Latin', 'Fundra Display Fallback', 'Manrope', ui-sans-serif, sans-serif;
  --fd-page: var(--background);
  --fd-ink: var(--foreground);
  --fd-soft: var(--muted-foreground);
  --fd-line: var(--border);
  --fd-accent: var(--primary);
  --fd-surface: var(--card);

  background: var(--fd-page);
  color: var(--fd-ink);
  font-family: var(--font-fd-sans);
}

.dark .fd-root .fd-rig {
  --fd-ink: #16190f;
  --fd-soft: #4d5446;
  --fd-grey: #7c8474;
  --fd-line: rgb(22 25 15 / 0.1);
  --fd-accent: #1f8a55;
  --fd-accent-rgb: 31 138 85;
  --fd-shade: 22 25 15;
  --fd-edge: 22 25 15;

  color: var(--fd-ink);
}

.dark .fd-root .fd-primary {
  background: linear-gradient(180deg, #d6ff4a, #c2ef22);
  color: #16190f;
}

.dark .fd-root .fd-primary-badge {
  background: #16190f;
  color: var(--fd-lime);
  box-shadow: none;
}

.dark .fd-root .fd-avatar-more {
  background: #1d2416;
}

.dark .fd-root .fd-dropdown-feature {
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.06);
}

.fd-root {
  transition: background-color 1.1s ease;
}

.fd-root:has(.fd-area[data-stage='0']),
.fd-root:has(.fd-area[data-stage='1']) {
  background-color: var(--fd-panel);
}

.fd-bar {
  transition:
    opacity 0.8s ease,
    transform 0.9s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.fd-root:has(.fd-area[data-stage='0']) .fd-bar,
.fd-root:has(.fd-area[data-stage='1']) .fd-bar {
  opacity: 0;
  transform: translateY(-16px);
  pointer-events: none;
}

.fd-frame {
  padding-left: 8px;
  padding-right: 8px;
}

@media (min-width: 640px) {
  .fd-frame {
    padding-left: 12px;
    padding-right: 12px;
  }
}

@media (min-width: 1024px) {
  .fd-frame {
    padding-left: max(14px, 1.8vw);
    padding-right: max(14px, 1.8vw);
  }
}

.fd-container {
  width: 100%;
  max-width: 120rem;
  margin-inline: auto;
  padding-inline: 12px;
}

@media (min-width: 640px) {
  .fd-container {
    padding-inline: 20px;
  }
}

@media (min-width: 1024px) {
  .fd-container {
    padding-inline: max(28px, 2vw);
  }
}

.fd-bar {
  border-bottom: 1px solid transparent;
}

.fd-bar[data-solid='true'] {
  background: var(--fd-surface);
  border-color: var(--fd-line);
  box-shadow: 0 10px 30px -24px rgb(var(--fd-shade) / 0.5);
}

.fd-outline {
  background: var(--fd-surface);
  border: 1px solid rgb(var(--fd-edge) / 0.16);
  box-shadow: 0 1px 2px rgb(var(--fd-shade) / 0.06);
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease;
}

@media (hover: hover) {
  .fd-outline:hover {
    background: var(--fd-surface-hover);
    border-color: rgb(var(--fd-accent-rgb) / 0.35);
  }
}

.fd-menu {
  background: var(--fd-surface);
  border: 1px solid var(--fd-line);
  box-shadow: 0 24px 48px -24px rgb(var(--fd-shade) / 0.4);
}

.fd-dropdown {
  background: var(--fd-surface);
  border: 1px solid rgb(var(--fd-accent-rgb) / 0.12);
  box-shadow:
    0 2px 6px rgb(var(--fd-shade) / 0.06),
    0 30px 60px -24px rgb(var(--fd-shade) / 0.35);
  transform-origin: top center;
  animation: fd-drop-in 0.22s cubic-bezier(0.23, 1, 0.32, 1) both;
}

@keyframes fd-drop-in {
  from {
    opacity: 0;
    transform: translateY(-6px) scale(0.98);
  }
}

.fd-dropdown-feature {
  background:
    radial-gradient(90% 70% at 100% 0%, rgb(200 246 42 / 0.35), transparent 60%),
    linear-gradient(160deg, #262b1d 0%, #16190f 100%);
}

.fd-dropdown-feature .fd-primary {
  background: linear-gradient(180deg, #d6ff4a, #c2ef22);
  color: #16190f;
}

.fd-dropdown-feature .fd-primary-badge {
  background: #16190f;
  color: #fff;
}

.fd-dropdown-item {
  background: var(--fd-surface);
  border: 1px solid rgb(var(--fd-edge) / 0.09);
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease,
    box-shadow 0.25s ease,
    transform 0.25s cubic-bezier(0.23, 1, 0.32, 1);
}

.fd-dropdown-icon {
  color: var(--fd-soft);
  border: 1px solid rgb(var(--fd-edge) / 0.12);
  transition:
    color 0.2s ease,
    border-color 0.2s ease;
}

.fd-dropdown-tag {
  background: var(--fd-lime);
  color: #1b1b1b;
}

.fd-dropdown-arrow {
  opacity: 0;
  transform: translate(-3px, 3px);
  transition:
    opacity 0.2s ease,
    transform 0.25s cubic-bezier(0.23, 1, 0.32, 1);
}

.fd-dropdown-all {
  background: var(--fd-surface-hover);
  transition: background-color 0.2s ease;
}

@media (hover: hover) {
  .fd-dropdown-item:hover {
    background: var(--fd-surface-hover);
    border-color: rgb(var(--fd-accent-rgb) / 0.6);
    box-shadow: 0 10px 22px -14px rgb(var(--fd-accent-rgb) / 0.55);
    transform: translateY(-2px);
  }

  .fd-dropdown-item:hover .fd-dropdown-icon {
    color: var(--fd-accent);
    border-color: var(--fd-accent);
  }

  .fd-dropdown-item:hover .fd-dropdown-arrow {
    opacity: 1;
    transform: translate(0, 0);
  }

  .fd-dropdown-all:hover {
    background: var(--fd-surface-press);
  }
}

.fd-dropdown-item:focus-visible,
.fd-dropdown-all:focus-visible,
.fd-dropdown-feature:focus-visible {
  outline: 2px solid var(--fd-accent);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .fd-dropdown {
    animation: none;
  }
}

.fd-panel {
  min-height: calc(100dvh - var(--fd-nav-space));
}

.fd-area {
  min-height: calc(100dvh - var(--fd-nav-space) - 14px);
  background: var(--fd-panel);
  border-radius: 28px;
}

@media (min-width: 1024px) {
  .fd-area {
    height: calc(100dvh - var(--fd-nav-space) - 14px);
    min-height: 720px;
    border-radius: 36px;
  }
}

.fd-primary {
  background: linear-gradient(180deg, #2a2f22, #16190f);
  color: #fff;
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.14),
    0 1px 2px rgb(var(--fd-shade) / 0.18),
    0 6px 16px -6px rgb(var(--fd-shade) / 0.35);
  transition:
    transform 0.25s cubic-bezier(0.23, 1, 0.32, 1),
    box-shadow 0.25s ease;
}

.fd-primary-badge {
  background: var(--fd-lime);
  color: #16190f;
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.5);
}

.fd-arrow-out,
.fd-arrow-in {
  transition: transform 0.35s cubic-bezier(0.23, 1, 0.32, 1);
}

.fd-arrow-in {
  transform: translateX(-160%);
}

.fd-outline-button {
  background: var(--fd-outline-fill);
  box-shadow: inset 0 0 0 1.5px rgb(var(--fd-edge) / 0.18);
  transition:
    background-color 0.2s ease,
    box-shadow 0.2s ease;
}

@media (hover: hover) {
  .fd-primary:hover {
    transform: translateY(-1px);
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 0.14),
      0 1px 2px rgb(var(--fd-shade) / 0.18),
      0 10px 20px -8px rgb(var(--fd-shade) / 0.4);
  }

  .fd-primary:hover .fd-arrow-out,
  .fd-dropdown-feature:hover .fd-arrow-out {
    transform: translateX(160%);
  }

  .fd-primary:hover .fd-arrow-in,
  .fd-dropdown-feature:hover .fd-arrow-in {
    transform: translateX(0);
  }

  .fd-outline-button:hover {
    background: var(--fd-surface);
    box-shadow: inset 0 0 0 1.5px rgb(var(--fd-edge) / 0.5);
  }
}

.fd-primary:active {
  transform: scale(0.98);
}

.fd-primary:focus-visible,
.fd-outline-button:focus-visible {
  outline: 2px solid var(--fd-accent);
  outline-offset: 3px;
}

.fd-headline {
  font-family: var(--font-fd-display);
  font-size: clamp(1.9rem, 10vw, 3.4rem);
  font-weight: 700;
  line-height: 0.98;
  letter-spacing: -0.03em;
  color: var(--fd-ink);
}

.fd-headline-light {
  font-weight: 400;
  color: var(--fd-soft);
}

.fd-accent-word {
  font-style: italic;
  font-weight: 800;
  letter-spacing: -0.04em;
  background: linear-gradient(100deg, var(--fd-accent-from) 0%, var(--fd-accent-to) 100%);

  
  text-shadow: none;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;

  
  display: inline-block;
  padding: 0.02em 0.16em 0.08em 0.08em;
  margin: 0 -0.1em 0 -0.06em;
}

.fd-body {
  text-wrap: pretty;
}

.fd-outline:focus-visible,
.fd-bar .fd-primary:focus-visible {
  outline: 2px solid var(--fd-accent);
  outline-offset: 3px;
}

.fd-rule {
  border-top: 1px solid var(--fd-line);
}

.fd-wordmark {
  font-family: var(--font-fd-display);
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.04em;
}

.fd-wordmark-dot {
  width: 0.24em;
  height: 0.24em;
  margin-left: 0.08em;
  border-radius: 0.06em;
  background: var(--fd-accent);
  transform: translateY(0.1em);
}

.fd-focus {
  position: relative;
  display: inline-block;
  padding: 0.02em 0.16em 0.08em 0.12em;
}

.fd-focus-text {
  color: #16190f;
  font-weight: 600;
  background: linear-gradient(transparent 18%, var(--fd-lime) 18% 88%, transparent 88%);
  border-radius: 0.08em;
  padding: 0 0.08em;
}

.fd-focus-corner {
  position: absolute;
  width: 0.26em;
  height: 0.26em;
  border: 0 solid var(--fd-ink);
  animation:
    fd-focus-in 0.7s cubic-bezier(0.23, 1, 0.32, 1) 0.35s both,
    fd-focus-hunt 3.2s cubic-bezier(0.45, 0, 0.2, 1) 1.4s infinite;
}

[data-active='false'] .fd-focus-corner {
  animation-play-state: paused;
}

.fd-focus-tl {
  top: -0.02em;
  left: -0.04em;
  border-top-width: 0.055em;
  border-left-width: 0.055em;
  border-top-left-radius: 0.07em;
  --fd-focus-from: -0.12em, -0.12em;
  --fd-focus-out: -0.07em, -0.07em;
  --fd-focus-snap: 0.025em, 0.025em;
}

.fd-focus-tr {
  top: -0.02em;
  right: -0.04em;
  border-top-width: 0.055em;
  border-right-width: 0.055em;
  border-top-right-radius: 0.07em;
  --fd-focus-from: 0.12em, -0.12em;
  --fd-focus-out: 0.07em, -0.07em;
  --fd-focus-snap: -0.025em, 0.025em;
}

.fd-focus-bl {
  bottom: 0;
  left: -0.04em;
  border-bottom-width: 0.055em;
  border-left-width: 0.055em;
  border-bottom-left-radius: 0.07em;
  --fd-focus-from: -0.12em, 0.12em;
  --fd-focus-out: -0.07em, 0.07em;
  --fd-focus-snap: 0.025em, -0.025em;
}

.fd-focus-br {
  bottom: 0;
  right: -0.04em;
  border-bottom-width: 0.055em;
  border-right-width: 0.055em;
  border-bottom-right-radius: 0.07em;
  --fd-focus-from: 0.12em, 0.12em;
  --fd-focus-out: 0.07em, 0.07em;
  --fd-focus-snap: -0.025em, -0.025em;
}

@keyframes fd-focus-in {
  from {
    opacity: 0;
    transform: translate(var(--fd-focus-from));
  }

  to {
    opacity: 1;
    transform: translate(0, 0);
  }
}

@keyframes fd-focus-hunt {
  0%,
  100% {
    transform: translate(0, 0);
  }

  14% {
    transform: translate(var(--fd-focus-out));
  }

  24% {
    transform: translate(var(--fd-focus-snap));
  }

  32% {
    transform: translate(0, 0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .fd-focus-corner {
    animation: none;
  }
}

.fd-eyebrow {
  background: var(--fd-surface);
  border: 1px solid rgb(var(--fd-edge) / 0.08);
  box-shadow: 0 4px 14px -8px rgb(var(--fd-shade) / 0.3);
  color: var(--fd-ink);
}

.fd-live-badge {
  background: var(--fd-lime);
  color: #16190f;
}

.fd-skill-tick {
  background: rgb(var(--fd-accent-rgb) / 0.14);
  color: var(--fd-accent);
}

.fd-scene-wrap {
  width: 700px;
  max-width: 100%;
  height: 630px;
  perspective: 1600px;
  perspective-origin: 47% 40%;
}

.fd-scene {
  transform: translateX(-50%);
  transform-origin: top center;
  transform-style: preserve-3d;
}

@media (min-width: 1024px) and (max-width: 1279px) {
  .fd-scene-wrap {
    width: 735px;
    height: 519px;
  }

  .fd-scene {
    transform: translateX(-50%) scale(1.05);
  }
}

@media (min-width: 1280px) {
  .fd-scene-wrap {
    width: 980px;
    height: 692px;
  }

  .fd-scene {
    transform: translateX(-50%) scale(1.4);
  }
}

@media (max-width: 639px) {
  .fd-scene-wrap {
    width: 100%;
    height: 320px;
  }

  .fd-scene {
    transform: translateX(-50%) scale(0.5);
  }
}

.fd-enter {
  opacity: 0;
}

[data-stage='2'] .fd-enter {
  animation: fd-enter 0.9s cubic-bezier(0.25, 0.8, 0.25, 1) var(--fd-enter-delay, 0s) both;
}

@keyframes fd-enter {
  from {
    opacity: 0;
    transform: translateY(22px);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

.fd-scene-enter {
  transform-origin: 50% 12%;
  transition: transform 2s cubic-bezier(0.65, 0, 0.35, 1);
  animation: fd-fade-up 0.7s ease-out 0.05s both;
}

.fd-pose-lying {
  transform: translateY(var(--fd-lie-drop)) rotateX(var(--fd-lie-angle));
}

.fd-area {
  --fd-lie-angle: 62deg;

  
  --fd-lie-drop: 90px;
}

@media (max-height: 800px) {
  .fd-area {
    --fd-lie-drop: 140px;
  }
}

.fd-scene-wrap {
  transition:
    perspective 2s cubic-bezier(0.65, 0, 0.35, 1),
    perspective-origin 2s cubic-bezier(0.65, 0, 0.35, 1);
}

[data-stage='0'] .fd-scene-wrap {
  perspective: 1100px;
  perspective-origin: 50% -10%;
}

@keyframes fd-fade-up {
  from {
    opacity: 0;
  }
}

.fd-intro > * {
  animation: fd-rise 0.8s cubic-bezier(0.25, 0.8, 0.25, 1) 0.1s both;
}

@keyframes fd-rise {
  from {
    transform: translateY(22px);
  }
}

.fd-intro > * + * {
  animation-delay: 0.25s;
}

.fd-intro {
  transition:
    opacity 0.45s ease,
    transform 0.6s cubic-bezier(0.45, 0, 0.25, 1);
}

[data-stage='1'] .fd-intro,
[data-stage='2'] .fd-intro {
  opacity: 0;
  transform: translateY(-50px);
}

[data-stage='1'] .fd-intro {
  transition-delay: var(--fd-intro-hold);
}

.fd-area {
  
  --fd-intro-hold: 1.4s;
}

.fd-intro-title {
  font-family: var(--font-fd-sans);
  font-size: clamp(2.4rem, 1.3rem + 3vw, 4.3rem);
  font-weight: 800;
  line-height: 1.04;
  letter-spacing: -0.045em;
  color: var(--fd-ink);
}

.fd-intro-accent {
  background: linear-gradient(95deg, var(--fd-accent-from), var(--fd-intro-mid) 60%, var(--fd-intro-end));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  padding-bottom: 0.06em;
}

.fd-wave {
  width: 1100px;
  height: 1100px;
  margin: -550px 0 0 -550px;
  border: 1.5px solid rgb(31 138 85 / 0.22);
  box-shadow: inset 0 0 60px rgb(200 246 42 / 0.12);
  opacity: 0;
  transform: scale(0.15);
  animation: fd-wave linear infinite;
}

@keyframes fd-wave {
  0% {
    opacity: 0;
    transform: scale(0.15);
  }

  15% {
    opacity: 1;
  }

  100% {
    opacity: 0;
    transform: scale(1.25);
  }
}

.fd-waves {
  transition: opacity 1s ease;
}

[data-stage='2'] .fd-waves {
  opacity: 0;
}

[data-stage='2'] .fd-wave {
  animation-play-state: paused;
  transition: none;
}

[data-active='false'] .fd-wave {
  animation-play-state: paused;
}

.fd-round-button {
  background: #fff;
  box-shadow:
    0 1px 2px rgb(var(--fd-shade) / 0.06),
    0 6px 14px -8px rgb(var(--fd-shade) / 0.3);
}

.fd-pocket {
  background:
    radial-gradient(120% 90% at 85% 0%, rgb(200 246 42 / 0.22), transparent 55%),
    linear-gradient(165deg, #2c3a1a 0%, #1a2210 60%, #141a0c 100%);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.12),
    0 -6px 14px -6px rgb(10 14 5 / 0.35),
    0 18px 30px -16px rgb(20 30 8 / 0.6);
}

.fd-pocket-stitch {
  border: 1.5px dashed rgb(200 246 42 / 0.4);
  pointer-events: none;
}

.fd-pocket-back {
  background: linear-gradient(180deg, #9ab84a, #7f9b33);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.3);
}

.fd-pocket-pill {
  background: var(--fd-lime);
  color: var(--fd-ink);
}

.fd-pocket-icon {
  background: rgb(255 255 255 / 0.1);
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.16);
  color: #fff;
}

.fd-add-friend {
  border: 1.5px dashed rgb(var(--fd-accent-rgb) / 0.5);
  background: rgb(var(--fd-accent-rgb) / 0.06);
}

.fd-app-avatar {
  box-shadow:
    0 0 0 2px #fff,
    0 2px 6px rgb(var(--fd-shade) / 0.2);
}

.fd-merchant-tile {
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.22),
    0 2px 6px -3px rgb(var(--fd-shade) / 0.3);
}

.fd-action {
  background: #fff;
  color: var(--fd-ink);
  box-shadow:
    0 1px 3px rgb(var(--fd-shade) / 0.1),
    inset 0 0 0 1px rgb(var(--fd-shade) / 0.05);
}

.fd-action-main {
  background: var(--fd-ink);
  color: var(--fd-lime);
}

.fd-ai-pill {
  background: rgb(var(--fd-shade) / 0.06);
  color: var(--fd-soft);
}

.fd-ai-pill-on {
  background: var(--fd-ink);
  color: #fff;
}

@media (min-width: 1024px) {
  .fd-side {
    width: min(30rem, calc(50% - 175px));
  }
}

@media (min-width: 1280px) {
  .fd-side {
    width: min(30rem, calc(50% - 225px));
  }
}

@media (min-width: 1024px) {
  .fd-side-left {
    container-type: inline-size;
  }

  .fd-side-left .fd-headline {
    font-size: clamp(1.9rem, 11cqi, 4rem);
  }
}

@media (min-width: 1024px) {
  .fd-side-right {
    width: fit-content;
    max-width: min(30rem, calc(50% - 175px));
  }
}

@media (min-width: 1280px) {
  .fd-side-right {
    max-width: min(30rem, calc(50% - 225px));
  }
}

.fd-avatar-face,
.fd-avatar-more {
  box-shadow: 0 0 0 3px var(--fd-panel);
  color: var(--fd-ink);
}

.fd-avatar-more {
  background: var(--fd-ink);
  color: var(--fd-lime);
}

.fd-3d,
.fd-rig {
  transform-style: preserve-3d;
}

.fd-rig {
  transition: transform 0.7s cubic-bezier(0.23, 1, 0.32, 1);
}

.fd-floor {
  background: radial-gradient(closest-side, rgb(var(--fd-shade) / 0.28), transparent);
  transform: translateY(20px) rotateX(80deg) translateZ(-40px);
}

.fd-phone {
  background:
    linear-gradient(
      115deg,
      rgb(255 255 255 / 0.55) 0%,
      transparent 22%,
      transparent 70%,
      rgb(255 255 255 / 0.35) 88%,
      transparent 100%
    ),
    linear-gradient(160deg, #f5f6f8 0%, #cfd2d8 16%, #eef0f3 32%, #a7abb3 52%, #e3e5e9 72%, #b4b8bf 88%, #dfe1e5 100%);
  box-shadow:
    inset 0 0 0 1px rgb(255 255 255 / 0.9),
    inset 0 0 0 2.5px rgb(140 145 155 / 0.45),
    inset 0 2px 1px rgb(255 255 255 / 0.9),
    inset 0 -2px 2px rgb(90 95 105 / 0.25);
}

.fd-phone::before {
  content: '';
  position: absolute;
  inset: 5px;
  border-radius: 39px;
  background: #0a0b0d;
  box-shadow: 0 0 0 1px rgb(90 95 105 / 0.35);
}

.fd-phone-side {
  background: linear-gradient(160deg, #c6c9cf, #8d9199 60%, #b0b4bb);
  transform: translateZ(-12px) translateY(4px);
  box-shadow: 0 46px 80px -24px rgb(40 44 52 / 0.45);
}

.fd-phone-button {
  background: linear-gradient(90deg, #9da1a9, #e9ebee 45%, #b9bdc4);
  box-shadow: 0 1px 2px rgb(40 44 52 / 0.25);
}

.fd-screen {
  background: #fff;
}

.fd-island {
  z-index: 3;
  background: #0b0d07;
}

.fd-avatar {
  background: linear-gradient(140deg, #ffd9c2, #f7b89a);
  color: #5a2a12;
}

.fd-icon-button {
  background: #fff;
  box-shadow: 0 1px 3px rgb(var(--fd-shade) / 0.1);
}

.fd-bell-dot {
  background: #e5484d;
  box-shadow: 0 0 0 1.5px #fff;
}

.fd-home-bar {
  background: rgb(var(--fd-shade) / 0.25);
}

.fd-card-well {
  border: 1.5px dashed transparent;
  transition: border-color 0.6s ease 0.3s;
}

.fd-card-cast {
  background: rgb(80 110 0 / 0.35);
  filter: blur(14px);
  opacity: 0;
  transition: opacity 0.8s ease 0.3s;
}

.fd-card-well-empty {
  border-color: rgb(var(--fd-shade) / 0.14);
}

.fd-card-well-empty .fd-card-cast {
  opacity: 1;
}

.fd-home {
  background:
    radial-gradient(90% 60% at 20% 10%, #fbfdf5, transparent 70%), linear-gradient(170deg, #eef4e2 0%, #dfeacd 100%);
  animation: fd-home-in 0.5s ease both;
}

@keyframes fd-home-in {
  from {
    opacity: 0;
  }
}

.fd-fundra-icon {
  background: linear-gradient(150deg, #e2fb78, #c2ea2c);
  color: var(--fd-ink);
  box-shadow:
    0 0 0 3px rgb(255 255 255 / 0.9),
    0 0 22px rgb(200 246 42 / 0.9);
}

.fd-fundra-icon .fd-wordmark-dot {
  display: none;
}

.fd-home-press {
  animation: fd-icon-press 0.3s ease 2.15s both;
}

@keyframes fd-icon-press {
  50% {
    transform: scale(0.88);
    background: rgb(22 25 15 / 0.1);
  }
}

.fd-cursor {
  opacity: 0;
  animation: fd-cursor 1.9s cubic-bezier(0.45, 0, 0.2, 1) var(--fd-cursor-delay, 0s) both;
}

.fd-cursor-home {
  --fd-cursor-delay: 0.9s;
}

.fd-cursor-pay {
  --fd-cursor-delay: 0.7s;
}

.fd-cursor-allow {
  --fd-cursor-delay: 0.5s;
}

.fd-cursor-link {
  --fd-cursor-delay: 0.3s;
}

@keyframes fd-cursor {
  0% {
    opacity: 0;
    transform: translate(70px, 80px);
  }

  15% {
    opacity: 1;
  }

  60% {
    transform: translate(0, 0) scale(1);
  }

  68% {
    transform: translate(0, 0) scale(0.84);
  }

  76% {
    transform: translate(0, 0) scale(1);
  }

  90% {
    opacity: 1;
  }

  100% {
    opacity: 0;
    transform: translate(4px, 6px);
  }
}

.fd-click-ripple {
  border: 2px solid var(--fd-ink);
  background: rgb(200 246 42 / 0.55);
  opacity: 0;
  animation: fd-ripple 0.6s ease-out calc(var(--fd-cursor-delay, 0s) + 1.25s) both;
}

@keyframes fd-ripple {
  from {
    opacity: 1;
    transform: scale(0.3);
  }

  to {
    opacity: 0;
    transform: scale(1.6);
  }
}

.fd-dock {
  background: rgb(255 255 255 / 0.55);
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.7);
}

.fd-app-open {
  background: #fff;
  animation: fd-app-open 0.55s cubic-bezier(0.2, 0.9, 0.2, 1) both;
}

@keyframes fd-app-open {
  from {
    transform: scale(0.2);
    border-radius: 60px;
  }
}

.fd-app-splash {
  background: linear-gradient(160deg, #e2fb78, #c2ea2c);
  color: var(--fd-ink);
  pointer-events: none;
  animation: fd-splash-out 0.35s ease 1.25s both;
}

.fd-app-splash .fd-wordmark-dot {
  display: none;
}

.fd-splash-mark {
  animation: fd-splash-mark 0.6s cubic-bezier(0.34, 1.4, 0.64, 1) 0.15s both;
}

@keyframes fd-splash-mark {
  from {
    opacity: 0;
    transform: scale(0.82);
  }
}

.fd-splash-track {
  background: rgb(27 31 6 / 0.15);
  animation: fd-fade-up 0.3s ease 0.35s both;
}

.fd-splash-fill {
  background: var(--fd-ink);
  animation: fd-splash-fill 0.75s cubic-bezier(0.45, 0, 0.2, 1) 0.4s both;
}

.fd-splash-boot {
  animation: none;
}

.fd-splash-boot .fd-splash-mark {
  animation-delay: 0.3s;
}

.fd-splash-boot .fd-splash-track {
  animation-delay: 0.5s;
}

.fd-splash-boot .fd-splash-fill {
  animation-duration: 2s;
  animation-delay: 0.55s;
}

.fd-app-direct {
  animation: none;
}

.fd-splash-handoff {
  animation: fd-splash-out 0.45s ease 0.15s both;
}

.fd-splash-handoff .fd-splash-mark,
.fd-splash-handoff .fd-splash-track,
.fd-splash-handoff .fd-splash-fill {
  animation: none;
}

@keyframes fd-splash-fill {
  from {
    transform: scaleX(0);
  }
}

@keyframes fd-splash-out {
  to {
    opacity: 0;
    visibility: hidden;
  }
}

.fd-app-card-in {
  animation: fd-card-in 0.5s ease 0.3s both;
}

@keyframes fd-card-in {
  from {
    opacity: 0;
  }
}

.fd-agent-strip {
  background: var(--fd-ink);
  color: #fff;
}

.fd-agent-mark {
  background: var(--fd-lime);
  color: var(--fd-ink);
}

.fd-live-dot {
  background: var(--fd-lime);
  animation: fd-live 1.4s ease-in-out infinite alternate;
}

@keyframes fd-live {
  to {
    opacity: 0.25;
  }
}

.fd-app-card {
  color: #1b1f06;
  background:
    radial-gradient(120% 90% at 100% 100%, rgb(60 90 0 / 0.22), transparent 60%),
    linear-gradient(140deg, #e6fb84 0%, #c6ec34 48%, #a4d418 100%);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.6),
    inset 0 -1px 0 rgb(60 80 0 / 0.2),
    0 24px 40px -18px rgb(60 80 0 / 0.55);
}

.fd-card-glyph {
  color: rgb(255 255 255 / 0.62);
  -webkit-mask-image: linear-gradient(160deg, #000 25%, transparent 80%);
  mask-image: linear-gradient(160deg, #000 25%, transparent 80%);
  filter: drop-shadow(0 1px 0 rgb(60 90 0 / 0.18));
}

.fd-card-ring-a {
  background: rgb(27 31 6 / 0.85);
}

.fd-card-ring-b {
  background: rgb(255 255 255 / 0.85);
}

.fd-card-glint {
  background: linear-gradient(105deg, transparent 35%, rgb(255 255 255 / 0.55) 48%, transparent 60%);
  transform: translateX(-120%);
  animation: fd-glint 5s ease-in-out 1s infinite;
}

@keyframes fd-glint {
  0%,
  60% {
    transform: translateX(-120%);
  }

  85%,
  100% {
    transform: translateX(120%);
  }
}

.fd-history-row + 
.fd-stage {
  opacity: 0;
}

.fd-stage-check,
.fd-stage-work {
  background: rgb(var(--fd-shade) / 0.07);
  color: var(--fd-soft);
}

.fd-stage-check {
  animation:
    fd-stage-in 0.25s ease 0.6s both,
    fd-stage-out 0.2s ease 1.3s forwards;
}

.fd-stage-work {
  animation:
    fd-stage-in 0.25s ease 1.4s both,
    fd-stage-out 0.2s ease 2.15s forwards;
}

.fd-stage-done {
  animation: fd-stage-in 0.3s cubic-bezier(0.23, 1, 0.32, 1) 2.25s both;
}

@keyframes fd-stage-in {
  from {
    opacity: 0;
    transform: translateY(3px);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes fd-stage-out {
  from {
    opacity: 1;
  }

  to {
    opacity: 0;
  }
}

.fd-badge-result {
  background: rgb(200 246 42 / 0.55);
  color: var(--fd-ink);
}

.fd-spinner {
  animation: fd-spinner 0.8s linear infinite;
}

@keyframes fd-spinner {
  to {
    transform: rotate(360deg);
  }
}

.fd-bill {
  box-shadow: 0 2px 6px -3px rgb(var(--fd-shade) / 0.3);
  transition: box-shadow 0.35s ease 0.6s;
}

.fd-bill-active {
  box-shadow:
    0 0 0 2px #fff,
    0 0 0 4px var(--fd-lime);
}

.fd-bill-done {
  color: #1f8a55;
}

.fd-history-row {
  background-image: linear-gradient(rgb(var(--fd-shade) / 0.08), rgb(var(--fd-shade) / 0.08));
  background-position: 54px 0;
  background-size: calc(100% - 62px) 1px;
  background-repeat: no-repeat;
}

.fd-row-badge {
  animation: fd-badge-in 0.4s cubic-bezier(0.23, 1, 0.32, 1) both;
}

@keyframes fd-badge-in {
  from {
    opacity: 0;
    transform: scale(0.7);
  }
}

.fd-history-row {
  border-radius: 12px;
  transition:
    background-color 0.35s ease,
    box-shadow 0.35s ease;
}

.fd-history-row.fd-history-row-focus {
  background: #fff;
  box-shadow:
    0 0 0 2px var(--fd-lime),
    0 10px 22px -12px rgb(var(--fd-shade) / 0.35);
  transition-delay: 0.6s;
}

.fd-list-scan {
  background: linear-gradient(180deg, transparent 0 44%, rgb(200 246 42 / 0.45) 49%, #b5e51a 50%, transparent 51%);
  opacity: 0;
  animation: fd-list-sweep 1.9s cubic-bezier(0.45, 0, 0.55, 1) 0.15s both;
}

@keyframes fd-list-sweep {
  0% {
    opacity: 1;
    transform: translateY(-50%);
  }

  92% {
    opacity: 1;
  }

  100% {
    opacity: 0;
    transform: translateY(50%);
  }
}

.fd-page-scroll {
  transition: transform 0.9s cubic-bezier(0.45, 0, 0.2, 1);
}

.fd-app-header {
  background: #fff;
  transition: box-shadow 0.3s ease;
}

.fd-app-header-scrolled {
  box-shadow: 0 1px 0 rgb(var(--fd-shade) / 0.08);
}

.fd-scroll-track {
  animation: fd-fade-up 0.3s ease-out both;
}

.fd-scroll-thumb {
  background: rgb(var(--fd-shade) / 0.32);
  transition: transform 0.9s cubic-bezier(0.45, 0, 0.2, 1);
}

.fd-orb-anchor {
  transform: translateZ(60px);
}

.fd-orb-in {
  animation: fd-orb-in 0.9s cubic-bezier(0.34, 1.56, 0.64, 1) 0.3s both;
}

.fd-orb {
  transition:
    transform 0.8s cubic-bezier(0.34, 1.56, 0.64, 1),
    opacity 0.6s ease;
}

.fd-orb-asleep .fd-orb {
  opacity: 0.55;
  transform: scale(0.72);
}

.fd-zzz {
  animation: fd-zzz 2.4s ease-in-out infinite;
}

@keyframes fd-zzz {
  0% {
    opacity: 0;
    transform: translate(0, 6px);
  }

  40% {
    opacity: 1;
  }

  100% {
    opacity: 0;
    transform: translate(8px, -12px);
  }
}

.fd-speech {
  background: #fff;
  border: 1px solid rgb(var(--fd-shade) / 0.07);
  box-shadow:
    0 1px 2px rgb(var(--fd-shade) / 0.05),
    0 22px 40px -20px rgb(var(--fd-shade) / 0.4);
  transform-origin: 30% 0;
  animation: fd-speech-in 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) 0.7s both;
}

@keyframes fd-speech-in {
  from {
    opacity: 0;
    transform: scale(0.6);
  }
}

.fd-speech-place {
  top: calc(100% + 32px);
  left: var(--fd-speech-left);
  border-top-left-radius: 6px;
}

.fd-speech-place .fd-speech-tail {
  top: -7px;
  left: var(--fd-tail-left);
}

@media (min-width: 1024px) {
  .fd-speech-place {
    top: 50%;
    right: calc(100% + 26px);
    left: auto;
    translate: 0 -50%;
    border-top-left-radius: 18px;
    transform-origin: 100% 50%;
  }

  
  .fd-speech-place .fd-speech-tail {
    top: 50%;
    right: -7px;
    left: auto;
    translate: 0 -50%;
    rotate: 135deg;
  }
}

.fd-speech-tail {
  background: #fff;
  border-top: 1px solid rgb(var(--fd-shade) / 0.07);
  border-left: 1px solid rgb(var(--fd-shade) / 0.07);
  border-top-left-radius: 3px;
}

.fd-bot-state {
  background: var(--fd-grey);
  transition: background-color 0.4s ease;
}

.fd-bot-state-on {
  background: #22c55e;
  box-shadow: 0 0 0 3px rgb(34 197 94 / 0.2);
}

@keyframes fd-orb-in {
  from {
    opacity: 0;
    transform: scale(0);
  }
}

.fd-orb {
  background:
    radial-gradient(circle at 34% 28%, #ffffff 0 8%, transparent 30%),
    radial-gradient(circle at 50% 50%, #e2ff7a, #b5e51a 55%, #6f9a00);
  color: var(--fd-ink);
  box-shadow:
    0 0 0 6px rgb(200 246 42 / 0.25),
    0 0 50px rgb(200 246 42 / 0.75),
    0 20px 30px -12px rgb(60 80 0 / 0.5);
}

.fd-orb-pulse {
  border: 2px solid #b5e51a;
  opacity: 0;
  animation: fd-pulse 1s ease-out both;
}

@keyframes fd-pulse {
  from {
    opacity: 0.9;
    transform: scale(1);
  }

  to {
    opacity: 0;
    transform: scale(2.1);
  }
}

.fd-ask {
  background: rgb(var(--fd-shade) / 0.28);
  animation: fd-fade-up 0.3s ease both;
}

.fd-ask-card {
  background: #fff;
  box-shadow: 0 24px 48px -20px rgb(var(--fd-shade) / 0.5);
  animation: fd-ask-in 0.45s cubic-bezier(0.2, 0.9, 0.25, 1) 0.1s both;
}

@keyframes fd-ask-in {
  from {
    opacity: 0;
    transform: translateY(18px) scale(0.95);
  }
}

.fd-ask-leave {
  animation: fd-ask-out 0.4s ease both;
}

.fd-ask-leave .fd-ask-card {
  animation: fd-ask-card-out 0.35s cubic-bezier(0.4, 0, 0.2, 1) both;
}

@keyframes fd-ask-out {
  to {
    opacity: 0;
    visibility: hidden;
  }
}

@keyframes fd-ask-card-out {
  to {
    transform: translateY(14px) scale(0.96);
  }
}

.fd-ask-tick {
  background: rgb(200 246 42 / 0.45);
  color: var(--fd-ink);
}

.fd-ask-deny {
  color: var(--fd-soft);
  background: rgb(var(--fd-shade) / 0.06);
}

.fd-ask-allow {
  background: var(--fd-ink);
  color: #fff;
  animation: fd-icon-press 0.3s ease 1.65s both;
}

.fd-ask-allowed {
  background: var(--fd-lime);
  color: var(--fd-ink);
  animation: fd-done-in 0.35s cubic-bezier(0.23, 1, 0.32, 1) 1.9s both;
}

.fd-ask-leave .fd-ask-allowed {
  opacity: 1;
  animation: none;
}

.fd-link:not(.fd-ask-leave) {
  animation-delay: 1.7s;
}

.fd-link:not(.fd-ask-leave) .fd-ask-card {
  animation-delay: 1.75s;
}

.fd-switch {
  background: rgb(var(--fd-shade) / 0.15);
  animation: fd-switch-on 0.25s ease var(--fd-switch-at, 0s) both;
}

.fd-switch-knob {
  box-shadow: 0 1px 2px rgb(var(--fd-shade) / 0.3);
  animation: fd-knob-on 0.25s cubic-bezier(0.23, 1, 0.32, 1) var(--fd-switch-at, 0s) both;
}

@keyframes fd-switch-on {
  from {
    background: rgb(var(--fd-shade) / 0.15);
  }

  to {
    background: #9cc90f;
  }
}

@keyframes fd-knob-on {
  to {
    transform: translateX(12px);
  }
}

.fd-link-done {
  background: rgb(200 246 42 / 0.55);
  color: var(--fd-ink);
  animation: fd-done-in 0.35s cubic-bezier(0.23, 1, 0.32, 1) 3.1s both;
}

.fd-note-slot {
  transform: translateX(var(--fd-note-shift, 0px)) translateZ(120px);
}

@media (min-width: 1536px) {
  .fd-note-slot {
    --fd-note-shift: 40px;
  }
}

@media (min-width: 1800px) {
  .fd-note-slot {
    --fd-note-shift: 68px;
  }
}

.fd-note-fly {
  animation: fd-note-fly 0.8s cubic-bezier(0.2, 0.9, 0.25, 1) 0.35s both;
}

@keyframes fd-note-fly {
  from {
    opacity: 0;
    transform: translate3d(-260px, 170px, -10px) scale(0.4);
  }
}

.fd-note-leave {
  pointer-events: none;
  animation: fd-note-leave 0.6s cubic-bezier(0.4, 0, 0.2, 1) both;
}

@keyframes fd-note-leave {
  to {
    opacity: 0;
    transform: translate3d(18px, -70px, 20px) scale(0.92);
  }
}

.fd-note {
  background: #fff;
  border: 1px solid rgb(var(--fd-shade) / 0.08);
  box-shadow:
    0 1px 2px rgb(var(--fd-shade) / 0.06),
    0 26px 50px -20px rgb(var(--fd-shade) / 0.4);
}

.fd-note-app {
  background: var(--fd-lime);
  color: var(--fd-ink);
}

.fd-note-app .fd-wordmark-dot {
  display: none;
}

.fd-note-action {
  background: var(--fd-ink);
  color: #fff;
}

.fd-goal {
  background: rgb(var(--fd-shade) / 0.08);
}

.fd-goal-fill {
  background: linear-gradient(90deg, #b5e51a, var(--fd-accent));
}

.fd-note-action-tapped {
  animation: fd-fade-out 0.2s ease 2.05s both;
}

.fd-note-done {
  background: #e4f6cf;
  color: #2c6408;
  animation: fd-done-in 0.4s cubic-bezier(0.23, 1, 0.32, 1) 2.1s both;
}

@keyframes fd-fade-out {
  to {
    opacity: 0;
  }
}

@keyframes fd-done-in {
  from {
    opacity: 0;
    transform: scale(0.85);
  }
}

.fd-verdict-saved {
  background: #e4f6cf;
  color: #2c6408;
}

.fd-verdict-flagged {
  background: #fff1d1;
  color: #8a5300;
}

.fd-verdict-blocked {
  background: #ffe3df;
  color: #b42318;
}

.fd-verdict-sorted {
  background: #e3eeff;
  color: #1d4f91;
}

.fd-verdict-paid {
  background: #e8f5ee;
  color: #1a6b43;
}

.fd-pop {
  animation: fd-pop 0.5s cubic-bezier(0.23, 1, 0.32, 1) both;
}

@keyframes fd-pop {
  from {
    opacity: 0.4;
    transform: translateY(4px);
  }
}

.fd-bot-tag {
  background: var(--fd-ink);
  color: var(--fd-lime);
}

.fd-typing {
  animation: fd-fade-out 0.15s ease 0.7s both;
}

.fd-typing-dot {
  background: var(--fd-grey);
  animation: fd-typing 0.9s ease-in-out infinite;
}

.fd-typing-dot:nth-child(2) {
  animation-delay: 0.15s;
}

.fd-typing-dot:nth-child(3) {
  animation-delay: 0.3s;
}

@keyframes fd-typing {
  0%,
  60%,
  100% {
    opacity: 0.35;
    transform: translateY(0);
  }

  30% {
    opacity: 1;
    transform: translateY(-3px);
  }
}

.fd-said {
  animation: fd-caption-in 0.45s cubic-bezier(0.23, 1, 0.32, 1) 0.75s both;
}

@keyframes fd-caption-in {
  from {
    opacity: 0;
    transform: translateY(4px);
  }
}

.fd-pager {
  background: var(--fd-surface);
  border: 1px solid rgb(var(--fd-edge) / 0.07);
  box-shadow: 0 12px 28px -16px rgb(var(--fd-shade) / 0.35);
}

.fd-step {
  color: var(--fd-grey);
  transition:
    background-color 0.2s ease,
    color 0.2s ease;
}

.fd-step-past {
  color: var(--fd-ink);
  background: rgb(var(--fd-edge) / 0.06);
}

.fd-step-current {
  color: #16190f;
  background: #eef6dc;
}

.fd-step-now {
  background: linear-gradient(90deg, rgb(200 246 42 / 0.75), #c8f62a);
  transform: scaleX(0);
  animation: fd-step-grow linear both;
}

@keyframes fd-step-grow {
  to {
    transform: scaleX(1);
  }
}

@media (hover: hover) {
  .fd-step:not(.fd-step-current):hover {
    color: var(--fd-ink);
    background: rgb(var(--fd-edge) / 0.08);
  }
}

.fd-step:focus-visible {
  outline: 2px solid var(--fd-accent);
  outline-offset: 2px;
}

[data-active='false'] .fd-live-dot,
[data-active='false'] .fd-card-glint,
[data-active='false'] .fd-step-now,
[data-active='false'] .fd-typing-dot,
[data-active='false'] .fd-spinner,
[data-active='false'] .fd-zzz {
  animation-play-state: paused;
}

@media (prefers-reduced-motion: reduce) {
  .fd-switch {
    background: #9cc90f;
    animation: none;
  }

  .fd-switch-knob {
    transform: translateX(12px);
    animation: none;
  }

  .fd-link-done {
    animation: none;
  }

  .fd-stage-check,
  .fd-stage-work {
    display: none;
  }

  .fd-stage-done {
    opacity: 1;
    animation: none;
  }

  .fd-spinner {
    animation: none;
  }

  .fd-rig {
    transition: none;
  }

  .fd-step-now {
    animation: none;
    transform: scaleX(1);
  }

  .fd-wave {
    animation: none;
    opacity: 0.5;
    transform: scale(0.6);
  }

  .fd-app-splash {
    display: none;
  }

  .fd-enter,
  .fd-intro > *,
  .fd-scene-enter,
  .fd-speech,
  .fd-zzz,
  .fd-home,
  .fd-home-press,
  .fd-typing-dot,
  .fd-app-open,
  .fd-app-card-in,
  .fd-orb-in,
  .fd-click-ripple {
    animation: none;
  }

  .fd-live-dot,
  .fd-card-glint,
  .fd-orb-pulse,
  .fd-row-badge,
  .fd-list-scan,
  .fd-note-fly,
  .fd-note-leave,
  .fd-ask,
  .fd-ask-card,
  .fd-ask-allow,
  .fd-pop {
    animation: none;
  }

  .fd-note-action-tapped,
  .fd-cursor,
  .fd-typing {
    display: none;
  }

  .fd-said {
    animation: none;
  }

  .fd-note-done {
    animation: none;
  }
}
`
