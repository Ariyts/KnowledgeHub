'use client';

import { motion } from 'framer-motion';
import { FileText, Link, Terminal, Copy, ExternalLink, MoreHorizontal, Trash2, Edit2 } from 'lucide-react';
import { format } from 'date-fns';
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
import type { ContentType, Note, Prompt, Resource, CommandItem } from '@/types/knowledge-hub';

interface ListViewProps {
  itemTypeType: ContentType;
}

export function ListView({ itemTypeType }: ListViewProps) {
  const { notes, prompts, resources, commands, setSelectedContent, deleteNote, deletePrompt, deleteResource, deleteCommand } = useContentStore();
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

  switch (itemTypeType) {
    case 'folder':
      return (
        <div className="space-y-2">
          {notes.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              No notes yet. Click "Add Note" to create one.
            </div>
          ) : (
            notes.map((note, index) => (
              <motion.div
                key={note.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.03 }}
                className="group flex items-center gap-4 p-3 rounded-lg border bg-card hover:bg-muted/50 cursor-pointer transition-colors"
                onClick={() => handleEdit(note.id, 'folder')}
              >
                <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium truncate">{note.title}</h3>
                  <p className="text-sm text-muted-foreground truncate">
                    {note.content || 'No content'}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <div className="flex gap-1">
                    {note.tags.slice(0, 2).map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <span className="text-xs text-muted-foreground hidden sm:block">
                    {format(new Date(note.updatedAt), 'MMM d, yyyy')}
                  </span>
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
                      <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleEdit(note.id, 'folder'); }}>
                        <Edit2 className="h-4 w-4 mr-2" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={(e) => { e.stopPropagation(); handleDelete(note.id, 'folder'); }}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </motion.div>
            ))
          )}
        </div>
      );

    case 'card':
      return (
        <div className="space-y-2">
          {prompts.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              No prompts yet. Click "Add Prompt" to create one.
            </div>
          ) : (
            prompts.map((prompt, index) => (
              <motion.div
                key={prompt.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.03 }}
                className="group flex items-center gap-4 p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
              >
                <div className="flex-1 min-w-0" onClick={() => handleEdit(prompt.id, 'card')}>
                  <h3 className="font-medium truncate cursor-pointer hover:text-primary">{prompt.title}</h3>
                  <p className="text-sm text-muted-foreground truncate font-mono">
                    {prompt.content || 'No content'}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <div className="flex gap-1">
                    {prompt.tags.slice(0, 2).map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="opacity-0 group-hover:opacity-100"
                    onClick={() => handleCopy(prompt.content)}
                  >
                    <Copy className="h-3 w-3 mr-1" />
                    Copy
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-6 w-6">
                        <MoreHorizontal className="h-3 w-3" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEdit(prompt.id, 'card')}>
                        <Edit2 className="h-4 w-4 mr-2" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(prompt.id, 'card')}>
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </motion.div>
            ))
          )}
        </div>
      );

    case 'link':
      return (
        <div className="space-y-2">
          {resources.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              No resources yet. Click "Add Resource" to create one.
            </div>
          ) : (
            resources.map((resource, index) => (
              <motion.div
                key={resource.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.03 }}
                className="group flex items-center gap-4 p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-2 flex-shrink-0">
                  {resource.favicon ? (
                    <img src={resource.favicon} alt="" className="h-4 w-4" />
                  ) : (
                    <Link className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1 min-w-0" onClick={() => handleEdit(resource.id, 'link')}>
                  <h3 className="font-medium truncate cursor-pointer hover:text-primary">{resource.title}</h3>
                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline truncate block"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {resource.url}
                  </a>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <div className="flex gap-1">
                    {resource.tags.slice(0, 2).map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="opacity-0 group-hover:opacity-100"
                    onClick={() => window.open(resource.url, '_blank')}
                  >
                    <ExternalLink className="h-3 w-3" />
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-6 w-6">
                        <MoreHorizontal className="h-3 w-3" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEdit(resource.id, 'link')}>
                        <Edit2 className="h-4 w-4 mr-2" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(resource.id, 'link')}>
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </motion.div>
            ))
          )}
        </div>
      );

    case 'command':
      return (
        <div className="space-y-2">
          {commands.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              No commands yet. Click "Add Command" to create one.
            </div>
          ) : (
            commands.map((command, index) => (
              <motion.div
                key={command.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.03 }}
                className="group flex items-center gap-4 p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
              >
                <Terminal className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <div className="flex-1 min-w-0" onClick={() => handleEdit(command.id, 'command')}>
                  <h3 className="font-medium truncate cursor-pointer hover:text-primary">{command.title}</h3>
                  <code className="text-sm text-muted-foreground font-mono truncate block">
                    {command.command}
                  </code>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <div className="flex gap-1">
                    {command.tags.slice(0, 2).map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="opacity-0 group-hover:opacity-100"
                    onClick={() => handleCopy(command.command)}
                  >
                    <Copy className="h-3 w-3 mr-1" />
                    Copy
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-6 w-6">
                        <MoreHorizontal className="h-3 w-3" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEdit(command.id, 'command')}>
                        <Edit2 className="h-4 w-4 mr-2" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(command.id, 'command')}>
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </motion.div>
            ))
          )}
        </div>
      );

    default:
      return null;
  }
}
