export type PostType = 'job' | 'result' | 'admit_card' | 'scheme' | 'news';
export type PostStatus = 'draft' | 'published';

export interface Post {
  id: string;
  title: string;
  slug: string;
  content: string;
  category: string; // Category name or ID
  type: PostType;
  status: PostStatus;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  image?: string;
  board?: string;
  lastDate?: string;
  applyLink?: string;
  eligibility?: string;
  feeGeneral?: string;
  feeReserved?: string;
  paymentMode?: string;
  startDate?: string;
  examDate?: string;
  views: number;
  isFeatured?: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface AppSettings {
  id: string; // e.g., 'global'
  websiteTitle: string;
  websiteDescription: string;
  adsEnabled: boolean;
  // Ad Locations
  belowHeroCode: string;
  belowHeroEnabled: boolean;
  betweenSectionsCode: string;
  betweenSectionsEnabled: boolean;
  sidebarCode: string;
  sidebarEnabled: boolean;
  articleAfterFirstSectionCode: string;
  articleAfterFirstSectionEnabled: boolean;
  articleMiddleCode: string;
  articleMiddleEnabled: boolean;
  articleEndCode: string;
  articleEndEnabled: boolean;
  footerCode: string;
  footerEnabled: boolean;
  mobileStickyCode: string;
  mobileStickyEnabled: boolean;
  // Social Links (Editable by admin only)
  instagramUrl: string;
  youtubeUrl: string;
  // Backward compatibility fields
  homepageBannerCode?: string;
  sidebarBannerCode?: string;
  articleBannerCode?: string;
  footerBannerCode?: string;
}

export interface AdminProfile {
  id: string;
  role: 'administrator';
  email: string;
}
