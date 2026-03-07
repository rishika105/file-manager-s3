"use client";

import { useState } from "react";

interface S3File {
  Key: string;
  Size: number;
  LastModified: string;
}

interface FileListItemProps {
  file: S3File;
  view: "list" | "grid";
  isSelected: boolean;
  onSelect: (selected: boolean) => void;
  formatFileSize: (bytes: number) => string;
  formatDate: (dateString: string) => string;
}

function getFileType(key: string): {
  icon: string;
  color: string;
  label: string;
} {
  const ext = key.split(".").pop()?.toLowerCase() ?? "";
  const types: Record<string, { icon: string; color: string; label: string }> =
    {
      // Images
      jpg: { icon: "◼", color: "#e07b54", label: "IMG" },
      jpeg: { icon: "◼", color: "#e07b54", label: "IMG" },
      png: { icon: "◼", color: "#e07b54", label: "IMG" },
      gif: { icon: "◼", color: "#e07b54", label: "GIF" },
      webp: { icon: "◼", color: "#e07b54", label: "IMG" },
      svg: { icon: "◼", color: "#e07b54", label: "SVG" },
      // Video
      mp4: { icon: "▶", color: "#a855f7", label: "VID" },
      mov: { icon: "▶", color: "#a855f7", label: "VID" },
      avi: { icon: "▶", color: "#a855f7", label: "VID" },
      mkv: { icon: "▶", color: "#a855f7", label: "VID" },
      // Audio
      mp3: { icon: "♪", color: "#3b82f6", label: "AUD" },
      wav: { icon: "♪", color: "#3b82f6", label: "AUD" },
      flac: { icon: "♪", color: "#3b82f6", label: "AUD" },
      // Docs
      pdf: { icon: "⊡", color: "#ef4444", label: "PDF" },
      doc: { icon: "⊡", color: "#2563eb", label: "DOC" },
      docx: { icon: "⊡", color: "#2563eb", label: "DOC" },
      xls: { icon: "⊡", color: "#16a34a", label: "XLS" },
      xlsx: { icon: "⊡", color: "#16a34a", label: "XLS" },
      ppt: { icon: "⊡", color: "#ea580c", label: "PPT" },
      pptx: { icon: "⊡", color: "#ea580c", label: "PPT" },
      // Code
      js: { icon: "⟨⟩", color: "#f59e0b", label: "JS" },
      ts: { icon: "⟨⟩", color: "#3b82f6", label: "TS" },
      jsx: { icon: "⟨⟩", color: "#06b6d4", label: "JSX" },
      tsx: { icon: "⟨⟩", color: "#06b6d4", label: "TSX" },
      py: { icon: "⟨⟩", color: "#10b981", label: "PY" },
      json: { icon: "⟨⟩", color: "#f59e0b", label: "JSON" },
      // Archives
      zip: { icon: "⊞", color: "#84cc16", label: "ZIP" },
      tar: { icon: "⊞", color: "#84cc16", label: "TAR" },
      gz: { icon: "⊞", color: "#84cc16", label: "GZ" },
    };
  return (
    types[ext] ?? {
      icon: "◎",
      color: "#a0a0a0",
      label: ext.toUpperCase() || "FILE",
    }
  );
}

export default function FileListItem({
  file,
  view,
  isSelected,
  onSelect,
  formatFileSize,
  formatDate,
}: FileListItemProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { icon, color, label } = getFileType(file.Key);
  const fileName = file.Key.split("/").pop() || file.Key;

  if (view === "grid") {
    return (
      <div
        className={`fm-file-card ${isSelected ? "fm-file-card-selected" : ""}`}
        onClick={() => onSelect(!isSelected)}
      >
        <div className="fm-file-card-icon" style={{ color }}>
          <span className="fm-file-card-ext-icon">{icon}</span>
          <span
            className="fm-file-card-label"
            style={{ backgroundColor: color + "22", color }}
          >
            {label}
          </span>
        </div>
        <div className="fm-file-card-info">
          <p className="fm-file-card-name" title={fileName}>
            {fileName}
          </p>
          <p className="fm-file-card-meta">{formatFileSize(file.Size)}</p>
        </div>
        {isSelected && <div className="fm-file-card-check">✓</div>}
      </div>
    );
  }

  return (
    <div className={`fm-file-row ${isSelected ? "fm-file-row-selected" : ""}`}>
      <label className="fm-file-check">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={(e) => onSelect(e.target.checked)}
          className="fm-checkbox"
        />
        <span className="fm-checkbox-custom" />
      </label>

      <div className="fm-file-icon-wrap" style={{ color }}>
        <span className="fm-file-type-icon">{icon}</span>
        <span
          className="fm-file-ext"
          style={{ color, borderColor: color + "44" }}
        >
          {label}
        </span>
      </div>

      <div className="fm-file-name-cell">
        <span className="fm-file-name" title={file.Key}>
          {fileName}
        </span>
        {file.Key.includes("/") && (
          <span className="fm-file-path">
            {file.Key.substring(0, file.Key.lastIndexOf("/") + 1)}
          </span>
        )}
      </div>

      <span className="fm-file-size">{formatFileSize(file.Size)}</span>
      <span className="fm-file-date">{formatDate(file.LastModified)}</span>

      <div className="fm-file-actions">
        <button
          className="fm-action-icon"
          title="Download"
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          ↓
        </button>
        <button
          className="fm-action-icon"
          title="Copy URL"
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          ⎘
        </button>
        <div className="fm-action-menu-wrap">
          <button
            className="fm-action-icon"
            title="More"
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen(!menuOpen);
            }}
          >
            ⋯
          </button>
          {menuOpen && (
            <div
              className="fm-dropdown"
              onMouseLeave={() => setMenuOpen(false)}
            >
              <button className="fm-dropdown-item">↓ Download</button>
              <button className="fm-dropdown-item">⎘ Copy URL</button>
              <button className="fm-dropdown-item">✎ Rename</button>
              <button className="fm-dropdown-item fm-dropdown-danger">
                ✕ Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
