# Featured 发帖维护：首次设置与预览

这一页由管理员首次操作。配置完成后，运营人员通过普通发帖和 Wiki 编辑维护内容、排序和下架，不需要 admin 或全站版主权限。本次代码已准备好，尚未在论坛创建分类、改用户权限或启用新版本。

## 1. 安装独立预览组件

仓库地址：`https://github.com/fnalways/olares-discourse-theme.git`

本次分支：`codex/featured-posts`，版本 0.6.0。`main` 仍保留原版本。

在 **Install → From a git repository** 中填写以上地址和分支。将此组件实例只关联到一个非默认、用户不可选的测试主题。该测试主题内只启用一版 Olares Community，避免两版同时渲染。

不要更新一个同时关联正式主题的组件实例来做预览；同一个实例的代码和设置会影响它关联的所有主题。需要复现现有预览的导航设置时，将旧测试实例的配置复制到新实例，不重置原实例。

### 已经应用 Olares 主题时，怎样接入

不用重做主题。需要接入的是新版组件和一个内容分类，英文正文模板放在分类的 Topic template 中。

1. 查看已安装 Olares Community 组件的版本和 Git 分支。若仍跟踪 `main` 或版本为 0.5.x，点击 Update 不会获取 `codex/featured-posts` 的代码。按上面的地址与预览分支另装一个组件实例。
2. 打开已有的**测试主题**，在 Included components 中解除旧版 Olares Community 关联，添加预览版。只在测试主题里切换，原默认主题不动。如果此前只配置了正式主题，先准备包含相同基础样式和所需组件的测试主题。
3. 若已经安装了本分支 0.6.0 且只关联测试主题，直接检查并更新这个测试组件即可，无需重复安装。此次英文模板更新不改变组件版本号或解析规则。
4. 接着按第 2–3 节配置分类和运营权限，将英文 Markdown 贴到该分类的 Topic template。若已有符合权限要求的 Featured 分类，直接替换它的模板，不必重新创建分类。
5. 在测试组件 Settings 中填写第 4 节的 `featured_source`、`featured_category_id`、`featured_editor_group`。旧后台卡片不会自动变为运营帖，需要按模板录入一次。
6. 发一篇不带 Discussion 的 Wiki 运营帖，把 `Status: draft` 改成 `Status: live`，保存后打开测试主题的首页预览。

英文模板是新帖的预填正文，不是主题 HTML，也不是要粘到 `featured_items` 的内容。更新分类模板不会覆盖已经发布的帖子。分类和权限是全站数据；本次说明仅指导配置，尚未执行这些线上操作。

## 2. 创建运营组与内容分类

1. 创建自定义组 `featured-editors`，加入负责维护内容的普通账号，不授予 admin、全站版主或全站编辑权限。
2. 创建 **Featured 内容** 分类。这个分类必须可被访客读取；它存放公开内容记录，不存放秘密或未公开的发布材料。
3. 设置分类权限为下表，移除会额外授予其他普通组回复/创建权限的条目：

| 组 | See | Reply | Create |
|---|---|---|---|
| everyone | 是 | 否 | 否 |
| featured-editors | 是 | 是 | 是 |

Reply 权限也用于检查能否编辑此分类的 Wiki。仅给运营组 Create 而不给 Reply，可能无法共同编辑首帖。其他成员即使符合全站 Wiki 编辑条件，也不应拥有这个分类的 Reply 权限。权限由 Discourse 服务端执行，主题里的组名称仅控制快捷入口。

