'use client';

import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { AppConfig } from '@/types/knowledge-hub';
import { db, getConfig as dbGetConfig, updateConfig as dbUpdateConfig } from '@/services/db/database';
import { DEFAULT_COLORS } from '@/types/knowledge-hub';

interface ConfigState {
  config: AppConfig | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  loadConfig: () => Promise<void>;
  updateConfig: (updates: Partial<AppConfig>) => Promise<void>;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  setColor: (key: keyof AppConfig['colors'], value: string) => void;
  setSyncConfig: (updates: Partial<AppConfig['sync']>) => void;
}

const defaultConfig: AppConfig = {
  theme: 'system',
  colors: {
    primary: DEFAULT_COLORS.primary,
    background: '#ffffff',
    surface: '#f8fafc',
    text: '#1e293b',
    border: '#e2e8f0',
    folder: DEFAULT_COLORS.folder,
    card: DEFAULT_COLORS.card,
    link: DEFAULT_COLORS.link,
    command: DEFAULT_COLORS.command,
  },
  sync: {
    repository: '',
    branch: 'main',
    basePath: 'data/',
  },
  editor: {
    fontSize: 14,
    lineHeight: 1.6,
    tabSize: 2,
  },
  hotkeys: {
    search: 'mod+k',
    newItem: 'mod+n',
    save: 'mod+s',
    sync: 'mod+shift+s',
  },
};

export const useConfigStore = create<ConfigState>()(
  immer((set, get) => ({
    config: null,
    isLoading: false,
    error: null,
    
    loadConfig: async () => {
      try {
        set({ isLoading: true, error: null });
        const config = await dbGetConfig();
        set({ config: config || defaultConfig, isLoading: false });
      } catch (error) {
        set({ error: (error as Error).message, isLoading: false });
      }
    },
    
    updateConfig: async (updates: Partial<AppConfig>) => {
      const currentConfig = get().config || defaultConfig;
      const newConfig = { ...currentConfig, ...updates };
      
      await dbUpdateConfig(newConfig);
      set({ config: newConfig });
    },
    
    setTheme: (theme: 'light' | 'dark' | 'system') => {
      const currentConfig = get().config;
      if (currentConfig) {
        const newConfig = { ...currentConfig, theme };
        dbUpdateConfig(newConfig);
        set({ config: newConfig });
      }
    },
    
    setColor: (key: keyof AppConfig['colors'], value: string) => {
      const currentConfig = get().config;
      if (currentConfig) {
        const newConfig = {
          ...currentConfig,
          colors: { ...currentConfig.colors, [key]: value },
        };
        dbUpdateConfig(newConfig);
        set({ config: newConfig });
      }
    },
    
    setSyncConfig: (updates: Partial<AppConfig['sync']>) => {
      const currentConfig = get().config;
      if (currentConfig) {
        const newConfig = {
          ...currentConfig,
          sync: { ...currentConfig.sync, ...updates },
        };
        dbUpdateConfig(newConfig);
        set({ config: newConfig });
      }
    },
  }))
);
