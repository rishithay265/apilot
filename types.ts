export enum AppStep {
  URL_INPUT,
  ANALYSIS,
  ARTICLE_VIEW,
}

export interface KeywordMetric {
  keyword: string;
  searchVolume: number;
  difficulty: number;
  competitors: string[];
}

export interface ChartData {
  name: string;
  value: number;
}

export interface GeneratedArticle {
  keyword: string;
  title: string;
  content: string; // Markdown content with image placeholders
  featuredImageUrl: string;
  inlineImages: { [key: string]: string }; // Map of placeholder to URL
  chartData: ChartData[] | null;
  seoMetadata: {
    metaDescription: string;
    focusKeyword: string;
    secondaryKeywords: string[];
    readingTime: number;
    wordCount: number;
    internalLinks: string[];
    externalLinks: string[];
    schemaMarkup: string;
  };
}
