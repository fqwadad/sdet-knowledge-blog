<script setup lang="ts">
import { RouterLink, useRoute } from 'vue-router'
import type { RenderedArticle } from '../articleMarkdown'
import { articleGroups, type Article } from '../articles'

defineProps<{
  article?: Article
  renderedArticle?: RenderedArticle
}>()

const route = useRoute()
</script>

<template>
  <article v-if="article && renderedArticle" class="article" data-testid="article-content">
    <nav class="breadcrumbs" aria-label="面包屑">
      <RouterLink :to="{ name: 'home' }" aria-current-value="false">首页</RouterLink>
      <template v-if="article.category">
        <span aria-hidden="true"> / </span>
        <span>{{ article.category }}</span>
      </template>
      <span aria-hidden="true"> / </span>
      <span aria-current="page">{{ article.title }}</span>
    </nav>

    <header class="article-header">
      <h1>{{ article.title }}</h1>
      <div v-if="renderedArticle.summaryHtml" v-html="renderedArticle.summaryHtml"></div>
    </header>

    <div class="markdown-body" v-html="renderedArticle.bodyHtml"></div>
  </article>

  <section
    v-else
    :id="route.query.note ? undefined : 'notes'"
    :tabindex="route.query.note ? undefined : -1"
    class="directory-page"
  >
    <header class="article-header">
      <h1>{{ route.query.note ? '找不到这篇笔记' : '测试开发笔记' }}</h1>
    </header>

    <RouterLink v-if="route.query.note" :to="{ name: 'home' }" aria-current-value="false">
      返回首页
    </RouterLink>

    <nav v-else-if="articleGroups.length" aria-label="笔记目录">
      <section v-for="group in articleGroups" :key="group.category" class="directory-group">
        <h2>{{ group.category }}</h2>
        <ul>
          <li v-for="entry in group.articles" :key="entry.id">
            <RouterLink
              :to="{ name: 'home', query: { note: entry.id } }"
              aria-current-value="false"
            >
              {{ entry.title }}
            </RouterLink>
          </li>
        </ul>
      </section>
    </nav>

    <p v-else>暂无笔记。</p>
  </section>
</template>
