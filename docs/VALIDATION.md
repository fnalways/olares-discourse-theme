# 验证记录与兼容性

## 0.4.7 手机导航和多标签话题

在手机首页、分类页和帖子详情页打开菜单，确认出现 Overview、Discussions 和 Explore Olares。展开 More forum links 后应能访问原生分类和标签，资源链接不重复。进入 Discussions 后菜单应收起。后台和个人资料页沿用原生菜单。

以话题 121 为例，核对五个标签的链接和换行。标签应与头像、分类、日期分行。再检查一个和两个标签的话题，确认标签间有空隙，320px 窄屏下文字没有相互遮挡。

## 0.4.6 移动端与导航

使用公开帖子和组件默认设置在本地模拟手机。检查首页、Get Help 和帖子底部推荐，确认窄屏下的置顶摘要能换行，回复数与活动日期分开。用箭头切换三张 Featured 卡片。手机菜单在默认字号下为 16px，链接高度至少 44px。桌面侧栏链接约 15px，分组标题约 14px。

安装后以管理员账号预览同一测试主题，检查实际 Featured 设置和导航。移动端还需在真机上复核触控滑动和登录后的操作。

## 0.4.5 帖子底部推荐话题

打开有推荐内容的帖子，对比底部 New & Unread Topics 和 Discussions 中的标题、分类标签、回复数和最近活动。默认桌面字号下，单行标题约 18.4px，分类约 14px，单元格上下各留 12px。长标题和标签换行时允许自然增高。确认正文和回复区未受影响。

## 0.4.4 分类与子分类话题行

从 Discussions 进入 Get Help，再打开 Configuration。对比同一话题在各页的标题字号和单元格内边距，检查分类筛选、头像和最近活动列。子分类内没有分类标签的单行话题可以自然变矮。

## 0.4.3 首页和 Discussions 话题行

对照原版首页与 Latest，检查两页的单行标题、分类、标签和回复数。在默认桌面字号下，原版标题约 18.4px，分类约 14px，单元格上下各留 12px，普通话题行约 71px。以上是对照值，实际排版跟随父主题与用户字号设置。长标题与置顶摘要可自然换行。

确认首页置顶标题与普通标题同尺寸，分类位于标题下方。首条最新话题上方为分组标题额外留白。检查参与者头像、最近回复人、双色分类标记和批量选择。从 0.4.4 开始，分类页与此处采用相同的排版。

## 0.4.2 帖子详情回归检查

以同一篇帖子、相同的用户字号设置对比原版与预览。检查标题、正文、正文小标题和操作栏是否沿用父主题的字号与间距。分别从列表进入帖子和直接刷新帖子，确认页面顶部留白随页面切换。

## 0.4.1 间距回归检查

桌面预览时，以单行标题加一行分类的普通话题为基准。普通行目标约 60 至 65px，首页单行置顶约 50px。首条普通话题上方需留出分组标题的空间。长标题、标签换行、置顶摘要和移动端布局按内容增高，不设固定行高。

检查首页、完整讨论列表、分类下的话题、帖子下方的推荐列表。确认最近活动链接能容纳时间和用户名，头像、双色分类方块和原生回复操作仍可用。检查分类目录与单篇帖子时，确认分类介绍和帖子正文没有被截断。

## 0.4.0 桌面预览记录（2026-12-17）

已通过 Discourse 后台将已有的 Git 组件从 0.3.0 更新至 0.4.0。更新时只关联一个非默认、用户不可选的测试主题。桌面 Chrome 管理员预览已检查以下行为。

- 首页出现顶栏搜索、Docs、官网链接、三张 Featured 卡片和一个发帖入口。置顶摘要收起，参与者和最近回复人可见。
- More forum links 能展开并收起原生导航。Discussions 打开完整 Latest 列表，显示筛选、发帖和草稿入口。
- Get help 显示子分类筛选和 Installation、Configuration、Apps。切回 Overview 后仅显示一组 Featured。
- 已确认 Header links 后台编辑项存在。没有修改已有 Featured 内容、正式主题、全站设置或置顶数据。

首页与原型中的话题数量会因个人置顶状态、权限和实时活动而变化。预览提示由 Discourse 控制。桌面检查未覆盖手机、访客、普通成员、上传保存和深色模式。

## 本地自动检查

`npm run verify` 包括：

