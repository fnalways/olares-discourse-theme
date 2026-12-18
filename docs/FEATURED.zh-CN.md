# Featured 内容从 GitHub 更新

日常操作见 [内容仓库运营指南](https://github.com/fnalways/olares-community-content/blob/main/docs/OPERATIONS.zh-CN.md)。运营不再编辑 Discourse 的 `featured_items` 表单，也不发帖。

## 两种数据源

| `featured_source` | 行为 |
| --- | --- |
| `settings` | 原后台 `featured_items`，默认值，保留旧卡片 |
| `github` | 请求 `featured_feed_url`，只显示其中明确发布的卡片 |

选择 GitHub 后，旧设置卡片不会混进列表。加载失败、数据为空或全部下架时，不会重新显示旧卡片。网络失败时访客继续使用正常讨论列表，管理员可见错误提示。

## 数据与链接

公开 feed 格式为 `{ "version": 1, "cards": [...] }`。每张卡片包含 `title`、`url`、`image`、`image_alt`、`discussion_url`、`position`、`published`。GitHub 工作流从运营编辑的 YAML 生成，不需要手动维护 JSON。

目标和图片必须是 HTTPS。讨论链接可留空；填写时只接受当前论坛的话题路径，不会替你新建话题。纯主题组件无法验证话题当前是否公开、存在或已删除，运营必须关联公开话题并在权限变化后清空链接。

组件的 JSON 请求不携带论坛 cookie、CSRF token、GitHub 写入凭据或页面 referrer。没有服务端 API key。请求失败不会回退显示已下架卡片，也不在本地存储旧 feed。

新打开或刷新首页会重新读取数据。浏览器会要求缓存验证，但 GitHub 边缘缓存仍可能造成短暂延迟。已打开页面不做轮询，不自动推送更新。

## 预览与公开范围

预览数据 URL 不是权限控制。只有新预览组件使用它，旧线上组件不受内容提交影响。数据、图片、源配置和 Git 历史是公开的，不适合保密草稿。

初始三张卡片沿用旧 Featured 的公开目标和封面，其中两张不关联讨论，便于检查可选入口。没有新 footer、视频自动播放或统计接入。
