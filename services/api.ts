import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8080';

const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await SecureStore.deleteItemAsync('accessToken');
    }
    return Promise.reject(error);
  }
);

export interface Policy {
  id: string;
  insurerName: string;
  insurerLogoUrl?: string;
  policyType: string;
  policyNumber?: string;
  startDate?: string;
  endDate?: string;
  annualPremiumCentimes: number;
  franchiseCentimes: number;
  coverages: string[];
  exclusions: string[];
  documentUrl?: string;
  vehicleBrand?: string;
  vehicleModel?: string;
  daysUntilExpiry: number;
  expiryStatus: 'OK' | 'WARNING' | 'CRITICAL' | 'EXPIRED';
}

export const googleLogin = async (idToken: string) => {
  const { data } = await api.post('/auth/google', { idToken });
  return data;
};

export const fetchPolicies = async (): Promise<Policy[]> => {
  const { data } = await api.get('/policies');
  return data;
};

export const fetchPolicy = async (id: string): Promise<Policy> => {
  const { data } = await api.get(`/policies/${id}`);
  return data;
};

export const uploadPolicy = async (
  frontPage: Blob,
  policyType: string,
  backPage?: Blob
): Promise<Policy> => {
  const form = new FormData();
  form.append('frontPage', frontPage as any);
  form.append('policyType', policyType);
  if (backPage) form.append('backPage', backPage as any);
  const { data } = await api.post('/policies/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};

export const deletePolicy = async (id: string): Promise<void> => {
  await api.delete(`/policies/${id}`);
};

export default api;
