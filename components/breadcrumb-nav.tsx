'use client';

import { Home, ChevronRight } from 'lucide-react';

interface BreadcrumbNavProps {
  currentPath: string;
  onNavigate: (index: number) => void;
}

export default function BreadcrumbNav({ currentPath, onNavigate }: BreadcrumbNavProps) {
  const parts = currentPath.split('/').filter(Boolean);

  return (
    <div className="flex items-center gap-2 text-sm">
      <button
        onClick={() => onNavigate(-1)}
        className="flex items-center gap-1 text-primary hover:text-primary/80 transition-colors"
      >
        <Home className="w-4 h-4" />
        <span>Root</span>
      </button>

      {parts.map((part, index) => (
        <div key={index} className="flex items-center gap-2">
          <ChevronRight className="w-4 h-4 text-muted-foreground" />
          <button
            onClick={() => onNavigate(index)}
            className="text-muted-foreground hover:text-primary transition-colors"
          >
            {part}
          </button>
        </div>
      ))}
    </div>
  );
}
