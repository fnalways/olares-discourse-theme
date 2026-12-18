# 在后台编辑侧栏

进入 **Admin → Appearance → Themes and components → Components → Olares Community**。在组件设置中找到 **Forum links** 或 **Resource links**，点击 **Edit**。保存后刷新预览，桌面和手机会使用相同的配置。日常改链接无需更新 GitHub。

| 设置 | 用途 |
| --- | --- |
| Forum links | 论坛入口。站内路径用 `/latest`、`/c/feedback-support/5` 等，组件自动处理 `/forum` 前缀。站外请填完整 HTTPS 地址。 |
| Forum heading | 论坛组标题。默认留空，不占一行。 |
| Resource links | Explore Olares 下的资源。保留旧版网站路径规则，`/blog/` 指向官网博客。也可以填完整 HTTPS 地址。 |
| Resources heading | 资源组标题。清空后只显示链接。 |
| Resources first | 开启后整组资源移到论坛入口上方。 |
| Show resource navigation | 关闭后隐藏整组资源，保留配置。 |

## 调整单条链接

在列表中选择已有项目，或新增一条。填写 **Link title** 和 **Destination URL**。在 **Icon** 下拉框中选图标，清空可自动匹配。**Open in a new tab** 默认关闭。勾选 **Hide this link** 可以暂时隐藏，无需删除。

**Display order** 按组内数字从小到大排列，范围为 0 到 9999。数字相同按编辑器列表顺序排列，未填写排在最后。旧版已保存的资源如果没有排序数字，会沿用原有相对顺序。

例如，要在 Discussions 和 Categories 之间新增 Guides，打开 Forum links，新增 Guides，填写文档的完整 HTTPS 地址，图标选 `blog`，排序填 `25`。默认 Discussions 为 20，Categories 为 30。保存后刷新预览。

## 保留个人入口

建议只改以下入口的名称、图标、顺序和显示方式，保留默认的论坛路径。更换目标地址后按新地址判断权限。

- `/my/messages` 自动指向当前账号的收件箱，仅对有私信权限的用户显示。
- `/admin` 仅对管理员和版主显示。
- `/tags` 仅在论坛启用标签时显示。

默认论坛名称随语言切换。自定义名称按输入文字显示。个人资料与偏好设置使用同一侧栏，账号选项卡仍由 Discourse 管理。私信收件箱、后台、审核和聊天保留原生导航。侧栏设置只影响入口显示，实际访问权限由 Discourse 控制。
