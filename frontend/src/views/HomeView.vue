<script setup lang="ts">
import MarkdownIt from 'markdown-it'
import DOMPurify from 'dompurify'
import articleSource from '../../../content/articles/learning-plan.md?raw'
import hljs from 'highlight.js/lib/core'
import python from 'highlight.js/lib/languages/python'
import json from 'highlight.js/lib/languages/json'
import yaml from 'highlight.js/lib/languages/yaml'
import bash from 'highlight.js/lib/languages/bash'
import 'highlight.js/styles/github.css'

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

const environment = {}
const tokens = markdown.parse(articleSource, environment)

const toc: { id: string; title: string }[] = []
const usedIds = new Set<string>()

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

const articleHtml = DOMPurify.sanitize(
  markdown.renderer.render(tokens, markdown.options, environment),
)
</script>

<template>
  <div class="reading-layout">
    <aside class="article-toc">
      <nav aria-label="本文目录" data-testid="article-toc">
        <p class="toc-title">本文目录</p>

        <a
          v-for="item in toc"
          :key="item.id"
          :href="`#${encodeURIComponent(item.id)}`"
        >
          {{ item.title }}
        </a>
      </nav>
    </aside>

    <article class="article" data-testid="article-content">
      <nav class="breadcrumbs" aria-label="面包屑">
        <span>学习入门</span>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">我的测试学习计划</span>
      </nav>

      <header class="article-header">
        <h1>我的测试学习计划</h1>
        <p class="article-summary">
          从手工功能测试出发，通过一个个人博客项目，逐步学习测试开发。
        </p>
      </header>

      <div class="markdown-body" v-html="articleHtml"></div>
    </article>
  </div>
</template>
