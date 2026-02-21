'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Folder, FileText, Link, Terminal, MoreHorizontal, Trash2, Palette } from 'lucide-react';
import { useItemsStore, useFoldersStore, useUIStore, useWorkspaceStore } from '@/stores';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import type { ItemType } from '@/types/knowledge-hub';
import { DEFAULT_COLORS } from '@/types/knowledge-hub';

const TYPE_ICONS: Record<ItemType['type'], React.ElementType> = {
  folder: Folder,
  card: FileText,
  link: Link,
  command: Terminal,
};

export function Sidebar() {
  const { activeWorkspaceId } = useWorkspaceStore();
  const { itemTypes, selectedItemTypeId, loadItemTypes, setSelectedItemType, createItemType, deleteItemType, updateItemType } = useItemsStore();
  const { loadFolders, setSelectedFolder } = useFoldersStore();
  const { isNewItemTypeOpen, openNewItemType, closeNewItemType } = useUIStore();
  
  const [newItemName, setNewItemName] = useState('');
  const [newItemType, setNewItemType] = useState<ItemType['type']>('folder');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  // Load item types when workspace changes
  useState(() => {
    if (activeWorkspaceId) {
      loadItemTypes(activeWorkspaceId);
    }
  });

  const handleSelectItem = (id: string) => {
    setSelectedItemType(id);
    setSelectedFolder(null);
    loadFolders(id);
  };

  const handleCreateItemType = async () => {
    if (activeWorkspaceId && newItemName.trim()) {
      await createItemType(activeWorkspaceId, newItemName.trim(), newItemType);
      setNewItemName('');
      closeNewItemType();
    }
  };

  const handleUpdateItemType = async (id: string) => {
    if (editingName.trim()) {
      await updateItemType(id, { name: editingName.trim() });
      setEditingId(null);
      setEditingName('');
    }
  };

  return (
    <>
      <aside className="w-56 border-r bg-muted/30 flex flex-col shrink-0">
        <div className="p-3 border-b flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Categories
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={openNewItemType}
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-2 space-y-1">
            <AnimatePresence mode="popLayout">
              {itemTypes.map((item) => {
                const Icon = TYPE_ICONS[item.type];
                const isSelected = selectedItemTypeId === item.id;
                
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="relative group"
                  >
                    {editingId === item.id ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleUpdateItemType(item.id);
                        }}
                      >
                        <Input
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          className="h-9 text-sm"
                          autoFocus
                          onBlur={() => setEditingId(null)}
                        />
                      </form>
                    ) : (
                      <Button
                        variant={isSelected ? 'secondary' : 'ghost'}
                        className={cn(
                          'w-full justify-start h-9 px-2',
                          isSelected && 'bg-secondary shadow-sm'
                        )}
                        onClick={() => handleSelectItem(item.id)}
                      >
                        <div
                          className="w-5 h-5 rounded flex items-center justify-center mr-2"
                          style={{ backgroundColor: item.color + '20' }}
                        >
                          <Icon className="h-3.5 w-3.5" style={{ color: item.color }} />
                        </div>
                        <span className="truncate flex-1 text-left">{item.name}</span>
                        
                        {isSelected && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <MoreHorizontal className="h-3 w-3" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-36">
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditingId(item.id);
                                  setEditingName(item.name);
                                }}
                              >
                                Rename
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  // Open color picker
                                }}
                              >
                                <Palette className="h-4 w-4 mr-2" />
                                Change Color
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-destructive"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteItemType(item.id);
                                }}
                                disabled={itemTypes.length <= 1}
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </Button>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </ScrollArea>
      </aside>

      {/* New Item Type Dialog */}
      <Dialog open={isNewItemTypeOpen} onOpenChange={(open) => !open && closeNewItemType()}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Add New Category</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Input
              placeholder="Category name"
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreateItemType()}
            />
            <div className="grid grid-cols-4 gap-2">
              {(['folder', 'card', 'link', 'command'] as const).map((type) => {
                const Icon = TYPE_ICONS[type];
                const isSelected = newItemType === type;
                return (
                  <Button
                    key={type}
                    variant={isSelected ? 'default' : 'outline'}
                    className="flex-col h-auto py-3"
                    onClick={() => setNewItemType(type)}
                  >
                    <Icon className="h-5 w-5 mb-1" style={{ color: isSelected ? 'white' : DEFAULT_COLORS[type] }} />
                    <span className="text-xs capitalize">{type}</span>
                  </Button>
                );
              })}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeNewItemType}>
              Cancel
            </Button>
            <Button onClick={handleCreateItemType} disabled={!newItemName.trim()}>
              Add
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
