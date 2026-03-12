const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

class ApiClient {
  private baseUrl: string;
  private token: string | null;

  constructor() {
    this.baseUrl = API_URL;
    this.token = localStorage.getItem('auth_token');
  }

  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    return headers;
  }

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('auth_token', token);
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('auth_token');
  }

  async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const config: RequestInit = {
      ...options,
      headers: {
        ...this.getHeaders(),
        ...options.headers,
      },
    };

    const response = await fetch(url, config);

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    return response.json();
  }

  // Auth
  async register(data: { email: string; password: string; name: string; organizationName?: string }) {
    return this.request<{ user: any; token: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async login(data: { email: string; password: string }) {
    return this.request<{ user: any; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getMe() {
    return this.request<{ user: any }>('/api/auth/me');
  }

  // Agents
  async getAgents() {
    return this.request<any[]>('/api/agents');
  }

  async getAgent(id: string) {
    return this.request<any>(`/api/agents/${id}`);
  }

  async createAgent(data: any) {
    return this.request<any>('/api/agents', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateAgent(id: string, data: any) {
    return this.request<any>(`/api/agents/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteAgent(id: string) {
    return this.request<{ success: boolean }>(`/api/agents/${id}`, {
      method: 'DELETE',
    });
  }

  async toggleAgent(id: string) {
    return this.request<any>(`/api/agents/${id}/toggle`, {
      method: 'POST',
    });
  }

  // Calls
  async getCalls(filters?: any) {
    const params = new URLSearchParams(filters);
    return this.request<any[]>(`/api/calls?${params}`);
  }

  async getCall(id: string) {
    return this.request<any>(`/api/calls/${id}`);
  }

  async getCallAnalytics(period = '7d') {
    return this.request<any>(`/api/calls/analytics/summary?period=${period}`);
  }

  // Knowledge
  async uploadDocument(agentId: string, file: File) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('agentId', agentId);

    const response = await fetch(`${this.baseUrl}/api/knowledge/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Upload failed');
    }

    return response.json();
  }

  async addFAQ(data: { agentId: string; question: string; answer: string }) {
    return this.request<any>('/api/knowledge/faq', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async addURL(data: { agentId: string; url: string }) {
    return this.request<any>('/api/knowledge/url', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getKnowledgeItems(agentId: string) {
    return this.request<any[]>(`/api/knowledge/agent/${agentId}`);
  }

  async deleteKnowledgeItem(id: string) {
    return this.request<{ success: boolean }>(`/api/knowledge/${id}`, {
      method: 'DELETE',
    });
  }

  // Automations
  async getAutomations() {
    return this.request<any[]>('/api/automations');
  }

  async createAutomation(data: any) {
    return this.request<any>('/api/automations', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async toggleAutomation(id: string) {
    return this.request<any>(`/api/automations/${id}/toggle`, {
      method: 'POST',
    });
  }

  async deleteAutomation(id: string) {
    return this.request<{ success: boolean }>(`/api/automations/${id}`, {
      method: 'DELETE',
    });
  }

  // Gmail OAuth
  async saveGoogleCredentials(clientId: string, clientSecret: string) {
    return this.request<{ success: boolean; message: string }>('/api/gmail/credentials', {
      method: 'POST',
      body: JSON.stringify({ clientId, clientSecret }),
    });
  }

  async getGmailAuthUrl() {
    return this.request<{ authUrl: string }>('/api/gmail/auth-url');
  }

  async getGmailStatus() {
    return this.request<{ connected: boolean; email: string | null; hasCredentials: boolean }>('/api/gmail/status');
  }

  async disconnectGmail() {
    return this.request<{ success: boolean; message: string }>('/api/gmail/disconnect', {
      method: 'POST',
    });
  }

  async sendGmailTest(to: string) {
    return this.request<{ success: boolean; message: string; messageId: string }>('/api/gmail/test', {
      method: 'POST',
      body: JSON.stringify({ to }),
    });
  }
}

export const api = new ApiClient();
