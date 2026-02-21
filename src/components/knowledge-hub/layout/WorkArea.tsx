'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Table, Grid, List, Copy, Edit2, Trash2, ExternalLink, MoreHorizontal } from 'lucide-react';
import { useFoldersStore, useItemsStore, useContentStore, useUIStore } from '@/stores';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import type { ViewType, Note, Prompt, Resource, Command } from '@/types/knowledge-hub';
import { toast } from 'sonner';

const VIEW_ICONS: Record<ViewType, React.ElementType> = {
  table: Table,
  grid: Grid,
  list: List,
};

export function WorkArea() {
  const { selectedItemTypeId, getItemType } = useItemsStore();
  const { selectedFolderId, getFolder } = useFoldersStore();
  const { viewType, setViewType, isNewItemOpen, openNewItem, closeNewItem } = useUIStore();
  const { 
    notes, prompts, resources, commands, 
    loadContent, createNote, createPrompt, createResource, createCommand,
    deleteNote, deletePrompt, deleteResource, deleteCommand,
    setSelectedItem, selectedItemId
  } = useContentStore();
  
  const [newItemTitle, setNewItemTitle] = useState('');
  const [newItemContent, setNewItemContent] = useState('');
  const [newItemUrl, setNewItemUrl] = useState('');
  const [newItemCommand, setNewItemCommand] = useState('');

  const selectedItemType = selectedItemTypeId ? getItemType(selectedItemTypeId) : null;
  const selectedFolder = selectedFolderId ? getFolder(selectedFolderId) : null;

  // Get content based on item type
  const content = selectedItemType?.type === 'folder' ? notes :
                  selectedItemType?.type === 'card' ? prompts :
                  selectedItemType?.type === 'link' ? resources :
                  selectedItemType?.type === 'command' ? commands : [];

  const filteredContent = selectedFolderId 
    ? content.filter(item => item.folderId === selectedFolderId)
    : [];

  useEffect(() => {
    if (selectedFolderId && selectedItemType) {
      loadContent(selectedFolderId, selectedItemType.type);
    }
  }, [selectedFolderId, selectedItemType, loadContent]);

  const handleCreateItem = async () => {
    if (!selectedFolderId || !newItemTitle.trim()) return;

    switch (selectedItemType?.type) {
      case 'folder':
        await createNote(selectedFolderId, newItemTitle.trim(), newItemContent);
        break;
      case 'card':
        await createPrompt(selectedFolderId, newItemTitle.trim(), newItemContent);
        break;
      case 'link':
        await createResource(selectedFolderId, newItemTitle.trim(), newItemUrl);
        break;
      case 'command':
        await createCommand(selectedFolderId, newItemTitle.trim(), newItemCommand);
        break;
    }

    setNewItemTitle('');
    setNewItemContent('');
    setNewItemUrl('');
    setNewItemCommand('');
    closeNewItem();
    toast.success('Item created successfully');
  };

  const handleCopy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  const handleDelete = async (id: string) => {
    switch (selectedItemType?.type) {
      case 'folder':
        await deleteNote(id);
        break;
      case 'card':
        await deletePrompt(id);
        break;
      case 'link':
        await deleteResource(id);
        break;
      case 'command':
        await deleteCommand(id);
        break;
    }
    toast.success('Item deleted');
  };

  const handleOpenUrl = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  if (!selectedItemType) {
    return (
      <main className="flex-1 flex items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-lg text-muted-foreground">Select a category from the sidebar</p>
        </div>
      </main>
    );
  }

  if (!selectedFolder) {
    return (
      <main className="flex-1 flex items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-lg text-muted-foreground">Select a folder to view content</p>
        </div>
      </main>
    );
  }

  const renderContentItem = (item: Note | Prompt | Resource | Command) => {
    const isNote = 'content' in item && !('url' in item) && !('command' in item);
    const isPrompt = 'content' in item && !('url' in item) && !('command' in item);
    const isLink = 'url' in item;
    const isCommand = 'command' in item;

    return (
      <motion.div
        key={item.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 10 }}
        className={cn(
          'group border rounded-lg p-4 bg-card hover:shadow-md transition-all',
          selectedItemId === item.id && 'ring-2 ring-primary'
        )}
        onClick={() => setSelectedItem(item.id)}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-medium truncate">{item.title}</h3>
            
            {isLink && (
              <a 
                href={(item as Resource).url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-sm text-primary hover:underline truncate block"
                onClick={(e) => e.stopPropagation()}
              >
                {(item as Resource).url}
              </a>
            )}
            
            {isCommand && (
              <code className="text-sm bg-muted px-2 py-1 rounded block truncate mt-1">
                {(item as Command).command}
              </code>
            )}
            
            {'description' in item && item.description && (
              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                {item.description}
              </p>
            )}
            
            {'content' in item && item.content && !isCommand && (
              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                {item.content.substring(0, 100)}...
              </p>
            )}
            
            {'tags' in item && item.tags && item.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {item.tags.map((tag: string) => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {isLink && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenUrl((item as Resource).url);
                }}
              >
                <ExternalLink className="h-4 w-4" />
              </Button>
            )}
            {(isPrompt || isCommand) && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={(e) => {
                  e.stopPropagation();
                  const textToCopy = isCommand ? (item as Command).command : (item as Prompt).content;
                  handleCopy(textToCopy);
                }}
              >
                <Copy className="h-4 w-4" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={(e) => {
                e.stopPropagation();
                // Open editor
              }}
            >
              <Edit2 className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-destructive"
              onClick={(e) => {
                e.stopPropagation();
                handleDelete(item.id);
              }}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </motion.div>
    );
  };

  const ViewIcon = VIEW_ICONS[viewType];

  return (
    <>
      <main className="flex-1 flex flex-col bg-background min-w-0">
        {/* Header */}
        <div className="h-12 border-b flex items-center justify-between px-4 shrink-0">
          <div className="flex items-center gap-2">
            <Button
              variant={viewType === 'table' ? 'secondary' : 'ghost'}
              size="icon"
              className="h-8 w-8"
              onClick={() => setViewType('table')}
            >
              <Table className="h-4 w-4" />
            </Button>
            <Button
              variant={viewType === 'grid' ? 'secondary' : 'ghost'}
              size="icon"
              className="h-8 w-8"
              onClick={() => setViewType('grid')}
            >
              <Grid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewType === 'list' ? 'secondary' : 'ghost'}
              size="icon"
              className="h-8 w-8"
              onClick={() => setViewType('list')}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
          
          <Button size="sm" onClick={openNewItem}>
            <Plus className="h-4 w-4 mr-1" />
            New {selectedItemType.type === 'folder' ? 'Note' : 
                 selectedItemType.type === 'card' ? 'Prompt' :
                 selectedItemType.type === 'link' ? 'Link' : 'Command'}
          </Button>
        </div>

        {/* Content */}
        <ScrollArea className="flex-1">
          <div className="p-4">
            {filteredContent.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">No items yet</p>
                <Button variant="outline" onClick={openNewItem}>
                  <Plus className="h-4 w-4 mr-1" />
                  Create your first {selectedItemType.type === 'folder' ? 'note' : 
                                     selectedItemType.type === 'card' ? 'prompt' :
                                     selectedItemType.type === 'link' ? 'link' : 'command'}
                </Button>
              </div>
            ) : viewType === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <AnimatePresence mode="popLayout">
                  {filteredContent.map(renderContentItem)}
                </AnimatePresence>
              </div>
            ) : viewType === 'list' ? (
              <div className="space-y-2">
                <AnimatePresence mode="popLayout">
                  {filteredContent.map(renderContentItem)}
                </AnimatePresence>
              </div>
            ) : (
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left py-3 px-4 font-medium text-sm">Title</th>
                      <th className="text-left py-3 px-4 font-medium text-sm">Preview</th>
                      <th className="text-left py-3 px-4 font-medium text-sm">Tags</th>
                      <th className="text-right py-3 px-4 font-medium text-sm">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredContent.map((item) => (
                      <tr 
                        key={item.id} 
                        className="border-t hover:bg-muted/30 cursor-pointer"
                        onClick={() => setSelectedItem(item.id)}
                      >
                        <td className="py-3 px-4 font-medium">{item.title}</td>
                        <td className="py-3 px-4 text-muted-foreground text-sm truncate max-w-xs">
                          {'content' in item ? item.content?.substring(0, 50) : 
                           'command' in item ? item.command :
                           'url' in item ? item.url : ''}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex flex-wrap gap-1">
                            {'tags' in item && item.tags?.slice(0, 2).map((tag: string) => (
                              <Badge key={tag} variant="secondary" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex justify-end gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <Edit2 className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 text-destructive"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDelete(item.id);
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </ScrollArea>
      </main>

      {/* New Item Dialog */}
      <Dialog open={isNewItemOpen} onOpenChange={(open) => !open && closeNewItem()}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              New {selectedItemType?.type === 'folder' ? 'Note' : 
                   selectedItemType?.type === 'card' ? 'Prompt' :
                   selectedItemType?.type === 'link' ? 'Link' : 'Command'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Input
              placeholder="Title"
              value={newItemTitle}
              onChange={(e) => setNewItemTitle(e.target.value)}
            />
            
            {selectedItemType?.type === 'folder' && (
              <textarea
                className="w-full min-h-[200px] p-3 border rounded-md resize-y font-mono text-sm"
                placeholder="Note content (Markdown supported)"
                value={newItemContent}
                onChange={(e) => setNewItemContent(e.target.value)}
              />
            )}
            
            {selectedItemType?.type === 'card' && (
              <textarea
                className="w-full min-h-[200px] p-3 border rounded-md resize-y font-mono text-sm"
                placeholder="Prompt content"
                value={newItemContent}
                onChange={(e) => setNewItemContent(e.target.value)}
              />
            )}
            
            {selectedItemType?.type === 'link' && (
              <Input
                placeholder="URL"
                type="url"
                value={newItemUrl}
                onChange={(e) => setNewItemUrl(e.target.value)}
              />
            )}
            
            {selectedItemType?.type === 'command' && (
              <Input
                placeholder="Command"
                value={newItemCommand}
                onChange={(e) => setNewItemCommand(e.target.value)}
                className="font-mono"
              />
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeNewItem}>
              Cancel
            </Button>
            <Button onClick={handleCreateItem} disabled={!newItemTitle.trim()}>
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
