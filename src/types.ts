export interface Currency {
  code: string;
  nameAr: string;
  nameEn: string;
  flag: string;
  symbol: string;
}

export interface LatestRatesResponse {
  meta: {
    last_updated_at: string;
  };
  data: {
    [code: string]: {
      code: string;
      value: number;
    };
  };
}

export interface HistoricalRateResponse {
  meta: {
    last_updated_at: string;
  };
  data: {
    [code: string]: {
      code: string;
      value: number;
    };
  };
}

export interface NewsItem {
  id: string;
  titleAr: string;
  titleEn: string;
  sourceAr: string;
  sourceEn: string;
  timeAr: string;
  timeEn: string;
}

export type ViewTab = 'converter' | 'compare' | 'history' | 'dashboard';
