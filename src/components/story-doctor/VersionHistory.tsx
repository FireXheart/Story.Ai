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
                "absolute text-muted-foreground text-lg transition-transform duration-300 w-full text-center",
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
    <div className="relative group/history flex items-center" style={containerStyle}>
      {reversedVersions.map((version, index) => {
        const isSelected = version.id === currentVersionId;
        const zIndex = isSelected ? reversedVersions.length + 1 : reversedVersions.length - index;
        
        const totalVersions = reversedVersions.length;
        const perspective = 1000;
        const xOffset = side === 'left' ? -60 : 60;
        const rotationY = side === 'left' ? 45 : -45;

        // Base transform for each card
        const baseTransform = `
          perspective(${perspective}px)
          translateX(${xOffset * index}px)
          rotateY(${rotationY}deg)
        `;

        // Hover transform for non-hovered cards
        const groupHoverTransform = `
            perspective(${perspective}px)
            translateX(${xOffset * (index + 1)}px)
            rotateY(${rotationY}deg)
        `;

        // Transform for the card that is being hovered
        const selfHoverTransform = `
            perspective(${perspective}px)
            translateX(${xOffset * (index + 1)}px)
            rotateY(0deg)
            scale(1.05)
        `;

        const isOriginal = index === 0;
        const cardLabel = side === 'left' && isOriginal ? "Original" : `${label} ${index}`;
        
        return (
          <div
            key={version.id}
            onClick={() => onSelectVersion(version)}
            className={cn(
              "absolute w-full h-96 cursor-pointer transition-transform duration-300 ease-in-out",
              isSelected && "ring-2 ring-primary rounded-lg",
              "group-hover/history:transform-gpu" // Enable hardware acceleration on hover
            )}
            style={{
              transform: baseTransform,
              zIndex: zIndex,
            }}
            onMouseEnter={(e) => {
                const target = e.currentTarget;
                const siblings = Array.from(target.parentElement?.children || []).filter(el => el !== target);
                
                // Apply group hover transform to all cards
                siblings.forEach((el, i) => {
                    const elIndex = reversedVersions.findIndex(v => v.id === el.getAttribute('key'));
                    if (elIndex === -1) return;
                    (el as HTMLElement).style.transform = `
                      perspective(${perspective}px)
                      translateX(${xOffset * (elIndex + 1)}px)
                      rotateY(${rotationY}deg)
                    `;
                });
                
                // Apply self-hover transform to the hovered card
                target.style.transform = selfHoverTransform;
                target.style.zIndex = `${totalVersions + 2}`;

            }}
            onMouseLeave={(e) => {
                const target = e.currentTarget;
                const siblings = Array.from(target.parentElement?.children || []);

                // Reset styles for all cards
                siblings.forEach((el, i) => {
                    const elIndex = reversedVersions.findIndex(v => v.id === el.getAttribute('key'));
                    if (elIndex === -1) return;

                    (el as HTMLElement).style.transform = `
                      perspective(${perspective}px)
                      translateX(${xOffset * elIndex}px)
                      rotateY(${rotationY}deg)
                    `;

                    const elIsSelected = reversedVersions[elIndex]?.id === currentVersionId;
                    (el as HTMLElement).style.zIndex = elIsSelected ? `${totalVersions + 1}` : `${totalVersions - elIndex}`;
                });
            }}
          >
            <VersionCard label={cardLabel} isVisible={true} side={side} />
          </div>
        );
      })}
    </div>
  );
}
