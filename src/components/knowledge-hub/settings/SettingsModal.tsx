'use client';

import { Settings, Moon, Sun, Monitor } from 'lucide-react';
import { useConfigStore, useUIStore } from '@/stores';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { AppConfig } from '@/types/knowledge-hub';

export function SettingsModal() {
  const { config, updateConfig, setTheme, setColor, setSyncConfig } = useConfigStore();
  const { isSettingsOpen, closeSettings } = useUIStore();

  const handleEditorChange = (key: keyof AppConfig['editor'], value: number) => {
    if (config?.editor) {
      updateConfig({
        editor: { ...config.editor, [key]: value }
      });
    }
  };

  return (
    <Dialog 
      open={isSettingsOpen} 
      onOpenChange={(open) => {
        if (!open) closeSettings();
      }}
    >
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Settings
          </DialogTitle>
          <DialogDescription>
            Customize your Knowledge Hub experience
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="appearance" className="flex-1 overflow-hidden flex flex-col">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="appearance">Appearance</TabsTrigger>
            <TabsTrigger value="sync">Sync</TabsTrigger>
            <TabsTrigger value="editor">Editor</TabsTrigger>
            <TabsTrigger value="about">About</TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-auto py-4">
            {/* Appearance Tab */}
            <TabsContent value="appearance" className="space-y-6 m-0">
              {/* Theme */}
              <div className="space-y-2">
                <Label>Theme</Label>
                <div className="flex gap-2">
                  {(['light', 'dark', 'system'] as const).map((theme) => (
                    <Button
                      key={theme}
                      variant={config?.theme === theme ? 'default' : 'outline'}
                      className="flex-1"
                      onClick={() => setTheme(theme)}
                    >
                      {theme === 'light' && <Sun className="h-4 w-4 mr-2" />}
                      {theme === 'dark' && <Moon className="h-4 w-4 mr-2" />}
                      {theme === 'system' && <Monitor className="h-4 w-4 mr-2" />}
                      {theme.charAt(0).toUpperCase() + theme.slice(1)}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Colors */}
              <div className="space-y-4">
                <Label>Accent Colors</Label>
                <div className="grid grid-cols-2 gap-4">
                  {config?.colors && Object.entries(config.colors).map(([key, value]) => (
                    <div key={key} className="flex items-center gap-2">
                      <div
                        className="w-8 h-8 rounded-lg border cursor-pointer"
                        style={{ backgroundColor: value }}
                      />
                      <div className="flex-1">
                        <p className="text-sm font-medium capitalize">{key}</p>
                        <Input
                          value={value}
                          onChange={(e) => setColor(key as keyof AppConfig['colors'], e.target.value)}
                          className="h-7 text-xs font-mono"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            {/* Sync Tab */}
            <TabsContent value="sync" className="space-y-6 m-0">
              <div className="space-y-2">
                <Label>Repository</Label>
                <Input
                  placeholder="username/repository"
                  value={config?.sync.repository || ''}
                  onChange={(e) => setSyncConfig({ repository: e.target.value })}
                />
                <p className="text-xs text-muted-foreground">
                  Enter in the format: owner/repo-name
                </p>
              </div>

              <div className="space-y-2">
                <Label>Branch</Label>
                <Input
                  placeholder="main"
                  value={config?.sync.branch || 'main'}
                  onChange={(e) => setSyncConfig({ branch: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label>Base Path</Label>
                <Input
                  placeholder="data/"
                  value={config?.sync.basePath || 'data/'}
                  onChange={(e) => setSyncConfig({ basePath: e.target.value })}
                />
                <p className="text-xs text-muted-foreground">
                  The folder in the repository where data will be stored
                </p>
              </div>
            </TabsContent>

            {/* Editor Tab */}
            <TabsContent value="editor" className="space-y-6 m-0">
              <div className="space-y-2">
                <Label>Font Size</Label>
                <Input
                  type="number"
                  min={10}
                  max={24}
                  value={config?.editor?.fontSize ?? 14}
                  onChange={(e) => handleEditorChange('fontSize', parseInt(e.target.value))}
                />
              </div>

              <div className="space-y-2">
                <Label>Line Height</Label>
                <Input
                  type="number"
                  min={1}
                  max={2}
                  step={0.1}
                  value={config?.editor?.lineHeight ?? 1.6}
                  onChange={(e) => handleEditorChange('lineHeight', parseFloat(e.target.value))}
                />
              </div>

              <div className="space-y-2">
                <Label>Tab Size</Label>
                <Input
                  type="number"
                  min={2}
                  max={8}
                  value={config?.editor?.tabSize ?? 2}
                  onChange={(e) => handleEditorChange('tabSize', parseInt(e.target.value))}
                />
              </div>
            </TabsContent>

            {/* About Tab */}
            <TabsContent value="about" className="space-y-4 m-0">
              <div className="text-center py-4">
                <h3 className="text-2xl font-bold mb-2">📚 Knowledge Hub</h3>
                <p className="text-muted-foreground mb-4">
                  Universal knowledge base with manual GitHub sync
                </p>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>Version: 1.0.0</p>
                  <p>Built with React, TypeScript, Tailwind CSS</p>
                  <p>© 2024 Knowledge Hub</p>
                </div>
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
