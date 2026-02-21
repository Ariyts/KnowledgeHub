'use client';

import { useState } from 'react';
import { RefreshCw, AlertCircle, Check, Loader2 } from 'lucide-react';
import { useSyncStore, useConfigStore } from '@/stores';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

interface SyncModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SyncModal({ open, onOpenChange }: SyncModalProps) {
  const { status, pendingChanges, lastSyncAt, error, sync, resetError } = useSyncStore();
  const { config } = useConfigStore();
  const [token, setToken] = useState('');
  const [commitMessage, setCommitMessage] = useState(`Update: ${pendingChanges} items modified`);

  const handleSync = async () => {
    if (!token.trim()) return;
    await sync(token);
    if (status === 'synced') {
      setToken('');
    }
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setToken('');
      resetError();
    }
    onOpenChange(open);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <RefreshCw className="h-5 w-5" />
            Sync to GitHub
          </DialogTitle>
          <DialogDescription>
            Sync your knowledge base to a GitHub repository for backup and sharing.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Status */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
            <div className="flex items-center gap-2">
              {status === 'synced' && <Check className="h-4 w-4 text-green-500" />}
              {status === 'pending' && <AlertCircle className="h-4 w-4 text-orange-500" />}
              {status === 'syncing' && <Loader2 className="h-4 w-4 animate-spin text-blue-500" />}
              {status === 'error' && <AlertCircle className="h-4 w-4 text-destructive" />}
              <span className="text-sm">
                {status === 'synced' && 'All changes synced'}
                {status === 'pending' && `${pendingChanges} unsynchronized changes`}
                {status === 'syncing' && 'Syncing...'}
                {status === 'error' && 'Sync failed'}
              </span>
            </div>
          </div>

          {/* Repository config */}
          {!config?.sync.repository && (
            <div className="p-3 rounded-lg border border-orange-500/50 bg-orange-500/10">
              <p className="text-sm text-orange-600 dark:text-orange-400">
                Please configure your repository in Settings first.
              </p>
            </div>
          )}

          {config?.sync.repository && (
            <div className="p-3 rounded-lg bg-muted/50">
              <p className="text-xs text-muted-foreground">Repository</p>
              <p className="text-sm font-medium">{config.sync.repository}</p>
            </div>
          )}

          {/* Error message */}
          {error && (
            <div className="p-3 rounded-lg border border-destructive/50 bg-destructive/10">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          {/* Token input */}
          <div className="space-y-2">
            <Label htmlFor="token">GitHub Personal Access Token</Label>
            <Input
              id="token"
              type="password"
              placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Token is not stored. Enter it each time you sync.
            </p>
          </div>

          {/* Commit message */}
          <div className="space-y-2">
            <Label htmlFor="commit">Commit Message</Label>
            <Input
              id="commit"
              placeholder="Update: items modified"
              value={commitMessage}
              onChange={(e) => setCommitMessage(e.target.value)}
            />
          </div>

          {/* Last sync time */}
          {lastSyncAt && (
            <p className="text-xs text-muted-foreground">
              Last synced: {new Date(lastSyncAt).toLocaleString()}
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSync}
            disabled={!token.trim() || !config?.sync.repository || status === 'syncing'}
          >
            {status === 'syncing' ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Syncing...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4 mr-2" />
                Sync Now
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
