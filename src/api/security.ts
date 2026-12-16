import { api } from './client';
import { API_ENDPOINTS } from './config';

export interface SecurityDashboardData {
  status: string;
  totals: {
    failedLogins: number;
    blockedRequests: number;
    criticalAlerts: number;
    rateLimitHits: number;
    activeBlocks: number;
  };
  blockedIps: Array<{
    _id: string;
    ip: string;
    reason?: string;
    expiresAt?: string | null;
    createdAt?: string;
  }>;
  recent: Array<{
    _id: string;
    type: string;
    ip?: string;
    path?: string;
    email?: string;
    message?: string;
    createdAt?: string;
  }>;
}

export const securityApi = {
  dashboard: async (token: string) => {
    return api.get<SecurityDashboardData>(API_ENDPOINTS.SECURITY_DASHBOARD, token);
  },
  blockIp: async (token: string, data: { ip: string; reason?: string; hours?: number }) => {
    return api.post(API_ENDPOINTS.SECURITY_BLOCK_IP, data, token);
  },
  unblockIp: async (token: string, ip: string) => {
    return api.post(API_ENDPOINTS.SECURITY_UNBLOCK_IP, { ip }, token);
  },
};
