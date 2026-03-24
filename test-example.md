# FeedPulse 使用示例

## 1. 在 Claude Code 中测试

### 步骤 1: 配置 MCP 服务器

编辑 `~/.claude/config.json`:

```json
{
  "mcpServers": {
    "feedpulse": {
      "command": "node",
      "args": ["/Users/你的用户名/.openclaw/workspace/feedpulse/dist/index.js"]
    }
  }
}
```

### 步骤 2: 重启 Claude Code

### 步骤 3: 测试命令

```
# 添加订阅源
帮我订阅阮一峰的科技爱好者周刊：https://www.ruanyifeng.com/blog/atom.xml

# 列出订阅
列出我所有的 RSS 订阅

# 获取文章
获取最新的 5 篇文章

# 搜索
搜索包含 "AI" 或 "人工智能" 的文章
```

## 2. 命令行测试

```bash
# 直接运行（会等待 MCP 消息）
node dist/index.js

# 或使用开发模式
npm run dev
```

## 3. API 测试（使用 MCP Inspector）

```bash
# 安装 MCP Inspector
npm install -g @modelcontextprotocol/inspector

# 运行检查器
mcp-inspector node dist/index.js
```

然后在浏览器中打开 http://localhost:5173，可以可视化测试所有工具。

## 推荐订阅源

### 技术博客
- 阮一峰的博客: https://www.ruanyifeng.com/blog/atom.xml
- Paul Graham: http://www.paulgraham.com/rss.html

### AI 相关
- OpenAI Blog: https://openai.com/blog/rss.xml
- Anthropic Blog: https://www.anthropic.com/index/blog/rss.xml

### 学术
- arXiv cs.AI: http://export.arxiv.org/rss/cs.AI
- arXiv cs.CL: http://export.arxiv.org/rss/cs.CL
