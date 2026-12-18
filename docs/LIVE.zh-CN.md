# 正式启用与日常维护

本方案只需要 Discourse 管理界面和 GitHub，不需要服务器插件。当前内容有两条独立发布通道：

| 用途 | 运营编辑目录 | 自动发布地址 |
| --- | --- | --- |
| 正式首页 | `content/live` | `https://raw.githubusercontent.com/fnalways/olares-community-content/live-data/featured.json` |
| 测试预览 | `content/preview` | `https://raw.githubusercontent.com/fnalways/olares-community-content/preview-data/featured.json` |

## 正式接入

在已经验证过的 GitHub 组件中设置：

- `show_featured`：开启。
- `featured_source`：`github`。
- `featured_feed_url`：上表中的正式地址。

将该组件替换到当前默认父主题的 Included components 中，不要同时加载新旧两份 Olares 组件。保留原组件，不删除其设置，便于回退。父主题的欢迎横幅、字体、配色、搜索和其他设置保持原样。

2026-12-18 已在正式论坛接入：默认父主题 ID 15（名称仍是 Olares Community Preview）已关联 **Olares GitHub Featured** 组件 ID 18，版本 0.8.0。旧 Olares Community 组件 ID 16、版本 0.5.0 已解除关联但保留，供回退。组件代码仍取自 `codex/github-featured` 分支；日常内容编辑在独立内容仓库进行。

已在无预览参数的首页确认登录用户和未登录访客均能看到三张卡片，三张封面加载成功；仅视频卡片有可选讨论入口。正式内容的首次发布检查通过：[发布记录](https://github.com/fnalways/olares-community-content/actions/runs/50248864344)。

流程演示：只修改 `content/live/lares-guide.yml` 的 `title`，从 `Get started with Lares` 改成 `Lares: getting started guide`，提交 `576cf2065807a8581897b646ec4e0175c0ee97b2`，其链接、封面、排序和空白关联讨论均保持原样。[自动发布通过](https://github.com/fnalways/olares-community-content/actions/runs/50249322020)，正式 JSON 已更新。等待缓存后，在无预览参数的正式首页，已登录与未登录浏览器均确认新标题显示，完整流程验证通过；此次内容修改没有再次更新组件。

## 以后你和运营只做这些

1. 打开 [正式卡片目录](https://github.com/fnalways/olares-community-content/tree/main/content/live)。
2. 选择卡片，点击铅笔，修改标题、链接、排序或 `published`。
3. 需要新封面时，先到 [images 文件夹](https://github.com/fnalways/olares-community-content/tree/main/images) 上传图片，再在卡片中填 `cover: "images/文件名.webp"`。
4. 点击 Commit changes。没有直接提交权限时，通过 Pull request 合并。
5. 在 [Actions](https://github.com/fnalways/olares-community-content/actions) 等待 `Validate and publish live` 成功。
6. 刷新 [论坛首页](https://www.olares.com/forum/)。数据缓存通常会有几分钟延迟，不需要重新更新 Discourse 组件。

关联讨论留空则没有讨论按钮。不生成论坛帖子、通知或文章详情页。

完整字段与新增、下架操作见[运营指南](https://github.com/fnalways/olares-community-content/blob/main/docs/OPERATIONS.zh-CN.md)。

## 回退

- 内容改错：在内容仓库文件的 History 找到之前正确的内容，复制恢复并提交，等正式发布成功。
- 数据源或新组件异常：在默认父主题 Included components 中移除 GitHub 组件，恢复旧 Olares Community 组件 ID 16。不要删除任何组件，不要让两份同时运行。
- 预览目录与正式目录相互独立；修改 `content/preview` 不会覆盖正式卡片。

GitHub 仓库及历史公开，不要提交保密内容。空白的关联讨论只表示不显示入口；它不会影响站外目标链接。
