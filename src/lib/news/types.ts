export interface NewsArticle {
  id: string;
  symbol?: string;
  title: string;
  source: string;
  url: string;
  publishedAt: string;
  summary: string;
  isDemo: boolean;
}

export interface NewsProvider {
  getHeadlines(symbol: string, limit?: number): Promise<NewsArticle[]>;
}
