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
        <div className="w-24 h-36 bg-card border rounded-lg shadow-md flex items-center justify-center">
            <span className="text-muted-foreground -rotate-90" style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}>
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

  const containerStyle: React.CSSProperties = {
    transformStyle: 'preserve-3d',
    perspective: '1000px',
    width: '96px', 
    height: '144px',
  };

  if (versions.length === 0) {
      if (side === 'left') {
        return (
             <div style={containerStyle}>
                <div style={{ transform: `rotateY(30deg)` }}>
                    <VersionCard label="Original" />
                </div>
            </div>
        )
      }
      return null;
  }

  const baseRotation = side === 'left' ? 30 : -30;

  return (
    <div style={containerStyle}>
      {versions.map((version, index) => {
        const isSelected = version.id === currentVersionId;
        const zIndex = versions.length - index;
        const offset = index * -15;
        const rotation = isSelected ? baseRotation -10 : baseRotation;
        
        return (
          <div
            key={version.id}
            onClick={() => onSelectVersion(version)}
            className={cn(
              "absolute w-full h-full cursor-pointer transition-transform duration-300 ease-in-out",
              isSelected && "ring-2 ring-primary rounded-lg"
            )}
            style={{
              transform: `translateX(${offset}px) translateZ(${offset}px) rotateY(${rotation}deg)`,
              zIndex: zIndex,
            }}
          >
            <VersionCard label={`Version ${versions.length - index}`} />
          </div>
        );
      })}
    </div>
  );
}
