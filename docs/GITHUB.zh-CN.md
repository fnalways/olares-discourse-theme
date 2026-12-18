# 两个 GitHub 仓库的职责

| 仓库 | 谁更新 | 更新什么 |
| --- | --- | --- |
| [olares-community-content](https://github.com/fnalways/olares-community-content) | 你和运营 | 卡片 YAML、封面、排序、上下架 |
| [olares-discourse-theme 的 codex/github-featured](https://github.com/fnalways/olares-discourse-theme/tree/codex/github-featured) | 组件维护者 | 样式与读取逻辑 |

更新内容仓库后，Actions 自动检查并更新 GitHub 预览 feed；刷新论坛预览即可读取新内容。失败不会替换上一次成功数据。

更新组件代码才需要在 Discourse 更新相应组件。修改主题 `settings.yml` 的默认值不会可靠覆盖已经保存的后台设置，所以它不是运营内容入口。

本次没有修改主题 `main`、没有给线上主题关联新组件、没有生产 feed。旧插件仓库保留但不再需要安装。

日常操作见[运营指南](https://github.com/fnalways/olares-community-content/blob/main/docs/OPERATIONS.zh-CN.md)。
