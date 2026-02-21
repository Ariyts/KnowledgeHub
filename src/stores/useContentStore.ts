'use client';

import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { Note, Prompt, Resource, Command, ContentItem } from '@/types/knowledge-hub';
import { db } from '@/services/db/database';
import { nanoid } from 'nanoid';
import { useItemsStore } from './useItemsStore';

interface ContentState {
  // Content by type
  notes: Note[];
  prompts: Prompt[];
  resources: Resource[];
  commands: Command[];
  
  // UI State
  selectedItemId: string | null;
  isEditing: boolean;
  isLoading: boolean;
  error: string | null;
  
  // Pending changes count
  pendingChanges: number;
  
  // Actions
  loadContent: (folderId: string, itemType: 'folder' | 'card' | 'link' | 'command') => Promise<void>;
  
  // Note actions
  createNote: (folderId: string, title: string, content?: string) => Promise<Note>;
  updateNote: (id: string, updates: Partial<Note>) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  
  // Prompt actions
  createPrompt: (folderId: string, title: string, content?: string) => Promise<Prompt>;
  updatePrompt: (id: string, updates: Partial<Prompt>) => Promise<void>;
  deletePrompt: (id: string) => Promise<void>;
  
  // Resource actions
  createResource: (folderId: string, title: string, url: string) => Promise<Resource>;
  updateResource: (id: string, updates: Partial<Resource>) => Promise<void>;
  deleteResource: (id: string) => Promise<void>;
  
  // Command actions
  createCommand: (folderId: string, title: string, command: string) => Promise<Command>;
  updateCommand: (id: string, updates: Partial<Command>) => Promise<void>;
  deleteCommand: (id: string) => Promise<void>;
  
  // Generic actions
  setSelectedItem: (id: string | null) => void;
  setIsEditing: (value: boolean) => void;
  incrementPendingChanges: () => void;
  resetPendingChanges: () => void;
  
  // Getters
  getSelectedItem: () => ContentItem | null;
  getContentByFolder: (folderId: string) => ContentItem[];
}

