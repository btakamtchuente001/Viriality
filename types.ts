
export interface VideoDetails {
  transcriptSummary: string;
  sentimentSummary: string; // General analysis of how people feel
  hookScore: number;
  pacingScore: number;
  recommendedTags: string[];
}

export interface VideoPlan {
    originalIdea: string;
    optimizedTitle: string;
    description: string;
    tags: string[];
    hashtags: string[];
    thumbnailConcept: string;
}

export interface Video {
  id: string;
  title: string;
  url?: string;
  thumbnail: string;
  publishedAt: string;
  views: number;
  likes: number;
  comments: number;
  duration: string; 
  estimatedRevenue: number;
  performanceRating: 'Viral' | 'Great' | 'Good' | 'Fair' | 'Poor';
  velocity: number;
  tags: string[];
  details?: VideoDetails; // Optional deep dive data
}

export interface SocialBladeStats {
  grade: string; // "B", "A-"
  subscriberRank: string; // "1,309th"
  videoViewRank: string; // "122,650th"
  socialBladeRank: string; // "101,729th"
  subsLast30Days: string; // "+26K"
  viewsLast30Days: string; // "9.9M"
  estMonthlyEarnings: string; // "$2.5K - $40K"
  estYearlyEarnings: string; // "$32K - $505K"
}

export interface ChannelStats {
  subscribers: number;
  totalViews: number;
  videoCount: number;
  avgViewsPerVideo: number;
  engagementRate: number;
  estimatedMonthlyEarnings: {
    min: number;
    max: number;
  };
  socialBlade: SocialBladeStats;
  consistencyScore: number; // 0-100
  projected6MonthGrowth: number;
}

export interface ChannelProfile {
  handle: string;
  id: string; // UC ID
  title: string;
  description: string;
  avatar: string;
  banner: string;
  stats: ChannelStats;
  recentVideos: Video[];
}

export interface ChartDataPoint {
  date: string;
  value: number;
  formattedValue?: string;
}

export interface Recommendation {
    priority: 'High' | 'Medium' | 'Low';
    title: string;
    description: string;
    impact: string;
    status: 'Pending' | 'Completed';
}

export interface AIStrategy {
  audit: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
  };
  nextVideoIdeas: string[];
  brandingAdvice: string;
  recommendations: Recommendation[];
}

export enum Tab {
  DASHBOARD = 'DASHBOARD',
  VIDEOS = 'VIDEOS',
  FUTURIZE = 'FUTURIZE',
  RECOMMENDATIONS = 'RECOMMENDATIONS',
  COACH = 'COACH',
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  thoughts?: string[];
}

export interface ChatSession {
    id: string;
    title: string;
    date: string;
}

export type Currency = 'USD' | 'EUR' | 'GBP' | 'JPY';

export const CURRENCY_RATES: Record<Currency, number> = {
    USD: 1,
    EUR: 0.92,
    GBP: 0.79,
    JPY: 150.5
};

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
    USD: '$',
    EUR: '€',
    GBP: '£',
    JPY: '¥'
};

export interface FutureScenario {
    month1: { subs: number; views: number; revenue: number };
    month2: { subs: number; views: number; revenue: number };
    month3: { subs: number; views: number; revenue: number };
    predictionSummary: string;
    growthFactors: string[];
}
