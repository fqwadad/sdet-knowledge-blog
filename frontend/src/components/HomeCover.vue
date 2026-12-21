<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, useTemplateRef, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { coverPhotos } from '../homeCoverPhotos'
import {
  coverTimeOptions,
  defaultCoverTimeZone,
  getCoverPeriod,
  getCoverTimeZone,
  type CoverPeriod,
  type CoverTimeZone,
} from '../homeCoverTime'

defineProps<{
  isMobile: boolean
  drawerOpen: boolean
}>()

const emit = defineEmits<{ openNavigation: [] }>()
const notesRoute = { name: 'home', hash: '#notes' }
const topbar = useTemplateRef<HTMLElement>('topbar')
const cover = useTemplateRef<HTMLElement>('cover')
const solid = ref(false)
const timeZoneStorageKey = 'butcher-cover-time-zone'
type CoverChoice = CoverTimeZone | CoverPeriod

function isCoverPreview(choice: CoverChoice): choice is CoverPeriod {
  return Object.hasOwn(coverPhotos, choice)
}

function readCoverTimeZone() {
  try {
    return getCoverTimeZone(window.localStorage.getItem(timeZoneStorageKey))
  } catch {
    return defaultCoverTimeZone
  }
}

const now = ref(new Date())
const coverChoice = ref<CoverChoice>(readCoverTimeZone())
const requestedPeriod = computed(() => {
  const choice = coverChoice.value
  return isCoverPreview(choice) ? choice : getCoverPeriod(now.value, choice)
})
const displayedPeriod = ref(requestedPeriod.value)
const photo = computed(() => coverPhotos[displayedPeriod.value])
let clock: number | undefined

watch(coverChoice, (value) => {
  if (isCoverPreview(value)) return
  refreshTime()
  try {
    window.localStorage.setItem(timeZoneStorageKey, value)
  } catch {
    // Browsers that block storage can still use the selection for this visit.
  }
})

watch(requestedPeriod, (period, _previousPeriod, onCleanup) => {
  if (period === displayedPeriod.value) return

  // Keep the current photo visible while the next one loads.
  const nextPhoto = new Image()
  nextPhoto.onload = () => {
    displayedPeriod.value = period
  }
  onCleanup(() => {
    nextPhoto.onload = null
  })
  nextPhoto.src = coverPhotos[period].src
})

function refreshTime() {
  now.value = new Date()
}

function updateTopbar() {
  if (topbar.value && cover.value) {
    solid.value = cover.value.getBoundingClientRect().bottom <= topbar.value.offsetHeight + 1
  }
}

onMounted(() => {
  updateTopbar()
  clock = window.setInterval(refreshTime, 30_000)
  document.addEventListener('visibilitychange', refreshTime)
  window.addEventListener('scroll', updateTopbar, { passive: true })
  window.addEventListener('resize', updateTopbar)
})

onUnmounted(() => {
  window.clearInterval(clock)
  document.removeEventListener('visibilitychange', refreshTime)
  window.removeEventListener('scroll', updateTopbar)
  window.removeEventListener('resize', updateTopbar)
})
</script>

