'use client';

import { motion } from 'framer-motion';
import { FileText, Link, Terminal, Copy, ExternalLink, MoreHorizontal, Trash2, Edit2 } from 'lucide-react';
import { format } from 'date-fns';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useContentStore } from '@/stores/useContentStore';
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard';
import { useFoldersStore } from '@/stores/useFoldersStore';
import { useItemsStore } from '@/stores/useItemsStore';
import type { ContentType, Note, Prompt, Resource, CommandItem } from '@/types/knowledge-hub';

interface GridViewProps {
  itemTypeType: ContentType;
}

export function GridView({ itemTypeType }: GridViewProps) {
  const { notes, prompts, resources, commands, setSelectedContent, deleteNote, deletePrompt, deleteResource, deleteCommand } = useContentStore();
  const { selectedFolderId } = useFoldersStore();
  const { setSelectedItemType, itemTypes } = useItemsStore();
  const { copy } = useCopyToClipboard();

  const handleEdit = (id: string, type: ContentType) => {
    setSelectedContent(id, type);
  };

  const handleDelete = async (id: string, type: ContentType) => {
    switch (type) {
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
  };

  const handleCopy = async (content: string) => {
    await copy(content);
  };

  // Render based on item type
  switch (itemTypeType) {
    case 'folder':
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {notes.length === 0 ? (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              No notes yet. Click "Add Note" to create one.
            </div>
          ) : (
            notes.map((note, index) => (
              <NoteCard
                key={note.id}
                note={note}
                index={index}
                onEdit={() => handleEdit(note.id, 'folder')}
                onDelete={() => handleDelete(note.id, 'folder')}
              />
            ))
          )}
        </div>
      );

    case 'card':
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {prompts.length === 0 ? (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              No prompts yet. Click "Add Prompt" to create one.
            </div>
          ) : (
            prompts.map((prompt, index) => (
              <PromptCard
                key={prompt.id}
                prompt={prompt}
                index={index}
                onCopy={() => handleCopy(prompt.content)}
                onEdit={() => handleEdit(prompt.id, 'card')}
                onDelete={() => handleDelete(prompt.id, 'card')}
              />
            ))
          )}
        </div>
      );

    case 'link':
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {resources.length === 0 ? (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              No resources yet. Click "Add Resource" to create one.
            </div>
          ) : (
            resources.map((resource, index) => (
              <ResourceCard
                key={resource.id}
                resource={resource}
                index={index}
                onEdit={() => handleEdit(resource.id, 'link')}
                onDelete={() => handleDelete(resource.id, 'link')}
              />
            ))
          )}
        </div>
      );

    case 'command':
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {commands.length === 0 ? (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              No commands yet. Click "Add Command" to create one.
            </div>
          ) : (
            commands.map((command, index) => (
              <CommandCard
                key={command.id}
                command={command}
                index={index}
                onCopy={() => handleCopy(command.command)}
                onEdit={() => handleEdit(command.id, 'command')}
                onDelete={() => handleDelete(command.id, 'command')}
              />
            ))
          )}
        </div>
      );

    default:
      return null;
  }
}

// Note Card Component
function NoteCard({
  note,
  index,
  onEdit,
  onDelete,
}: {
  note: Note;
  index: number;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className="group hover:shadow-md transition-shadow cursor-pointer" onClick={onEdit}>
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-muted-foreground" />
              <h3 className="font-medium truncate">{note.title}</h3>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 opacity-0 group-hover:opacity-100"
                  onClick={(e) => e.stopPropagation()}
                >
                  <MoreHorizontal className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onEdit(); }}>
                  <Edit2 className="h-4 w-4 mr-2" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-destructive"
                  onClick={(e) => { e.stopPropagation(); onDelete(); }}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground line-clamp-3 mb-2">
            {note.content || 'No content'}
          </p>
          <div className="flex flex-wrap gap-1 mb-2">
            {note.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
            {note.tags.length > 3 && (
              <Badge variant="secondary" className="text-xs">
                +{note.tags.length - 3}
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            Updated {format(new Date(note.updatedAt), 'MMM d, yyyy')}
          </p>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// Prompt Card Component
function PromptCard({
  prompt,
  index,
  onCopy,
  onEdit,
  onDelete,
}: {
  prompt: Prompt;
  index: number;
  onCopy: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className="group hover:shadow-md transition-shadow">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <h3 className="font-medium truncate">{prompt.title}</h3>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 opacity-0 group-hover:opacity-100"
                >
                  <MoreHorizontal className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={onCopy}>
                  <Copy className="h-4 w-4 mr-2" />
                  Copy Content
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onEdit}>
                  <Edit2 className="h-4 w-4 mr-2" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem className="text-destructive" onClick={onDelete}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground line-clamp-4 mb-2 font-mono text-xs bg-muted p-2 rounded">
            {prompt.content || 'No content'}
          </p>
          <div className="flex flex-wrap gap-1 mb-2">
            {prompt.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
          <div className="flex justify-between items-center">
            <p className="text-xs text-muted-foreground">
              Updated {format(new Date(prompt.updatedAt), 'MMM d, yyyy')}
            </p>
            <Button variant="outline" size="sm" onClick={onCopy}>
              <Copy className="h-3 w-3 mr-1" />
              Copy
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// Resource Card Component
function ResourceCard({
  resource,
  index,
  onEdit,
  onDelete,
}: {
  resource: Resource;
  index: number;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className="group hover:shadow-md transition-shadow">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2 min-w-0">
              {resource.favicon ? (
                <img src={resource.favicon} alt="" className="h-4 w-4" />
              ) : (
                <Link className="h-4 w-4 text-muted-foreground" />
              )}
              <h3 className="font-medium truncate">{resource.title}</h3>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 opacity-0 group-hover:opacity-100"
                >
                  <MoreHorizontal className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => window.open(resource.url, '_blank')}>
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Open Link
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onEdit}>
                  <Edit2 className="h-4 w-4 mr-2" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem className="text-destructive" onClick={onDelete}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent>
          <a
            href={resource.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-primary hover:underline line-clamp-1 mb-2 block"
          >
            {resource.url}
          </a>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
            {resource.description || 'No description'}
          </p>
          <div className="flex flex-wrap gap-1">
            {resource.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// Command Card Component
function CommandCard({
  command,
  index,
  onCopy,
  onEdit,
  onDelete,
}: {
  command: CommandItem;
  index: number;
  onCopy: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className="group hover:shadow-md transition-shadow">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <Terminal className="h-4 w-4 text-muted-foreground" />
              <h3 className="font-medium truncate">{command.title}</h3>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 opacity-0 group-hover:opacity-100"
                >
                  <MoreHorizontal className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={onCopy}>
                  <Copy className="h-4 w-4 mr-2" />
                  Copy Command
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onEdit}>
                  <Edit2 className="h-4 w-4 mr-2" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem className="text-destructive" onClick={onDelete}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent>
          <pre className="text-sm font-mono bg-muted p-2 rounded overflow-x-auto mb-2">
            {command.command}
          </pre>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
            {command.description || 'No description'}
          </p>
          <div className="flex justify-between items-center">
            <div className="flex flex-wrap gap-1">
              {command.tags.slice(0, 2).map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
            <Button variant="outline" size="sm" onClick={onCopy}>
              <Copy className="h-3 w-3 mr-1" />
              Copy
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
