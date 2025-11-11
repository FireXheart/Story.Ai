import * as React from "react";
import type { Version } from "@/lib/types";
import { cn } from "@/lib/utils";

interface VersionHistoryProps {
  versions: Version[];
  onSelectVersion: (version: Version) => void;
  currentVersionId: string | null;
  side: 'left' | 'right';
  label?: string;
}

function VersionCard({ 
  label, 
  isVisible, 
  side,
  isSelected 
}: { 
  label: string, 
  isVisible: boolean, 
  side: 'left' | 'right',
  isSelected: boolean,
}) {
    return (
        <div className={cn(
            "w-72 h-80 bg-card border rounded-lg shadow-md flex items-center justify-center relative overflow-hidden transition-all duration-300",
            !isVisible && "opacity-0",
            isSelected && "ring-2 ring-primary ring-offset-2 ring-offset-background"
        )}>
             <div className="absolute inset-0 bg-card"></div>
             <span className={cn(
                "absolute text-muted-foreground text-lg transition-transform duration-300 w-full text-center",
                "transform -rotate-90"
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
    height: '320px',
    position: 'relative',
    perspective: '1000px'
  };

  if (versions.length === 0) {
      return (
        <div style={containerStyle}>
            <div className="absolute inset-0 flex items-center justify-center">
                <VersionCard 
                  label={label.startsWith("Approved") ? "Approved" : "History"} 
                  isVisible={false} 
                  side={side} 
                  isSelected={false}
                />
            </div>
        </div>
      );
  }

  // The versions are already in reverse chronological order (latest first)
  const sortedVersions = React.useMemo(() => {
    if (!currentVersionId) {
      return [...versions]; // Keep latest first
    }
    const selectedVersion = versions.find(v => v.id === currentVersionId);
    if (!selectedVersion) {
      return [...versions];
    }
    const otherVersions = versions.filter(v => v.id !== currentVersionId);
    return [selectedVersion, ...otherVersions];
  }, [versions, currentVersionId]);

  const totalVersions = sortedVersions.length;

  const getTransform = (index: number) => {
    const isSelected = sortedVersions[index].id === currentVersionId;
    const zIndex = isSelected ? totalVersions + 1 : totalVersions - index;
    
    // Reverse the index for visual stacking from back to front
    const displayIndex = totalVersions - 1 - index;
    const scale = 1 - (displayIndex * 0.05);
    
    let xOffset = (displayIndex * 20);
    if(side === 'left') {
        xOffset = -xOffset;
    }
    
    const rotationY = side === 'left' ? 45 : -45;

    return {
      transform: `translateX(${xOffset}px) scale(${scale}) rotateY(${rotationY}deg)`,
      zIndex
    };
  };

  return (
    <div
      className="relative flex items-center justify-center"
      style={containerStyle}
    >
      {sortedVersions.map((version, index) => {
        const { transform, zIndex } = getTransform(index);
        const isSelected = version.id === currentVersionId;

        // The original `versions` array is latest-first. Find the original index to label correctly.
        const originalIndex = versions.findIndex(v => v.id === version.id);
        const originalTotal = versions.length;

        let cardLabel = '';
        if (side === 'left') {
            if (originalIndex === originalTotal - 1) { // Oldest version
                cardLabel = "Original";
            } else if (originalIndex === 0) { // Most recent version
                cardLabel = "Latest";
            } else {
                cardLabel = `${label} ${originalTotal - 1 - originalIndex}`;
            }
        } else {
             // For the "Approved" list, we can just use the sorted order index.
            cardLabel = `${label} ${versions.length - versions.findIndex(v => v.id === version.id)}`;
        }


        return (
          <div
            key={version.id}
            data-version-id={version.id}
            data-index={index}
            onClick={() => onSelectVersion(version)}
            className="absolute w-full h-full cursor-pointer transition-transform duration-300 ease-in-out flex items-center justify-center"
            style={{
              transform,
              zIndex,
              willChange: 'transform, z-index'
            }}
          >
            <VersionCard label={cardLabel} isVisible={true} side={side} isSelected={isSelected} />
          </div>
        );
      })}
    </div>
  );
}
