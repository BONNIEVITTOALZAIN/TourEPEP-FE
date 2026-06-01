const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('access_token');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken();

    const headers: HeadersInit = {
      ...(options.headers || {}),
    };

    if (token) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
    }

    // Don't set Content-Type for FormData (browser sets it with boundary)
    if (!(options.body instanceof FormData)) {
      (headers as Record<string, string>)['Content-Type'] = 'application/json';
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Terjadi kesalahan');
    }

    return data;
  }

  // Auth
  async login(email: string, password: string) {
    const res = await this.request<{
      success: boolean;
      data: { user: any; session: { access_token: string; refresh_token: string } };
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (res.data?.session?.access_token) {
      localStorage.setItem('access_token', res.data.session.access_token);
      localStorage.setItem('refresh_token', res.data.session.refresh_token);
    }

    return res;
  }

  async verifyToken() {
    return this.request<{ success: boolean; data: { user: any } }>('/auth/verify', {
      method: 'POST',
    });
  }

  logout() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  }

  // Teams
  async getTeams() {
    return this.request<{ success: boolean; data: any[] }>('/teams');
  }

  async createTeam(formData: FormData) {
    return this.request<{ success: boolean; data: any }>('/teams', {
      method: 'POST',
      body: formData,
    });
  }

  async updateTeam(id: string, formData: FormData) {
    return this.request<{ success: boolean; data: any }>(`/teams/${id}`, {
      method: 'PUT',
      body: formData,
    });
  }

  async deleteTeam(id: string) {
    return this.request<{ success: boolean }>(`/teams/${id}`, {
      method: 'DELETE',
    });
  }

  // Matches
  async getMatches() {
    return this.request<{ success: boolean; data: any[] }>('/matches');
  }

  async createMatch(matchNumber: number) {
    return this.request<{ success: boolean; data: any }>('/matches', {
      method: 'POST',
      body: JSON.stringify({ match_number: matchNumber }),
    });
  }

  async updateMatch(id: string, matchNumber: number) {
    return this.request<{ success: boolean; data: any }>(`/matches/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ match_number: matchNumber }),
    });
  }

  async deleteMatch(id: string) {
    return this.request<{ success: boolean }>(`/matches/${id}`, {
      method: 'DELETE',
    });
  }

  // Results
  async uploadResult(formData: FormData) {
    return this.request<{ success: boolean; data: any }>('/results/upload', {
      method: 'POST',
      body: formData,
    });
  }

  async getResults(filters?: {
    team_id?: string;
    match_id?: string;
    start_date?: string;
    end_date?: string;
  }) {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
    }
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.request<{ success: boolean; data: any[] }>(`/results${query}`);
  }

  async correctResult(id: string, placement: number, kills: number) {
    return this.request<{ success: boolean; data: any }>(`/results/${id}/correct`, {
      method: 'PUT',
      body: JSON.stringify({ placement, kills }),
    });
  }

  async deleteResult(id: string) {
    return this.request<{ success: boolean }>(`/results/${id}`, {
      method: 'DELETE',
    });
  }

  // Leaderboard
  async getLeaderboard() {
    return this.request<{ success: boolean; data: any[] }>('/leaderboard');
  }

  // Dashboard
  async getDashboardStats() {
    return this.request<{ success: boolean; data: any }>('/dashboard/stats');
  }
}

export const api = new ApiClient(API_BASE_URL);
