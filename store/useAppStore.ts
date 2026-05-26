import { create } from 'zustand';

export interface User {
  id: string;
  email: string;
  name: string;
  pictureUrl?: string;
  preferredLanguage: string;
}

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

interface AppState {
  user: User | null;
  token: string | null;
  policies: Policy[];
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  setPolicies: (policies: Policy[]) => void;
  logout: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  user: null,
  token: null,
  policies: [],
  setUser: (user) => set({ user }),
  setToken: (token) => set({ token }),
  setPolicies: (policies) => set({ policies }),
  logout: () => set({ user: null, token: null, policies: [] }),
}));
