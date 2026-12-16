# Github pages搭建个人博客
我搭这个博客，是想把工作和学习中积累的笔记、踩过的坑和解决办法放在一个地方，方便以后查找和复盘。自己搭站也方便慢慢调整页面和功能。这篇文章记录了我用 Vue 3 和 Vite 搭建网站，再通过 GitHub Actions 发布到 GitHub Pages 的过程。
## 前置准备
准备一个 GitHub 账号和本地的 Node.js 环境。本文的项目使用 Node.js 24，建议本地也用 24.12 或更新的 24.x 版本。使用 GitHub Free 时，可以用公开仓库发布 GitHub Pages。

GitHub Pages 可以托管构建好的静态网站，省去了单独租服务器的费用。直接使用 GitHub 提供的网址就能访问站点。想换成自己的域名，可以看第 3、4 节。
## 1、github pages
先在 GitHub 新建一个仓库。仓库名称会影响 GitHub Pages 默认分配的网址。

- 想用 `https://用户名.github.io/` 作为个人站首页，就把仓库命名为 `用户名.github.io`。
- 也可以用普通仓库发布项目站。比如我的仓库叫 `sdet-knowledge-blog`，绑定自定义域名前的访问地址是 `https://fqwadad.github.io/sdet-knowledge-blog/`。

下图是创建个人站仓库的示例。
![在 GitHub 新建个人站仓库](image.png)
打开仓库的 **Settings → Pages**，在 **Build and deployment** 下把 **Source** 设为 **GitHub Actions**。
![alt text](image-3.png)
然后在仓库根目录新建 `.github/workflows/deploy-pages.yml`。

下面是本站使用的部署配置。Vue 项目放在 `frontend/`，构建产物会生成在 `frontend/dist/`。其中 `--base=/` 适用于个人站根地址和本站绑定后的 `https://butch3r.me/`。如果你用的是 `https://用户名.github.io/仓库名/`，就把构建命令里的 `--base=/` 改为 `--base=/仓库名/`，例如 `--base=/sdet-knowledge-blog/`。

```yaml
name: Deploy blog to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: github-pages
  cancel-in-progress: false

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}

    steps:
      - uses: actions/checkout@v6

      - uses: actions/setup-node@v6
        with:
          node-version: '24'

      - uses: actions/configure-pages@v5

      - name: Build Vue
        working-directory: frontend
        run: |
          npm ci
          npm run type-check
          npm run build-only -- --base=/

      - uses: actions/upload-pages-artifact@v4
        with:
          path: frontend/dist

      - name: Publish to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```
等下一节的 Vue 项目建好后，把前端代码和工作流一起提交并推送到 `main`。以后每次推送到 `main`，GitHub Actions 都会重新构建和发布网站。可以到仓库的 **Actions** 查看部署日志，也可以手动运行这条工作流。部署成功后，在 **Settings → Pages** 可以找到站点地址。
## 2、 Vue 和 Vite 搭建网站
如果从空仓库开始，先在本地进入仓库根目录，用 Vue 官方脚手架创建 `frontend` 项目。交互提示里启用 **TypeScript**，这样会生成上面的部署配置用到的 `type-check` 脚本。 [Vue 官方快速上手](https://vuejs.org/guide/quick-start.html)

```bash
npm create vue@latest frontend
cd frontend
npm install
npm run dev
```

打开终端里显示的本地地址，通常是 `http://localhost:5173/`，就能预览页面。可以先改 `frontend/src/App.vue`，把示例首页换成自己的内容。在 Windows PowerShell 里，如果 `npm` 提示脚本执行受限，可以改用 `npm.cmd`。

如果想直接使用我这套文章结构，可以 Fork 我的仓库，克隆后到 `frontend/` 执行 `npm ci` 和 `npm run dev`。 [博客源码](https://github.com/fqwadad/sdet-knowledge-blog)

提交前，可以在 `frontend/` 运行 `npm run build` 确认项目能够构建。记得把 `frontend/package-lock.json` 一起提交，GitHub Actions 会根据它执行 `npm ci`。
## 3、阿里云购买域名
进入阿里云域名注册页面，搜索想要的域名。确认可以注册后，再看首年价格和续费价格。 [阿里云域名注册](https://wanwang.aliyun.com/)
![在阿里云查询域名](image-1.png)
购买完成后，进入域名控制台，在下图展开的菜单里选择第三项 **域名持有者实名认证**，按页面提示提交材料。审核进度以控制台为准。
![阿里云域名管理菜单，实名认证入口在第三项](image-2.png)
## 4、域名绑定github pages
下一步是把新域名绑定到现有的 GitHub Pages 博客。下面用 [butch3r.me](butch3r.me) 举例，操作时填你订单里的准确域名。
### 4.1 验证域名归属
打开 GitHub **个人账号**的 **Settings → Pages**，点击 **Add a domain**，填入 `butch3r.me`。GitHub 会给出一条用于验证的 TXT 记录。

回到阿里云的域名解析页面，选择 **添加记录**，类型选 **TXT**。如果 GitHub 显示的完整记录名是 `_github-pages-challenge-fqwadad.butch3r.me`，阿里云的 **主机记录** 填 `_github-pages-challenge-fqwadad` 即可，域名后缀会由阿里云补上。**记录值** 粘贴 GitHub 提供的验证值。![alt text](image-7.png)再回 GitHub 点 Verify。 验证完成后
![在阿里云添加用于验证域名的 TXT 记录](image-4.png)
### 4.2 绑定博客仓库并添加 DNS
打开**博客仓库**的 **Settings → Pages**，在 **Custom domain** 填入 `butch3r.me` 并保存。
![在博客仓库的 Pages 设置中绑定自定义域名](image-5.png)
回到阿里云的域名解析页面，为根域名逐条添加下面四条 A 记录。`@` 代表根域名，TTL 保持默认即可。

| 记录类型 | 主机记录 | 记录值 |
| --- | --- | --- |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |

![阿里云 DNS 中的 GitHub Pages 解析记录](image-6.png)

如果还希望 `www.butch3r.me` 可以访问，可以像截图中那样另加一条 `CNAME`，主机记录填 `www`，记录值填 `fqwadad.github.io`。操作自己的域名时，换成 `你的用户名.github.io`。

如果之前是按 `用户名.github.io/仓库名/` 部署的，绑定域名后把工作流里的构建参数改回 `--base=/`，再推送到 `main` 重新部署。等仓库的 Pages 设置显示 DNS 检查通过、证书就绪后，勾选 **Enforce HTTPS**，就可以用自己的域名访问博客了。 [查看我的博客](https://butch3r.me/)