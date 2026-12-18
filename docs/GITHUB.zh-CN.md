# 两个 GitHub 仓库的职责

| 仓库 | 谁更新 | 更新什么 |
| --- | --- | --- |
| [olares-community-content](https://github.com/fnalways/olares-community-content) | 你和运营 | `content/live` 正式卡片、封面、排序、上下架；`content/preview` 用于测试 |
| [olares-discourse-theme 的 codex/github-featured](https://github.com/fnalways/olares-discourse-theme/tree/codex/github-featured) | 组件维护者 | 样式与读取逻辑 |

更新内容仓库后，Actions 自动检查并分别更新 GitHub 正式和预览 feed；正式首页读取 `live-data/featured.json`。失败不会替换上一次成功数据。

更新组件代码才需要在 Discourse 更新相应组件。修改主题 `settings.yml` 的默认值不会可靠覆盖已经保存的后台设置，所以它不是运营内容入口。

主题 `main` 保留旧组件代码。正式接入步骤与回退见[正式说明](LIVE.zh-CN.md)。旧插件仓库保留但不再需要安装。

日常操作见[运营指南](https://github.com/fnalways/olares-community-content/blob/main/docs/OPERATIONS.zh-CN.md)。
