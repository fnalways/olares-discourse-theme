# 个人 GitHub 仓库和后续更新

本项目使用你的个人仓库 [fnalways/olares-discourse-theme](https://github.com/fnalways/olares-discourse-theme)，公开，本次预览分支为 `codex/featured-posts`。不需要创建团队仓库。

## 从个人仓库安装

在 Discourse 的 **Install → From a git repository** 中填写：

```text
https://github.com/fnalways/olares-discourse-theme.git
```

分支填写 `codex/featured-posts`。公开仓库可直接通过 HTTPS 安装，不需要 SSH 公钥、Deploy key 或 GitHub token。先安装组件，再创建 `Olares Preview` 主题、关联组件、点击 Preview。逐步操作见 [安装说明](INSTALL.zh-CN.md)。

GitHub 负责保存和分发组件，不提供真实论坛预览；本次不启用正式主题。模板源码已按仓库根目录组织，`about.json` 位于根目录。源码、说明、字体授权、测试和工作流一起提交；`node_modules`、`dist`、环境变量文件及密钥不提交。

远程 `main` 保留既有版本。本次在独立工作目录与 `codex/featured-posts` 分支开发，只推送该分支，不合并到 `main`，不更新论坛组件实例或默认主题。

## 后续模板更新

1. 在代码分支修改布局或行为，运行 `npm run verify`。
2. 更新版本和发布说明，审阅并合并。
3. 在独立测试环境或独立安装的组件实例中更新并预览。**同一个组件实例的更新会影响所有关联它的主题**，不能靠只切换预览页面隔离已关联正式主题的代码更新。
4. 通过验收后，再由管理员在正式组件的 Git 更新界面执行更新。

工作流只做验证并生成可下载的安装包，不部署、不发布 GitHub Release，也不调用论坛 API。

## 内容不是 Git 发布的一部分

日常新增发版博客、替换封面、改链接，由运营人员编辑指定分类里的 Wiki 运营帖。详见 [编辑指南](FEATURED.zh-CN.md)。`settings.yml` 中的默认值供首次安装使用，更新默认值不是覆盖后台内容的发布方法。

从手动上传切换到另一个 Git 安装实例，或者从旧版 0.2 配置迁移到 0.3.0 时，不保证自动迁移设置。先保留原实例和备份，按字段将内容录入新实例，验收后再切换关联。上传资源和数据库应一起纳入论坛备份。

## 仓库内容

源码 ZIP 可以解压为独立仓库；Discourse 安装包只包含运行必需文件。完整目录见根目录 [README](../README.md)。字体沿用其 OFL 授权，见 [资产说明](ASSETS.md)。本仓库尚未为项目代码指定开源许可证。
