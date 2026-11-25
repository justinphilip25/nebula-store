export interface Highlight {
  title: string;
  caption: string;
  emoji: string;
}

export interface Screenshot extends Highlight {
  colorFrom: string;
  colorTo: string;
}

export interface Review {
  id: number;
  author: string;
  avatar: string;
  rating: number;
  text: string;
  date: string;
  helpful: number;
}

export interface App {
  id: number;
  slug: string;
  name: string;
  developer: string;
  tagline: string;
  description: string;
  category: string;
  icon: string;
  colorFrom: string;
  colorTo: string;
  rating: number;
  ratingsCount: number;
  downloads: number;
  sizeMb: number;
  ageRating: string;
  price: number;
  featured: boolean;
  editorsChoice: boolean;
  whatsNew: string;
  tags: string[];
  highlights: Highlight[];
  version: string;
  updated: string;
  createdAt: string;
  installed: boolean;
  wishlist: boolean;
  reviewCount: number;
  native: boolean;
  fileName?: string | null;
  fileSize?: number | null;
  fileKind?: string | null;
  screenshots?: Screenshot[];
  reviews?: Review[];
  similar?: App[];
}

export interface Category {
  slug: string;
  label: string;
  icon: string;
  from: string;
  to: string;
  count: number;
}

export interface Bootstrap {
  hero: App[];
  categories: Category[];
  topCharts: App[];
  trending: App[];
  newReleases: App[];
  editorsChoice: App[];
  hiddenGems: App[];
  nativeApps: App[];
  stats: { apps: number; downloads: number; developers: number };
  featuredReviewCount: number;
}

export interface AppList {
  apps: App[];
  total: number;
  offset: number;
  limit: number;
}

export type SortKey = "relevance" | "rating" | "downloads" | "newest" | "name";
