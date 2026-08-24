import axios from 'axios';
import { getToken } from './auth';
import { 
  AnalysisStartRequest, 
  AnalysisStartResponse, 
  AnalysisStatusResponse, 
  SimulationRequest, 
  SimulationResponse, 
  User 
} from './types';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000',
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const startAnalysis = async (params: AnalysisStartRequest): Promise<AnalysisStartResponse> => {
  const { data } = await api.post('/api/v1/analysis/start', params);
  return data;
};

export const getAnalysisStatus = async (jobId: string): Promise<AnalysisStatusResponse> => {
  const { data } = await api.get(`/api/v1/analysis/status/${jobId}`);
  return data;
};

export const simulate = async (params: SimulationRequest): Promise<SimulationResponse> => {
  const { data } = await api.post('/api/v1/simulation/simulate', params);
  return data;
};

export const getAIInsights = async (params: {
  project_name?: string;
  location?: string;
  tree_count: number;
  species_id: string;
  budget_usd: number;
  cooling_delta_celsius: number;
  comfort_improvement_pct: number;
  energy_savings_usd: number;
}): Promise<any> => {
  const { data } = await api.post('/api/v1/simulation/ai-insights', params);
  return data;
};

export const getFortyGuardTelemetry = async (locationName: string, polygonAoi: any): Promise<any> => {
  const { data } = await api.post('/api/v1/fortyguard/telemetry', {
    location_name: locationName,
    polygon_aoi: polygonAoi
  });
  return data;
};

export const exportPDF = async (jobId: string, planId: string): Promise<Blob> => {
  const response = await api.post('/api/v1/export/pdf', { job_id: jobId, plan_id: planId }, {
    responseType: 'blob',
  });
  return response.data;
};

export const register = async (email: string, password: string, role: string): Promise<{ access_token: string }> => {
  const { data } = await api.post('/api/v1/auth/register', { email, password, role });
  return data;
};

export const login = async (email: string, password: string): Promise<{ access_token: string }> => {
  const { data } = await api.post('/api/v1/auth/login', { email, password });
  return data;
};

export const getMe = async (): Promise<User> => {
  const { data } = await api.get('/api/v1/auth/me');
  return data;
};

export default api;
