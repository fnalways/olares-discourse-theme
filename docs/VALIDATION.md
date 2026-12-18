# GitHub 内容预览版验证

## 版本与隔离

- 主题组件 v0.8.0，分支 `codex/github-featured`。
- 组件代码验证基准：`cd68a24b213396c42acabfb1e24a325c921c5276`。
- 内容仓库代码：`706c9e8e8adc1fd6b4db796ba50d94607532a52c`。
- 线上主题 `main` 保持 `1b7da20bc61745f6cb861ebc7923773ce23fc262`。
- 目标 Discourse：`2026.9.0-latest`，核心提交 `9e41a3e35c678fa9fda734245396cf5a94d921b4`。

本次没有访问生产后台、安装插件、安装组件、关联线上主题或修改默认主题。只有 GitHub 内容预览数据在公开发布。

## 已通过

[组件检查](https://github.com/fnalways/olares-discourse-theme/actions/runs/50244967977)：

- 29 项行为测试，包括远程数据读取、仅显示已发布卡片、排序、可选讨论、HTTPS 链接、`/forum/` 路径、错误响应与空列表。
- 请求明确不携带论坛 cookie、CSRF、GitHub 写入凭据或页面 referrer。
- 13 个 JS/GJS 文件解析与相对引用检查。
- 16 种样式设置组合编译、双语设置校验、安装包生成。

[内容检查与自动发布](https://github.com/fnalways/olares-community-content/actions/runs/50244042104)：

- 6 项测试覆盖字段类型、链接、图片文件、缺失字段、YAML 重复字段、下架过滤和排序。
- Actions 成功将内容版本 `706c9e8` 发布到 `preview-data`，自动生成提交 `46b1564e396e0e766a25fb4cc4a674f191985ad7`。
- 实际 JSON 地址返回 HTTP 200，支持跨域读取；三张预览封面均返回 HTTP 200。
- 使用组件自身的读取函数从 GitHub 读取，确认一张卡片带讨论入口、两张不带，`/forum/` 路径正确。

## 原样式

`javascripts/discourse/components/olares-featured-card.gjs` 和 `common/common.scss` 与原插件预览分支 v0.7.0 完全相同。本次只改数据读取，不改变卡片、16:9 封面、视频提示、手动轮播、小头像或分类样式。

原组件已经存在的统计设置保留，本次没有新增统计接入。没有新增 footer。

## 真实浏览器验证

隔离测试运行：[Discourse browser preview](https://github.com/fnalways/olares-discourse-theme/actions/runs/50244967923)。

全部 3 项浏览器测试通过：

- 无服务器插件时，真实 Discourse 主题从 GitHub 读取三张卡片，封面完成加载，16:9 比例正确，可选讨论入口按内容显示；桌面和手机截图已检查。
- `settings` 模式继续显示原后台卡片，不受 GitHub 地址影响。
- GitHub 数据请求失败时，管理员得到提示，不恢复已下架或旧设置卡片。

浏览器使用核心提供的 `allow_network` 测试选项，只放行 `raw.githubusercontent.com`，真实验证跨域数据和图片加载。工作流使用临时数据库和浏览器，不连接生产论坛。

### 实际截图

截图来自全新测试论坛，因此带有 Discourse 默认标志、欢迎区和管理员设置提示；这些不是本次新增的主题内容。重点检查 Featured 卡片、封面和可选入口。生产论坛原有的父主题设置不会被修改。

![桌面 Featured](screenshots/featured-github-desktop.png)

[手机 Featured 截图](screenshots/featured-github-mobile.png)

## 使用边界

- 新数据源需要在独立预览组件上手动选择 `github` 并填写数据地址；默认仍为 `settings`。
- 公开数据预览不是私密草稿功能。源文件、封面、Git 历史均公开。
- GitHub 校验能检查讨论链接格式，不能检查话题是否存在或已变为私密。运营应只关联公开话题，并在权限变化时清空链接。
- 发布与缓存有延迟，已打开的论坛页面需要刷新。请求失败时不回退旧卡片。
- CI 验证不覆盖生产论坛中其他组件、代理、自定义 CSP 和实际后台配置。正式切换前需通过 Discourse Preview 查看。

[安装与预览](INSTALL.zh-CN.md) / [运营维护](https://github.com/fnalways/olares-community-content/blob/main/docs/OPERATIONS.zh-CN.md)
