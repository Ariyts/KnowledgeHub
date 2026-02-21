'use client';

import { ChevronRight, Home } from 'lucide-react';
import { useItemsStore, useFoldersStore } from '@/stores';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

export function Breadcrumbs() {
  const { selectedItemTypeId, getItemType } = useItemsStore();
  const { selectedFolderId, getFolder } = useFoldersStore();

  const selectedItemType = selectedItemTypeId ? getItemType(selectedItemTypeId) : null;
  const selectedFolder = selectedFolderId ? getFolder(selectedFolderId) : null;

  // Build folder path
  const folderPath: string[] = [];
  if (selectedFolder) {
    let currentFolder = selectedFolder;
    while (currentFolder) {
      folderPath.unshift(currentFolder.name);
      currentFolder = currentFolder.parentId ? getFolder(currentFolder.parentId) : null;
    }
  }

  if (!selectedItemType) {
    return null;
  }

  return (
    <Breadcrumb className="px-4 py-2 border-b bg-muted/20">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink className="flex items-center gap-1 text-muted-foreground">
            <Home className="h-4 w-4" />
            {selectedItemType.name}
          </BreadcrumbLink>
        </BreadcrumbItem>
        
        {folderPath.map((folder, index) => (
          <span key={index} className="flex items-center">
            <BreadcrumbSeparator>
              <ChevronRight className="h-4 w-4" />
            </BreadcrumbSeparator>
            <BreadcrumbItem>
              <BreadcrumbLink className={index === folderPath.length - 1 ? 'text-foreground font-medium' : ''}>
                {folder}
              </BreadcrumbLink>
            </BreadcrumbItem>
          </span>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
