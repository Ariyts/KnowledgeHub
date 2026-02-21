'use client';

// Workspace
export interface Workspace {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

// Item Type (Layer 1 - Sidebar)
export interface ItemType {
  id: string;
  name: string;
  type: 'folder' | 'card' | 'link' | 'command';
  icon: string;
  color: string;
  workspaceId: string;
  createdAt: string;
  updatedAt: string;
}

// Folder (Layer 2)
export interface Folder {
  id: string;
  name: string;
  parentId: string | null;
  itemTypeId: string;
  createdAt: string;
  updatedAt: string;
}

// Content Items (Layer 3)
export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  folderId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Prompt {
  id: string;
  title: string;
  content: string;
  description?: string;
  tags: string[];
  folderId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Resource {
  id: string;
  title: string;
  url: string;
  description?: string;
  tags: string[];
  favicon?: string;
  folderId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Command {
  id: string;
  title: string;
  command: string;
  description?: string;
  tags: string[];
  folderId: string;
  createdAt: string;
  updatedAt: string;
}

export type ContentItem = Note | Prompt | Resource | Command;

// App Configuration
export interface AppConfig {
  theme: 'light' | 'dark' | 'system';
  colors: {
    primary: string;
    background: string;
    surface: string;
    text: string;
    border: string;
    folder: string;
    card: string;
    link: string;
    command: string;
  };
  sync: {
    repository: string;
    branch: string;
    basePath: string;
  };
  editor: {
    fontSize: number;
    lineHeight: number;
    tabSize: number;
  };
  hotkeys: {
    search: string;
    newItem: string;
    save: string;
    sync: string;
  };
}

// Sync Status
export type SyncStatus = 'synced' | 'pending' | 'syncing' | 'error';

export interface SyncState {
  status: SyncStatus;
  pendingChanges: number;
  lastSyncAt?: string;
  error?: string;
}

// View Types
export type ViewType = 'table' | 'grid' | 'list';

// Default colors
export const DEFAULT_COLORS = {
  folder: '#6b7280',
  card: '#3b82f6',
  link: '#10b981',
  command: '#f59e0b',
  primary: '#6366f1',
};

// Default icons
export const DEFAULT_ICONS: Record<ItemType['type'], string> = {
  folder: 'Folder',
  card: 'FileText',
  link: 'Link',
  command: 'Terminal',
};

// Default item type names
export const DEFAULT_TYPE_NAMES: Record<ItemType['type'], string> = {
  folder: 'Notes',
  card: 'Prompts',
  link: 'Resources',
  command: 'Commands',
};
