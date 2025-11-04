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
                    <VersionCard label="Original W.O." />
                </div>
            </div>
        )
      }
      return null;
  }

  const baseRotation = side === 'left' ? 30 : -30;

  return (
    <div className="relative" style={containerStyle}>
      {versions.map((version, index) => {
        const isSelected = version.id === currentVersionId;
        const zIndex = versions.length - index;
        
        const totalVersions = versions.length;
        const depthFactor = 15;
        const maxOffset = (totalVersions - 1) * depthFactor;
        
        // Stagger the cards from the center
        const centerIndex = Math.floor(totalVersions / 2);
        const staggerOffset = (index - centerIndex) * depthFactor;

        // Base rotation towards the center
        let rotation = isSelected ? 0 : (side === 'left' ? 30 : -30);
        if (isSelected) {
            rotation = side === 'left' ? 15 : -15;
        }

        const transform = `
            translateX(${staggerOffset}px) 
            translateZ(${-Math.abs(staggerOffset)}px)
            rotateY(${rotation}deg)
        `;
        
        return (
          <div
            key={version.id}
            onClick={() => onSelectVersion(version)}
            className={cn(
              "absolute w-full h-full cursor-pointer transition-transform duration-300 ease-in-out",
              isSelected && "ring-2 ring-primary rounded-lg"
            )}
            style={{
              transform: transform,
              zIndex: isSelected ? zIndex + 10 : zIndex,
            }}
          >
            <VersionCard label={`W.O. ${versions.length - index}`} />
          </div>
        );
      })}
    </div>
  );
}
