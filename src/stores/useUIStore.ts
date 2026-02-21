'use client';

import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { ViewType } from '@/types/knowledge-hub';

interface UIState {
  // View state
  viewType: ViewType;
  sidebarCollapsed: boolean;
  folderPanelCollapsed: boolean;
  
  // Modal states
  isSearchOpen: boolean;
  isSettingsOpen: boolean;
  isExportOpen: boolean;
  isImportOpen: boolean;
  isNewWorkspaceOpen: boolean;
  isNewItemTypeOpen: boolean;
  isNewFolderOpen: boolean;
  isNewItemOpen: boolean;
  
  // Edit states
  editingFolderId: string | null;
  editingItemId: string | null;
  
  // Search
  searchQuery: string;
  
  // Actions
  setViewType: (type: ViewType) => void;
  toggleSidebar: () => void;
  toggleFolderPanel: () => void;
  
  // Modal actions
  openSearch: () => void;
  closeSearch: () => void;
  openSettings: () => void;
  closeSettings: () => void;
  openExport: () => void;
  closeExport: () => void;
  openImport: () => void;
  closeImport: () => void;
  openNewWorkspace: () => void;
  closeNewWorkspace: () => void;
  openNewItemType: () => void;
  closeNewItemType: () => void;
  openNewFolder: () => void;
  closeNewFolder: () => void;
  openNewItem: () => void;
  closeNewItem: () => void;
  
  // Edit actions
  setEditingFolder: (id: string | null) => void;
  setEditingItem: (id: string | null) => void;
  
  // Search actions
  setSearchQuery: (query: string) => void;
}

export const useUIStore = create<UIState>()(
  immer((set) => ({
    // View state
    viewType: 'table',
    sidebarCollapsed: false,
    folderPanelCollapsed: false,
    
    // Modal states
    isSearchOpen: false,
    isSettingsOpen: false,
    isExportOpen: false,
    isImportOpen: false,
    isNewWorkspaceOpen: false,
    isNewItemTypeOpen: false,
    isNewFolderOpen: false,
    isNewItemOpen: false,
    
    // Edit states
    editingFolderId: null,
    editingItemId: null,
    
    // Search
    searchQuery: '',
    
    // Actions
    setViewType: (type: ViewType) => {
      set({ viewType: type });
    },
    
    toggleSidebar: () => {
      set(state => {
        state.sidebarCollapsed = !state.sidebarCollapsed;
      });
    },
    
    toggleFolderPanel: () => {
      set(state => {
        state.folderPanelCollapsed = !state.folderPanelCollapsed;
      });
    },
    
    // Modal actions
    openSearch: () => set({ isSearchOpen: true }),
    closeSearch: () => set({ isSearchOpen: false, searchQuery: '' }),
    openSettings: () => set({ isSettingsOpen: true }),
    closeSettings: () => set({ isSettingsOpen: false }),
    openExport: () => set({ isExportOpen: true }),
    closeExport: () => set({ isExportOpen: false }),
    openImport: () => set({ isImportOpen: true }),
    closeImport: () => set({ isImportOpen: false }),
    openNewWorkspace: () => set({ isNewWorkspaceOpen: true }),
    closeNewWorkspace: () => set({ isNewWorkspaceOpen: false }),
    openNewItemType: () => set({ isNewItemTypeOpen: true }),
    closeNewItemType: () => set({ isNewItemTypeOpen: false }),
    openNewFolder: () => set({ isNewFolderOpen: true }),
    closeNewFolder: () => set({ isNewFolderOpen: false }),
    openNewItem: () => set({ isNewItemOpen: true }),
    closeNewItem: () => set({ isNewItemOpen: false }),
    
    // Edit actions
    setEditingFolder: (id: string | null) => {
      set({ editingFolderId: id });
    },
    
    setEditingItem: (id: string | null) => {
      set({ editingItemId: id });
    },
    
    // Search actions
    setSearchQuery: (query: string) => {
      set({ searchQuery: query });
    },
  }))
);