<template>
  <header ref="topbar" class="home-topbar" :class="{ 'home-topbar--solid': solid }">
    <nav class="home-topbar-inner" aria-label="首页导航">
      <div class="home-time-control">
        <select v-model="coverChoice" class="home-time-select" aria-label="封面时区与照片预览">
          <optgroup label="按时区自动切换">
            <option v-for="option in coverTimeOptions" :key="option.value" :value="option.value">
              {{ option.label }}
            </option>
          </optgroup>
          <optgroup label="预览封面">
            <option v-for="(preview, period) in coverPhotos" :key="period" :value="period">
              预览{{ preview.timeLabel }}
            </option>
          </optgroup>
        </select>
      </div>

      <RouterLink :to="notesRoute" class="home-topbar-notes" aria-current-value="false">
        笔记
      </RouterLink>
      <button
        v-if="isMobile"
        type="button"
        class="menu-button"
        aria-label="打开文章目录"
        aria-haspopup="dialog"
        aria-controls="mobile-navigation"
        :aria-expanded="drawerOpen"
        @click="emit('openNavigation')"
      >
        <span class="menu-icon" aria-hidden="true"></span>
      </button>
    </nav>
  </header>

  <section ref="cover" class="home-cover" aria-label="首页封面">
    <Transition name="home-photo">
      <img
        :key="photo.src"
        class="home-cover-image"
        :src="photo.src"
        alt=""
        loading="eager"
        fetchpriority="high"
      />
    </Transition>

    <figure class="home-cover-figure">
      <blockquote>
        <p><span>人生如逆旅，</span><wbr /><span>我亦是行人。</span></p>
      </blockquote>
    </figure>

    <RouterLink
      :to="notesRoute"
      class="home-cover-scroll"
      aria-label="浏览笔记"
      aria-current-value="false"
    >
      <span class="home-cover-chevron" aria-hidden="true"></span>
    </RouterLink>

    <aside class="home-photo-credit" aria-label="封面照片信息">
      <p class="home-photo-place">
        {{ photo.place }} · {{ photo.timeLabel }}
        <time v-if="photo.captureTime" :datetime="photo.captureTime" title="拍摄地当地时间">{{
          photo.captureTime
        }}</time>
      </p>
      <p class="home-photo-byline">
        <a :href="photo.sourceUrl" target="_blank" rel="noopener noreferrer">{{
          photo.photographer
        }}</a>
        <span aria-hidden="true"> · </span>
        <a
          v-if="photo.licenseUrl"
          :href="photo.licenseUrl"
          target="_blank"
          rel="noopener noreferrer"
          >{{ photo.license }}</a
        >
        <span v-else>{{ photo.license }}</span>
      </p>
      <span v-if="photo.licenseUrl" class="home-photo-edition">缩放压缩版</span>
    </aside>
  </section>
</template>

<style scoped>
.home-topbar,
.home-cover {
  grid-column: 1 / -1;
}

.home-topbar {
  position: fixed;
  inset: 0 0 auto;
  z-index: 4;
  height: var(--home-header-height);
  border-block-end: 1px solid rgb(255 255 255 / 18%);
  color: #fff;
  transition:
    background-color 180ms ease,
    color 180ms ease,
    border-color 180ms ease;
}

.home-topbar--solid {
  border-color: #e2e8f0;
  background-color: #fff;
  color: #172a46;
}

.home-topbar-inner {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  max-width: 1440px;
  height: 100%;
  margin-inline: auto;
  padding-inline: clamp(20px, 4vw, 64px);
}

.home-topbar-notes {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding-inline: 12px;
  border-radius: 6px;
  color: inherit;
  font-size: 15px;
  font-weight: 700;
}

.home-time-control {
  position: relative;
}

.home-time-control::after {
  position: absolute;
  top: calc(50% - 4px);
  inset-inline-end: 12px;
  width: 6px;
  height: 6px;
  border-right: 1px solid currentColor;
  border-bottom: 1px solid currentColor;
  transform: rotate(45deg);
  pointer-events: none;
  content: '';
}

.home-time-select {
  display: block;
  min-height: 44px;
  padding: 0 29px 0 12px;
  appearance: none;
  border: 1px solid rgb(255 255 255 / 42%);
  border-radius: 999px;
  background: rgb(6 20 32 / 27%);
  color: inherit;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.home-time-select :is(optgroup, option) {
  background: #fff;
  color: #172a46;
}

.home-topbar--solid .home-time-select {
  border-color: #d3deea;
  background: #f7f9fc;
}

.home-topbar :is(a, select):focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}

.home-topbar--solid .menu-button:hover {
  background: #edf2f8;
}

.home-cover {
  --scroll-link-inset: max(40px, calc(env(safe-area-inset-bottom, 0px) + 12px));
  position: relative;
  isolation: isolate;
  display: grid;
  place-items: center;
  min-height: 100vh;
  min-height: 100dvh;
  padding-block: max(calc(var(--home-header-height) + 12px), calc(var(--scroll-link-inset) + 56px));
  padding-inline: 20px;
  background: #172f42;
  color: #fff;
  text-align: center;
}

