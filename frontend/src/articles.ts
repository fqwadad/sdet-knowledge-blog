export type Article = {
  id: string
  category?: string
  title: string
  body: string
  sourcePath: string
}

const articleDirectory = '../../content/articles/'
const sourceFiles = import.meta.glob<string>('../../content/articles/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const articleImages = import.meta.glob<string>(
  '../../content/articles/**/*.{avif,bmp,gif,ico,jpeg,jpg,png,svg,webp}',
  { query: '?url&no-inline', import: 'default', eager: true, caseSensitive: false },
)

const articles = new Map<string, Article>()
for (const [path, source] of Object.entries(sourceFiles)) {
  const sourcePath = path.slice(articleDirectory.length)
  const categoryEnd = sourcePath.indexOf('/')
  const fileStem = sourcePath.slice(0, -'.md'.length)
  const directoryEntry = fileStem.endsWith('/index') && fileStem.lastIndexOf('/') > categoryEnd
  const id = directoryEntry ? fileStem.slice(0, -'/index'.length) : fileStem

  // 迁移期间两个入口同名时，使用文件夹里的 index.md。
  if (!directoryEntry && articles.has(id)) {
    continue
  }

  const category = categoryEnd === -1 ? undefined : sourcePath.slice(0, categoryEnd)
  const fileName = id.slice(id.lastIndexOf('/') + 1)
  const heading = /^(?:\uFEFF)?(?:[ \t]*\r?\n)* {0,3}#[ \t]+([^\r\n]+)(?:\r?\n|$)/.exec(source)
  const title = heading?.[1]?.trim().replace(/[ \t]+#+$/, '').trim() || fileName
  const body = heading ? source.slice(heading[0].length) : source

  articles.set(id, { id, category, title, body, sourcePath })
}

const sortedArticles = [...articles.values()].sort((first, second) =>
  first.title.localeCompare(second.title, 'zh-CN'),
)
const groupedArticles = new Map<string, Article[]>()
for (const article of sortedArticles) {
  const category = article.category ?? '未分类'
  const group = groupedArticles.get(category)
  if (group) {
    group.push(article)
  } else {
    groupedArticles.set(category, [article])
  }
}

export const articleGroups = Array.from(groupedArticles, ([category, articles]) => ({
  category,
  articles,
}))

export function getArticle(id: unknown) {
  return typeof id === 'string' ? articles.get(id) : undefined
}

const articleBaseUrl = new URL('https://articles.invalid/content/')

export function resolveArticleImage(sourcePath: string, src: string) {
  if (/^(?:[/?#]|[a-z][a-z0-9+.-]*:)/i.test(src)) {
    return src
  }

  try {
    const encodedPath = sourcePath.split('/').map(encodeURIComponent).join('/')
    const articleUrl = new URL(encodedPath, articleBaseUrl)
    const imageUrl = new URL(src, articleUrl)
    if (
      imageUrl.origin !== articleBaseUrl.origin ||
      !imageUrl.pathname.startsWith(articleBaseUrl.pathname)
    ) {
      return src
    }

    const relativePath = decodeURIComponent(imageUrl.pathname.slice(articleBaseUrl.pathname.length))
    const assetUrl = articleImages[articleDirectory + relativePath]
    if (!assetUrl) return src

    const search = assetUrl.includes('?') ? imageUrl.search.replace(/^\?/, '&') : imageUrl.search
    return assetUrl + search + imageUrl.hash
  } catch {
    return src
  }
}
