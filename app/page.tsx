"use client";

import { useEffect, useState } from "react";
import FileManager from "@/components/file-manager";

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
        const response = await fetch("http://localhost:3000/api/objects");

        if (!response.ok) {
          throw new Error(`API error: ${response.statusText}`);
        }

        const result = await response.json();
        setData(result);
        setError(null);
      } catch (err) {
        console.error("[v0] API fetch error:", err);
        setError(err instanceof Error ? err.message : "Failed to load S3 data");
      } finally {
        setLoading(false);
      }
    };

    fetchS3Data();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading S3 files...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center max-w-md">
          <div className="w-12 h-12 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-destructive text-xl">⚠️</span>
          </div>
          <h2 className="text-xl font-semibold mb-2">Error Loading Files</h2>
          <p className="text-muted-foreground mb-4">{error}</p>
          <p className="text-sm text-muted-foreground">
            Make sure the API is running at localhost:3000/api/objects
          </p>
        </div>
      </div>
    );
  }

  return (
    <FileManager initialFiles={data.files} initialFolders={data.folders} />
  );
}
