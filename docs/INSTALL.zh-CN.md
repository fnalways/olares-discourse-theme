> 本文为原设置模式说明。独立 Featured 管理插件请先看 [新版说明](FEATURED-PLUGIN.zh-CN.md)，不要照本文更新生产组件。

# 安装组件，再关联测试主题预览

按这个顺序操作：**个人 GitHub 仓库 → 安装组件 → 创建测试主题 → 关联组件 → Preview**。本次停在预览，不启用到正式主题。

“主题”承载论坛整体外观；“组件”添加 Featured 和本次设计的样式。创建主题与安装组件是两个独立操作，最后通过 **Included components** 关联起来。“测试主题”只是一个用于预览的普通主题，不是另建一套论坛。

## 已安装 0.3.0 时怎样更新

打开现有 Olares Community 组件，确认只关联 Olares Community Preview，点击 **Check for updates**，出现新版本后点击 **Update**。无需重复安装或删除旧组件。在测试父主题中关闭 **Enable welcome banner**，将 **Search experience** 设为 **Search field in site header**，再点 **Preview**。保留非默认、用户不可选状态。普通站点公告和管理员预览提示保持原生行为。

论坛主导航使用 `forum_links`，桌面顶栏链接使用 `header_links`，站外资源使用 `resource_links`，轮播继续使用 `featured_items`。若父主题已带相同外链，请隐藏重复项。桌面和手机共用侧栏。标签功能启用时显示 Tags。具有私信权限的用户可通过 Messages 打开自己的收件箱，管理员和版主可通过 Admin 进入后台。快捷分类对应 Olares 的公告、求助和社区分享，分类 ID 分别为 6、5、10。

## 1. 使用个人 GitHub 仓库

源码仓库：[fnalways/olares-discourse-theme](https://github.com/fnalways/olares-discourse-theme)。使用个人账号即可，不需要团队仓库。

| 项目 | 填写内容 |
|---|---|
| 仓库类型 | 公开仓库 |
| Discourse 安装地址 | `https://github.com/fnalways/olares-discourse-theme.git` |
| 分支 | `main` |

仓库根目录直接放置 `about.json` 和 `settings.yml`。GitHub 是组件的安装和更新来源；实际效果在 Discourse 的 **Preview** 中查看，不是在 GitHub 网页预览。

## 2. 先安装组件

1. 用管理员账号进入 **Admin → Appearance → Themes and components**，切换到 **Components**。
2. 点击 **Install → From a git repository**。
3. 粘贴上面的安装地址；如果有分支输入框，填写 `main`。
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

## 4. 编辑 Featured，再刷新预览

在 **Components → Olares Community → Settings** 中：

1. 编辑 `featured_items`，确认三条初始示例仍是希望推荐的公开内容；替换或隐藏不需要的条目。
2. 按 [Featured 指南](FEATURED.zh-CN.md) 上传封面、填写标题和目标链接。
3. 按照[侧栏编辑指南](SIDEBAR.zh-CN.md)调整 `forum_links` 和 `resource_links`。
4. 通用 Docs 入口保留在现有顶部导航中。本组件的默认侧栏不会再添加一个通用 Docs；具体指南仍可作为 Featured 内容。
5. 如要修改首页标题、简介或按钮文字，直接编辑 `home_title`、`home_description`、`start_discussion_label`。

设置保存后刷新测试预览。新增上传的图片由 Discourse 管理，不需要放到 GitHub。

## 5. 预览时核对原生论坛配置

- **首页**：Featured 只在未筛选的论坛根路径显示。Discussions 进入 `/latest`，保留筛选、草稿与发帖工具。预览时先查看论坛根路径；站点默认首页会影响所有访客，本次不修改。以后正式启用时再决定是否让 Latest 成为默认入口。分类、标签、帖子详情和带筛选条件的列表不显示 Featured。
- **子路径**：支持 Olares 的 `/forum/` 部署。关联话题可填 `/t/slug/123`，组件会补上论坛挂载路径；已经带 `/forum/` 的路径不会重复添加。目标内容和外部图片建议填写完整 HTTPS 地址。
- **置顶**：继续在帖子管理菜单中设置全站置顶或分类置顶。组件只显示当前访问者真实的置顶状态，不把 Featured 当作置顶。Discourse 的自动取消个人置顶、已读和手动取消规则仍生效。
- **子分类**：预览沿用现有父分类、子分类、颜色和显示设置；这些属于全站内容配置，本次不为测试而修改。双色方块自动读取父子分类颜色，不需要维护额外的颜色表。
- **现有欢迎横幅**：组件不会新增欢迎横幅，也不会删除论坛现有公告。如果原有父主题附带 Welcome Banner 组件，可只在测试父主题中停用它；若是站点级 banner topic，则先记录，在上线方案中单独决定，测试时不要擅自修改全站内容。
- **原生功能**：帖子权限、创建话题、回复、搜索、订阅、通知和分页继续交给 Discourse。不会添加网站营销 footer；原生列表底部的加载更多等功能保留。

## 6. 本次停在预览，不启用正式主题

按 [验收清单](VALIDATION.md#安装后的验收清单) 检查桌面和手机，以及管理员、普通成员、访客三种身份。已核对管理员桌面预览，其他身份和手机仍需单独验证。

安装了旧版演示组件时，在测试父主题中解除旧组件关联，再关联这一版，避免重复首页和样式。旧版设置键与 0.3.0 不完全一致，没有自动迁移；先备份旧设置，再在新表单中录入内容。

回退时解除新组件与相应父主题的关联，或关闭其 `enabled` 设置，再刷新。不要通过删除帖子、分类或上传资源来回退样式。以后若启用到了正式主题，回退同样在主题关联中处理。


## 备选：用本地安装包代替 Git 安装

如果暂时不使用 Git 安装，第 2 步可改为 **Install → From your device**，上传 `olares-community-0.5.0.tar.gz`。安装完成后，照常执行第 3 步关联测试主题并 Preview。

不要上传源码 ZIP 或原型 HTML。长期更新使用 Git 安装更方便；从上传安装切换到另一个 Git 安装实例前，先备份已编辑的内容，迁移说明见 [GitHub 维护指南](GITHUB.zh-CN.md)。
