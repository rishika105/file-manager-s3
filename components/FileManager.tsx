"use client";

import { useState, useRef } from "react";
import BreadcrumbNav from "./breadcrumb-nav";
import FileListItem from "./file-list-item";
import UploadArea from "./upload-area";

interface S3File {
  Key: string;
  Size: number;
  LastModified: string;
}

interface FileManagerProps {
  initialFiles: S3File[];
  initialFolders: string[];
}

export default function FileManager({
  initialFiles,
  initialFolders,
}: FileManagerProps) {
  const [currentPath, setCurrentPath] = useState("");
  const [files, setFiles] = useState<S3File[]>(initialFiles);
  const [folders, setFolders] = useState<string[]>(initialFolders);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [showUpload, setShowUpload] = useState(false);
  const [view, setView] = useState<"list" | "grid">("list");

  const handleNavigate = (folderPath: string) => {
    setCurrentPath(folderPath);
    setSelectedItems(new Set());
  };

  const handleBreadcrumb = (index: number) => {
    const parts = currentPath.split("/").filter(Boolean);
    const newPath = index < 0 ? "" : parts.slice(0, index + 1).join("/") + "/";
    setCurrentPath(newPath);
    setSelectedItems(new Set());
  };

  const filteredFiles = files.filter((f) =>
    f.Key.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const filteredFolders = folders.filter((f) =>
    f.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatSize = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sz = ["B", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return (bytes / Math.pow(k, i)).toFixed(1) + " " + sz[i];
  };

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  const toggleSelect = (key: string, selected: boolean) => {
    const n = new Set(selectedItems);
    selected ? n.add(key) : n.delete(key);
    setSelectedItems(n);
  };

  const selectAll = () => {
    if (selectedItems.size === filteredFiles.length) {
      setSelectedItems(new Set());
    } else {
      setSelectedItems(new Set(filteredFiles.map((f) => f.Key)));
    }
  };

  const totalSize = filteredFiles.reduce((acc, f) => acc + f.Size, 0);

  return (
    <div className="fm-root">
      {/* Sidebar */}
      <aside className="fm-sidebar">
        <div className="fm-logo">
          <span className="fm-logo-icon">◈</span>
          <div>
            <span className="fm-logo-title">S3 Vault</span>
            <span className="fm-logo-sub">File Manager</span>
          </div>
        </div>

        <nav className="fm-nav">
          <div className="fm-nav-section">WORKSPACE</div>
          <button className="fm-nav-item fm-nav-active">
            <span className="fm-nav-icon">⊞</span> All Files
          </button>
          <button className="fm-nav-item">
            <span className="fm-nav-icon">⋯</span> Recent
          </button>
          <button className="fm-nav-item">
            <span className="fm-nav-icon">★</span> Starred
          </button>
          <button className="fm-nav-item">
            <span className="fm-nav-icon">⊘</span> Trash
          </button>
        </nav>

        <div className="fm-sidebar-footer">
          <div className="fm-storage-bar">
            <div className="fm-storage-label">
              <span>Storage</span>
              <span className="fm-storage-used">{formatSize(totalSize)}</span>
            </div>
            <div className="fm-storage-track">
              <div className="fm-storage-fill" style={{ width: "34%" }} />
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="fm-main">
        {/* Topbar */}
        <header className="fm-topbar">
          <BreadcrumbNav
            currentPath={currentPath}
            onNavigate={handleBreadcrumb}
          />
          <div className="fm-topbar-actions">
            <div className="fm-search-wrap">
              <span className="fm-search-icon">⌕</span>
              <input
                className="fm-search"
                placeholder="Search files..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button
              className={`fm-view-btn ${view === "list" ? "active" : ""}`}
              onClick={() => setView("list")}
              title="List view"
            >
              ☰
            </button>
            <button
              className={`fm-view-btn ${view === "grid" ? "active" : ""}`}
              onClick={() => setView("grid")}
              title="Grid view"
            >
              ⊞
            </button>
            <button
              className="fm-upload-btn"
              onClick={() => setShowUpload(!showUpload)}
            >
              <span>↑</span> Upload
            </button>
          </div>
        </header>

        {/* Upload Panel */}
        {showUpload && (
          <div className="fm-upload-panel">
            <UploadArea
              onClose={() => setShowUpload(false)}
              currentPath={currentPath}
            />
          </div>
        )}

        {/* Stats bar */}
        <div className="fm-stats-bar">
          <div className="fm-stat">
            <span className="fm-stat-num">{filteredFolders.length}</span>
            <span className="fm-stat-label">Folders</span>
          </div>
          <div className="fm-stat-divider" />
          <div className="fm-stat">
            <span className="fm-stat-num">{filteredFiles.length}</span>
            <span className="fm-stat-label">Files</span>
          </div>
          <div className="fm-stat-divider" />
          <div className="fm-stat">
            <span className="fm-stat-num">{formatSize(totalSize)}</span>
            <span className="fm-stat-label">Total Size</span>
          </div>
          {selectedItems.size > 0 && (
            <>
              <div className="fm-stat-divider" />
              <div className="fm-stat fm-stat-selected">
                <span className="fm-stat-num">{selectedItems.size}</span>
                <span className="fm-stat-label">Selected</span>
              </div>
              <div className="fm-selection-actions">
                <button className="fm-action-btn">↓ Download</button>
                <button className="fm-action-btn fm-action-danger">
                  ✕ Delete
                </button>
              </div>
            </>
          )}
        </div>

        {/* Content */}
        <div className="fm-content">
          {filteredFiles.length === 0 && filteredFolders.length === 0 ? (
            <div className="fm-empty">
              <div className="fm-empty-icon">◫</div>
              <h3>No files found</h3>
              <p>
                {searchQuery
                  ? "Try a different search term"
                  : "This folder is empty"}
              </p>
            </div>
          ) : (
            <>
              {/* Folders */}
              {filteredFolders.length > 0 && (
                <section className="fm-section">
                  <div className="fm-section-header">
                    <span className="fm-section-title">FOLDERS</span>
                    <span className="fm-section-count">
                      {filteredFolders.length}
                    </span>
                  </div>
                  <div className={view === "grid" ? "fm-grid" : "fm-list"}>
                    {filteredFolders.map((folder) => (
                      <div
                        key={folder}
                        className={
                          view === "grid" ? "fm-folder-card" : "fm-folder-row"
                        }
                        onClick={() => handleNavigate(folder)}
                      >
                        <span className="fm-folder-icon">⊟</span>
                        <span className="fm-folder-name">
                          {folder.replace(/\/$/, "")}
                        </span>
                        {view === "list" && (
                          <span className="fm-folder-arrow">›</span>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Files */}
              {filteredFiles.length > 0 && (
                <section className="fm-section">
                  <div className="fm-section-header">
                    <span className="fm-section-title">FILES</span>
                    <span className="fm-section-count">
                      {filteredFiles.length}
                    </span>
                    {view === "list" && (
                      <button className="fm-select-all" onClick={selectAll}>
                        {selectedItems.size === filteredFiles.length
                          ? "Deselect All"
                          : "Select All"}
                      </button>
                    )}
                  </div>

                  {view === "list" && (
                    <div className="fm-table-header">
                      <span className="fm-th fm-th-name">NAME</span>
                      <span className="fm-th">SIZE</span>
                      <span className="fm-th">MODIFIED</span>
                      <span className="fm-th fm-th-actions"></span>
                    </div>
                  )}

                  <div className={view === "grid" ? "fm-grid" : "fm-list"}>
                    {filteredFiles.map((file) => (
                      <FileListItem
                        key={file.Key}
                        file={file}
                        view={view}
                        isSelected={selectedItems.has(file.Key)}
                        onSelect={(s) => toggleSelect(file.Key, s)}
                        formatFileSize={formatSize}
                        formatDate={formatDate}
                      />
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
