# Olares Community

将已确认的社区首页设计实现为 Discourse 主题组件。讨论列表、分类、帖子详情和权限继续使用 Discourse 原生功能；Featured 通过运营 Wiki 帖维护，侧栏导航仍通过管理员后台配置。

**版本：0.6.0。源码存放于个人 GitHub 仓库，另提供本地安装包。仅供测试主题预览，未启用为默认主题。** 此前版本已检查管理员桌面预览；本次发帖维护流程尚未在真实 Discourse 验证。

个人仓库：[fnalways/olares-discourse-theme](https://github.com/fnalways/olares-discourse-theme)，公开，本次预览分支 `codex/featured-posts`，正式 `main` 不受本次提交影响。先从 Git 安装组件，再创建并关联测试主题，最后点击 Preview。

## 从已有版本预览这次更新

本次请按预览分支另装组件实例，仅关联测试主题，并按 [首次配置指南](docs/FEATURED-SETUP.zh-CN.md) 配置运营分类。不要直接更新同时关联正式主题的实例。已有导航和统计逻辑保留；此次不更改线上设置。

## 管理员从这里开始

- [安装和预览](docs/INSTALL.zh-CN.md)
- [侧栏链接和排序](docs/SIDEBAR.zh-CN.md)
- [点击统计与验收](docs/CLICKS.zh-CN.md)
- [Featured 内容编辑指南](docs/FEATURED.zh-CN.md)
- [英文发帖模板](docs/FEATURED-TEMPLATE.md)
- [已应用主题的接入与首次配置](docs/FEATURED-SETUP.zh-CN.md)
- [GitHub 仓库与后续更新](docs/GITHUB.zh-CN.md)
- [检查结果和安装后验收](docs/VALIDATION.md)

侧栏的 **Forum links** 和 **Resource links** 分别管理论坛与资源入口。桌面和手机读取同一份设置。

## 已实现

- 首页 Featured：16:9 封面、标题直接跳转、手动切换，不自动轮播。桌面三列，窄屏横向浏览。
- YouTube 视频与博客、文档使用同一种卡片。点击打开内容，不嵌入播放器。
- 有关联话题才显示 `Join the discussion`。运营人员在 Wiki 正文中添加可选讨论链接，不需要修改代码。
- 一篇运营 Wiki 帖对应一张卡片。运营组成员编辑首帖正文即可共同维护标题、图片、目标链接、可选关联讨论、数字排序和展示/下架状态，无需 admin。
- 原生讨论列表保留置顶状态，并增加置顶文字和分隔样式。
- 列表参与者头像为 24px；手机列表将作者和其他参与者合并去重。私信继续保留原生单头像行为。
- 子分类使用一个 10px 双色方块，颜色来自父分类和子分类；普通分类显示单色。
- 帖子标题、正文、回复的字号和间距由 Discourse 父主题控制。首页、Discussions、分类、子分类和帖子底部的推荐话题列表统一沿用父主题的字号和内边距。没有额外 footer 或 Community Spotlight。
- 个人资料和偏好设置沿用社区侧栏。可通过 Track forum clicks 控制五类点击事件，复用论坛已有 GA4。主题预览不发送新增事件。

## 内容维护入口

管理员首次按 [运营权限设置](docs/FEATURED-SETUP.zh-CN.md) 配置公开分类、运营组、默认 Wiki 和帖子模板，再在测试组件填一次分类 ID。

之后运营人员从首页 **管理 Featured** 进入分类，直接发帖或编辑 Wiki 首帖。排序改数字，下架改“状态：下架”，保存并刷新首页即可。运营帖仅作为卡片内容记录，不会自动作为 `Join the discussion` 的目标；没有另外的讨论帖也可以发布。

普通用户只能查看运营分类，运营组具有回复/创建和 Wiki 编辑权限。公开主题组件不能把私有草稿变成公开内容，因此运营帖及其编辑历史是公开的，下架仅从首页移除。实际授权由 Discourse 服务端执行。

`featured_source` 默认是 `topics`。旧后台数据保留在 `featured_items`，仅在手动选择 `settings` 时使用，不自动回退。初次尚未填写分类 ID 时不显示帖子来源卡片。

## 目录

```text
about.json                         组件信息、最低版本、字体资源
settings.yml                       后台设置和 Featured 表单结构
common/common.scss                 首页和原生论坛样式
javascripts/discourse/
  api-initializers/                 原生插入位置和侧栏导航
  components/                      Featured、首页和列表增强
  lib/                             设置规范化与链接处理
locales/                           中英文后台字段说明和界面文字
assets/                            Geist 字体及授权文本
tests/                             内容行为测试
scripts/                           静态检查和打包
.github/workflows/validate.yml      检查和生成安装包，不部署
docs/                              安装、编辑、维护、验收说明
dist/                              本地生成的交付包，不提交 Git
```

## 开发与打包

需要 Node.js 22、npm 和 Python 3。安装到 Discourse 时不需要在论坛服务器运行这些命令。

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run verify
```

生成：

- `dist/olares-community-0.6.0.tar.gz`：供 Discourse “From your device” 导入的组件。
- `dist/olares-discourse-theme-source-0.6.0.zip`：完整源码，含说明和检查工具。
- `dist/SHA256SUMS.txt`：上述两个文件的校验值。

最低版本声明为 `2026.9.0-latest`，以 Olares 论坛观察到的版本和对应源码接口为依据。具体兼容性及未验证项见 [VALIDATION.md](docs/VALIDATION.md)。本组件不是完整父主题，也不会自动修改站点配色、默认首页或分类配置。

字体来源和授权见 [ASSETS.md](docs/ASSETS.md)。
