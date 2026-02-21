'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronDown, Plus, MoreHorizontal, Trash2, Edit2, FolderOpen, Folder } from 'lucide-react';
import { useFoldersStore, useItemsStore, useUIStore } from '@/stores';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

function FolderItem({ 
  folderId, 
  depth = 0 
}: { 
  folderId: string; 
  depth?: number;
}) {
  const { folders, selectedFolderId, expandedFolders, getFolder, getChildFolders, setSelectedFolder, toggleFolder, updateFolder, deleteFolder } = useFoldersStore();
  const { setEditingFolder, editingFolderId } = useUIStore();
  
  const folder = getFolder(folderId);
  const children = getChildFolders(folderId);
  const isExpanded = expandedFolders.has(folderId);
  const isSelected = selectedFolderId === folderId;
  const isEditing = editingFolderId === folderId;
  const [editName, setEditName] = useState(folder?.name || '');

  if (!folder) return null;

  const handleRename = () => {
    if (editName.trim()) {
      updateFolder(folderId, editName.trim());
      setEditingFolder(null);
    }
  };

  return (
    <div>
      <div
        className={cn(
          'group flex items-center gap-1 py-1.5 px-2 rounded-md cursor-pointer transition-colors',
          isSelected && 'bg-secondary',
          !isSelected && 'hover:bg-muted'
        )}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
        onClick={() => setSelectedFolder(folderId)}
      >
        {children.length > 0 ? (
          <Button
            variant="ghost"
            size="icon"
            className="h-5 w-5 p-0 shrink-0"
            onClick={(e) => {
              e.stopPropagation();
              toggleFolder(folderId);
            }}
          >
            {isExpanded ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" />
            )}
          </Button>
        ) : (
          <span className="w-5" />
        )}

        {isSelected ? (
          <FolderOpen className="h-4 w-4 text-primary shrink-0" />
        ) : (
          <Folder className="h-4 w-4 text-muted-foreground shrink-0" />
        )}

        {isEditing ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleRename();
            }}
            className="flex-1"
          >
            <Input
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="h-6 text-sm"
              autoFocus
              onBlur={handleRename}
              onClick={(e) => e.stopPropagation()}
            />
          </form>
        ) : (
          <span className="text-sm truncate flex-1">{folder.name}</span>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
              onClick={(e) => e.stopPropagation()}
            >
              <MoreHorizontal className="h-3 w-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-32">
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                setEditingFolder(folderId);
                setEditName(folder.name);
              }}
            >
              <Edit2 className="h-4 w-4 mr-2" />
              Rename
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-destructive"
              onClick={(e) => {
                e.stopPropagation();
                deleteFolder(folderId);
              }}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <AnimatePresence>
        {isExpanded && children.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            {children.map((child) => (
              <FolderItem key={child.id} folderId={child.id} depth={depth + 1} />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function FolderPanel() {
  const { selectedItemTypeId, getItemType } = useItemsStore();
  const { folders, loadFolders, getRootFolders, createFolder } = useFoldersStore();
  const { isNewFolderOpen, openNewFolder, closeNewFolder } = useUIStore();
  const [newFolderName, setNewFolderName] = useState('');

  const selectedItemType = selectedItemTypeId ? getItemType(selectedItemTypeId) : null;
  const rootFolders = getRootFolders();

  useEffect(() => {
    if (selectedItemTypeId) {
      loadFolders(selectedItemTypeId);
    }
  }, [selectedItemTypeId, loadFolders]);

  const handleCreateFolder = async () => {
    if (selectedItemTypeId && newFolderName.trim()) {
      await createFolder(newFolderName.trim(), selectedItemTypeId, null);
      setNewFolderName('');
      closeNewFolder();
    }
  };

  if (!selectedItemType) {
    return (
      <aside className="w-56 border-r bg-muted/30 flex items-center justify-center shrink-0">
        <p className="text-sm text-muted-foreground">Select a category</p>
      </aside>
    );
  }

  return (
    <>
      <aside className="w-56 border-r bg-muted/30 flex flex-col shrink-0">
        <div className="p-3 border-b flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Folders
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={openNewFolder}
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-2 space-y-0.5">
            {rootFolders.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-sm text-muted-foreground mb-2">No folders yet</p>
                <Button variant="outline" size="sm" onClick={openNewFolder}>
                  <Plus className="h-4 w-4 mr-1" />
                  Create Folder
                </Button>
              </div>
            ) : (
              rootFolders.map((folder) => (
                <FolderItem key={folder.id} folderId={folder.id} />
              ))
            )}
          </div>
        </ScrollArea>
      </aside>

      {/* New Folder Dialog */}
      <div className="fixed bottom-4 left-4 z-50">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isNewFolderOpen ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          className={isNewFolderOpen ? 'block' : 'hidden'}
        >
          <div className="bg-card border rounded-lg shadow-lg p-3 w-64">
            <Input
              placeholder="Folder name"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreateFolder()}
              className="mb-2"
              autoFocus
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={closeNewFolder}>
                Cancel
              </Button>
              <Button size="sm" onClick={handleCreateFolder} disabled={!newFolderName.trim()}>
                Create
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
}
