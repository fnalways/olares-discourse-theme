> **v0.7.0 独立 Featured 管理插件适配预览版**：本分支不会更新线上主题。默认 `featured_source: settings` 保留现有卡片。运营不发帖维护 Featured 的方案见 [插件说明](docs/FEATURED-PLUGIN.zh-CN.md)，插件代码在 [独立仓库](https://github.com/fnalways/discourse-olares-featured)。以下原有安装说明继续适用于 legacy settings 模式。

# Olares Community

将已确认的社区首页设计实现为 Discourse 主题组件。讨论列表、分类、帖子详情和权限继续使用 Discourse 原生功能；Featured 和侧栏导航通过管理员后台维护。

**版本：0.5.0。源码存放于个人 GitHub 仓库，另提供本地安装包。仅供测试主题预览，未启用为默认主题。** 已检查 Discourse 管理员桌面预览。

个人仓库：[fnalways/olares-discourse-theme](https://github.com/fnalways/olares-discourse-theme)，公开，安装分支 `main`。先从 Git 安装组件，再创建并关联测试主题，最后点击 Preview。

## 从 0.3.0 更新

直接更新现有组件，保留 Featured 设置。测试父主题关闭 **Enable welcome banner** 并选择 **Search field in site header**。首页展示 Featured 和话题列表，Discussions 打开完整 Latest 页面。顶栏链接在 `header_links` 编辑，桌面和手机共用一套侧栏。Categories 和 Tags 通往完整目录，Messages 和 Admin 根据账号权限显示。

## 管理员从这里开始

- [安装和预览](docs/INSTALL.zh-CN.md)
- [侧栏链接和排序](docs/SIDEBAR.zh-CN.md)
- [点击统计与验收](docs/CLICKS.zh-CN.md)
- [Featured 内容编辑指南](docs/FEATURED.zh-CN.md)
- [GitHub 仓库与后续更新](docs/GITHUB.zh-CN.md)
- [检查结果和安装后验收](docs/VALIDATION.md)

侧栏的 **Forum links** 和 **Resource links** 分别管理论坛与资源入口。桌面和手机读取同一份设置。

## 已实现

- 首页 Featured：16:9 封面、标题直接跳转、手动切换，不自动轮播。桌面三列，窄屏横向浏览。
- YouTube 视频与博客、文档使用同一种卡片。点击打开内容，不嵌入播放器。
- 有关联话题才显示 `Join the discussion`。管理员使用链接输入框填写，不需要修改代码。
- Discourse 原生对象编辑表单：新增、删除、上传图片、替换图片、编辑标题和链接、设置排序数字、隐藏条目。字段说明提供中英文。
- 原生讨论列表保留置顶状态，并增加置顶文字和分隔样式。
- 列表参与者头像为 24px；手机列表将作者和其他参与者合并去重。私信继续保留原生单头像行为。
- 子分类使用一个 10px 双色方块，颜色来自父分类和子分类；普通分类显示单色。
- 帖子标题、正文、回复的字号和间距由 Discourse 父主题控制。首页、Discussions、分类、子分类和帖子底部的推荐话题列表统一沿用父主题的字号和内边距。没有额外 footer 或 Community Spotlight。
- 个人资料和偏好设置沿用社区侧栏。可通过 Track forum clicks 控制五类点击事件，复用论坛已有 GA4。主题预览不发送新增事件。

## 后台入口

安装并关联到一个测试主题后，进入：

**Admin → Appearance → Themes and components → Components → Olares Community → Settings → featured_items → Edit**

菜单名称可能随 Discourse 版本和后台语言变化。Featured 的内容保存于 Discourse 数据库；GitHub 保存组件代码和首次安装的默认值。通常的内容更新只操作后台，不提交 GitHub。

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

- `dist/olares-community-0.5.0.tar.gz`：供 Discourse “From your device” 导入的组件。
- `dist/olares-discourse-theme-source-0.5.0.zip`：完整源码，含说明和检查工具。
- `dist/SHA256SUMS.txt`：上述两个文件的校验值。

最低版本声明为 `2026.9.0-latest`，以 Olares 论坛观察到的版本和对应源码接口为依据。具体兼容性及未验证项见 [VALIDATION.md](docs/VALIDATION.md)。本组件不是完整父主题，也不会自动修改站点配色、默认首页或分类配置。

字体来源和授权见 [ASSETS.md](docs/ASSETS.md)。
