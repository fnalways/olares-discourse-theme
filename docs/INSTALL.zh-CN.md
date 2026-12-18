# 安装组件，仅自己预览

本文用于独立预览。已经决定正式启用时，请看[正式启用与日常维护](LIVE.zh-CN.md)。

这版只需要 Discourse admin，不需要服务器权限、SSH、重建论坛，也不需要安装之前的服务器插件。

线上论坛已经有旧版组件，不要删除、更新或改动旧组件的关联。把新版作为独立组件安装，先使用它的 Preview。

## 1. 安装新的组件实例

进入 **Admin → Appearance → Themes & components → Components → Install → From a Git repository**。界面名称可能因版本略有不同。

```text
Repository URL:
https://github.com/fnalways/olares-discourse-theme

Advanced → Branch:
codex/github-featured
```

必须填写分支。不要选择 `main`，也不要在旧组件页面上更改分支。公开仓库不需要 SSH key。

安装成功后，把这份新组件重命名为 **Olares GitHub Preview**，便于与线上组件区分。`Include component on these themes` 暂时留空，不选择线上主题，不选择全部主题。

如果后台阻止同仓库重复 Git 安装，可以从本分支最新成功的 GitHub Actions 中下载 `olares-community-component` 产物，解压后用里面的 `olares-community-0.8.0.tar.gz` 在 **From your device** 安装为新组件；这是独立副本，不替换旧组件。

## 2. 设置 GitHub 数据源

只修改刚安装的 **Olares GitHub Preview**：

| 设置 | 值 |
| --- | --- |
| `show_featured` | 开启 |
| `featured_source` | `github` |
| `featured_feed_url` | `https://raw.githubusercontent.com/fnalways/olares-community-content/preview-data/featured.json` |

不要填写 GitHub 登录信息、token 或 Discourse API key。这个地址提供公开的只读数据。

侧栏、标题、分类等设置是新组件自己的设置。若你在线上后台做过修改，需要将相同值复制到这个预览组件；不要修改旧组件。

## 3. 点击 Preview

在新组件页面点击 **Preview**，先以组件自带预览检查首页。它不会把新组件设为全站默认。通过预览工具退出即可回到正常论坛。

如果需要连同当前父主题的自定义效果一起检查，再新建或导入一份相同基础主题作为 **Olares Preview**：不设默认，不允许用户选择，只关联新组件；不要同时关联旧 Olares 组件和新组件。然后点击这个主题的 Preview。已有其他组件的设置不要直接修改，因为它们可能仍与线上主题共享。

预览副本与正式论坛使用同一套话题数据，但样式和 Featured 数据源只在预览中切换，不会生成测试帖子。

## 4. 确认隔离

- 预览窗口：显示 GitHub 内容仓库里的卡片。
- 无痕窗口直接打开普通论坛地址：仍显示原线上主题和原 Featured。
- 你和运营以后改内容，只改 [内容仓库](https://github.com/fnalways/olares-community-content)。等 Actions 发布成功后刷新预览页，不需要点组件 Update。

组件只在首页请求数据。GitHub 部署和 CDN 缓存可能有几分钟延迟；已打开的页面不会自动推送刷新。没有关联讨论的卡片不显示讨论入口。

## 常见情况

- 看不到新设置：检查装的是否为 `codex/github-featured` 分支。
- 有标题但没有卡片：先查看内容仓库 Actions 和数据 URL。管理员在加载失败时会看到提示。全部卡片下架时不显示旧卡片作为兜底。
- 封面失败：检查图片路径、部署和网络。卡片会保留文字占位，不会破坏讨论列表。
- 数据或图片被自定义 CSP/代理拦截：交给论坛管理员检查浏览器控制台与允许的来源；不要关闭安全策略。本组件不加载外部脚本。

## 仅预览时不做的操作

不关联线上主题、不修改默认主题、不合并到主题 `main`、不切换到正式 feed。公开预览数据本身任何人都可读取；这里的隔离是线上展示隔离，不是保密功能。

正式启用按[正式接入说明](LIVE.zh-CN.md)操作。当前没有自动上线论坛的工作流。

参考：[官方主题组件安装说明](https://meta.discourse.org/t/installing-a-theme-or-theme-component/63682)。
