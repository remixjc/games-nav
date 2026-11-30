# 游戏中心 · remixjc

[打开游戏中心](https://remixjc.github.io/games-nav/)

浏览 remixjc 已上线 GitHub Pages 的网页游戏。目录按仓库创建时间倒序，点卡片即可进入游戏。

## 更新目录

在 [src/games.json](src/games.json) 添加游戏资料，创建时间使用 GitHub 仓库的 `created_at`，封面放入 `src/covers/`。构建会按时间重新排序，并以北京时间显示日期。新增游戏前请确认仓库的 GitHub Pages 入口可访问。

《霓虹破阵》和《3D 扫雷》的封面来自其线上游戏画面，其余封面取自各游戏仓库的预览截图。站点设计见 [设计规范](docs/design-spec.md)。

## 构建与发布

```sh
npm run build
npm run preview
```

构建需要 Node.js，预览需要 Python 3。预览默认地址为 http://127.0.0.1:4173/。推送到 `main` 后，GitHub Actions 构建并部署 `dist/`。仓库的 Pages 发布来源设为 GitHub Actions。
