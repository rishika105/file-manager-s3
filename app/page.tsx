"use client";

import { useEffect, useState } from "react";
import FileManager from "../components/FileManager";

interface S3File {
  Key: string;
  Size: number;
  LastModified: string;
}

interface S3Data {
  files: S3File[];
  folders: string[];
}

export default function Page() {
  const [data, setData] = useState<S3Data>({ files: [], folders: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchS3Data = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/objects");
        if (!response.ok) throw new Error(`API error: ${response.statusText}`);
        const result = await response.json();
        setData(result);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load S3 data");
      } finally {
        setLoading(false);
      }
    };
    fetchS3Data();
  }, []);

  if (loading) {
    return (
      <div className="loader-screen">
        <div className="loader-inner">
          <div className="loader-ring" />
          <p className="loader-text">Connecting to bucket...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="loader-screen">
        <div className="error-box">
          <span className="error-icon">✗</span>
          <h2>Connection Failed</h2>
          <p>{error}</p>
          <small>Ensure API is running at /api/objects</small>
        </div>
      </div>
    );
  }

  return (
    <FileManager initialFiles={data.files} initialFolders={data.folders} />
  );
}
