import type { Version } from "@/lib/types";
import { cn } from "@/lib/utils";

interface VersionHistoryProps {
  versions: Version[];
  onSelectVersion: (version: Version) => void;
  currentVersionId: string | null;
  side: 'left' | 'right';
  label?: string;
}

function VersionCard({ label, isVisible, side }: { label: string, isVisible: boolean, side: 'left' | 'right' }) {
    return (
        <div className={cn(
            "w-72 h-80 bg-card border rounded-lg shadow-md flex items-center justify-center relative overflow-hidden transition-all duration-300",
            !isVisible && "opacity-0"
        )}>
             <div className="absolute inset-0 bg-card"></div>
             <span className={cn(
                "absolute text-muted-foreground text-lg transition-transform duration-300 w-full text-center group-hover/card:opacity-100 opacity-0",
                side === 'left' ? "rotate-90" : "-rotate-90",
             )}>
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
    width: '288px', 
    height: '384px',
    position: 'relative'
  };

  if (versions.length === 0) {
      return (
        <div style={containerStyle}>
            <div className="absolute inset-0 flex items-center justify-center">
                <VersionCard label={label.startsWith("Approved") ? "Approved" : "History"} isVisible={false} side={side} />
            </div>
        </div>
      );
  }

  const reversedVersions = [...versions].reverse();

  return (
    <div className="relative group/history flex items-center justify-center" style={containerStyle}>
      {reversedVersions.map((version, index) => {
        const isSelected = version.id === currentVersionId;
        const totalVersions = reversedVersions.length;
        const zIndex = isSelected ? totalVersions + 1 : totalVersions - index;
        
        const perspective = 1000;
        const xOffset = side === 'left' ? -10 : 10;
        const rotationY = side === 'left' ? 45 : -45;

        // Base transform for each card in the stack
        const stackTransform = `
          perspective(${perspective}px)
          translateX(${xOffset * index}px)
          rotateY(${rotationY}deg)
          scale(${1 - (totalVersions - 1 - index) * 0.05})
        `;

        // Transform for cards when the container is hovered
        const hoverTransform = `
          perspective(${perspective}px)
          translateX(${xOffset * index * 3}px)
          rotateY(${rotationY / 2}deg)
          scale(${1 - (totalVersions - 1 - index) * 0.05})
        `;

        const isOriginal = index === 0;
        const cardLabel = side === 'left' ? (isOriginal ? "Original" : `${label} ${index}`) : `${label} ${index}`;


        return (
          <div
            key={version.id}
            onClick={() => onSelectVersion(version)}
            className={cn(
              "absolute w-full h-full cursor-pointer transition-transform duration-300 ease-in-out flex items-center justify-center group/card",
              isSelected && "ring-2 ring-primary rounded-lg",
              // On container hover, apply hoverTransform
              "group-hover/history:transform-gpu",
              `group-hover/history:[transform:var(--hover-transform)]`,
              // On individual card hover, bring it to front
              `hover:!scale-105 hover:!rotate-y-0 hover:![transform:var(--self-hover-transform)]`,
            )}
            style={{
              transform: stackTransform,
              zIndex: zIndex,
              '--hover-transform': hoverTransform,
              '--self-hover-transform': `translateX(${xOffset * index * 3}px) scale(1.05)`
            } as React.CSSProperties}
          >
            <VersionCard label={cardLabel} isVisible={true} side={side}/>
          </div>
        );
      })}
    </div>
  );
}