原理见 [分类和分组权限](https://meta.discourse.org/t/understanding-groups-and-category-permissions/87678) 及 [目标版本的 Wiki 编辑权限检查](https://github.com/discourse/discourse/blob/9e41a3e35c678fa9fda734245396cf5a94d921b4/lib/guardian/post_guardian.rb)。

## 3. 配置共同编辑和发帖模板

1. 在该分类的 Settings 中开启 **Make new topics wikis by default**，使新话题的第一帖自动成为 Wiki。已存在或从其他分类移入的帖子不会自动转换，需要单独转为 Wiki。
2. 确认运营成员符合站点设置 **edit wiki post allowed groups**。如果现有设置已包含他们所属的信任等级组，无需修改；否则在保留现有组的基础上加入 `featured-editors`。
3. 上一步是站点级 Wiki 编辑资格：新增的组也可能编辑其在其他分类中拥有回复权限的 Wiki。不要改 `edit all post groups`，不需要授予全站任意帖子编辑权。
4. 打开该分类，点击扳手或 **Edit Category**，在左侧找到 **Topic Template**，粘贴 [正文模板](FEATURED-TEMPLATE.md)。默认英文状态为 `Status: draft`，让运营人员填完再改为 `Status: live`。若分类已有中文模板，在这里替换一次即可；Git 更新不会自动覆盖分类模板，已发中文运营帖仍可识别。
5. 如站点有低信任等级的链接/上传限制或发帖审核，确认这两个运营账号能够正常发帖、添加链接和上传图片，避免给整个站点放开限制。

分类模板入口见 [官方 Topic Template 说明](https://meta.discourse.org/t/using-topic-templates-for-categories/38295)。

[官方 Wiki 设置说明](https://meta.discourse.org/t/configuring-wiki-settings/30802)；[Wiki 共同编辑说明](https://meta.discourse.org/t/editing-and-creating-wiki-posts/30801)。

卡片标题放在首帖正文的二级标题中。因此 Wiki 编辑者不必拥有修改话题标题的权限，就能更新首页标题。不要锁定或归档运营帖，下架使用正文状态即可。

## 4. 在测试组件中连接分类

进入新组件的 Settings：

| 设置 | 填写 |
|---|---|
| featured_source | `topics` |
| featured_category_id | 刚创建的分类 ID，例如分类地址 `/c/featured/27` 中的 `27` |
| featured_editor_group | `featured-editors` |
| show_featured | 开启 |

这几个设置只需首次配置。运营人员之后从首页的“管理 Featured”进入分类，也可以直接收藏分类地址。如果成员的组信息未出现在当前用户数据中，快捷入口可能不显示，但直接进入分类的权限不受影响。

不要将私有分类设置为来源。读取使用不带登录凭证的公开接口，私有分类会读取失败。若论坛要求登录后才能读取 JSON，或网络防护拒绝匿名请求，也会显示加载失败；先在目标测试环境核对，不能用管理员能看见代替访客可访问。

## 5. 迁移并验收

旧的 `featured_items` 不自动转成帖子；它仍保留在旧组件中。将需要保留的条目按模板逐条发成 Wiki 运营帖，上传图片、填目标链接。有独立讨论帖时才加 `Discussion` 链接，没有时不添加。

使用两个普通运营账号 A 和 B，加一个非运营普通账号及无痕访客，完成：

- A 新增一篇不带关联讨论的运营帖，设置展示；访客看到封面/标题入口，没有讨论入口。
- B 编辑 A 的 Wiki 首帖，修改正文标题、封面、目标链接并保存；访客刷新后看到更新。
- B 将两条卡片的排序交换，确认显示顺序改变。
- B 下架 A 的卡片，确认首页移除；恢复展示后重新出现。
- 添加有效关联讨论链接后出现入口，删除链接后入口完全消失。运营帖从不自动作为讨论目标。
- 非运营账号可查看内容，但不能发布或编辑该分类的 Wiki；未登录访客不能编辑。
- 无有效展示内容时没有旧卡片回退；请求失败有重试提示；原讨论列表可继续使用。
- 核对桌面和手机仍是原来的 16:9 卡片及手动轮播。

本次不改默认主题，不合并到 `main`，不创建真实运营帖或调整线上权限。测试环境的分类和组也是实际站点配置；若不希望它们出现在正式论坛，应在独立测试站点执行这一节。

## 回退

在测试主题中解除新组件关联，恢复原组件。或将新组件的 `featured_source` 改为 `settings`，手动选择旧后台来源。不要删除运营帖或现有配置来回退。
