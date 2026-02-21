import Fuse from 'fuse.js';
import type { 
  Note, 
  Prompt, 
  Resource, 
  CommandItem, 
  SearchResult,
  Folder,
  ItemType 
} from '@/types/knowledge-hub';
import { noteDb, promptDb, resourceDb, commandDb, folderDb, itemTypeDb } from '@/services/db/database';

interface SearchableItem {
  id: string;
  type: 'note' | 'prompt' | 'resource' | 'command';
  title: string;
  content: string;
  description?: string;
  url?: string;
  command?: string;
  tags: string[];
  folderId: string;
}

class SearchService {
  private fuse: Fuse<SearchableItem> | null = null;

  async buildIndex(): Promise<void> {
    const [notes, prompts, resources, commands] = await Promise.all([
      noteDb.search(''),
      promptDb.search(''),
      resourceDb.search(''),
      commandDb.search(''),
    ]);

    const searchableItems: SearchableItem[] = [
      ...notes.map((n) => ({
        id: n.id,
        type: 'note' as const,
        title: n.title,
        content: n.content,
        tags: n.tags,
        folderId: n.folderId,
      })),
      ...prompts.map((p) => ({
        id: p.id,
        type: 'prompt' as const,
        title: p.title,
        content: p.content,
        description: p.description,
        tags: p.tags,
        folderId: p.folderId,
      })),
      ...resources.map((r) => ({
        id: r.id,
        type: 'resource' as const,
        title: r.title,
        content: r.description || '',
        url: r.url,
        tags: r.tags,
        folderId: r.folderId,
      })),
      ...commands.map((c) => ({
        id: c.id,
        type: 'command' as const,
        title: c.title,
        content: c.description || '',
        command: c.command,
        tags: c.tags,
        folderId: c.folderId,
      })),
    ];

    this.fuse = new Fuse(searchableItems, {
      keys: [
        { name: 'title', weight: 0.4 },
        { name: 'content', weight: 0.3 },
        { name: 'tags', weight: 0.2 },
        { name: 'description', weight: 0.1 },
      ],
      threshold: 0.4,
      includeScore: true,
    });
  }

  async search(query: string): Promise<SearchResult[]> {
    if (!this.fuse) {
      await this.buildIndex();
    }

    if (!query.trim()) {
      return [];
    }

    const results = this.fuse!.search(query, { limit: 20 });
    
    // Get folder and item type info for each result
    const searchResults: SearchResult[] = [];
    
    for (const result of results) {
      const folder = await folderDb.getById(result.item.folderId);
      if (folder) {
        const itemType = await itemTypeDb.getById(folder.itemTypeId);
        searchResults.push({
          id: result.item.id,
          type: result.item.type,
          title: result.item.title,
          content: result.item.content.substring(0, 200),
          folderId: result.item.folderId,
          folderName: folder.name,
          itemTypeName: itemType?.name || '',
        });
      }
    }

    return searchResults;
  }

  clearIndex(): void {
    this.fuse = null;
  }
}

export const searchService = new SearchService();
