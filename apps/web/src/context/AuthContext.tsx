import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from 'react';
import { apiRequest, ApiClientError } from '../lib/api';
import { getAccessToken, setAccessToken } from '../lib/storage';
import type { User } from '../types';

type AuthResponse = {
  accessToken: string;
  refreshToken: string;
  user: User;
};

type AuthContextType = {
  user: User | null;
  accessToken: string | null;
  loading: boolean;
  requestOtp: (email: string) => Promise<void>;
  verifyOtp: (email: string, otp: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<boolean>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessTokenState] = useState<string | null>(getAccessToken());
  const [loading, setLoading] = useState(true);

  const applyToken = useCallback((token: string | null) => {
    setAccessToken(token);
    setAccessTokenState(token);
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const res = await apiRequest<AuthResponse>('/auth/refresh', {
        method: 'POST',
        body: {},
        token: null
      });
      setUser(res.user);
      applyToken(res.accessToken);
      return true;
    } catch {
      setUser(null);
      applyToken(null);
      return false;
    }
  }, [applyToken]);

  useEffect(() => {
    const bootstrap = async () => {
      const didRefresh = await refreshSession();
      if (!didRefresh && accessToken) {
        try {
          const me = await apiRequest<{ user: User }>('/auth/me', { token: accessToken });
          setUser(me.user);
        } catch {
          setUser(null);
          applyToken(null);
        }
      }

      setLoading(false);
    };

    bootstrap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const requestOtp = useCallback(async (email: string) => {
    await apiRequest('/auth/request-otp', {
      method: 'POST',
      body: { email },
      token: null
    });
  }, []);

  const verifyOtp = useCallback(
    async (email: string, otp: string) => {
      const res = await apiRequest<AuthResponse>('/auth/verify-otp', {
        method: 'POST',
        body: { email, otp },
        token: null
      });

      setUser(res.user);
      applyToken(res.accessToken);
    },
    [applyToken]
  );

  const logout = useCallback(async () => {
    try {
      await apiRequest('/auth/logout', {
        method: 'POST',
        body: {},
        token: accessToken
      });
    } catch (error) {
      if (!(error instanceof ApiClientError) || error.status !== 401) {
        throw error;
      }
    }

    setUser(null);
    applyToken(null);
  }, [accessToken, applyToken]);

  const value = useMemo(
    () => ({ user, accessToken, loading, requestOtp, verifyOtp, logout, refreshSession }),
    [user, accessToken, loading, requestOtp, verifyOtp, logout, refreshSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
};
