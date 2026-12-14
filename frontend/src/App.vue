<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div class="blog-layout">
    <aside class="sidebar">
      <RouterLink to="/" class="site-title">
        SDET Notes
      </RouterLink>

      <p class="site-description">记录测试实践与学习过程</p>

      <nav class="sidebar-nav" aria-label="文章导航">
        <p class="nav-group-title">学习入门</p>

        <RouterLink
          to="/"
          class="article-link"
          data-testid="sidebar-learning-plan"
        >
          我的测试学习计划
        </RouterLink>
      </nav>

      <p class="sidebar-footer">从一个小项目开始，逐步积累。</p>
    </aside>

    <main class="main-content" id="main-content">
      <RouterView />
    </main>
  </div>
</template>