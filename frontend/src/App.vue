<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { articleGroups, getArticle } from './articles'

const route = useRoute()
const activeArticle = computed(() =>
  route.name === 'home' ? getArticle(route.query.note) : undefined,
)
</script>

<template>
  <div class="blog-layout">
    <aside class="sidebar">
      <RouterLink
        :to="{ name: 'home' }"
        class="site-title"
        :aria-current-value="route.query.note ? 'false' : 'page'"
      >
        Butcher Notes
      </RouterLink>

      <p class="site-description">记录测试实践与学习过程</p>

      <nav class="sidebar-nav" aria-label="文章导航">
        <div v-for="group in articleGroups" :key="group.category">
          <p class="nav-group-title">{{ group.category }}</p>

          <RouterLink
            v-for="article in group.articles"
            :key="article.id"
            :to="{ name: 'home', query: { note: article.id } }"
            custom
            v-slot="{ href, navigate }"
          >
            <a
              :href="href"
              class="article-link"
              :data-testid="`sidebar-${article.id}`"
              :aria-current="article.id === activeArticle?.id ? 'page' : undefined"
              @click="navigate"
            >
              {{ article.title }}
            </a>
          </RouterLink>
        </div>
      </nav>

      <p class="sidebar-footer">从一个小项目开始，逐步积累。</p>
    </aside>

    <main class="main-content" id="main-content">
      <RouterView />
    </main>
  </div>
</template>
