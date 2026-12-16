import DOMPurify from 'dompurify'
import hljs from 'highlight.js/lib/core'
import bash from 'highlight.js/lib/languages/bash'
import json from 'highlight.js/lib/languages/json'
import python from 'highlight.js/lib/languages/python'
import yaml from 'highlight.js/lib/languages/yaml'
import 'highlight.js/styles/github.css'
import MarkdownIt from 'markdown-it'
import { resolveArticleImage, type Article } from './articles'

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

export type ArticleSection = { id: string; title: string; level: 2 | 3 }

export function renderArticle(article: Article) {
  const environment = { sourcePath: article.sourcePath }
  const tokens = markdown.parse(article.body, environment)
  const toc: ArticleSection[] = []
  const usedIds = new Set<string>()

  // 将开头的段落显示在文章标题下方。
  const firstToken = tokens[0]
  const summaryTokens: typeof tokens = []
  if (firstToken?.type === 'paragraph_open' && tokens[2]?.type === 'paragraph_close') {
    firstToken.attrJoin('class', 'article-summary')
    summaryTokens.push(...tokens.splice(0, 3))
  }

  // 目录与正文共用章节 ID，沿用已有的二级标题链接。
  tokens.forEach((token, index) => {
    if (token.type !== 'heading_open' || (token.tag !== 'h2' && token.tag !== 'h3')) {
      return
    }

    const inline = tokens[index + 1]
    if (inline?.type !== 'inline') {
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

    const level = token.tag === 'h2' ? 2 : 3
    const baseId = `${level === 2 ? 'section' : 'subsection'}-${slug}`
    let id = baseId
    let suffix = 2

    while (usedIds.has(id)) {
      id = `${baseId}-${suffix}`
      suffix += 1
    }

    usedIds.add(id)
    token.attrSet('id', id)
    toc.push({ id, title, level })
  })

  const render = (content: typeof tokens) =>
    DOMPurify.sanitize(markdown.renderer.render(content, markdown.options, environment))

  return { toc, summaryHtml: render(summaryTokens), bodyHtml: render(tokens) }
}

export type RenderedArticle = ReturnType<typeof renderArticle>
