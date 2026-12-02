import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import api from '../api/axios';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

type User = {
  id: number;
  name: string;
  email: string;
  roles: string[];
};

type AuthContextType = {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  isLoading: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const queryClient = useQueryClient();
  const hasToken = !!localStorage.getItem('auth_token');

  const { data: user = null, isLoading } = useQuery<User>({
    queryKey: ['authUser'],
    queryFn: async () => {
      const res = await api.get('/user');
      return (res.data as { data: User }).data;
    },
    enabled: hasToken,
    retry: false,
    onError: (error: any) => {
      if (error?.response?.status === 401) {
        localStorage.removeItem('auth_token');
        queryClient.clear();
      }
    },
  });

  const loginMutation = useMutation({
    mutationFn: async ({ email, password }: { email: string; password: string }) => {
      const res = await api.post('/login', { email, password });
      return res.data;
    },
    onSuccess: (data) => {
      localStorage.setItem('auth_token', data.token);
      queryClient.setQueryData(['authUser'], data.user as User);
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await api.post('/logout');
    },
    onSettled: () => {
      // Clear local session even when the server call fails.
      localStorage.removeItem('auth_token');
      queryClient.clear();
    },
  });

  const login = async (email: string, password: string) => {
    await loginMutation.mutateAsync({ email, password });
  };

  const logout = async () => {
    await logoutMutation.mutateAsync().catch(() => undefined);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading: hasToken && isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
