# 验证记录与兼容性

记录日期：2026-12-15。版本：0.3.0。

## 当前状态

已完成组件实现、原生后台表单定义、本地检查和安装包生成。**没有执行真实 Discourse 安装、后台上传保存、浏览器运行或正式站点发布。** Docker 本地服务当前未启动，本次不以模拟页面代替真实 Discourse 验收。

先前批准的静态设计是视觉依据，不是此组件在 Discourse 内运行成功的证明。最终尺寸和样式还取决于父主题、配色和已启用的其他组件。

## 本地自动检查

`npm run verify` 包括：

- 9 项行为测试：不安全链接过滤、`/forum` 路径、首页范围、YouTube 地址识别、后台内容规范化、排序和隐藏、封面回退、可选讨论链接、参与者去重、初始设置结构。部分相关行为在同一项测试内验证。
- 8 个 JavaScript/GJS 源文件的语法解析和相对引用检查。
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

以下项目待在独立测试主题中完成，不应标记为已通过：

- [ ] 从 Git 或安装包导入成功，关联测试主题后无编译错误，控制台无组件运行错误。
- [ ] 打开 `featured_items`，新增、保存、重新打开，确认标题和所有字段持久化。
- [ ] 上传、替换、删除封面，确认保存后图片正确；删除上传图后的外部图片回退符合说明。
- [ ] 有关联话题时显示讨论入口；清空后完全隐藏该入口。封面和标题始终打开目标内容。
- [ ] 顺序 5、10、20 排列正确；隐藏、恢复、删除正常；所有条目隐藏后没有空 Featured 区块。
- [ ] 根路径和 Latest 显示 Featured；分类、标签、搜索、主题详情、筛选列表不显示。返回首页无重复组件或事件。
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
