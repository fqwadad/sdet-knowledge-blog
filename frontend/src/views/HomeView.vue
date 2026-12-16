<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import MarkdownIt from 'markdown-it'
import DOMPurify from 'dompurify'
import hljs from 'highlight.js/lib/core'
import python from 'highlight.js/lib/languages/python'
import json from 'highlight.js/lib/languages/json'
import yaml from 'highlight.js/lib/languages/yaml'
import bash from 'highlight.js/lib/languages/bash'
import 'highlight.js/styles/github.css'
import { articleGroups, getArticle, resolveArticleImage } from '../articles'

hljs.registerLanguage('python', python)
hljs.registerLanguage('json', json)
hljs.registerLanguage('yaml', yaml)
hljs.registerLanguage('bash', bash)
// 禁止直接使用 Markdown 中的原始 HTML。
const markdown = new MarkdownIt({
  html: false,
  highlight(code, languageName) {
    const language = languageName.toLowerCase()
    if (!language || !hljs.getLanguage(language)) {
      return ''
    }

    return hljs.highlight(code, { language, ignoreIllegals: true }).value
  },
})

markdown.renderer.rules.table_open = (tokens, index, options, _environment, renderer) =>
  '<div class="table-scroll" role="region" aria-label="文章表格" tabindex="0">' +
  renderer.renderToken(tokens, index, options)
markdown.renderer.rules.table_close = (tokens, index, options, _environment, renderer) =>
  renderer.renderToken(tokens, index, options) + '</div>\n'

const renderImage = markdown.renderer.rules.image
markdown.renderer.rules.image = (tokens, index, options, environment, renderer) => {
  const token = tokens[index]
  const src = token?.attrGet('src')
  const sourcePath = environment?.sourcePath
  if (token && typeof src === 'string' && typeof sourcePath === 'string') {
    token.attrSet('src', resolveArticleImage(sourcePath, src))
  }

  return (
    renderImage?.(tokens, index, options, environment, renderer) ??
    renderer.renderToken(tokens, index, options)
  )
}

const route = useRoute()
const article = computed(() => getArticle(route.query.note))

const renderedArticle = computed(() => {
  const environment = { sourcePath: article.value?.sourcePath }
  const tokens = markdown.parse(article.value?.body ?? '', environment)
  const toc: { id: string; title: string }[] = []
  const usedIds = new Set<string>()

  // 将开头的段落显示在文章标题下方。
  const firstToken = tokens[0]
  const summaryTokens: typeof tokens = []
  if (firstToken?.type === 'paragraph_open' && tokens[2]?.type === 'paragraph_close') {
    firstToken.attrJoin('class', 'article-summary')
    summaryTokens.push(...tokens.splice(0, 3))
  }

  // 从二级标题生成目录，并为标题设置跳转用的 ID。
  tokens.forEach((token, index) => {
    if (token.type !== 'heading_open' || token.tag !== 'h2') {
      return
    }

    const inline = tokens[index + 1]

    if (!inline || inline.type !== 'inline') {
      return
    }

    const title =
      inline.children
        ?.map((child) => child.content)
        .join('')
        .trim() || inline.content

    const slug =
      title
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, '-')
        .replace(/^-+|-+$/g, '') || 'untitled'

    const baseId = `section-${slug}`
    let id = baseId
    let suffix = 2

    // 标题重复时，追加数字，避免多个标题使用相同 ID。
    while (usedIds.has(id)) {
      id = `${baseId}-${suffix}`
      suffix += 1
    }

    usedIds.add(id)
    token.attrSet('id', id)
    toc.push({ id, title })
  })

  const render = (content: typeof tokens) =>
    DOMPurify.sanitize(markdown.renderer.render(content, markdown.options, environment))

  return { toc, summaryHtml: render(summaryTokens), bodyHtml: render(tokens) }
})
</script>

<template>
  <div v-if="article" class="reading-layout">
    <aside v-if="renderedArticle.toc.length" class="article-toc">
      <nav aria-label="本文目录" data-testid="article-toc">
        <p class="toc-title">本文目录</p>

        <a
          v-for="item in renderedArticle.toc"
          :key="item.id"
          :href="`#${encodeURIComponent(item.id)}`"
        >
          {{ item.title }}
        </a>
      </nav>
    </aside>

    <article class="article" data-testid="article-content">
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
  </div>

  <section v-else class="directory-page">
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
