# 安装组件，再关联测试主题预览

按这个顺序操作：**个人 GitHub 仓库 → 安装组件 → 创建测试主题 → 关联组件 → Preview**。本次停在预览，不启用到正式主题。

本分支为 **0.6.0 发帖维护 Featured 预览版**，安装分支填写 `codex/featured-posts`。首次权限和模板配置，以及已应用主题的接入步骤，见 [Featured 设置指南](FEATURED-SETUP.zh-CN.md)。默认正文模板为英文，需要复制到分类的 Topic template 中一次。

“主题”承载论坛整体外观；“组件”添加 Featured 和本次设计的样式。创建主题与安装组件是两个独立操作，最后通过 **Included components** 关联起来。“测试主题”只是一个用于预览的普通主题，不是另建一套论坛。

## 已安装旧版本时怎样预览这次更新

这次更新位于独立分支，直接在跟踪 `main` 的旧组件上点 Update 不会取得本次代码。请从 `codex/featured-posts` 另装一个组件实例，只关联测试主题，并在测试主题中解除旧版组件关联，避免重复渲染。原组件和原设置保留。

论坛主导航仍使用 `forum_links`，顶栏使用 `header_links`，站外资源使用 `resource_links`。Featured 改为帖子来源，需要先完成 [运营分类与权限配置](FEATURED-SETUP.zh-CN.md)。

## 1. 使用个人 GitHub 仓库

源码仓库：[fnalways/olares-discourse-theme](https://github.com/fnalways/olares-discourse-theme)。使用个人账号即可，不需要团队仓库。

| 项目 | 填写内容 |
|---|---|
| 仓库类型 | 公开仓库 |
| Discourse 安装地址 | `https://github.com/fnalways/olares-discourse-theme.git` |
| 分支 | `codex/featured-posts` |

仓库根目录直接放置 `about.json` 和 `settings.yml`。GitHub 是组件的安装和更新来源；实际效果在 Discourse 的 **Preview** 中查看，不是在 GitHub 网页预览。

## 2. 先安装组件

1. 用管理员账号进入 **Admin → Appearance → Themes and components**，切换到 **Components**。
2. 点击 **Install → From a git repository**。
3. 粘贴上面的安装地址；如果有分支输入框，填写 `codex/featured-posts`。
4. 直接点击 **Install**。公开仓库不需要 SSH 公钥、Deploy key 或 GitHub token。
5. 安装后应能看到 **Olares Community** 组件。此时先不关联任何正式主题，也不要选择应用到全部主题。

如果之前已经打开 SSH 安装窗口，请关闭后重新打开，将仓库地址换成上面的 HTTPS 地址；无需继续处理之前的密钥长度报错。

完成这一步，只是将组件装进后台。还没有把它应用到访客正在使用的主题。安装入口参考：[Discourse 官方说明](https://meta.discourse.org/t/how-do-i-install-a-custom-theme-on-my-discourse-instance/306418)。

## 3. 创建测试主题，关联组件并预览

1. 回到 **Themes and components**，切换到 **Themes**。
2. 点击 **Install → Create new**。类型选择 **Theme**，名称填写 `Olares Preview`，点击创建。
3. 这个主题**不要设为默认主题，不要开启 Allow users to select**。测试主题名称没有特殊功能，只是便于辨认。
4. 打开 `Olares Preview` 的详情，在 **Included components** 中添加刚安装的 **Olares Community**。
5. 点击这个主题的 **Preview**，在打开的预览页面查看首页、Latest、分类和帖子详情。

也可以从组件页面的 **Include component on these themes** 中只选择 `Olares Preview`，两种操作是同一关联关系。**不是在创建测试主题的窗口里再执行 Git 安装。** 官方操作位置见 [主题与组件指南](https://meta.discourse.org/t/beginners-guide-to-using-discourse-themes/91966)。

新建的普通主题不会自动复制现有正式主题的自定义导航、配色和其他组件。先选浅色配色查看本组件效果；需要复现现有顶部导航时，只在测试主题上关联相应导航组件。不要为了预览改动正式主题或全站设置。

## 4. 配置发帖维护 Featured

管理员首次按 [设置指南](FEATURED-SETUP.zh-CN.md) 建立运营组、公开分类、默认 Wiki 和帖子模板，并在新测试组件填写分类 ID。之后运营成员在该分类发帖或编辑首帖，不必进入 Admin。

日常操作见 [运营编辑指南](FEATURED.zh-CN.md)：正文标题、封面、内容链接、排序数字和展示/下架状态均可编辑；关联讨论完全可选。旧后台 `featured_items` 保留为手动回退来源。

侧栏的 `resource_links`、`forum_links` 以及首页固定文案仍在组件设置中维护。此次只改变 Featured 内容管理流程。

## 5. 预览时核对原生论坛配置

- **首页**：Featured 只在未筛选的论坛根路径显示。Discussions 进入 `/latest`，保留筛选、草稿与发帖工具。预览时先查看论坛根路径；站点默认首页会影响所有访客，本次不修改。以后正式启用时再决定是否让 Latest 成为默认入口。分类、标签、帖子详情和带筛选条件的列表不显示 Featured。
- **子路径**：支持 Olares 的 `/forum/` 部署。关联话题可填 `/t/slug/123`，组件会补上论坛挂载路径；已经带 `/forum/` 的路径不会重复添加。目标内容和外部图片建议填写完整 HTTPS 地址。
- **置顶**：继续在帖子管理菜单中设置全站置顶或分类置顶。组件只显示当前访问者真实的置顶状态，不把 Featured 当作置顶。Discourse 的自动取消个人置顶、已读和手动取消规则仍生效。
- **子分类**：预览沿用现有父分类、子分类、颜色和显示设置；这些属于全站内容配置，本次不为测试而修改。双色方块自动读取父子分类颜色，不需要维护额外的颜色表。
- **现有欢迎横幅**：组件不会新增欢迎横幅，也不会删除论坛现有公告。如果原有父主题附带 Welcome Banner 组件，可只在测试父主题中停用它；若是站点级 banner topic，则先记录，在上线方案中单独决定，测试时不要擅自修改全站内容。
- **原生功能**：帖子权限、创建话题、回复、搜索、订阅、通知和分页继续交给 Discourse。不会添加网站营销 footer；原生列表底部的加载更多等功能保留。

## 6. 本次停在预览，不启用正式主题

按 [验收清单](VALIDATION.md#安装后的验收清单) 检查桌面和手机，以及管理员、普通成员、访客三种身份。已核对管理员桌面预览，其他身份和手机仍需单独验证。

安装了旧版演示组件时，在测试父主题中解除旧组件关联，再关联这一版，避免重复首页和样式。旧版设置键与 0.3.0 不完全一致，没有自动迁移；先备份旧设置，再按正文模板将 Featured 内容录入运营帖。

回退时解除新组件与相应父主题的关联，或关闭其 `enabled` 设置，再刷新。不要通过删除帖子、分类或上传资源来回退样式。以后若启用到了正式主题，回退同样在主题关联中处理。


## 备选：用本地安装包代替 Git 安装

如果暂时不使用 Git 安装，第 2 步可改为 **Install → From your device**，上传 `olares-community-0.5.0.tar.gz`。安装完成后，照常执行第 3 步关联测试主题并 Preview。

不要上传源码 ZIP 或原型 HTML。长期更新使用 Git 安装更方便；从上传安装切换到另一个 Git 安装实例前，先备份已编辑的内容，迁移说明见 [GitHub 维护指南](GITHUB.zh-CN.md)。
