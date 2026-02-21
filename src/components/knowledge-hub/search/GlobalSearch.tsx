'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { Search, FileText, Folder, Link, Terminal, X } from 'lucide-react';
import { useUIStore, useItemsStore, useFoldersStore, useContentStore, useWorkspaceStore } from '@/stores';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import Fuse from 'fuse.js';

const TYPE_ICONS: Record<string, React.ElementType> = {
  folder: Folder,
  card: FileText,
  link: Link,
  command: Terminal,
};

export function GlobalSearch() {
  const { isSearchOpen, closeSearch, searchQuery, setSearchQuery } = useUIStore();
  const { itemTypes } = useItemsStore();
  const { folders, expandFolder } = useFoldersStore();
  const { notes, prompts, resources, commands } = useContentStore();
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Combine all searchable items
  const searchItems = useMemo(() => {
    const items: Array<{
      id: string;
      title: string;
      type: string;
      typeName: string;
      folderId: string;
      workspaceId: string;
      itemTypeId: string;
      preview?: string;
    }> = [];

    // Add notes
    notes.forEach((note) => {
      const folder = folders.find((f) => f.id === note.folderId);
      const itemType = itemTypes.find((it) => it.id === folder?.itemTypeId);
      items.push({
        id: note.id,
        title: note.title,
        type: 'folder',
        typeName: itemType?.name || 'Notes',
        folderId: note.folderId,
        workspaceId: itemType?.workspaceId || '',
        itemTypeId: itemType?.id || '',
        preview: note.content?.substring(0, 100),
      });
    });

    // Add prompts
    prompts.forEach((prompt) => {
      const folder = folders.find((f) => f.id === prompt.folderId);
      const itemType = itemTypes.find((it) => it.id === folder?.itemTypeId);
      items.push({
        id: prompt.id,
        title: prompt.title,
        type: 'card',
        typeName: itemType?.name || 'Prompts',
        folderId: prompt.folderId,
        workspaceId: itemType?.workspaceId || '',
        itemTypeId: itemType?.id || '',
        preview: prompt.content?.substring(0, 100),
      });
    });

    // Add resources
    resources.forEach((resource) => {
      const folder = folders.find((f) => f.id === resource.folderId);
      const itemType = itemTypes.find((it) => it.id === folder?.itemTypeId);
      items.push({
        id: resource.id,
        title: resource.title,
        type: 'link',
        typeName: itemType?.name || 'Resources',
        folderId: resource.folderId,
        workspaceId: itemType?.workspaceId || '',
        itemTypeId: itemType?.id || '',
        preview: resource.url,
      });
    });

    // Add commands
    commands.forEach((cmd) => {
      const folder = folders.find((f) => f.id === cmd.folderId);
      const itemType = itemTypes.find((it) => it.id === folder?.itemTypeId);
      items.push({
        id: cmd.id,
        title: cmd.title,
        type: 'command',
        typeName: itemType?.name || 'Commands',
        folderId: cmd.folderId,
        workspaceId: itemType?.workspaceId || '',
        itemTypeId: itemType?.id || '',
        preview: cmd.command,
      });
    });

    return items;
  }, [notes, prompts, resources, commands, folders, itemTypes]);

  // Fuse.js for fuzzy search
  const fuse = useMemo(() => {
    return new Fuse(searchItems, {
      keys: ['title', 'preview', 'typeName'],
      threshold: 0.4,
      includeScore: true,
    });
  }, [searchItems]);

  const results = useMemo(() => {
    if (!searchQuery.trim()) {
      return searchItems.slice(0, 10);
    }
    return fuse.search(searchQuery).slice(0, 10).map((r) => r.item);
  }, [searchQuery, fuse, searchItems]);

  const handleSelectItem = useCallback((item: typeof searchItems[0]) => {
    // Switch workspace if needed
    const { setActiveWorkspace } = useWorkspaceStore.getState();
    const { setSelectedItemType } = useItemsStore.getState();
    const { setSelectedFolder, expandFolder: expand } = useFoldersStore.getState();
    const { setSelectedItem } = useContentStore.getState();

    setActiveWorkspace(item.workspaceId);
    setSelectedItemType(item.itemTypeId);
    setSelectedFolder(item.folderId);
    setSelectedItem(item.id);

    // Expand parent folders
    const expandParentFolders = (folderId: string) => {
      const folder = folders.find((f) => f.id === folderId);
      if (folder) {
        expand(folderId);
        if (folder.parentId) {
          expandParentFolders(folder.parentId);
        }
      }
    };
    expandParentFolders(item.folderId);

    closeSearch();
    setSearchQuery('');
  }, [folders, closeSearch, setSearchQuery]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isSearchOpen) return;

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex((i) => Math.min(i + 1, results.length - 1));
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex((i) => Math.max(i - 1, 0));
          break;
        case 'Enter':
          e.preventDefault();
          if (results[selectedIndex]) {
            handleSelectItem(results[selectedIndex]);
          }
          break;
        case 'Escape':
          closeSearch();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen, results, selectedIndex, handleSelectItem, closeSearch]);

  // Global hotkey to open search
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isSearchOpen) {
          closeSearch();
        } else {
          useUIStore.getState().openSearch();
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isSearchOpen, closeSearch]);

  return (
    <Dialog open={isSearchOpen} onOpenChange={(open) => !open && closeSearch()}>
      <DialogContent className="sm:max-w-[550px] p-0 gap-0">
        {/* Search Input */}
        <div className="flex items-center border-b px-4">
          <Search className="h-4 w-4 text-muted-foreground mr-2 shrink-0" />
          <Input
            placeholder="Search everywhere..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSelectedIndex(0);
            }}
            className="border-0 focus-visible:ring-0 px-0 h-12"
            autoFocus
          />
          <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <ScrollArea className="max-h-[400px]">
          {results.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              {searchQuery ? 'No results found' : 'Start typing to search...'}
            </div>
          ) : (
            <div className="py-2">
              {results.map((item, index) => {
                const Icon = TYPE_ICONS[item.type] || FileText;
                const isSelected = index === selectedIndex;

                return (
                  <div
                    key={item.id}
                    className={cn(
                      'flex items-center gap-3 px-4 py-2 cursor-pointer',
                      isSelected && 'bg-muted'
                    )}
                    onClick={() => handleSelectItem(item)}
                    onMouseEnter={() => setSelectedIndex(index)}
                  >
                    <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center shrink-0">
                      <Icon className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{item.title}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {item.typeName} {item.preview && `• ${item.preview}`}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>

        {/* Footer */}
        <div className="border-t px-4 py-2 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <kbd className="rounded border bg-muted px-1.5 py-0.5">↑</kbd>
            <kbd className="rounded border bg-muted px-1.5 py-0.5">↓</kbd>
            <span>Navigate</span>
          </div>
          <div className="flex items-center gap-2">
            <kbd className="rounded border bg-muted px-1.5 py-0.5">Enter</kbd>
            <span>Select</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
