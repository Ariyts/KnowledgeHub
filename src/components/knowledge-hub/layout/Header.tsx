'use client';

import { RefreshCw, Settings, Search, Download, Upload, Check, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { WorkspaceTabs } from '../workspace/WorkspaceTabs';
import { useSyncStore, useUIStore, useContentStore } from '@/stores';
import { SyncModal } from '../sync/SyncModal';
import { GlobalSearch } from '../search/GlobalSearch';
import { SettingsModal } from '../settings/SettingsModal';
import { cn } from '@/lib/utils';

export function Header() {
  const { status, pendingChanges, isModalOpen, openSyncModal, closeSyncModal } = useSyncStore();
  const { openSearch, openSettings, openExport, openImport } = useUIStore();

  const getStatusIcon = () => {
    switch (status) {
      case 'synced':
        return <Check className="h-4 w-4 text-green-500" />;
      case 'syncing':
        return <RefreshCw className="h-4 w-4 animate-spin text-blue-500" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-destructive" />;
      default:
        return null;
    }
  };

  return (
    <>
      <header className="h-14 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-semibold">📚 Knowledge Hub</h1>
          <WorkspaceTabs />
        </div>

        <div className="flex items-center gap-1">
          {/* Search Button */}
          <Button
            variant="ghost"
            size="sm"
            className="h-8 px-2 text-muted-foreground"
            onClick={openSearch}
          >
            <Search className="h-4 w-4 mr-2" />
            <span className="text-xs">Ctrl+K</span>
          </Button>

          {/* Export/Import */}
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={openExport}>
            <Download className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={openImport}>
            <Upload className="h-4 w-4" />
          </Button>

          {/* Sync Button */}
          <Button
            variant="outline"
            size="sm"
            className={cn(
              'h-8 px-3 relative',
              status === 'pending' && 'border-orange-500/50',
              status === 'error' && 'border-destructive/50'
            )}
            onClick={openSyncModal}
          >
            {getStatusIcon()}
            <RefreshCw className="h-4 w-4 ml-1" />
            {pendingChanges > 0 && (
              <span className="ml-1.5 text-xs bg-orange-500 text-white rounded-full px-1.5 py-0.5">
                {pendingChanges}
              </span>
            )}
          </Button>

          {/* Settings Button */}
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={openSettings}>
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </header>

      {/* Modals */}
      <SyncModal open={isModalOpen} onOpenChange={(o) => !o && closeSyncModal()} />
      <GlobalSearch />
      <SettingsModal />
    </>
  );
}
