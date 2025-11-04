import type { Version } from "@/lib/types";
import { cn } from "@/lib/utils";

interface VersionHistoryProps {
  versions: Version[];
  onSelectVersion: (version: Version) => void;
  currentVersionId: string | null;
  side: 'left' | 'right';
  label?: string;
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
  label = "W.O."
}: VersionHistoryProps) {

  const containerStyle: React.CSSProperties = {
    transformStyle: 'preserve-3d',
    perspective: '1000px',
    width: '96px', 
    height: '144px',
  };

  if (versions.length === 0) {
      return null;
  }

  const baseRotation = side === 'left' ? 30 : -30;
  const reversedVersions = [...versions].reverse();

  return (
    <div className="relative" style={containerStyle}>
      {reversedVersions.map((version, index) => {
        const isSelected = version.id === currentVersionId;
        const zIndex = reversedVersions.length - index;
        
        const totalVersions = reversedVersions.length;
        const depthFactor = 15;
        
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

        const isOriginal = index === 0;
        const cardLabel = side === 'left' && isOriginal ? "Original" : `${label} ${index + 1}`;
        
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
            <VersionCard label={cardLabel} />
          </div>
        );
      })}
    </div>
  );
}
