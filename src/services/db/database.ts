'use client';

import Dexie, { type Table } from 'dexie';
import type { Workspace, ItemType, Folder, Note, Prompt, Resource, Command, AppConfig } from '@/types/knowledge-hub';
import { DEFAULT_COLORS, DEFAULT_ICONS, DEFAULT_TYPE_NAMES } from '@/types/knowledge-hub';
import { nanoid } from 'nanoid';

export class KnowledgeHubDB extends Dexie {
  workspaces!: Table<Workspace>;
  itemTypes!: Table<ItemType>;
  folders!: Table<Folder>;
  notes!: Table<Note>;
  prompts!: Table<Prompt>;
  resources!: Table<Resource>;
  commands!: Table<Command>;
  config!: Table<{ id: string; data: AppConfig }>;

  constructor() {
    super('KnowledgeHubDB');
    
    this.version(1).stores({
      workspaces: 'id, name, createdAt, updatedAt',
      itemTypes: 'id, name, type, workspaceId, createdAt',
      folders: 'id, name, itemTypeId, parentId, createdAt',
      notes: 'id, title, folderId, createdAt',
      prompts: 'id, title, folderId, createdAt',
      resources: 'id, title, folderId, createdAt',
      commands: 'id, title, folderId, createdAt',
      config: 'id',
    });
  }
}

export const db = new KnowledgeHubDB();

// Initialize default data
export async function initializeDatabase() {
  const workspaceCount = await db.workspaces.count();
  
  if (workspaceCount === 0) {
    const now = new Date().toISOString();
    const workspaceId = nanoid();
    
    // Create default workspace
    await db.workspaces.add({
      id: workspaceId,
      name: 'Default',
      createdAt: now,
      updatedAt: now,
    });
    
    // Create default item types
    const types: ItemType['type'][] = ['folder', 'card', 'link', 'command'];
    
    for (const type of types) {
      await db.itemTypes.add({
        id: nanoid(),
        name: DEFAULT_TYPE_NAMES[type],
        type,
        icon: DEFAULT_ICONS[type],
        color: DEFAULT_COLORS[type],
        workspaceId,
        createdAt: now,
        updatedAt: now,
      });
    }
    
    // Create default config
    await db.config.add({
      id: 'app-config',
      data: {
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
      },
    });
  }
}

// Helper functions
export async function getWorkspace(id: string): Promise<Workspace | undefined> {
  return db.workspaces.get(id);
}

export async function getAllWorkspaces(): Promise<Workspace[]> {
  return db.workspaces.toArray();
}

export async function getItemTypesByWorkspace(workspaceId: string): Promise<ItemType[]> {
  return db.itemTypes.where('workspaceId').equals(workspaceId).toArray();
}

export async function getFoldersByItemType(itemTypeId: string): Promise<Folder[]> {
  return db.folders.where('itemTypeId').equals(itemTypeId).toArray();
}

export async function getFoldersByParent(parentId: string | null): Promise<Folder[]> {
  if (parentId === null) {
    return db.folders.filter(f => f.parentId === null).toArray();
  }
  return db.folders.where('parentId').equals(parentId).toArray();
}

export async function getContentByFolder<T extends Note | Prompt | Resource | Command>(
  table: Table<T>,
  folderId: string
): Promise<T[]> {
  return table.where('folderId').equals(folderId).toArray();
}

export async function getConfig(): Promise<AppConfig | undefined> {
  const config = await db.config.get('app-config');
  return config?.data;
}

export async function updateConfig(data: Partial<AppConfig>): Promise<void> {
  const current = await getConfig();
  if (current) {
    await db.config.put({
      id: 'app-config',
      data: { ...current, ...data },
    });
  }
}

export default db;
