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
        <div className="w-72 h-80 bg-card border rounded-lg shadow-md flex items-center justify-center relative overflow-hidden group">
             <div className="absolute inset-0 bg-card opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <span className="text-muted-foreground text-2xl z-10 opacity-100 group-hover:opacity-0 transition-opacity duration-300">
                {label.startsWith("W.O") ? `W.O. ${label.split(' ')[1]}`.substring(0, 4) : "Orig."}
            </span>
            <span className="absolute inset-0 flex items-center justify-center text-accent-foreground text-2xl font-bold z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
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
    width: '288px', 
    height: '320px',
  };

  if (versions.length === 0) {
      return null;
  }

  const reversedVersions = [...versions].reverse();

  return (
    <div className="relative group/history" style={containerStyle}>
      {reversedVersions.map((version, index) => {
        const isSelected = version.id === currentVersionId;
        const zIndex = reversedVersions.length - index;
        
        const totalVersions = reversedVersions.length;
        const depthFactor = 25; 
        
        const centerIndex = Math.floor(totalVersions / 2);
        const staggerOffset = (index - centerIndex) * depthFactor;

        let rotation = isSelected ? 0 : (side === 'left' ? 30 : -30);
        if (isSelected) {
            rotation = side === 'left' ? 15 : -15;
        }

        const baseTransform = `
            translateX(${staggerOffset}px) 
            translateZ(${-Math.abs(staggerOffset)}px)
            rotateY(${rotation}deg)
        `;

        const hoverTransform = `
            translateX(${staggerOffset * 1.5}px)
            translateZ(20px)
            rotateY(${side === 'left' ? 10 : -10}deg)
            scale(1.05)
        `;


        const isOriginal = index === 0;
        const cardLabel = side === 'left' && isOriginal ? "Original" : `${label} ${index}`;
        
        return (
          <div
            key={version.id}
            onClick={() => onSelectVersion(version)}
            className={cn(
              "absolute w-full h-full cursor-pointer transition-transform duration-300 ease-in-out",
              "group-hover/history:hover:!transform-none group-hover/history:hover:z-50",
               isSelected && "ring-2 ring-primary rounded-lg"
            )}
            style={{
              transform: baseTransform,
              zIndex: isSelected ? zIndex + 10 : zIndex,
            }}
          >
            <style>
              {`
                .group\\/history:hover > div:hover {
                    transform: ${hoverTransform} !important;
                }
              `}
            </style>
            <VersionCard label={cardLabel} />
          </div>
        );
      })}
    </div>
  );
}
