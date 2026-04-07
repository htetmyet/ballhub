export interface NewsItem {
  id: string;
  title: string;
  source: string;
  url: string;
  imageUrl?: string;
  sourceIconUrl?: string;
  isBreaking: boolean;
  timestamp: number;
  content?: string;
}

export interface AdBanner {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  link: string;
  active: boolean;
  content?: string; // Detailed post content
}

export interface LeagueTableEntry {
  position: number;
  team: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  points: number;
  gd: number;
}

export interface Fixture {
  id: string;
  homeTeam: string;
  awayTeam: string;
  date: string;
  time: string;
  score?: string;
  status: 'upcoming' | 'recent';
}

export interface NewsSource {
  id: string;
  name: string;
  url: string;
  category: string;
  lastFetched: string;
}

export interface CronJob {
  id: string;
  name: string;
  schedule: string;
  lastRun?: string;
  status: 'active' | 'paused' | 'failed';
  description: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'Super Admin' | 'Editor' | 'Moderator';
  lastLogin: string;
  status: 'active' | 'suspended';
}
