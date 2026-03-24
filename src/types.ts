/**
 * FeedPulse 类型定义
 */

/**
 * RSS/Atom 订阅源配置
 */
export interface Feed {
  /** 订阅源唯一标识 */
  id: string;
  /** 订阅源名称 */
  name: string;
  /** RSS/Atom 地址 */
  url: string;
  /** 添加时间 */
  addedAt: string;
  /** 最后更新时间 */
  lastUpdated?: string;
}

/**
 * 文章条目
 */
export interface Article {
  /** 文章标题 */
  title: string;
  /** 文章链接 */
  link: string;
  /** 发布时间 */
  pubDate?: string;
  /** 作者 */
  author?: string;
  /** 内容摘要 */
  contentSnippet?: string;
  /** 所属订阅源 ID */
  feedId: string;
}

/**
 * 订阅源存储结构
 */
export interface FeedStorage {
  feeds: Feed[];
}
