# 独立 Featured 管理插件预览版

此分支基于主题 v0.5.0，新增独立插件数据源。线上 main 不改动，不再依赖发帖或 Wiki 维护卡片。

插件仓库：https://github.com/fnalways/discourse-olares-featured

完整[安装与预览说明](https://github.com/fnalways/discourse-olares-featured/blob/main/docs/INSTALL.zh-CN.md)。首次安装服务器插件和授权运营组需要管理员；之后运营从 `/olares-featured/manage` 维护卡片，无需 admin。

## 本主题只需要选择数据源

- `settings`：默认。继续使用原 Featured 设置，不迁移、不覆盖原内容。
- `plugin_preview`：已授权运营人员可看已发布卡片，普通访客不会请求运营预览接口。插件的 public feed 可以继续关闭。
- `plugin`：读取公开 feed，需要管理员先打开插件的 `olares_featured_public_feed_enabled`。

选插件模式时不会混入旧配置卡片。插件未安装、被关闭或请求失败时，不会重新显示已下架内容。管理入口只向服务端确认有权限的用户展示；真正的读写权限仍由插件服务端检查。

原卡片模板、16:9 头图、手动轮播、可选 Join the discussion 和 YouTube 提示样式保持不变。没有 footer。这个分支没有新增统计工具。

保持 main 和线上组件不动，仅在独立测试实例安装本分支验证。代码推送到 GitHub 不会自动安装服务器插件。
