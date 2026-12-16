<script setup lang="ts">
import { ref, useId, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import type { ArticleSection } from '../articleMarkdown'
import { articleGroups } from '../articles'

const props = defineProps<{
  activeArticleId?: string
  sections?: ArticleSection[]
  compact?: boolean
}>()

const emit = defineEmits<{ dismiss: [] }>()

const route = useRoute()
const sectionsId = useId()
const sectionsExpanded = ref(true)

watch(
  () => props.activeArticleId,
  () => {
    sectionsExpanded.value = true
  },
)

function dismissOnClick(event: MouseEvent) {
  if (event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
    emit('dismiss')
  }
}
</script>

<template>
  <div class="sidebar-header">
    <RouterLink
      :to="{ name: 'home' }"
      class="site-title"
      :aria-current-value="route.query.note ? 'false' : 'page'"
      @click="dismissOnClick"
    >
      Butcher Notes
    </RouterLink>

    <slot name="header-actions" />
  </div>

  <p v-if="!compact" class="site-description">记录测试实践与学习过程</p>

  <nav class="sidebar-nav" aria-label="文章导航">
    <div v-for="group in articleGroups" :key="group.category">
      <p class="nav-group-title">{{ group.category }}</p>

      <ul class="sidebar-articles">
        <li v-for="article in group.articles" :key="article.id">
          <div class="article-row">
            <button
              v-if="article.id === activeArticleId && sections?.length"
              type="button"
              class="article-sections-toggle"
              :aria-label="sectionsExpanded ? '收起本文目录' : '展开本文目录'"
              :aria-controls="sectionsId"
              :aria-expanded="sectionsExpanded"
              @click="sectionsExpanded = !sectionsExpanded"
            >
              <span aria-hidden="true">{{ sectionsExpanded ? '−' : '+' }}</span>
            </button>

            <RouterLink
              :to="{ name: 'home', query: { note: article.id } }"
              custom
              v-slot="{ href, navigate }"
            >
              <a
                :href="href"
                class="article-link"
                :data-testid="`sidebar-${article.id}`"
                :aria-current="article.id === activeArticleId ? 'page' : undefined"
                @click="navigate"
              >
                {{ article.title }}
              </a>
            </RouterLink>
          </div>

          <ul
            v-if="article.id === activeArticleId && sections?.length"
            :id="sectionsId"
            :hidden="!sectionsExpanded"
            class="article-sections"
            aria-label="本文目录"
            data-testid="article-toc"
          >
            <li v-for="section in sections" :key="section.id">
              <RouterLink
                :to="{ name: 'home', query: route.query, hash: `#${section.id}` }"
                class="section-link"
                :class="{ 'section-link--subsection': section.level === 3 }"
                :aria-current-value="route.hash === `#${section.id}` ? 'location' : 'false'"
                @click="dismissOnClick"
              >
                {{ section.title }}
              </RouterLink>
            </li>
          </ul>
        </li>
      </ul>
    </div>
  </nav>

  <p v-if="!compact" class="sidebar-footer">从一个小项目开始，逐步积累。</p>
</template>
