"use client";

import { useState, useRef, DragEvent } from "react";

interface UploadAreaProps {
  onClose: () => void;
  currentPath: string;
}

interface UploadFile {
  file: File;
  progress: number;
  status: "pending" | "uploading" | "done" | "error";
}

export default function UploadArea({ onClose, currentPath }: UploadAreaProps) {
  const [dragging, setDragging] = useState(false);
  const [uploads, setUploads] = useState<UploadFile[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = (files: FileList | null) => {
    if (!files) return;
    const newUploads = Array.from(files).map((file) => ({
      file,
      progress: 0,
      status: "pending" as const,
    }));
    setUploads((prev) => [...prev, ...newUploads]);
    // Simulate upload progress for demo
    newUploads.forEach((u, idx) => {
      const i = uploads.length + idx;
      simulateUpload(i);
    });
  };

  const simulateUpload = (index: number) => {
    let progress = 0;
    setUploads((prev) =>
      prev.map((u, i) => (i === index ? { ...u, status: "uploading" } : u))
    );
    const interval = setInterval(() => {
      progress += Math.random() * 25 + 5;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setUploads((prev) =>
          prev.map((u, i) =>
            i === index ? { ...u, progress: 100, status: "done" } : u
          )
        );
      } else {
        setUploads((prev) =>
          prev.map((u, i) =>
            i === index ? { ...u, progress: Math.min(progress, 99) } : u
          )
        );
      }
    }, 300);
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / 1048576).toFixed(1) + " MB";
  };

  return (
    <div className="fm-upload-area">
      <div className="fm-upload-header">
        <span className="fm-upload-title">
          ↑ Upload to {currentPath || "root"}
        </span>
        <button className="fm-upload-close" onClick={onClose}>
          ✕
        </button>
      </div>

      <div
        className={`fm-drop-zone ${dragging ? "fm-drop-zone-active" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          className="fm-file-input"
          onChange={(e) => addFiles(e.target.files)}
        />
        <span className="fm-drop-icon">⊕</span>
        <p className="fm-drop-text">
          {dragging
            ? "Release to upload"
            : "Drag files here or click to browse"}
        </p>
        <p className="fm-drop-sub">Any file type supported</p>
      </div>

      {uploads.length > 0 && (
        <div className="fm-upload-list">
          {uploads.map((u, i) => (
            <div key={i} className="fm-upload-item">
              <div className="fm-upload-item-info">
                <span className="fm-upload-item-name">{u.file.name}</span>
                <span className="fm-upload-item-size">
                  {formatSize(u.file.size)}
                </span>
                <span
                  className={`fm-upload-status fm-upload-status-${u.status}`}
                >
                  {u.status === "done"
                    ? "✓ Done"
                    : u.status === "error"
                      ? "✕ Error"
                      : u.status === "uploading"
                        ? `${Math.round(u.progress)}%`
                        : "Pending"}
                </span>
              </div>
              {u.status === "uploading" && (
                <div className="fm-progress-track">
                  <div
                    className="fm-progress-fill"
                    style={{ width: `${u.progress}%` }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