export const useContentStore = create<ContentState>()(
  immer((set, get) => ({
    notes: [],
    prompts: [],
    resources: [],
    commands: [],
    selectedItemId: null,
    isEditing: false,
    isLoading: false,
    error: null,
    pendingChanges: 0,
    
    loadContent: async (folderId: string, itemType: 'folder' | 'card' | 'link' | 'command') => {
      try {
        set({ isLoading: true, error: null });
        
        switch (itemType) {
          case 'folder':
            const notes = await db.notes.where('folderId').equals(folderId).toArray();
            set({ notes, isLoading: false });
            break;
          case 'card':
            const prompts = await db.prompts.where('folderId').equals(folderId).toArray();
            set({ prompts, isLoading: false });
            break;
          case 'link':
            const resources = await db.resources.where('folderId').equals(folderId).toArray();
            set({ resources, isLoading: false });
            break;
          case 'command':
            const commands = await db.commands.where('folderId').equals(folderId).toArray();
            set({ commands, isLoading: false });
            break;
        }
      } catch (error) {
        set({ error: (error as Error).message, isLoading: false });
      }
    },
    
    // Note actions
    createNote: async (folderId: string, title: string, content = '') => {
      const now = new Date().toISOString();
      const note: Note = {
        id: nanoid(),
        title,
        content,
        tags: [],
        folderId,
        createdAt: now,
        updatedAt: now,
      };
      
      await db.notes.add(note);
      set(state => {
        state.notes.push(note);
        state.pendingChanges++;
      });
      
      return note;
    },
    
    updateNote: async (id: string, updates: Partial<Note>) => {
      const now = new Date().toISOString();
      await db.notes.update(id, { ...updates, updatedAt: now });
      set(state => {
        const index = state.notes.findIndex(n => n.id === id);
        if (index !== -1) {
          state.notes[index] = { ...state.notes[index], ...updates, updatedAt: now };
        }
        state.pendingChanges++;
      });
    },
    
    deleteNote: async (id: string) => {
      await db.notes.delete(id);
      set(state => {
        state.notes = state.notes.filter(n => n.id !== id);
        if (state.selectedItemId === id) {
          state.selectedItemId = null;
        }
        state.pendingChanges++;
      });
    },
    
    // Prompt actions
    createPrompt: async (folderId: string, title: string, content = '') => {
      const now = new Date().toISOString();
      const prompt: Prompt = {
        id: nanoid(),
        title,
        content,
        tags: [],
        folderId,
        createdAt: now,
        updatedAt: now,
      };
      
      await db.prompts.add(prompt);
      set(state => {
        state.prompts.push(prompt);
        state.pendingChanges++;
      });
      
      return prompt;
    },
    
    updatePrompt: async (id: string, updates: Partial<Prompt>) => {
      const now = new Date().toISOString();
      await db.prompts.update(id, { ...updates, updatedAt: now });
      set(state => {
        const index = state.prompts.findIndex(p => p.id === id);
        if (index !== -1) {
          state.prompts[index] = { ...state.prompts[index], ...updates, updatedAt: now };
        }
        state.pendingChanges++;
      });
    },
    
    deletePrompt: async (id: string) => {
      await db.prompts.delete(id);
      set(state => {
        state.prompts = state.prompts.filter(p => p.id !== id);
        if (state.selectedItemId === id) {
          state.selectedItemId = null;
        }
        state.pendingChanges++;
      });
    },
    
    // Resource actions
    createResource: async (folderId: string, title: string, url: string) => {
      const now = new Date().toISOString();
      const resource: Resource = {
        id: nanoid(),
        title,
        url,
        tags: [],
        folderId,
        createdAt: now,
        updatedAt: now,
      };
      
      await db.resources.add(resource);
      set(state => {
        state.resources.push(resource);
        state.pendingChanges++;
      });
      
      return resource;
    },
    
    updateResource: async (id: string, updates: Partial<Resource>) => {
      const now = new Date().toISOString();
      await db.resources.update(id, { ...updates, updatedAt: now });
      set(state => {
        const index = state.resources.findIndex(r => r.id === id);
        if (index !== -1) {
          state.resources[index] = { ...state.resources[index], ...updates, updatedAt: now };
        }
        state.pendingChanges++;
      });
    },
    
    deleteResource: async (id: string) => {
      await db.resources.delete(id);
      set(state => {
        state.resources = state.resources.filter(r => r.id !== id);
        if (state.selectedItemId === id) {
          state.selectedItemId = null;
        }
        state.pendingChanges++;
      });
    },
    
    // Command actions
    createCommand: async (folderId: string, title: string, command: string) => {
      const now = new Date().toISOString();
      const cmd: Command = {
        id: nanoid(),
        title,
        command,
        tags: [],
        folderId,
        createdAt: now,
        updatedAt: now,
      };
      
      await db.commands.add(cmd);
      set(state => {
        state.commands.push(cmd);
        state.pendingChanges++;
      });
      
      return cmd;
    },
    
    updateCommand: async (id: string, updates: Partial<Command>) => {
      const now = new Date().toISOString();
      await db.commands.update(id, { ...updates, updatedAt: now });
      set(state => {
        const index = state.commands.findIndex(c => c.id === id);
        if (index !== -1) {
          state.commands[index] = { ...state.commands[index], ...updates, updatedAt: now };
        }
        state.pendingChanges++;
      });
    },
    
    deleteCommand: async (id: string) => {
      await db.commands.delete(id);
      set(state => {
        state.commands = state.commands.filter(c => c.id !== id);
        if (state.selectedItemId === id) {
          state.selectedItemId = null;
        }
        state.pendingChanges++;
      });
    },
    
    // Generic actions
    setSelectedItem: (id: string | null) => {
      set({ selectedItemId: id });
    },
    
    setIsEditing: (value: boolean) => {
      set({ isEditing: value });
    },
    
    incrementPendingChanges: () => {
      set(state => {
        state.pendingChanges++;
      });
    },
    
    resetPendingChanges: () => {
      set({ pendingChanges: 0 });
    },
    
    getSelectedItem: () => {
      const state = get();
      const id = state.selectedItemId;
      if (!id) return null;
      
      // Search in all content arrays
      return (
        state.notes.find(n => n.id === id) ||
        state.prompts.find(p => p.id === id) ||
        state.resources.find(r => r.id === id) ||
        state.commands.find(c => c.id === id) ||
        null
      );
    },
    
    getContentByFolder: (folderId: string) => {
      const state = get();
      const selectedItemType = useItemsStore.getState().selectedItemTypeId;
      const itemType = useItemsStore.getState().getItemType(selectedItemType || '');
      
      if (!itemType) return [];
      
      switch (itemType.type) {
        case 'folder':
          return state.notes.filter(n => n.folderId === folderId);
        case 'card':
          return state.prompts.filter(p => p.folderId === folderId);
        case 'link':
          return state.resources.filter(r => r.folderId === folderId);
        case 'command':
          return state.commands.filter(c => c.folderId === folderId);
        default:
          return [];
      }
    },
  }))
);
