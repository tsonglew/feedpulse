/**
 * MCP Server 实现 - FeedPulse
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ErrorCode,
  McpError,
} from '@modelcontextprotocol/sdk/types.js';
import { FeedManager } from './feed-manager.js';

/**
 * 创建并配置 MCP 服务器
 */
export async function createServer(): Promise<Server> {
  const feedManager = new FeedManager();
  await feedManager.initialize();

  const server = new Server(
    {
      name: 'feedpulse',
      version: '0.1.0',
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  /**
   * 注册工具列表处理器
   */
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
      tools: [
        {
          name: 'add_feed',
          description: '添加新的 RSS/Atom 订阅源',
          inputSchema: {
            type: 'object',
            properties: {
              name: {
                type: 'string',
                description: '订阅源名称（可选，不填则使用源标题）',
              },
              url: {
                type: 'string',
                description: 'RSS/Atom 订阅地址',
              },
            },
            required: ['url'],
          },
        },
        {
          name: 'remove_feed',
          description: '删除指定的订阅源',
          inputSchema: {
            type: 'object',
            properties: {
              id: {
                type: 'string',
                description: '订阅源 ID',
              },
            },
            required: ['id'],
          },
        },
        {
          name: 'list_feeds',
          description: '列出所有已订阅的源',
          inputSchema: {
            type: 'object',
            properties: {},
          },
        },
        {
          name: 'fetch_articles',
          description: '获取最新文章（可指定订阅源，不指定则获取所有源）',
          inputSchema: {
            type: 'object',
            properties: {
              feed_id: {
                type: 'string',
                description: '订阅源 ID（可选）',
              },
              limit: {
                type: 'number',
                description: '返回文章数量，默认 10',
              },
            },
          },
        },
        {
          name: 'search_articles',
          description: '按关键词搜索文章',
          inputSchema: {
            type: 'object',
            properties: {
              keyword: {
                type: 'string',
                description: '搜索关键词',
              },
              limit: {
                type: 'number',
                description: '返回文章数量，默认 10',
              },
            },
            required: ['keyword'],
          },
        },
      ],
    };
  });

  /**
   * 注册工具调用处理器
   */
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    try {
      switch (name) {
        case 'add_feed': {
          const { url, name: feedName } = args as any;
          const feed = await feedManager.addFeed(feedName, url);
          
          return {
            content: [
              {
                type: 'text',
                text: `✅ 已添加订阅源:\n名称: ${feed.name}\nID: ${feed.id}\n地址: ${feed.url}`,
              },
            ],
          };
        }

        case 'remove_feed': {
          const { id } = args as any;
          const removed = await feedManager.removeFeed(id);
          
          if (!removed) {
            throw new McpError(ErrorCode.InvalidParams, '订阅源不存在');
          }
          
          return {
            content: [
              {
                type: 'text',
                text: `✅ 已删除订阅源: ${id}`,
              },
            ],
          };
        }

        case 'list_feeds': {
          const feeds = feedManager.listFeeds();
          
          if (feeds.length === 0) {
            return {
              content: [
                {
                  type: 'text',
                  text: '📭 暂无订阅源，使用 add_feed 添加',
                },
              ],
            };
          }

          const feedList = feeds
            .map(f => `• ${f.name}\n  ID: ${f.id}\n  地址: ${f.url}`)
            .join('\n\n');

          return {
            content: [
              {
                type: 'text',
                text: `📰 已订阅 ${feeds.length} 个源:\n\n${feedList}`,
              },
            ],
          };
        }

        case 'fetch_articles': {
          const { feed_id, limit = 10 } = args as any;
          const articles = await feedManager.fetchArticles(feed_id, limit);

          if (articles.length === 0) {
            return {
              content: [
                {
                  type: 'text',
                  text: '📭 暂无文章',
                },
              ],
            };
          }

          const articleList = articles
            .map((a, i) => 
              `${i + 1}. ${a.title}\n   链接: ${a.link}\n   ${a.pubDate ? '时间: ' + a.pubDate : ''}`
            )
            .join('\n\n');

          return {
            content: [
              {
                type: 'text',
                text: `📰 最新 ${articles.length} 篇文章:\n\n${articleList}`,
              },
            ],
          };
        }

        case 'search_articles': {
          const { keyword, limit = 10 } = args as any;
          const articles = await feedManager.searchArticles(keyword, limit);

          if (articles.length === 0) {
            return {
              content: [
                {
                  type: 'text',
                  text: `🔍 未找到包含 "${keyword}" 的文章`,
                },
              ],
            };
          }

          const articleList = articles
            .map((a, i) => 
              `${i + 1}. ${a.title}\n   链接: ${a.link}\n   ${a.contentSnippet?.substring(0, 100) || ''}...`
            )
            .join('\n\n');

          return {
            content: [
              {
                type: 'text',
                text: `🔍 找到 ${articles.length} 篇相关文章:\n\n${articleList}`,
              },
            ],
          };
        }

        default:
          throw new McpError(ErrorCode.MethodNotFound, `未知工具: ${name}`);
      }
    } catch (error) {
      if (error instanceof McpError) {
        throw error;
      }
      
      throw new McpError(
        ErrorCode.InternalError,
        `工具执行失败: ${error}`
      );
    }
  });

  return server;
}

/**
 * 启动服务器
 */
export async function startServer(): Promise<void> {
  const server = await createServer();
  const transport = new StdioServerTransport();
  
  await server.connect(transport);
  
  console.error('🚀 FeedPulse MCP 服务器已启动');
}