.home-cover::before,
.home-cover-image {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.home-photo-enter-active,
.home-photo-leave-active {
  transition: opacity 750ms ease;
}

.home-photo-enter-from,
.home-photo-leave-to {
  opacity: 0;
}

.home-cover::before {
  z-index: -1;
  background:
    radial-gradient(ellipse at 50% 52%, rgb(6 22 34 / 56%), transparent 77%),
    linear-gradient(180deg, rgb(6 20 32 / 67%), rgb(6 20 32 / 22%) 44%, rgb(6 20 32 / 46%));
  content: '';
}

.home-cover-image {
  z-index: -2;
  object-fit: cover;
  object-position: 50% 57%;
}

.home-cover-figure {
  max-width: 100%;
}

.home-cover-figure,
.home-cover blockquote,
.home-cover blockquote p {
  margin: 0;
}

.home-cover blockquote {
  font-family: 'STIX Two Text', 'Songti SC', SimSun, serif;
  font-size: clamp(31px, 4.9vw, 70px);
  font-weight: 600;
  line-height: 1.35;
  letter-spacing: 0.055em;
  text-shadow: 0 2px 20px rgb(6 18 32 / 40%);
}

.home-cover blockquote span {
  white-space: nowrap;
}

.home-photo-credit {
  position: absolute;
  inset-inline-end: clamp(14px, 3vw, 48px);
  inset-block-end: max(16px, calc(env(safe-area-inset-bottom, 0px) + 8px));
  max-width: calc(50% - 48px);
  padding: 7px 11px;
  border-radius: 7px;
  background: rgb(10 24 36 / 69%);
  color: #f1f5f9;
  font-size: 12px;
  line-height: 1.5;
  text-align: end;
  overflow-wrap: anywhere;
}

.home-photo-credit p {
  margin: 0;
}

.home-photo-place {
  font-weight: 650;
}

.home-photo-byline,
.home-photo-edition {
  color: #e2e8f0;
  font-size: 11px;
}

.home-photo-byline a {
  color: inherit;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.home-photo-byline a:focus-visible {
  outline-color: #fff;
  outline-offset: 2px;
}

.home-cover-scroll {
  --chevron-glow: drop-shadow(0 0 5px rgb(213 234 255 / 92%));
  position: absolute;
  inset-inline: 0;
  inset-block-end: var(--scroll-link-inset);
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  margin-inline: auto;
  border-radius: 50%;
  color: #fff;
}

.home-cover-scroll:focus-visible {
  outline-color: #fff;
}

.home-cover-chevron {
  width: 13px;
  height: 13px;
  border-right: 2px solid currentColor;
  border-bottom: 2px solid currentColor;
  border-radius: 1px;
  opacity: 0.78;
  transform: translateY(-3px) rotate(45deg);
  transition:
    opacity 180ms ease,
    filter 180ms ease;
  animation: cover-scroll-bounce 3.6s ease-in-out infinite;
}

.home-cover-scroll:is(:focus-visible, :active) .home-cover-chevron {
  opacity: 1;
  filter: var(--chevron-glow);
  animation-play-state: paused;
}

@media (hover: hover) and (pointer: fine) {
  .home-cover-scroll:hover .home-cover-chevron {
    opacity: 1;
    filter: var(--chevron-glow);
    animation-play-state: paused;
  }
}

.home-cover-scroll:active .home-cover-chevron {
  filter: var(--chevron-glow) drop-shadow(0 0 8px rgb(176 216 255 / 80%));
  transition-duration: 0s;
}

@keyframes cover-scroll-bounce {
  12% {
    transform: translateY(9px) rotate(45deg);
  }

  28%,
  100% {
    transform: translateY(-3px) rotate(45deg);
  }
}

@media (max-width: 800px) {
  .home-topbar-inner {
    padding-inline: 16px 8px;
    gap: 0;
  }

  .home-cover blockquote {
    font-size: clamp(28px, 7vw, 48px);
  }

  .home-photo-credit {
    padding: 5px 7px;
    font-size: 11px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .home-topbar,
  .home-photo-enter-active,
  .home-photo-leave-active {
    transition: none;
  }

  .home-cover-chevron {
    animation: none;
    transition: none;
  }
}
</style>
