import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

const STORAGE_KEY = 'brm5_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

// Восстановление сессии из localStorage при загрузке
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setUser(JSON.parse(saved));
      }
    } catch (e) {
      localStorage.removeItem(STORAGE_KEY);
    }
    setReady(true);
  }, []);

const persist = (userData) => {
    setUser(userData);
    if (userData) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  };

// ====== ДЕМО-РЕЖИМ ======
  const loginDemo = () => {
    persist({
      id: 'demo-' + Date.now(),
      nickname: 'Operative_' + Math.floor(100 + Math.random() * 900),
      method: 'demo',
      joinedAt: new Date().toISOString()
    });
  };

// ====== Discord / Roblox OAuth (заготовка под Supabase) ======
  const loginDiscord = async () => {
    if (supabase) {
      await supabase.auth.signInWithOAuth({ provider: 'discord' });
    } else {
      // Фолбэк: пока БД нет — входим как демо с пометкой метода
      persist({
        id: 'discord-demo-' + Date.now(),
        nickname: 'DiscordUser_' + Math.floor(100 + Math.random() * 900),
        method: 'discord-demo',
        joinedAt: new Date().toISOString()
      });
    }
  };

const loginRoblox = async () => {
    if (supabase) {
      // Supabase не имеет провайдера Roblox — используется кастомный OAuth-флоу
      console.warn('Roblox OAuth: требуется кастомная интеграция, пока работает демо-режим');
    }
    persist({
      id: 'roblox-demo-' + Date.now(),
      nickname: 'RobloxPlayer_' + Math.floor(100 + Math.random() * 900),
      method: 'roblox-demo',
      joinedAt: new Date().toISOString()
    });
  };

const logout = () => {
    persist(null);
  };

return (
    <AuthContext.Provider value={{ user, ready, loginDemo, loginDiscord, loginRoblox, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth должен использоваться внутри AuthProvider');
  }
  return ctx;
}
