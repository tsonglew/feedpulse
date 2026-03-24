#!/usr/bin/env node

/**
 * FeedPulse - RSS/Atom MCP 服务器
 * 
 * 主入口文件
 */

import { startServer } from './server.js';

// 启动服务器
startServer().catch((error) => {
  console.error('❌ 服务器启动失败:', error);
  process.exit(1);
});
