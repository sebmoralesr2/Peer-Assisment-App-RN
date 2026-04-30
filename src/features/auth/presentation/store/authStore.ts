import { create } from 'zustand';
import { User } from '../../domain/entities/User';
import { storage } from '../../../../core/storage/storage';

interface AuthState {
  user: User | null;
  setUser: (user: User) => Promise<void>;
  loadUserFromStorage: () => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,

  setUser: async (user) => {
    await storage.set('auth_user', JSON.stringify(user));
    set({ user });
  },

  loadUserFromStorage: async () => {
    const savedUser = await storage.get('auth_user');
    if (savedUser) {
      set({ user: JSON.parse(savedUser) });
    }
  },

  logout: async () => {
    await storage.remove('auth_user');
    set({ user: null });
  },
}));