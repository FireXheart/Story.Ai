import type { Version } from "@/lib/types";
import { cn } from "@/lib/utils";

interface VersionHistoryProps {
  versions: Version[];
  onSelectVersion: (version: Version) => void;
  currentVersionId: string | null;
  side: 'left' | 'right';
}

function VersionCard({ label }: { label: string }) {
    return (
        <div className="w-24 h-36 bg-card border rounded-lg shadow-md flex items-center justify-center -rotate-90 origin-center">
            <span className="text-muted-foreground -rotate-180 transform-gpu" style={{ writingMode: 'vertical-rl' }}>
                {label}
            </span>
        </div>
    );
}

export function VersionHistory({
  versions,
  onSelectVersion,
  currentVersionId,
  side,
}: VersionHistoryProps) {

  const perspective = side === 'left' ? '800px' : '-800px';
  const rotateY = side === 'left' ? '-45deg' : '45deg';
  const translateX = side === 'left' ? '-50%' : '50%';

  if (versions.length === 0) {
      if (side === 'left') {
        return (
             <div style={{ transform: `perspective(${perspective}) rotateY(${rotateY}) translateX(${translateX})`, transformStyle: 'preserve-3d' }}>
                <div style={{ transform: `translateZ(0px)` }}>
                    <VersionCard label="Original" />
                </div>
            </div>
        )
      }
      return null;
  }

  return (
    <div className="relative w-24 h-48" style={{ transform: `perspective(${perspective}) rotateY(${rotateY}) translateX(${translateX})`, transformStyle: 'preserve-3d' }}>
      {versions.map((version, index) => (
        <div
          key={version.id}
          onClick={() => onSelectVersion(version)}
          className={cn(
            "absolute w-full h-full cursor-pointer transition-all duration-300 ease-in-out",
            version.id === currentVersionId && "ring-2 ring-primary rounded-lg"
          )}
          style={{
            transform: `translateZ(${index * -20}px)`,
            zIndex: versions.length - index,
          }}
        >
          <VersionCard label={side === 'left' ? `Version ${versions.length - index}` : `Version ${index + 1}`} />
        </div>
      ))}
    </div>
  );
}
