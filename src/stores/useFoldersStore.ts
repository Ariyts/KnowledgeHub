'use client';

import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { Folder } from '@/types/knowledge-hub';
import { db } from '@/services/db/database';
import { nanoid } from 'nanoid';

interface FoldersState {
  folders: Folder[];
  selectedFolderId: string | null;
  expandedFolders: Set<string>;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  loadFolders: (itemTypeId: string) => Promise<void>;
  createFolder: (name: string, itemTypeId: string, parentId: string | null) => Promise<Folder>;
  updateFolder: (id: string, name: string) => Promise<void>;
  deleteFolder: (id: string) => Promise<void>;
  setSelectedFolder: (id: string | null) => void;
  toggleFolder: (id: string) => void;
  expandFolder: (id: string) => void;
  collapseFolder: (id: string) => void;
  
  // Helpers
  getRootFolders: () => Folder[];
  getChildFolders: (parentId: string) => Folder[];
  getFolder: (id: string) => Folder | undefined;
}

export const useFoldersStore = create<FoldersState>()(
  immer((set, get) => ({
    folders: [],
    selectedFolderId: null,
    expandedFolders: new Set<string>(),
    isLoading: false,
    error: null,
    
    loadFolders: async (itemTypeId: string) => {
      try {
        set({ isLoading: true, error: null });
        const folders = await db.folders.where('itemTypeId').equals(itemTypeId).toArray();
        set({ 
          folders, 
          isLoading: false 
        });
      } catch (error) {
        set({ error: (error as Error).message, isLoading: false });
      }
    },
    
    createFolder: async (name: string, itemTypeId: string, parentId: string | null) => {
      const now = new Date().toISOString();
      const folder: Folder = {
        id: nanoid(),
        name,
        itemTypeId,
        parentId,
        createdAt: now,
        updatedAt: now,
      };
      
      await db.folders.add(folder);
      set(state => {
        state.folders.push(folder);
        if (parentId) {
          state.expandedFolders.add(parentId);
        }
      });
      
      return folder;
    },
    
    updateFolder: async (id: string, name: string) => {
      const now = new Date().toISOString();
      await db.folders.update(id, { name, updatedAt: now });
      set(state => {
        const index = state.folders.findIndex(f => f.id === id);
        if (index !== -1) {
          state.folders[index].name = name;
          state.folders[index].updatedAt = now;
        }
      });
    },
    
    deleteFolder: async (id: string) => {
      // Delete folder and all children recursively
      await db.transaction('rw', [db.folders, db.notes, db.prompts, db.resources, db.commands], async () => {
        const deleteRecursive = async (folderId: string) => {
          // Get child folders
          const children = await db.folders.where('parentId').equals(folderId).toArray();
          
          // Recursively delete children
          for (const child of children) {
            await deleteRecursive(child.id);
          }
          
          // Delete content in this folder
          await Promise.all([
            db.notes.where('folderId').equals(folderId).delete(),
            db.prompts.where('folderId').equals(folderId).delete(),
            db.resources.where('folderId').equals(folderId).delete(),
            db.commands.where('folderId').equals(folderId).delete(),
          ]);
          
          // Delete the folder itself
          await db.folders.delete(folderId);
        };
        
        await deleteRecursive(id);
      });
      
      set(state => {
        // Remove folder and all descendants from state
        const idsToRemove = new Set<string>();
        const collectIds = (folderId: string) => {
          idsToRemove.add(folderId);
          state.folders
            .filter(f => f.parentId === folderId)
            .forEach(f => collectIds(f.id));
        };
        collectIds(id);
        
        state.folders = state.folders.filter(f => !idsToRemove.has(f.id));
        
        if (state.selectedFolderId && idsToRemove.has(state.selectedFolderId)) {
          state.selectedFolderId = null;
        }
        
        idsToRemove.forEach(fid => state.expandedFolders.delete(fid));
      });
    },
    
    setSelectedFolder: (id: string | null) => {
      set({ selectedFolderId: id });
    },
    
    toggleFolder: (id: string) => {
      set(state => {
        if (state.expandedFolders.has(id)) {
          state.expandedFolders.delete(id);
        } else {
          state.expandedFolders.add(id);
        }
      });
    },
    
    expandFolder: (id: string) => {
      set(state => {
        state.expandedFolders.add(id);
      });
    },
    
    collapseFolder: (id: string) => {
      set(state => {
        state.expandedFolders.delete(id);
      });
    },
    
    getRootFolders: () => {
      return get().folders.filter(f => f.parentId === null);
    },
    
    getChildFolders: (parentId: string) => {
      return get().folders.filter(f => f.parentId === parentId);
    },
    
    getFolder: (id: string) => {
      return get().folders.find(f => f.id === id);
    },
  }))
);
