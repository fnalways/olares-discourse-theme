# 安装与预览

本次只准备组件，不执行以下安装操作。首次安装应使用独立测试主题；完成验收后，再单独决定是否启用到正式主题。

## 1. 准备测试主题

1. 用管理员账号打开 **Admin → Appearance → Themes and components**。
2. 记录当前正式主题名称、组件列表、配色和导航。保留现有主题。
3. 创建一个独立的完整主题，例如 `Olares Community Preview`，采用与正式论坛相同的基础主题和配色。只在该测试主题上配置本组件。
4. 测试主题不要设为默认主题，也不要打开用户可选。通过管理员的 **Preview** 入口查看。
5. 本组件的设置会作用于所有关联它的父主题。测试实例不要同时关联正式父主题。

目标外观是浅色背景、低对比边界和紧凑讨论列表。如果父主题本身有强烈的卡片样式或额外首页组件，需要在测试主题中处理样式冲突。默认 Discourse 的原生侧栏布局更接近设计。

## 2. 安装组件

### 推荐：从 Git 仓库安装

源码根目录直接放置 `about.json` 和 `settings.yml`，不应多包一层 `desktop-concept` 或 `public`。

1. 按 [GitHub 说明](GITHUB.zh-CN.md) 将源码存入团队仓库。
2. 在后台选择 **Install → From a git repository**，填写仓库地址和实际分支名称。
3. 若使用私有仓库，按 Discourse 安装界面的指引，将它生成的公钥加入 GitHub 仓库的只读 Deploy key，再完成安装。不要把个人 GitHub token 写进仓库地址。
4. 安装后找到组件 **Olares Community**，在关联主题选项中只选刚创建的测试主题。

私有仓库的具体界面与 SSH 地址格式见 [Discourse 官方说明](https://meta.discourse.org/t/installing-a-theme-from-a-private-git-repository/82584)。

### 本地文件安装

1. 选择 **Install → From your device**。
2. 上传 `olares-community-0.3.0.tar.gz`。
3. 确认被识别为组件，关联到测试主题。

不要将源码 ZIP、原型 HTML 或截图作为主题导入。手动上传适合首次预览；后续长期维护推荐 Git 安装。参考 [Discourse 官方安装说明](https://meta.discourse.org/t/how-do-i-install-a-custom-theme-on-my-discourse-instance/306418)。

## 3. 填写和核对内容

在 **Components → Olares Community → Settings** 中：

1. 编辑 `featured_items`，确认三条初始示例仍是希望推荐的公开内容；替换或隐藏不需要的条目。
2. 按 [Featured 指南](FEATURED.zh-CN.md) 上传封面、填写标题和目标链接。
3. 编辑 `resource_links`，保留需要的官网、产品、App market、Benchmarks、Blog、GitHub 等链接。
4. 通用 Docs 入口保留在现有顶部导航中。本组件的默认侧栏不会再添加一个通用 Docs；具体指南仍可作为 Featured 内容。
5. 如要修改首页标题、简介或按钮文字，直接编辑 `home_title`、`home_description`、`start_discussion_label`。

设置保存后刷新测试预览。新增上传的图片由 Discourse 管理，不需要放到 GitHub。

## 4. 对齐原生论坛配置

- **首页**：Featured 显示于论坛根路径和未筛选的 `/latest`。如需首页以讨论列表为主，在原生首页/顶部菜单设置中让 Latest 成为默认入口。分类、标签、帖子详情和带筛选条件的列表不显示 Featured。
- **子路径**：支持 Olares 的 `/forum/` 部署。关联话题可填 `/t/slug/123`，组件会补上论坛挂载路径；已经带 `/forum/` 的路径不会重复添加。目标内容和外部图片建议填写完整 HTTPS 地址。
- **置顶**：继续在帖子管理菜单中设置全站置顶或分类置顶。组件只显示当前访问者真实的置顶状态，不把 Featured 当作置顶。Discourse 的自动取消个人置顶、已读和手动取消规则仍生效。
- **子分类**：在分类编辑页面设置父分类和颜色。需要在父分类页展示子分类列表时，使用该分类的原生显示设置。双色方块自动读取父子分类颜色，不需要维护额外的颜色表。
- **现有欢迎横幅**：组件不会新增欢迎横幅，也不会删除论坛现有公告。如果原有父主题附带 Welcome Banner 组件，可只在测试父主题中停用它；若是站点级 banner topic，则先记录，在上线方案中单独决定，测试时不要擅自修改全站内容。
- **原生功能**：帖子权限、创建话题、回复、搜索、订阅、通知和分页继续交给 Discourse。不会添加网站营销 footer；原生列表底部的加载更多等功能保留。

## 5. 验收后再决定启用

按 [验收清单](VALIDATION.md#安装后的验收清单) 检查桌面和手机，以及管理员、普通成员、访客三种身份。当前版本尚未完成这一步，不能将静态检查当作真实安装成功。

安装了旧版演示组件时，在测试父主题中解除旧组件关联，再关联这一版，避免重复首页和样式。旧版设置键与 0.3.0 不完全一致，没有自动迁移；先备份旧设置，再在新表单中录入内容。

回退时解除新组件与相应父主题的关联，或关闭其 `enabled` 设置，再刷新。不要通过删除帖子、分类或上传资源来回退样式。以后若启用到了正式主题，回退同样在主题关联中处理。
