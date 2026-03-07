'use client';

interface BreadcrumbNavProps {
  currentPath: string;
  onNavigate: (index: number) => void;
}

export default function BreadcrumbNav({ currentPath, onNavigate }: BreadcrumbNavProps) {
  const parts = currentPath.split('/').filter(Boolean);

  return (
    <nav className="fm-breadcrumb">
      <button className="fm-breadcrumb-item fm-breadcrumb-root" onClick={() => onNavigate(-1)}>
        <span className="fm-bc-icon">⌂</span> Root
      </button>
      {parts.map((part, i) => (
        <span key={i} className="fm-breadcrumb-entry">
          <span className="fm-breadcrumb-sep">›</span>
          <button
            className={`fm-breadcrumb-item ${i === parts.length - 1 ? 'fm-breadcrumb-current' : ''}`}
            onClick={() => onNavigate(i)}
          >
            {part}
          </button>
        </span>
      ))}
    </nav>
  );
}