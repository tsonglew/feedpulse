/**
 * FeedManager - RSS 订阅管理器
 */

import { promises as fs } from 'fs';
import { join } from 'path';
import RSSParser from 'rss-parser';
import type { Feed, Article, FeedStorage } from './types.js';

export class FeedManager {
  private parser: RSSParser;
  private storagePath: string;
  private feeds: Map<string, Feed> = new Map();

  constructor(storagePath: string = './feeds.json') {
    this.parser = new RSSParser({
      timeout: 10000,
    });
    this.storagePath = storagePath;
  }

  /**
   * 初始化管理器，加载已保存的订阅源
   */
  async initialize(): Promise<void> {
    try {
      const data = await fs.readFile(this.storagePath, 'utf-8');
      const storage: FeedStorage = JSON.parse(data);
      
      for (const feed of storage.feeds) {
        this.feeds.set(feed.id, feed);
      }
      
      console.log(`✅ 已加载 ${this.feeds.size} 个订阅源`);
    } catch (error) {
      // 文件不存在，创建空存储
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        await this.saveStorage();
        console.log('✅ 已创建新的订阅存储');
      } else {
        throw error;
      }
    }
  }

  /**
   * 添加新的订阅源
   */
  async addFeed(name: string, url: string): Promise<Feed> {
    // 验证 URL 是否有效
    try {
      const feedData = await this.parser.parseURL(url);
      
      const feed: Feed = {
        id: this.generateId(),
        name: name || feedData.title || 'Unnamed Feed',
        url,
        addedAt: new Date().toISOString(),
      };

      this.feeds.set(feed.id, feed);
      await this.saveStorage();

      return feed;
    } catch (error) {
      throw new Error(`无法解析订阅源: ${error}`);
    }
  }

  /**
   * 删除订阅源
   */
  async removeFeed(id: string): Promise<boolean> {
    const deleted = this.feeds.delete(id);
    if (deleted) {
      await this.saveStorage();
    }
    return deleted;
  }

  /**
   * 获取所有订阅源
   */
  listFeeds(): Feed[] {
    return Array.from(this.feeds.values());
  }

  /**
   * 获取指定订阅源的最新文章
   */
  async fetchArticles(feedId?: string, limit: number = 10): Promise<Article[]> {
    const feeds = feedId 
      ? [this.feeds.get(feedId)].filter(Boolean) as Feed[]
      : Array.from(this.feeds.values());

    const allArticles: Article[] = [];

    for (const feed of feeds) {
      try {
        const feedData = await this.parser.parseURL(feed.url);
        
        const articles: Article[] = feedData.items.slice(0, limit).map(item => ({
          title: item.title || 'Untitled',
          link: item.link || '',
          pubDate: item.pubDate,
          author: item.creator,
          contentSnippet: item.contentSnippet,
          feedId: feed.id,
        }));

        allArticles.push(...articles);
      } catch (error) {
        console.error(`获取订阅源 ${feed.name} 失败:`, error);
      }
    }

    // 按时间排序（最新的在前）
    return allArticles.sort((a, b) => {
      const dateA = a.pubDate ? new Date(a.pubDate).getTime() : 0;
      const dateB = b.pubDate ? new Date(b.pubDate).getTime() : 0;
      return dateB - dateA;
    }).slice(0, limit);
  }

  /**
   * 搜索文章（按关键词）
   */
  async searchArticles(keyword: string, limit: number = 10): Promise<Article[]> {
    const allArticles = await this.fetchArticles(undefined, 100);
    const lowerKeyword = keyword.toLowerCase();

    return allArticles
      .filter(article => 
        article.title.toLowerCase().includes(lowerKeyword) ||
        article.contentSnippet?.toLowerCase().includes(lowerKeyword)
      )
      .slice(0, limit);
  }

  /**
   * 保存订阅源到文件
   */
  private async saveStorage(): Promise<void> {
    const storage: FeedStorage = {
      feeds: Array.from(this.feeds.values()),
    };
    
    await fs.writeFile(
      this.storagePath, 
      JSON.stringify(storage, null, 2), 
      'utf-8'
    );
  }

  /**
   * 生成唯一 ID
   */
  private generateId(): string {
    return `feed_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
