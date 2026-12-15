type Article = {
  id: string
  category: string
  title: string
  body: string
}

const articleDirectory = '../../content/articles/'
const defaultCategory = '学习入门'
const sourceFiles = import.meta.glob<string>('../../content/articles/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const articles: Article[] = Object.entries(sourceFiles)
  .map(([path, source]) => {
    const id = path.slice(articleDirectory.length, -'.md'.length)
    const categoryEnd = id.indexOf('/')
    const category = categoryEnd === -1 ? defaultCategory : id.slice(0, categoryEnd)
    const fileName = id.slice(id.lastIndexOf('/') + 1)
    const heading = /^(?:\uFEFF)?(?:[ \t]*\r?\n)* {0,3}#[ \t]+([^\r\n]+)(?:\r?\n|$)/.exec(source)
    const title = heading?.[1]?.trim().replace(/[ \t]+#+$/, '').trim() || fileName
    const body = heading ? source.slice(heading[0].length) : source

    return { id, category, title, body }
  })
  .sort((first, second) => first.title.localeCompare(second.title, 'zh-CN'))

const groupedArticles = new Map<string, Article[]>([[defaultCategory, []]])
for (const article of articles) {
  const group = groupedArticles.get(article.category)
  if (group) {
    group.push(article)
  } else {
    groupedArticles.set(article.category, [article])
  }
}

export const articleGroups = Array.from(groupedArticles, ([category, articles]) => ({
  category,
  articles,
})).filter((group) => group.articles.length > 0)

const defaultArticle = articles.find((article) => article.id === 'learning-plan') ?? articles[0]

export function getArticle(id: unknown) {
  return articles.find((article) => article.id === id) ?? defaultArticle
}
