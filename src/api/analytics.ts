import { api } from './client';
import { API_ENDPOINTS } from './config';

export interface VisitorIpProfile {
  ip: string;
  hits: number;
  pageviews: number;
  clicks: number;
  daysActive: number;
  spanDays: number;
  firstSeen: string;
  lastSeen: string;
  countries?: string[];
  cities?: string[];
  paths?: string[];
  referrers?: string[];
  fingerprint: {
    visitorKeys: string[];
    browsers: string[];
    oses: string[];
    devices: string[];
    timezones: string[];
    languages: string[];
    userAgents: string[];
  };
  contacts: Array<{
    name: string;
    email: string;
    phone?: string;
    subject?: string;
    createdAt?: string;
  }>;
}

export interface VisitorDashboardData {
  days: number;
  totals: {
    pageviews: number;
    uniqueVisitors: number;
    uniqueIps?: number;
    returningApprox: number;
    clicks: number;
    avgSessionMs: number;
  };
  topPages: { path: string; count: number }[];
  topSources: { source: string; count: number }[];
  devices: { device: string; count: number }[];
  browsers: { browser: string; count: number }[];
  countries: { country: string; count: number }[];
  recent: Array<{
    _id: string;
    type: string;
    path?: string;
    ip?: string;
    country?: string;
    city?: string;
    browser?: string;
    os?: string;
    device?: string;
    referrerSource?: string;
    durationMs?: number;
    clickTarget?: string;
    createdAt?: string;
  }>;
  byIp?: VisitorIpProfile[];
  replayCount?: number;
}

export interface SessionReplayMeta {
  _id: string;
  sessionId: string;
  ip?: string;
  country?: string;
  city?: string;
  browser?: string;
  os?: string;
  device?: string;
  startPath?: string;
  lastPath?: string;
  eventCount?: number;
  startedAt?: string;
  lastEventAt?: string;
}

export interface SessionReplayDetail extends SessionReplayMeta {
  events: unknown[];
}

export const analyticsApi = {
  dashboard: async (token: string, days = 7) => {
    return api.get<VisitorDashboardData>(
      `${API_ENDPOINTS.ANALYTICS_DASHBOARD}?days=${days}`,
      token
    );
  },
  listReplays: async (token: string, days = 7) => {
    return api.get<{ replays: SessionReplayMeta[] }>(
      `${API_ENDPOINTS.ANALYTICS_REPLAYS}?days=${days}`,
      token
    );
  },
  getReplay: async (token: string, sessionId: string) => {
    return api.get<{ replay: SessionReplayDetail }>(
      API_ENDPOINTS.ANALYTICS_REPLAY(sessionId),
      token
    );
  },
};
