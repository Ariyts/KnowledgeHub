'use client';

import { RefreshCw, Check, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useSyncStore } from '@/stores/useSyncStore';
import { useConfigStore } from '@/stores/useConfigStore';
import { SyncModal } from './SyncModal';

export function SyncButton() {
  const { status, openSyncModal } = useSyncStore();
  const { config } = useConfigStore();

  const isConfigured = config.sync.repository && config.sync.token;

  const getStatusIcon = () => {
    if (status.isSyncing) {
      return <RefreshCw className="h-4 w-4 animate-spin" />;
    }
    if (status.error) {
      return <AlertCircle className="h-4 w-4 text-destructive" />;
    }
    if (status.lastSync) {
      return <Check className="h-4 w-4 text-green-500" />;
    }
    return <RefreshCw className="h-4 w-4" />;
  };

  const getStatusText = () => {
    if (status.isSyncing) return 'Syncing...';
    if (status.error) return 'Sync failed';
    if (status.lastSync) return 'Synced';
    return 'Sync';
  };

  return (
    <>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={openSyncModal}
              disabled={status.isSyncing}
            >
              {getStatusIcon()}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>{getStatusText()}</p>
            {status.lastSync && (
              <p className="text-xs text-muted-foreground">
                Last sync: {new Date(status.lastSync).toLocaleString()}
              </p>
            )}
            {!isConfigured && (
              <p className="text-xs text-muted-foreground">
                Click to configure sync
              </p>
            )}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <SyncModal />
    </>
  );
}
