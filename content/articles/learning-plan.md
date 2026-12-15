# 我的测试学习计划

从手工功能测试出发，通过一个个人博客项目，逐步学习测试开发。

## 学习目标

这个博客既是我的学习笔记，也是一个可以持续练习自动化测试的系统。

- 记录软件测试和自动化测试知识。
- 使用 pytest 编写接口自动化测试。
- 使用 Playwright 验证网页核心流程。
- 学习 Docker 和 GitHub Actions。

## 学习路线

1. 完成博客页面与 Markdown 文章展示。
2. 使用 Docker Compose 在本地运行。
3. 增加 API 和数据库。
4. 编写 API 与 UI 自动化测试。
5. 接入持续集成，再学习安全与性能测试。

## 第一次练习

先完成一个能打开、能阅读、能通过目录跳转的页面，再逐步增加功能。

```python
def test_learning_plan():
    goals = ["API 自动化", "UI 自动化", "持续集成"]
    assert len(goals) == 3
```

> 每完成一个小目标，就验证结果，并用 Git 保存一次清楚的提交。
## 代码高亮示例

### JSON

```json
{
  "title": "我的测试学习计划",
  "published": true,
  "reading_minutes": 5
}
```

### YAML

```yaml
project:
  name: sdet-knowledge-blog
  environment: local
  testing: true
```

### Shell

```bash
git status
git log --oneline
```

> 测试改动
