import { createRouter, createWebHistory } from 'vue-router'
import { getArticle } from '../articles'
import HomeView from '../views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) return savedPosition
    return to.hash ? { el: to.hash } : { top: 0 }
  },
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/about',
      name: 'about',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/AboutView.vue'),
    },
  ],
})

router.beforeEach((to) => {
  // 将收藏的旧首页链接转到文章目录。
  const note = to.query.note
  if (to.name === 'home' && note === 'learning-plan' && !getArticle(note)) {
    return { name: 'home', replace: true }
  }
})

export default router
