
import * as React from "react";
import type { Version } from "@/lib/types";
import { cn } from "@/lib/utils";

interface VersionHistoryProps {
  versions: Version[];
  onSelectVersion: (version: Version) => void;
  currentVersionId: string | null;
  side: 'left' | 'right';
  label?: string;
  isBlank?: boolean;
}

function VersionCard({ 
  label, 
  isVisible, 
  side,
  isSelected,
  isBlankCard,
  className,
}: { 
  label: string, 
  isVisible: boolean, 
  side: 'left' | 'right',
  isSelected: boolean,
  isBlankCard?: boolean;
  className?: string;
}) {
    return (
        <div className={cn(
            "w-80 h-96 bg-card border rounded-lg shadow-md flex items-center justify-center relative overflow-hidden transition-all duration-300",
            !isVisible && "opacity-0",
            isSelected && !isBlankCard && "ring-2 ring-primary ring-offset-2 ring-offset-background",
            isBlankCard && isSelected && side === 'right' && "border-primary",
            className
        )}>
             <div className="absolute inset-0 bg-card"></div>
             <span className={cn(
                "absolute text-muted-foreground text-lg transition-transform duration-300 w-full text-center",
                "transform",
                side === 'left' ? "-rotate-90" : "rotate-90"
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
  label = "W.O.",
  isBlank = false,
}: VersionHistoryProps) {

  const containerStyle: React.CSSProperties = {
    width: '320px', 
    height: '384px',
    position: 'relative',
    perspective: '1000px'
  };

  if (isBlank) {
      const rotationY = side === 'left' ? 45 : -45;
      return (
        <div style={containerStyle}>
            {versions.map((version, index) => {
                const reversedIndex = versions.length - 1 - index;
                const isSelected = false; // Never select in blank state
                const scale = 1 - (reversedIndex * 0.05);
                let xOffset = (reversedIndex * 20);
                if (side === 'left') {
                    xOffset = -xOffset;
                }
                const transform = `translateX(${xOffset}px) scale(${scale}) rotateY(${rotationY}deg)`;

                const cardLabel = "";

                return (
                    <div
                        key={version.id}
                        className="group absolute w-full h-full cursor-pointer transition-transform duration-300 ease-in-out flex items-center justify-center"
                        style={{
                            transform,
                            zIndex: versions.length - reversedIndex,
                        }}
                    >
                        <VersionCard
                            label={cardLabel}
                            isVisible={true}
                            side={side}
                            isSelected={isSelected}
                            isBlankCard={true}
                            className="group-hover:-translate-y-2 group-hover:scale-105"
                        />
                    </div>
                );
            }).reverse()}
        </div>
      );
  }

  if (versions.length === 0) {
      return (
        <div style={containerStyle}>
            <div className="absolute inset-0 flex items-center justify-center">
                <VersionCard 
                  label={"History"} 
                  isVisible={true} 
                  side={side} 
                  isSelected={false}
                />
            </div>
        </div>
      );
  }

  const sortedVersions = React.useMemo(() => {
    if (!currentVersionId) {
      return [...versions];
    }
    const selectedVersion = versions.find(v => v.id === currentVersionId);
    if (!selectedVersion) {
      return [...versions];
    }
    const otherVersions = versions.filter(v => v.id !== currentVersionId);
    return [selectedVersion, ...otherVersions];
  }, [versions, currentVersionId]);

  const visibleVersions = sortedVersions.slice(0, 5);
  const totalVisibleVersions = visibleVersions.length;

  const getTransform = (index: number) => {
    const isSelected = visibleVersions[index].id === currentVersionId;
    const zIndex = isSelected ? totalVisibleVersions + 1 : totalVisibleVersions - index;
    
    const displayIndex = index;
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
      {[...visibleVersions].reverse().map((version, index) => {
        const reversedIndex = visibleVersions.length - 1 - index;
        const { transform, zIndex } = getTransform(reversedIndex);
        const isSelected = version.id === currentVersionId;

        const originalIndex = versions.findIndex(v => v.id === version.id);
        
        let cardLabel = '';
        const totalVersions = versions.length;

        if (side === 'right') {
          cardLabel = `${label} ${originalIndex + 1}`;
        } else {
          // For the left stack (wip versions)
          const versionNumber = totalVersions - originalIndex;
          if (originalIndex === 0 && totalVersions > 1) {
            cardLabel = 'Latest';
          } else if (originalIndex === totalVersions - 1) {
            cardLabel = 'Original';
          } else if (originalIndex === 0 && totalVersions === 1) {
             cardLabel = 'Original';
          }
           else {
            cardLabel = `Version ${versionNumber - 1}`;
          }
        }


        return (
          <div
            key={version.id}
            data-version-id={version.id}
            data-index={index}
            onClick={() => onSelectVersion(version)}
            className="group absolute w-full h-full cursor-pointer transition-transform duration-300 ease-in-out flex items-center justify-center"
            style={{
              transform,
              zIndex,
              willChange: 'transform, z-index'
            }}
          >
            <VersionCard 
              label={cardLabel} 
              isVisible={true} 
              side={side} 
              isSelected={isSelected} 
              className="group-hover:-translate-y-2 group-hover:scale-105"
            />
          </div>
        );
      })}
    </div>
  );
}
