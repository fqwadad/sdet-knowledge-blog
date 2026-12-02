<template>
  <div class="reading-layout">
    <aside class="article-toc">
      <nav aria-label="本文目录" data-testid="article-toc">
        <p class="toc-title">本文目录</p>

        <a href="#learning-goals">学习目标</a>
        <a href="#learning-route">学习路线</a>
        <a href="#first-practice">第一次练习</a>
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

      <section aria-labelledby="learning-goals">
        <h2 id="learning-goals">学习目标</h2>

        <p>
          这个博客既是我的学习笔记，也是一个可以持续练习自动化测试的系统。
        </p>

        <ul>
          <li>记录软件测试和自动化测试知识。</li>
          <li>使用 pytest 编写接口自动化测试。</li>
          <li>使用 Playwright 验证网页核心流程。</li>
          <li>学习 Docker 和 GitHub Actions。</li>
        </ul>
      </section>

      <section aria-labelledby="learning-route">
        <h2 id="learning-route">学习路线</h2>

        <ol>
          <li>完成博客页面与 Markdown 文章展示。</li>
          <li>使用 Docker Compose 在本地运行。</li>
          <li>增加 API 和数据库。</li>
          <li>编写 API 与 UI 自动化测试。</li>
          <li>接入持续集成，再学习安全与性能测试。</li>
        </ol>
      </section>

      <section aria-labelledby="first-practice">
        <h2 id="first-practice">第一次练习</h2>

        <p>
          先完成一个能打开、能阅读、能通过目录跳转的页面，再逐步增加功能。
        </p>

        <pre><code>def test_learning_plan():
    goals = ["API 自动化", "UI 自动化", "持续集成"]
    assert len(goals) == 3</code></pre>

        <p class="article-note">
          每完成一个小目标，就验证结果，并用 Git 保存一次清楚的提交。
        </p>
      </section>
    </article>
  </div>
</template>