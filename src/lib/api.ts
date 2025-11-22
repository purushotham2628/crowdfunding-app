// API client for backend communication
// Configure your backend URL here
const API_BASE_URL = 'http://localhost:3001/api';

export const api = {
  // Auth endpoints
  async register(email: string, password: string, name: string) {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name }),
    });
    return response.json();
  },

  async login(email: string, password: string) {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    return response.json();
  },

  // Project endpoints
  async getProjects() {
    const response = await fetch(`${API_BASE_URL}/projects`);
    return response.json();
  },

  async getProject(id: number) {
    const response = await fetch(`${API_BASE_URL}/projects/${id}`);
    return response.json();
  },

  async createProject(projectData: any, token: string) {
    const response = await fetch(`${API_BASE_URL}/projects`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(projectData),
    });
    return response.json();
  },

  async getUserProjects(token: string) {
    const response = await fetch(`${API_BASE_URL}/projects/user`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return response.json();
  },

  // Donation endpoints
  async createDonation(projectId: number, amount: number, txHash: string, token: string) {
    const response = await fetch(`${API_BASE_URL}/donations`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ projectId, amount, txHash }),
    });
    return response.json();
  },

  async getProjectDonations(projectId: number) {
    const response = await fetch(`${API_BASE_URL}/donations/project/${projectId}`);
    return response.json();
  },

  async refundProject(projectId: number, token: string) {
    const response = await fetch(`${API_BASE_URL}/projects/${projectId}/refund`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
    });
    return response.json();
  },
};
