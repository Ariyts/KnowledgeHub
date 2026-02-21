'use client';

import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { ItemType } from '@/types/knowledge-hub';
import { db } from '@/services/db/database';
import { nanoid } from 'nanoid';
import { DEFAULT_COLORS, DEFAULT_ICONS } from '@/types/knowledge-hub';

interface ItemsState {
  itemTypes: ItemType[];
  selectedItemTypeId: string | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  loadItemTypes: (workspaceId: string) => Promise<void>;
  createItemType: (workspaceId: string, name: string, type: ItemType['type']) => Promise<ItemType>;
  updateItemType: (id: string, updates: Partial<ItemType>) => Promise<void>;
  deleteItemType: (id: string) => Promise<void>;
  setSelectedItemType: (id: string | null) => void;
  getItemType: (id: string) => ItemType | undefined;
}

export const useItemsStore = create<ItemsState>()(
  immer((set, get) => ({
    itemTypes: [],
    selectedItemTypeId: null,
    isLoading: false,
    error: null,
    
    loadItemTypes: async (workspaceId: string) => {
      try {
        set({ isLoading: true, error: null });
        const itemTypes = await db.itemTypes.where('workspaceId').equals(workspaceId).toArray();
        set({ 
          itemTypes, 
          selectedItemTypeId: itemTypes.length > 0 ? itemTypes[0].id : null,
          isLoading: false 
        });
      } catch (error) {
        set({ error: (error as Error).message, isLoading: false });
      }
    },
    
    createItemType: async (workspaceId: string, name: string, type: ItemType['type']) => {
      const now = new Date().toISOString();
      const itemType: ItemType = {
        id: nanoid(),
        name,
        type,
        icon: DEFAULT_ICONS[type],
        color: DEFAULT_COLORS[type],
        workspaceId,
        createdAt: now,
        updatedAt: now,
      };
      
      await db.itemTypes.add(itemType);
      set(state => {
        state.itemTypes.push(itemType);
      });
      
      return itemType;
    },
    
    updateItemType: async (id: string, updates: Partial<ItemType>) => {
      const now = new Date().toISOString();
      await db.itemTypes.update(id, { ...updates, updatedAt: now });
      set(state => {
        const index = state.itemTypes.findIndex(it => it.id === id);
        if (index !== -1) {
          state.itemTypes[index] = { ...state.itemTypes[index], ...updates, updatedAt: now };
        }
      });
    },
    
    deleteItemType: async (id: string) => {
      // Delete item type and all related data
      await db.transaction('rw', [db.itemTypes, db.folders, db.notes, db.prompts, db.resources, db.commands], async () => {
        const folders = await db.folders.where('itemTypeId').equals(id).toArray();
        const folderIds = folders.map(f => f.id);
        
        await Promise.all([
          db.notes.where('folderId').anyOf(folderIds).delete(),
          db.prompts.where('folderId').anyOf(folderIds).delete(),
          db.resources.where('folderId').anyOf(folderIds).delete(),
          db.commands.where('folderId').anyOf(folderIds).delete(),
        ]);
        
        await db.folders.where('itemTypeId').equals(id).delete();
        await db.itemTypes.delete(id);
      });
      
      set(state => {
        state.itemTypes = state.itemTypes.filter(it => it.id !== id);
        if (state.selectedItemTypeId === id) {
          state.selectedItemTypeId = state.itemTypes.length > 0 ? state.itemTypes[0].id : null;
        }
      });
    },
    
    setSelectedItemType: (id: string | null) => {
      set({ selectedItemTypeId: id });
    },
    
    getItemType: (id: string) => {
      return get().itemTypes.find(it => it.id === id);
    },
  }))
);
