<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, useTemplateRef } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { renderArticle } from './articleMarkdown'
import { getArticle } from './articles'
import BlogSidebar from './components/BlogSidebar.vue'
import HomeCover from './components/HomeCover.vue'

const route = useRoute()
const showHomeCover = computed(() => route.name === 'home' && !route.query.note)
const activeArticle = computed(() =>
  route.name === 'home' ? getArticle(route.query.note) : undefined,
)
const renderedArticle = computed(() => {
  const article = activeArticle.value
  return article ? renderArticle(article) : undefined
})

const mobileMedia = window.matchMedia('(max-width: 800px)')
const isMobile = ref(mobileMedia.matches)
const drawerOpen = ref(false)
const navigationDrawer = useTemplateRef<HTMLDialogElement>('navigationDrawer')

function openDrawer() {
  const drawer = navigationDrawer.value
  if (drawer && !drawer.open) {
    drawer.showModal()
    drawerOpen.value = true
    drawer.querySelector('.article-link[aria-current="page"]')?.scrollIntoView({ block: 'nearest' })
  }
}

function closeDrawer() {
  navigationDrawer.value?.close()
  drawerOpen.value = false
}

function updateLayout(event: MediaQueryListEvent) {
  closeDrawer()
  isMobile.value = event.matches
}

onMounted(() => mobileMedia.addEventListener('change', updateLayout))
onUnmounted(() => mobileMedia.removeEventListener('change', updateLayout))
</script>

<template>
  <div class="blog-layout" :class="{ 'blog-layout--home': showHomeCover }">
    <HomeCover
      v-if="showHomeCover"
      :is-mobile="isMobile"
      :drawer-open="drawerOpen"
      @open-navigation="openDrawer"
    />

    <header v-if="isMobile && !showHomeCover" class="mobile-header">
      <button
        type="button"
        class="menu-button"
        aria-label="打开文章目录"
        aria-haspopup="dialog"
        aria-controls="mobile-navigation"
        :aria-expanded="drawerOpen"
        @click="openDrawer"
      >
        <span class="menu-icon" aria-hidden="true"></span>
      </button>
      <RouterLink
        :to="{ name: 'home' }"
        class="mobile-site-title"
        :aria-current-value="route.query.note ? 'false' : 'page'"
      >
        butcher
      </RouterLink>
    </header>

    <aside v-if="!isMobile" class="sidebar">
      <BlogSidebar :active-article-id="activeArticle?.id" :sections="renderedArticle?.toc" />
    </aside>

    <div class="main-content">
      <main id="main-content">
        <RouterView v-slot="{ Component, route: viewRoute }">
          <component
            v-if="viewRoute.name === 'home'"
            :is="Component"
            :article="activeArticle"
            :rendered-article="renderedArticle"
          />
          <component v-else :is="Component" />
        </RouterView>
      </main>

      <footer class="site-footer" :class="{ 'site-footer--article': activeArticle }">
        <span>© 2026 butcher</span>
        <span aria-hidden="true">·</span>
        <a href="https://github.com/fqwadad/sdet-knowledge-blog">GitHub 源码</a>
      </footer>
    </div>

    <dialog
      v-if="isMobile"
      id="mobile-navigation"
      ref="navigationDrawer"
      class="navigation-drawer"
      aria-label="笔记导航"
      @click.self="closeDrawer"
      @close="drawerOpen = navigationDrawer?.open ?? false"
    >
      <div class="drawer-panel">
        <BlogSidebar
          :active-article-id="activeArticle?.id"
          :sections="renderedArticle?.toc"
          compact
          @dismiss="closeDrawer"
        >
          <template #header-actions>
            <button
              type="button"
              class="drawer-close"
              aria-label="关闭文章目录"
              autofocus
              @click="closeDrawer"
            >
              <span aria-hidden="true">×</span>
            </button>
          </template>
        </BlogSidebar>
      </div>
    </dialog>
  </div>
</template>
