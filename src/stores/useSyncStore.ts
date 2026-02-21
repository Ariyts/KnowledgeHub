'use client';

import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { SyncStatus } from '@/types/knowledge-hub';
import { db } from '@/services/db/database';
import { useConfigStore } from './useConfigStore';

interface SyncState {
  status: SyncStatus;
  pendingChanges: number;
  lastSyncAt: string | null;
  error: string | null;
  isModalOpen: boolean;
  
  // Actions
  openSyncModal: () => void;
  closeSyncModal: () => void;
  sync: (token: string) => Promise<void>;
  setPendingChanges: (count: number) => void;
  resetError: () => void;
}

export const useSyncStore = create<SyncState>()(
  immer((set, get) => ({
    status: 'synced',
    pendingChanges: 0,
    lastSyncAt: null,
    error: null,
    isModalOpen: false,
    
    openSyncModal: () => {
      set({ isModalOpen: true });
    },
    
    closeSyncModal: () => {
      set({ isModalOpen: false, error: null });
    },
    
    sync: async (token: string) => {
      const config = useConfigStore.getState().config;
      
      if (!config?.sync.repository) {
        set({ error: 'Repository not configured', status: 'error' });
        return;
      }
      
      set({ status: 'syncing', error: null });
      
      try {
        // Export all data
        const workspaces = await db.workspaces.toArray();
        const itemTypes = await db.itemTypes.toArray();
        const folders = await db.folders.toArray();
        const notes = await db.notes.toArray();
        const prompts = await db.prompts.toArray();
        const resources = await db.resources.toArray();
        const commands = await db.commands.toArray();
        const appConfig = await db.config.get('app-config');
        
        const data = {
          workspaces,
          itemTypes,
          folders,
          notes,
          prompts,
          resources,
          commands,
          config: appConfig?.data,
        };
        
        // Create GitHub API request
        const [owner, repo] = config.sync.repository.split('/');
        const branch = config.sync.branch;
        const basePath = config.sync.basePath;
        
        // Prepare files for commit
        const files: { path: string; content: string }[] = [];
        
        // Add config
        files.push({
          path: `${basePath}config.json`,
          content: JSON.stringify(data.config, null, 2),
        });
        
        // Add workspaces and their data
        for (const workspace of workspaces) {
          const workspacePath = `${basePath}${workspace.id}/`;
          
          // Add workspace metadata
          files.push({
            path: `${workspacePath}_workspace.json`,
            content: JSON.stringify(workspace, null, 2),
          });
          
          // Add item types for this workspace
          const workspaceItemTypes = itemTypes.filter(it => it.workspaceId === workspace.id);
          for (const itemType of workspaceItemTypes) {
            const itemTypeFolders = folders.filter(f => f.itemTypeId === itemType.id);
            
            // Add item type metadata
            files.push({
              path: `${workspacePath}${itemType.type}s/_meta.json`,
              content: JSON.stringify(itemType, null, 2),
            });
            
            // Add folders and their content
            for (const folder of itemTypeFolders) {
              const folderPath = `${workspacePath}${itemType.type}s/${folder.id}/`;
              
              // Add folder metadata
              files.push({
                path: `${folderPath}_meta.json`,
                content: JSON.stringify(folder, null, 2),
              });
              
              // Add content based on type
              switch (itemType.type) {
                case 'folder':
                  for (const note of notes.filter(n => n.folderId === folder.id)) {
                    files.push({
                      path: `${folderPath}${note.id}.md`,
                      content: createMarkdownFile(note, 'note'),
                    });
                  }
                  break;
                case 'card':
                  for (const prompt of prompts.filter(p => p.folderId === folder.id)) {
                    files.push({
                      path: `${folderPath}${prompt.id}.md`,
                      content: createMarkdownFile(prompt, 'prompt'),
                    });
                  }
                  break;
                case 'link':
                  for (const resource of resources.filter(r => r.folderId === folder.id)) {
                    files.push({
                      path: `${folderPath}${resource.id}.md`,
                      content: createMarkdownFile(resource, 'resource'),
                    });
                  }
                  break;
                case 'command':
                  for (const cmd of commands.filter(c => c.folderId === folder.id)) {
                    files.push({
                      path: `${folderPath}${cmd.id}.md`,
                      content: createMarkdownFile(cmd, 'command'),
                    });
                  }
                  break;
              }
            }
          }
        }
        
        // Commit to GitHub
        await commitToGitHub(owner, repo, branch, token, files);
        
        set({ 
          status: 'synced', 
          pendingChanges: 0, 
          lastSyncAt: new Date().toISOString(),
          isModalOpen: false 
        });
      } catch (error) {
        set({ 
          status: 'error', 
          error: (error as Error).message 
        });
      }
    },
    
    setPendingChanges: (count: number) => {
      set({ pendingChanges: count, status: count > 0 ? 'pending' : 'synced' });
    },
    
    resetError: () => {
      set({ error: null });
    },
  }))
);

