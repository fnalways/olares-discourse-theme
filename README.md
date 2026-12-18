# Olares Community

**v0.8.1 GitHub 内容版。** 这是 Discourse 主题组件，不是服务器插件。安装一次后，运营通过 GitHub 内容仓库维护 Featured，不需要 Discourse admin、服务器权限或发帖。

组件代码位于 `codex/github-featured` 分支。正式接入使用已经验证的同一份代码，主题仓库 `main` 保留旧版。

- [正式启用与日常维护](docs/LIVE.zh-CN.md)
- [组件安装与个人预览](docs/INSTALL.zh-CN.md)
- [运营内容仓库](https://github.com/fnalways/olares-community-content)
- [运营网页操作说明](https://github.com/fnalways/olares-community-content/blob/main/docs/OPERATIONS.zh-CN.md)
- [数据源和更新行为](docs/FEATURED.zh-CN.md)
- [验证结果](docs/VALIDATION.md)

## 保留的效果

原 Featured 卡片模板和样式保持不变：16:9 封面、图片和标题直达目标链接、手动轮播、YouTube 视频提示、可选 Join the discussion。讨论列表、小头像和双色分类方块继续沿用现有版本。不增加 footer 或统计接入。

## 内容如何更新

运营在独立仓库上传封面、编辑每张卡片的 YAML 文件。GitHub Actions 检查后，工作流向 `preview-data` 分支发布 JSON 和图片。组件在首页加载时请求此 JSON。内容更新不需要更新组件代码，也不创建论坛帖子、通知或卡片详情页。

```text
运营修改内容仓库 → 自动校验 → GitHub 预览数据 → 论坛预览组件
```

GitHub 网页提供文件编辑器，不是独立的卡片表单。内容模板固定英文字段，标题可用中文或英文。

## 安全默认值

- `featured_source: settings`：默认继续使用原后台卡片。
- `featured_feed_url`：默认空，不自动连接外部内容。
- 只有预览副本选择 `github` 并填写 feed，才读取 GitHub 内容。
- 不需要先前的 `discourse-olares-featured` 插件、站点设置或 API key。

仓库中的预览数据公开；“预览”指未连接线上主题，不是访问权限限制。不要把 GitHub token 放进主题设置。

## 开发

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run verify
```

输出 `dist/olares-community-0.8.1.tar.gz`、完整源码 ZIP 和校验值。目标 Discourse 版本为 `2026.9.0-latest`。

[侧栏配置](docs/SIDEBAR.zh-CN.md)、[字体来源](docs/ASSETS.md) 沿用原组件。
