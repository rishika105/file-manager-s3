'use client';

import { useState, useRef } from 'react';
import { Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface UploadAreaProps {
  onClose: () => void;
  currentPath: string;
}

export default function UploadArea({ onClose, currentPath }: UploadAreaProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    setSelectedFiles((prev) => [...prev, ...files]);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setSelectedFiles((prev) => [...prev, ...files]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    // This would typically call your backend API
    console.log('Uploading files to:', currentPath, selectedFiles);
    alert(`Ready to upload ${selectedFiles.length} file(s) to ${currentPath || 'root'}`);
    setSelectedFiles([]);
    onClose();
  };

  return (
    <div className="space-y-4">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
          isDragging
            ? 'border-primary bg-primary/10'
            : 'border-border hover:border-primary/50 bg-card/50'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          onChange={handleFileSelect}
          className="hidden"
        />
        <Upload className="w-8 h-8 mx-auto mb-2 text-primary" />
        <p className="text-foreground font-medium">Drop files here or click to select</p>
        <p className="text-sm text-muted-foreground mt-1">
          {currentPath ? `Uploading to: ${currentPath}` : 'Uploading to: root'}
        </p>
      </div>

      {selectedFiles.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm font-medium text-foreground">{selectedFiles.length} file(s) selected</p>
          <div className="max-h-48 overflow-y-auto space-y-2">
            {selectedFiles.map((file, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-input rounded-lg border border-border"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground truncate">{file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {(file.size / 1024).toFixed(2)} KB
                  </p>
                </div>
                <button
                  onClick={() => removeFile(index)}
                  className="ml-2 p-1 hover:bg-secondary rounded transition-colors"
                >
                  <X className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <Button
              onClick={handleUpload}
              className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Upload Files
            </Button>
            <Button
              onClick={() => {
                setSelectedFiles([]);
                onClose();
              }}
              variant="outline"
              className="border-border text-foreground hover:bg-secondary"
            >
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