// Helper functions
function createMarkdownFile(item: any, type: string): string {
  const frontmatter = {
    id: item.id,
    type,
    title: item.title,
    tags: item.tags || [],
    created: item.createdAt,
    updated: item.updatedAt,
    ...(type === 'prompt' && { description: item.description }),
    ...(type === 'resource' && { url: item.url, favicon: item.favicon, description: item.description }),
    ...(type === 'command' && { command: item.command, description: item.description }),
  };
  
  const frontmatterStr = Object.entries(frontmatter)
    .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
    .join('\n');
  
  return `---\n${frontmatterStr}\n---\n\n${item.content || item.command || ''}`;
}

async function commitToGitHub(
  owner: string,
  repo: string,
  branch: string,
  token: string,
  files: { path: string; content: string }[]
): Promise<void> {
  // Get the latest commit SHA
  const refResponse = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/git/ref/heads/${branch}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github.v3+json',
      },
    }
  );
  
  if (!refResponse.ok) {
    throw new Error(`Failed to get branch reference: ${refResponse.statusText}`);
  }
  
  const refData = await refResponse.json();
  const latestCommitSha = refData.object.sha;
  
  // Get the tree SHA
  const commitResponse = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/git/commits/${latestCommitSha}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github.v3+json',
      },
    }
  );
  
  if (!commitResponse.ok) {
    throw new Error(`Failed to get commit: ${commitResponse.statusText}`);
  }
  
  const commitData = await commitResponse.json();
  const baseTreeSha = commitData.tree.sha;
  
  // Create blobs for each file
  const blobs = await Promise.all(
    files.map(async (file) => {
      const blobResponse = await fetch(
        `https://api.github.com/repos/${owner}/${repo}/git/blobs`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/vnd.github.v3+json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            content: file.content,
            encoding: 'utf-8',
          }),
        }
      );
      
      if (!blobResponse.ok) {
        throw new Error(`Failed to create blob: ${blobResponse.statusText}`);
      }
      
      const blobData = await blobResponse.json();
      return {
        path: file.path,
        mode: '100644',
        type: 'blob',
        sha: blobData.sha,
      };
    })
  );
  
  // Create a new tree
  const treeResponse = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/git/trees`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github.v3+json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        base_tree: baseTreeSha,
        tree: blobs,
      }),
    }
  );
  
  if (!treeResponse.ok) {
    throw new Error(`Failed to create tree: ${treeResponse.statusText}`);
  }
  
  const treeData = await treeResponse.json();
  
  // Create a new commit
  const newCommitResponse = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/git/commits`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github.v3+json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: `Update: ${files.length} files changed`,
        tree: treeData.sha,
        parents: [latestCommitSha],
      }),
    }
  );
  
  if (!newCommitResponse.ok) {
    throw new Error(`Failed to create commit: ${newCommitResponse.statusText}`);
  }
  
  const newCommitData = await newCommitResponse.json();
  
  // Update the branch reference
  const updateRefResponse = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/git/refs/heads/${branch}`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github.v3+json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sha: newCommitData.sha,
      }),
    }
  );
  
  if (!updateRefResponse.ok) {
    throw new Error(`Failed to update branch: ${updateRefResponse.statusText}`);
  }
}
