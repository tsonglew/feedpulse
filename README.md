# FeedPulse 📡

> 轻量级 MCP 服务器，为 AI 助手提供 RSS/Atom 订阅能力

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue.svg)](https://www.typescriptlang.org/)

## 📖 简介

**FeedPulse** 是一个基于 [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) 的服务器，让 AI 助手（如 Claude Code）能够：

- ✅ 订阅 RSS/Atom 源
- ✅ 获取最新文章
- ✅ 按关键词搜索文章
- ✅ 管理订阅列表

## 🚀 快速开始

### 方式一：使用 Skill 安装（推荐）

**适用于 OpenClaw/Claude Code 用户**

1. 下载 `feedpulse.skill` 文件
2. 安装 skill：
   ```bash
   # 将 skill 文件放到你的 skills 目录
   mv feedpulse.skill ~/.openclaw/skills/
   
   # 或者使用 ClawHub 安装（如果已发布）
   clawhub install feedpulse
   ```

3. 运行安装脚本：
   ```bash
   # Skill 会自动提供安装脚本
   ~/.openclaw/skills/feedpulse/scripts/install.sh
   ```

4. 重启 Claude Code

**优点**：
- ✅ 自动配置
- ✅ 包含完整文档
- ✅ 一键安装/卸载
- ✅ 集成测试脚本

### 方式二：手动安装

**适用于所有 MCP 客户端**

1. 克隆仓库：
   ```bash
   git clone https://github.com/tsonglew/feedpulse.git
   cd feedpulse
   ```

2. 安装依赖：
   ```bash
   npm install
   ```

3. 构建项目：
   ```bash
   npm run build
   ```

4. 在 Claude Code 中配置

编辑 Claude Code 配置文件 `~/.claude/config.json`，添加：

```json
{
  "mcpServers": {
    "feedpulse": {
      "command": "node",
      "args": ["/path/to/feedpulse/dist/index.js"]
    }
  }
}
```

### 使用示例

在 Claude Code 中，你可以这样使用：

```
帮我订阅阮一峰的博客：https://www.ruanyifeng.com/blog/atom.xml

列出我所有的订阅源

获取最新的 5 篇文章

搜索包含 "AI" 的文章
```

## 🛠️ 可用工具

### 1. `add_feed` - 添加订阅源

**参数：**
- `url` (必填): RSS/Atom 地址
- `name` (可选): 订阅源名称

**示例：**
```json
{
  "name": "add_feed",
  "arguments": {
    "url": "https://example.com/feed.xml",
    "name": "我的博客"
  }
}
```

### 2. `remove_feed` - 删除订阅源

**参数：**
- `id` (必填): 订阅源 ID

### 3. `list_feeds` - 列出所有订阅源

无参数

### 4. `fetch_articles` - 获取最新文章

**参数：**
- `feed_id` (可选): 订阅源 ID，不填则获取所有源
- `limit` (可选): 返回文章数量，默认 10

### 5. `search_articles` - 搜索文章

**参数：**
- `keyword` (必填): 搜索关键词
- `limit` (可选): 返回文章数量，默认 10

## 📁 项目结构

```
feedpulse/
├── src/
│   ├── index.ts          # 主入口
│   ├── server.ts         # MCP 服务器实现
│   ├── feed-manager.ts   # RSS 管理器
│   └── types.ts          # 类型定义
├── dist/                 # 编译输出
├── feeds.json            # 订阅源存储（自动生成）
├── package.json
├── tsconfig.json
└── README.md
```

## 🔧 开发

### 开发模式

```bash
npm run dev
```

### 编译

```bash
npm run build
```

### 运行

```bash
npm start
```

## 📝 使用场景

- **新闻聚合**: 订阅多个新闻源，获取最新资讯
- **技术博客**: 跟踪技术博客的更新
- **学术动态**: 订阅 arXiv 等学术 RSS
- **内容监控**: 监控特定关键词的内容更新

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License © 2026 tsonglew

## 🙏 致谢

- [Model Context Protocol](https://modelcontextprotocol.io/) - Anthropic
- [rss-parser](https://github.com/rbren/rss-parser) - RSS 解析库

---

**Made with ❤️ by tsonglew**
