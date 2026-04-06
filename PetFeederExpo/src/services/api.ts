// API Service for Python Backend Integration
// Update API_BASE_URL with your Python server address

const API_BASE_URL = 'http://192.168.1.100:5000/api'; // Change to your Python server IP

interface FeedingSchedule {
  id: string;
  petId: string;
  time: string;
  portion: number;
  enabled: boolean;
}

interface FeedingHistory {
  id: string;
  petId: string;
  timestamp: string;
  portion: number;
  success: boolean;
}

interface FeederStats {
  lastFeeding: string;
  nextScheduled: string;
  foodRemaining: number;
  feederStatus: 'online' | 'offline';
  temperature?: number;
  humidity?: number;
}

interface AnalyticsData {
  dailyFeedings: { date: string; count: number; totalPortion: number }[];
  weeklyAverage: number;
  totalFeedings: number;
  averagePortion: number;
}

class ApiService {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  // Helper method for API calls
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API Request failed:', error);
      throw error;
    }
  }

  // Feeder Stats
  async getFeederStats(petId: string): Promise<FeederStats> {
    return this.request<FeederStats>(`/feeder/stats/${petId}`);
  }

  // Feeding Control
  async dispenseFeed(petId: string, portion: number): Promise<{ success: boolean; message: string }> {
    return this.request(`/feeder/dispense`, {
      method: 'POST',
      body: JSON.stringify({ petId, portion }),
    });
  }

  // Schedule Management
  async getSchedules(petId: string): Promise<FeedingSchedule[]> {
    return this.request<FeedingSchedule[]>(`/schedule/${petId}`);
  }

  async createSchedule(schedule: Omit<FeedingSchedule, 'id'>): Promise<FeedingSchedule> {
    return this.request<FeedingSchedule>(`/schedule`, {
      method: 'POST',
      body: JSON.stringify(schedule),
    });
  }

  async updateSchedule(scheduleId: string, updates: Partial<FeedingSchedule>): Promise<FeedingSchedule> {
    return this.request<FeedingSchedule>(`/schedule/${scheduleId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteSchedule(scheduleId: string): Promise<{ success: boolean }> {
    return this.request(`/schedule/${scheduleId}`, {
      method: 'DELETE',
    });
  }

  // Feeding History
  async getFeedingHistory(petId: string, days: number = 7): Promise<FeedingHistory[]> {
    return this.request<FeedingHistory[]>(`/history/${petId}?days=${days}`);
  }

  // Analytics
  async getAnalytics(petId: string, days: number = 30): Promise<AnalyticsData> {
    return this.request<AnalyticsData>(`/analytics/${petId}?days=${days}`);
  }

  // Camera Feed
  getCameraStreamUrl(petId: string): string {
    return `${this.baseUrl}/camera/stream/${petId}`;
  }

  // Health Check
  async checkConnection(): Promise<{ status: string; timestamp: string }> {
    return this.request('/health');
  }
}

// Export singleton instance
export const api = new ApiService();

// Export types
export type {
  FeedingSchedule,
  FeedingHistory,
  FeederStats,
  AnalyticsData,
};
