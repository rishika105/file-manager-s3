'use client';

import { useState } from 'react';
import { FileIcon, MoreVertical, Trash2, Download, Copy } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface S3File {
  Key: string;
  Size: number;
  LastModified: string;
}

interface FileListItemProps {
  file: S3File;
  isSelected: boolean;
  onSelect: (selected: boolean) => void;
  formatFileSize: (bytes: number) => string;
  formatDate: (dateString: string) => string;
}

export default function FileListItem({
  file,
  isSelected,
  onSelect,
  formatFileSize,
  formatDate,
}: FileListItemProps) {
  const getFileIcon = (fileName: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    const iconColor = 'w-5 h-5';

    // Return icon based on file type
    return <FileIcon className={`${iconColor} text-primary`} />;
  };

  return (
    <div className={`flex items-center gap-4 px-4 py-3 rounded-lg transition-colors group ${
      isSelected ? 'bg-secondary' : 'hover:bg-secondary'
    }`}>
      <Checkbox
        checked={isSelected}
        onCheckedChange={(checked) => onSelect(checked as boolean)}
        className="border-muted-foreground"
      />

      <div className="flex-shrink-0">
        {getFileIcon(file.Key)}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-foreground font-medium truncate">{file.Key}</p>
        <p className="text-xs text-muted-foreground">
          {formatFileSize(file.Size)} • {formatDate(file.LastModified)}
        </p>
      </div>

      <div className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="p-1 hover:bg-card rounded transition-colors">
              <MoreVertical className="w-4 h-4 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="bg-card border-border">
            <DropdownMenuItem className="text-foreground hover:bg-secondary cursor-pointer">
              <Download className="w-4 h-4 mr-2" />
              Download
            </DropdownMenuItem>
            <DropdownMenuItem className="text-foreground hover:bg-secondary cursor-pointer">
              <Copy className="w-4 h-4 mr-2" />
              Copy URL
            </DropdownMenuItem>
            <DropdownMenuItem className="text-destructive hover:bg-secondary cursor-pointer">
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
