'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, MoreHorizontal, Trash2, Edit2 } from 'lucide-react';
import { useWorkspaceStore } from '@/stores';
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
import { useUIStore } from '@/stores';
import { cn } from '@/lib/utils';

export function WorkspaceTabs() {
  const { workspaces, activeWorkspaceId, setActiveWorkspace, deleteWorkspace, updateWorkspace, isLoading } = useWorkspaceStore();
  const { isNewWorkspaceOpen, openNewWorkspace, closeNewWorkspace } = useUIStore();
  const [newWorkspaceName, setNewWorkspaceName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const handleCreateWorkspace = async () => {
    if (newWorkspaceName.trim()) {
      const { createWorkspace } = useWorkspaceStore.getState();
      const workspace = await createWorkspace(newWorkspaceName.trim());
      setActiveWorkspace(workspace.id);
      setNewWorkspaceName('');
      closeNewWorkspace();
    }
  };

  const handleUpdateWorkspace = async (id: string) => {
    if (editingName.trim()) {
      await updateWorkspace(id, editingName.trim());
      setEditingId(null);
      setEditingName('');
    }
  };

  const handleDeleteWorkspace = async (id: string) => {
    await deleteWorkspace(id);
    setDeleteConfirmId(null);
  };

  if (isLoading) {
    return (
      <div className="flex items-center gap-1 px-2">
        <div className="h-8 w-24 bg-muted animate-pulse rounded" />
        <div className="h-8 w-24 bg-muted animate-pulse rounded" />
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center gap-1 px-2 overflow-x-auto scrollbar-none">
        <AnimatePresence mode="popLayout">
          {workspaces.map((workspace) => (
            <motion.div
              key={workspace.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative group"
            >
              {editingId === workspace.id ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleUpdateWorkspace(workspace.id);
                  }}
                  className="flex items-center"
                >
                  <Input
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    className="h-8 w-32 text-sm"
                    autoFocus
                    onBlur={() => setEditingId(null)}
                  />
                </form>
              ) : (
                <Button
                  variant={activeWorkspaceId === workspace.id ? 'secondary' : 'ghost'}
                  size="sm"
                  className={cn(
                    'h-8 px-3 text-sm font-medium transition-all',
                    activeWorkspaceId === workspace.id && 'bg-secondary shadow-sm'
                  )}
                  onClick={() => setActiveWorkspace(workspace.id)}
                >
                  {workspace.name}
                </Button>
              )}

              {activeWorkspaceId === workspace.id && editingId !== workspace.id && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-5 w-5 absolute right-0 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <MoreHorizontal className="h-3 w-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-32">
                    <DropdownMenuItem
                      onClick={() => {
                        setEditingId(workspace.id);
                        setEditingName(workspace.name);
                      }}
                    >
                      <Edit2 className="h-4 w-4 mr-2" />
                      Rename
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-destructive"
                      onClick={() => setDeleteConfirmId(workspace.id)}
                      disabled={workspaces.length <= 1}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0 shrink-0"
          onClick={openNewWorkspace}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {/* New Workspace Dialog */}
      <Dialog open={isNewWorkspaceOpen} onOpenChange={(open) => !open && closeNewWorkspace()}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Create New Workspace</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Input
              placeholder="Workspace name"
              value={newWorkspaceName}
              onChange={(e) => setNewWorkspaceName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreateWorkspace()}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeNewWorkspace}>
              Cancel
            </Button>
            <Button onClick={handleCreateWorkspace} disabled={!newWorkspaceName.trim()}>
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteConfirmId} onOpenChange={(open) => !open && setDeleteConfirmId(null)}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Delete Workspace</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-muted-foreground">
              Are you sure you want to delete this workspace? This will also delete all associated
              item types, folders, and content. This action cannot be undone.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirmId(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteConfirmId && handleDeleteWorkspace(deleteConfirmId)}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
