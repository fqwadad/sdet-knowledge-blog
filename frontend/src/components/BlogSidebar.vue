<script setup lang="ts">
import { computed, reactive, ref, useId, watch } from 'vue'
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
const expandedSections = reactive(new Set<string>())
const sectionGroups = computed(() => {
  const groups: (ArticleSection & { children: ArticleSection[] })[] = []
  for (const section of props.sections ?? []) {
    const parent = groups.at(-1)
    if (section.level === 3 && parent?.level === 2) {
      parent.children.push(section)
    } else {
      groups.push({ ...section, children: [] })
    }
  }
  return groups
})

watch(
  [() => props.activeArticleId, () => route.hash, sectionGroups],
  ([articleId, hash, groups], [previousArticleId]) => {
    if (articleId !== previousArticleId) {
      sectionsExpanded.value = true
      expandedSections.clear()
    }

    const parent = groups.find((group) => group.children.some((child) => `#${child.id}` === hash))
    if (parent) expandedSections.add(parent.id)
  },
  { immediate: true },
)

function toggleSection(id: string) {
  if (expandedSections.has(id)) {
    expandedSections.delete(id)
  } else {
    expandedSections.add(id)
  }
}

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
      <img class="site-avatar" src="../assets/github-avatar.png" width="72" height="72" alt="" />
      <span>butcher</span>
    </RouterLink>

    <slot name="header-actions" />

    <p class="site-description">人生如逆旅，我亦是行人。</p>
  </div>

  <nav class="sidebar-nav" aria-label="文章导航">
    <div v-for="group in articleGroups" :key="group.category">
      <p class="nav-group-title">{{ group.category }}</p>

      <ul class="sidebar-articles">
        <li
          v-for="article in group.articles"
          :key="article.id"
          :class="{ 'is-current-article': article.id === activeArticleId }"
        >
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
                @click="navigate($event); dismissOnClick($event)"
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
            <li
              v-for="section in sectionGroups"
              :key="section.id"
              :class="{ 'is-expanded-section': expandedSections.has(section.id) }"
            >
              <div class="section-row">
                <button
                  v-if="section.children.length"
                  type="button"
                  class="section-toggle"
                  :aria-label="`${expandedSections.has(section.id) ? '收起' : '展开'}「${section.title}」的子章节`"
                  :aria-controls="`${sectionsId}-${section.id}`"
                  :aria-expanded="expandedSections.has(section.id)"
                  @click="toggleSection(section.id)"
                >
                  <span aria-hidden="true">{{ expandedSections.has(section.id) ? '−' : '+' }}</span>
                </button>

                <RouterLink
                  :to="{ name: 'home', query: route.query, hash: `#${section.id}` }"
                  class="section-link"
                  :class="{ 'section-link--subsection': section.level === 3 }"
                  :aria-current-value="route.hash === `#${section.id}` ? 'location' : 'false'"
                  @click="dismissOnClick"
                >
                  {{ section.title }}
                </RouterLink>
              </div>

              <ul
                v-if="section.children.length"
                :id="`${sectionsId}-${section.id}`"
                :hidden="!expandedSections.has(section.id)"
                class="section-children"
              >
                <li v-for="child in section.children" :key="child.id">
                  <RouterLink
                    :to="{ name: 'home', query: route.query, hash: `#${child.id}` }"
                    class="section-link section-link--subsection"
                    :aria-current-value="route.hash === `#${child.id}` ? 'location' : 'false'"
                    @click="dismissOnClick"
                  >
                    {{ child.title }}
                  </RouterLink>
                </li>
              </ul>
            </li>
          </ul>
        </li>
      </ul>
    </div>
  </nav>

</template>
