'use client';

import { useEffect } from 'react';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { FolderPanel } from './FolderPanel';
import { WorkArea } from './WorkArea';
import { Breadcrumbs } from './Breadcrumbs';
import { useWorkspaceStore, useItemsStore, useConfigStore } from '@/stores';

export function AppLayout() {
  const { loadWorkspaces, activeWorkspaceId } = useWorkspaceStore();
  const { loadItemTypes } = useItemsStore();
  const { loadConfig } = useConfigStore();

  // Initialize data on mount
  useEffect(() => {
    loadWorkspaces();
    loadConfig();
  }, [loadWorkspaces, loadConfig]);

  // Load item types when workspace changes
  useEffect(() => {
    if (activeWorkspaceId) {
      loadItemTypes(activeWorkspaceId);
    }
  }, [activeWorkspaceId, loadItemTypes]);

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-background">
      <Header />
      
      <div className="flex-1 flex overflow-hidden">
        <PanelGroup direction="horizontal" className="flex-1">
          {/* Sidebar - Layer 1 */}
          <Panel defaultSize={15} minSize={12} maxSize={25}>
            <Sidebar />
          </Panel>
          
          <PanelResizeHandle className="w-px bg-border hover:bg-primary/50 transition-colors" />
          
          {/* Folder Panel - Layer 2 */}
          <Panel defaultSize={15} minSize={12} maxSize={25}>
            <FolderPanel />
          </Panel>
          
          <PanelResizeHandle className="w-px bg-border hover:bg-primary/50 transition-colors" />
          
          {/* Work Area - Layer 3 */}
          <Panel defaultSize={70} minSize={40}>
            <div className="flex flex-col h-full">
              <Breadcrumbs />
              <WorkArea />
            </div>
          </Panel>
        </PanelGroup>
      </div>
    </div>
  );
}
