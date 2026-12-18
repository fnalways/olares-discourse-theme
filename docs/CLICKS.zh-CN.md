# 论坛导流点击统计

在组件设置中找到 **Track forum clicks**。默认开启，关闭并刷新后停止本组件的事件。只使用 Discourse 已配置的 GA4 标签，不加载新脚本，不改同意状态，不创建 UTM，不修改用户发帖的链接。不会影响 Discourse 本身的页面浏览统计。

| 事件 | 触发条件 |
| --- | --- |
| `forum_sidebar_click` | 点击社区侧栏中的普通入口，包含个人中心的社区侧栏 |
| `forum_header_click` | 点击自定义顶栏链接 |
| `forum_featured_click` | 点击 Featured 封面或标题 |
| `forum_discussion_click` | 点击 Featured 的关联讨论 |
| `forum_content_link_click` | 在可确认公开、可见的普通话题正文或回复中点击官网、文档、应用市场等 Olares 页面链接，排除论坛内部跳转 |

这些事件衡量点击，不能直接代表到达、播放、回复或转化。没有采集曝光次数。只统计实际点击或鼠标中键打开。浏览器菜单打开、拦截、断网和跳转时中断可能导致漏计。不要将 GA4 的自动外链事件与上述事件相加。

## 报表建议

在 GA4 管理后台的自定义定义中按需注册事件范围的维度。探索报表按事件名称筛选，以事件数为指标。可先按来源和目标分组，再看具体入口。

| 参数 | 含义 |
| --- | --- |
| `forum_source` | home、account、topic、category 等页面类型 |
| `forum_destination` | docs、blog、one、os、market、benchmarks、forum、youtube 等目标分组 |
| `forum_placement` | sidebar、header、image、title、discussion 或 post |
| `forum_label` | 管理员配置的公开入口或卡片标题，最多 100 个字符。部分可能含链接或邮箱的标题会省略。请勿在标题填写个人信息。 |
| `forum_position` | 入口或卡片在当前可见列表中的序号，从 1 开始 |
| `forum_topic_id` | 已确认公开的话题编号，仅在话题页提供。话题较多时应考虑维度基数。 |

本组件不读取表单内容、帖子文本或个人资料作为事件参数。自定义事件使用统一的论坛首页地址和页面标题，并清空事件来源字段。私信、后台、审核、聊天、通知和受限话题不发送这些事件。个人中心的社区导航使用 account 分类。侧栏新标签页保留 `noopener`。从个人中心、话题等页面点击组件侧栏或顶栏时，浏览器的来源策略为 `strict-origin`，不向目标传递个人路径。其他原生统计、浏览器行为和第三方组件不受本设置控制。

## 验收

1. 运行 `npm run verify`，测试通过模拟 GA4 接口验证事件和过滤规则，不向真实统计账号发数据。
2. 在主题预览中确认界面、跳转和配置。预览时这些新增事件被禁用，原生统计可能仍记录页面浏览。
3. 在非预览环境使用允许统计的浏览器，通过 GA4 实时报告或启用了调试模式的 DebugView 核对事件。分别点一次侧栏、顶栏、卡片、关联讨论和公开帖子中的文档链接。检查来源、目标和标题是否符合预期。切换页面后再次点击，每次应仅新增一条相应事件。
4. 如果没有数据，核对组件开关、Discourse 的 GA4 配置、同意设置、浏览器的隐私偏好和广告拦截。组件尊重 GPC、DNT 和 GA 停用标记。

参考 [GA4 事件参数](https://developers.google.com/analytics/devguides/collection/ga4/event-parameters) 和 [GA4 自定义维度](https://support.google.com/analytics/answer/14240153)。
