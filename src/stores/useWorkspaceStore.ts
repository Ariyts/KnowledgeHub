'use client';

import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { Workspace } from '@/types/knowledge-hub';
import { db, initializeDatabase } from '@/services/db/database';
import { nanoid } from 'nanoid';

interface WorkspaceState {
  workspaces: Workspace[];
  activeWorkspaceId: string | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  loadWorkspaces: () => Promise<void>;
  createWorkspace: (name: string) => Promise<Workspace>;
  updateWorkspace: (id: string, name: string) => Promise<void>;
  deleteWorkspace: (id: string) => Promise<void>;
  setActiveWorkspace: (id: string) => void;
}

export const useWorkspaceStore = create<WorkspaceState>()(
  immer((set, get) => ({
    workspaces: [],
    activeWorkspaceId: null,
    isLoading: true,
    error: null,
    
    loadWorkspaces: async () => {
      try {
        set({ isLoading: true, error: null });
        await initializeDatabase();
        const workspaces = await db.workspaces.toArray();
        const activeId = workspaces.length > 0 ? workspaces[0].id : null;
        set({ 
          workspaces, 
          activeWorkspaceId: activeId,
          isLoading: false 
        });
      } catch (error) {
        set({ error: (error as Error).message, isLoading: false });
      }
    },
    
    createWorkspace: async (name: string) => {
      const now = new Date().toISOString();
      const workspace: Workspace = {
        id: nanoid(),
        name,
        createdAt: now,
        updatedAt: now,
      };
      
      await db.workspaces.add(workspace);
      set(state => {
        state.workspaces.push(workspace);
      });
      
      return workspace;
    },
    
    updateWorkspace: async (id: string, name: string) => {
      const now = new Date().toISOString();
      await db.workspaces.update(id, { name, updatedAt: now });
      set(state => {
        const index = state.workspaces.findIndex(w => w.id === id);
        if (index !== -1) {
          state.workspaces[index].name = name;
          state.workspaces[index].updatedAt = now;
        }
      });
    },
    
    deleteWorkspace: async (id: string) => {
      // Delete workspace and all related data
      await db.transaction('rw', [db.workspaces, db.itemTypes, db.folders, db.notes, db.prompts, db.resources, db.commands], async () => {
        // Get all item types for this workspace
        const itemTypes = await db.itemTypes.where('workspaceId').equals(id).toArray();
        const itemTypeIds = itemTypes.map(it => it.id);
        
        // Get all folders for these item types
        const folders = await db.folders.where('itemTypeId').anyOf(itemTypeIds).toArray();
        const folderIds = folders.map(f => f.id);
        
        // Delete all content
        await Promise.all([
          db.notes.where('folderId').anyOf(folderIds).delete(),
          db.prompts.where('folderId').anyOf(folderIds).delete(),
          db.resources.where('folderId').anyOf(folderIds).delete(),
          db.commands.where('folderId').anyOf(folderIds).delete(),
        ]);
        
        // Delete folders, item types, and workspace
        await db.folders.where('itemTypeId').anyOf(itemTypeIds).delete();
        await db.itemTypes.where('workspaceId').equals(id).delete();
        await db.workspaces.delete(id);
      });
      
      set(state => {
        state.workspaces = state.workspaces.filter(w => w.id !== id);
        if (state.activeWorkspaceId === id) {
          state.activeWorkspaceId = state.workspaces.length > 0 ? state.workspaces[0].id : null;
        }
      });
    },
    
    setActiveWorkspace: (id: string) => {
      set({ activeWorkspaceId: id });
    },
  }))
);
