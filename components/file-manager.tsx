'use client';

import { useState } from 'react';
import { FileIcon, FolderIcon, UploadCloud, ChevronRight, Search, MoreVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import FileListItem from './file-list-item';
import BreadcrumbNav from './breadcrumb-nav';
import UploadArea from './upload-area';

interface S3File {
  Key: string;
  Size: number;
  LastModified: string;
}

interface FileManagerProps {
  initialFiles: S3File[];
  initialFolders: string[];
}

export default function FileManager({ initialFiles, initialFolders }: FileManagerProps) {
  const [currentPath, setCurrentPath] = useState<string>('');
  const [files, setFiles] = useState<S3File[]>(initialFiles);
  const [folders, setFolders] = useState<string[]>(initialFolders);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [showUploadArea, setShowUploadArea] = useState(false);

  const handleNavigateToFolder = (folderPath: string) => {
    setCurrentPath(folderPath);
    setSelectedItems(new Set());
  };

  const handleBreadcrumbClick = (index: number) => {
    const parts = currentPath.split('/').filter(Boolean);
    const newPath = parts.slice(0, index + 1).join('/') + (index >= 0 ? '/' : '');
    setCurrentPath(newPath);
    setSelectedItems(new Set());
  };

  const filteredFiles = files.filter(file =>
    file.Key.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredFolders = folders.filter(folder =>
    folder.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border p-6 bg-card">
        <h1 className="text-2xl font-bold text-foreground mb-4">S3 File Manager</h1>
        <div className="flex gap-4 items-center">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Search files and folders..."
              className="pl-10 bg-input border-border text-foreground placeholder:text-muted-foreground"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button
            onClick={() => setShowUploadArea(!showUploadArea)}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <UploadCloud className="w-4 h-4 mr-2" />
            Upload
          </Button>
        </div>
      </div>

      {/* Upload Area */}
      {showUploadArea && (
        <div className="border-b border-border p-6 bg-card/50">
          <UploadArea onClose={() => setShowUploadArea(false)} currentPath={currentPath} />
        </div>
      )}

      {/* Breadcrumb Navigation */}
      <div className="px-6 py-4 border-b border-border bg-background">
        <BreadcrumbNav currentPath={currentPath} onNavigate={handleBreadcrumbClick} />
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto p-6">
        {filteredFiles.length === 0 && filteredFolders.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <FileIcon className="w-16 h-16 text-muted mb-4" />
            <h2 className="text-xl font-semibold text-foreground mb-2">No files found</h2>
            <p className="text-muted-foreground">Try adjusting your search or upload new files</p>
          </div>
        ) : (
          <div className="space-y-2">
            {/* Folders Section */}
            {filteredFolders.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground mb-3 px-4">FOLDERS</h3>
                <div className="space-y-1">
                  {filteredFolders.map((folder) => (
                    <div
                      key={folder}
                      onClick={() => handleNavigateToFolder(folder)}
                      className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-secondary cursor-pointer transition-colors group"
                    >
                      <FolderIcon className="w-5 h-5 text-primary flex-shrink-0" />
                      <span className="text-foreground flex-1 font-medium">{folder.replace(/\/$/, '')}</span>
                      <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Files Section */}
            {filteredFiles.length > 0 && (
              <div>
                {filteredFolders.length > 0 && <div className="py-2" />}
                <h3 className="text-sm font-semibold text-muted-foreground mb-3 px-4">FILES</h3>
                <div className="space-y-1">
                  {filteredFiles.map((file) => (
                    <FileListItem
                      key={file.Key}
                      file={file}
                      isSelected={selectedItems.has(file.Key)}
                      onSelect={(selected) => {
                        const newSelected = new Set(selectedItems);
                        if (selected) {
                          newSelected.add(file.Key);
                        } else {
                          newSelected.delete(file.Key);
                        }
                        setSelectedItems(newSelected);
                      }}
                      formatFileSize={formatFileSize}
                      formatDate={formatDate}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-border p-4 bg-card text-sm text-muted-foreground">
        <div className="flex justify-between items-center">
          <span>{filteredFiles.length} files, {filteredFolders.length} folders</span>
          {selectedItems.size > 0 && (
            <span className="text-primary font-medium">{selectedItems.size} selected</span>
          )}
        </div>
      </div>
    </div>
  );
}