- 9 项行为测试：不安全链接过滤、`/forum` 路径、首页范围、YouTube 地址识别、后台内容规范化、排序和隐藏、封面回退、可选讨论链接、参与者去重、初始设置结构。部分相关行为在同一项测试内验证。
- 11 个 JavaScript/GJS 源文件的语法解析和相对引用检查。
- 16 种样式开关组合的 SCSS 编译，并确认禁用组件时不输出其样式。
- 中英文设置说明、对象字段标签、元数据与字体资源检查。
- 不含静态原型链接、额外 footer 插入点、自动轮播定时器、嵌入播放器或新增统计代码的源文件检查。
- 安装包文件结构检查和 SHA-256 校验值生成。

卡片条件渲染测试使用模板的 Handlebars 兼容子集，不是实际 Glimmer 应用测试。GJS 解析不验证所有 Discourse 运行时接口，不能证明原生表单持久化或权限场景已通过。

## 兼容性依据

公开论坛观察到的版本为 `2026.9.0-latest`。对照的 Discourse 源码提交为 `9e41a3e35c678fa9fda734245396cf5a94d921b4`，其中 [lib/version.rb](https://github.com/discourse/discourse/blob/9e41a3e35c678fa9fda734245396cf5a94d921b4/lib/version.rb) 声明该版本。最低版本声明匹配此版本，不代表已验证所有后续版本。

| 使用点 | 对照依据 |
|---|---|
| Featured 后台编辑器 | [原生 objects 设置文档](https://meta.discourse.org/t/objects-type-for-theme-settings/305009)，字段使用 string、upload、integer、boolean |
| 图片上传与移除 | [原生 upload 字段](https://github.com/discourse/discourse/blob/9e41a3e35c678fa9fda734245396cf5a94d921b4/frontend/discourse/admin/components/schema-setting/types/upload.gjs) |
| 首页插入位置 | [discovery/layout.gjs](https://github.com/discourse/discourse/blob/9e41a3e35c678fa9fda734245396cf5a94d921b4/frontend/discourse/app/components/discovery/layout.gjs)，`discovery-list-controls-above` |
| 手机参与者列表 | [topic-list/item.gjs](https://github.com/discourse/discourse/blob/9e41a3e35c678fa9fda734245396cf5a94d921b4/frontend/discourse/app/components/topic-list/item.gjs)，原生头像包装插入点与标题后插入点 |
| 分类颜色 | [d-category-link.js](https://github.com/discourse/discourse/blob/9e41a3e35c678fa9fda734245396cf5a94d921b4/frontend/discourse/app/ui-kit/helpers/d-category-link.js)，原生父子分类 CSS 变量 |
| 插入 API | [官方 outlet 教程](https://meta.discourse.org/t/theme-developer-tutorial-4-using-outlets-to-insert-and-replace-content/357799) |

组件读取 Discourse 已提供的列表数据，不额外请求私人话题或绕过权限。没有重写整个帖子列表，也不会创建或修改帖子、分类、用户数据。

## 安装后的验收清单

以下是其余待验收项目。

- [ ] 另行检查本地文件导入路径及控制台中的运行提示。
- [ ] 打开 `featured_items`，新增、保存、重新打开，确认标题和所有字段持久化。
- [ ] 上传、替换、删除封面，确认保存后图片正确；删除上传图后的外部图片回退符合说明。
- [ ] 有关联话题时显示讨论入口；清空后完全隐藏该入口。封面和标题始终打开目标内容。
- [ ] 顺序 5、10、20 排列正确；隐藏、恢复、删除正常；所有条目隐藏后没有空 Featured 区块。
- [ ] 继续检查标签、搜索、帖子详情和筛选列表不显示 Featured，重复切换不累积事件。
- [ ] `/forum/` 上传图片和 `/t/...` 关联链接正确，外部 HTTPS 链接不被添加论坛前缀。
- [ ] 1440px、1024px、390px、320px 宽度布局合理；桌面与手机切换可操作；键盘焦点可见；没有自动切换。
- [ ] 置顶文字与当前用户的真实置顶状态一致，阅读/取消置顶行为仍正常。
- [ ] 父子分类呈现一个双色方块，锁定分类仍保留权限提示，分类筛选可用。
- [ ] 24px 头像无重复单独作者列；手机私信和管理员批量选择仍正常。
- [ ] 管理员、普通成员、访客分别检查可见列表、发帖/登录、回复和权限，Featured 仅填公开内容。
- [ ] 页面详情、长标题、图片加载失败、无图片、长侧栏名称、深色配色及浏览器缩放没有严重可用性问题。
- [ ] 其他主题组件没有重复导航或欢迎横幅；没有新增 footer、播放器或统计请求。
- [ ] 关闭组件或解除关联后恢复原主题，没有留下重复内容。

完成后记录 Discourse 完整版本、父主题、配色、浏览器、测试身份、日期和实际结果，再决定是否启用正式主题。
