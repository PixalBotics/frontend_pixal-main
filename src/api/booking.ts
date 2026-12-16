import { api } from './client';
import { API_ENDPOINTS } from './config';

export interface MeetingType {
  id: string;
  title: string;
  durationMinutes: number;
  description?: string;
}

export interface DayHours {
  enabled: boolean;
  start: string;
  end: string;
}

export interface GoogleCalendarSettings {
  configured: boolean;
  connected: boolean;
  email: string;
  calendarId: string;
  calendarName: string;
  syncEnabled: boolean;
  createMeetLinks: boolean;
  blockBusySlots: boolean;
  hasClientId: boolean;
  hasClientSecret: boolean;
  clientId?: string;
  clientSecret?: string;
}

export interface GoogleCalendarListItem {
  id: string;
  summary: string;
  primary?: boolean;
  timeZone?: string;
}

export interface BookingSettings {
  timezone: string;
  daysAhead: number;
  bufferMinutes: number;
  meetingLink?: string;
  locationNote?: string;
  week: Record<string, DayHours>;
  meetingTypes: MeetingType[];
  google?: GoogleCalendarSettings;
}

export interface BookingSlot {
  startAt: string;
  endAt: string;
  label: string;
}

export interface Booking {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  notes?: string;
  meetingTypeId: string;
  meetingTypeTitle: string;
  durationMinutes: number;
  startAt: string;
  endAt: string;
  timezone: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  meetingLink?: string;
  createdAt?: string;
}

export interface CreateBookingData {
  name: string;
  email: string;
  phone?: string;
  notes?: string;
  meetingTypeId?: string;
  startAt: string;
}

export const bookingApi = {
  getSettings: async () => {
    return api.get<{ settings: BookingSettings }>(API_ENDPOINTS.BOOKING_SETTINGS);
  },

  getSlots: async (date: string, type?: string) => {
    const q = new URLSearchParams({ date });
    if (type) q.set('type', type);
    return api.get<{
      date: string;
      timezone: string;
      meetingType: MeetingType;
      slots: BookingSlot[];
    }>(`${API_ENDPOINTS.BOOKING_SLOTS}?${q.toString()}`);
  },

  create: async (data: CreateBookingData) => {
    return api.post<{ booking: Booking }>(API_ENDPOINTS.BOOKING, data);
  },

  getAll: async (
    params?: { page?: number; limit?: number; search?: string; sortBy?: string },
    token?: string | null
  ) => {
    const q = new URLSearchParams();
    if (params?.page) q.set('page', String(params.page));
    if (params?.limit) q.set('limit', String(params.limit));
    if (params?.search) q.set('search', params.search);
    if (params?.sortBy) q.set('sortBy', params.sortBy);
    const qs = q.toString();
    return api.get<{ bookings: Booking[] }>(
      qs ? `${API_ENDPOINTS.BOOKING}?${qs}` : API_ENDPOINTS.BOOKING,
      token
    );
  },

  confirm: async (id: string, token: string) => {
    return api.put<{ booking: Booking }>(API_ENDPOINTS.BOOKING_CONFIRM(id), {}, token);
  },

  cancel: async (id: string, token: string) => {
    return api.put<{ booking: Booking }>(API_ENDPOINTS.BOOKING_CANCEL(id), {}, token);
  },

  delete: async (id: string, token: string) => {
    return api.delete(API_ENDPOINTS.BOOKING_BY_ID(id), token);
  },

  getAdminSettings: async (token: string) => {
    return api.get<{ settings: BookingSettings }>(API_ENDPOINTS.BOOKING_ADMIN_SETTINGS, token);
  },

  updateAdminSettings: async (
    data: Partial<BookingSettings> & {
      google?: Partial<GoogleCalendarSettings> & {
        clientId?: string;
        clientSecret?: string;
      };
    },
    token: string
  ) => {
    return api.put<{ settings: BookingSettings }>(
      API_ENDPOINTS.BOOKING_ADMIN_SETTINGS,
      data,
      token
    );
  },

  getByManageToken: async (token: string) => {
    return api.get<{ booking: Booking; settings: BookingSettings }>(
      API_ENDPOINTS.BOOKING_MANAGE(token)
    );
  },

  cancelByManageToken: async (token: string) => {
    return api.post<{ booking: Booking }>(API_ENDPOINTS.BOOKING_MANAGE_CANCEL(token), {});
  },

  rescheduleByManageToken: async (
    token: string,
    data: { startAt: string; meetingTypeId?: string }
  ) => {
    return api.post<{ booking: Booking }>(
      API_ENDPOINTS.BOOKING_MANAGE_RESCHEDULE(token),
      data
    );
  },

  getGoogleAuthUrl: async (token: string) => {
    return api.get<{ url: string }>(API_ENDPOINTS.BOOKING_GOOGLE_AUTH_URL, token);
  },

  getGoogleCalendars: async (token: string) => {
    return api.get<{ calendars: GoogleCalendarListItem[] }>(
      API_ENDPOINTS.BOOKING_GOOGLE_CALENDARS,
      token
    );
  },

  disconnectGoogle: async (token: string) => {
    return api.post<{ settings: BookingSettings }>(
      API_ENDPOINTS.BOOKING_GOOGLE_DISCONNECT,
      {},
      token
    );
  },
};
