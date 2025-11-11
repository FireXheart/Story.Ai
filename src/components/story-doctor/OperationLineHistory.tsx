
import type { Version } from "@/lib/types";
import { cn } from "@/lib/utils";

type OperationLine = {
  id: string;
  finalVersion: Version;
  history: Version[];
}

interface OperationLineHistoryProps {
  versions: OperationLine[];
  onSelectVersion: (version: OperationLine) => void;
  currentVersionId: string | null;
}

function OperationLineCard({ 
  label, 
  isVisible,
  isSelected 
}: { 
  label: string, 
  isVisible: boolean, 
  isSelected: boolean,
}) {
    return (
        <div className={cn(
            "w-96 h-[448px] bg-card border rounded-lg shadow-md flex items-center justify-center relative overflow-hidden transition-all duration-300",
            !isVisible && "opacity-0",
            isSelected && "ring-2 ring-primary ring-offset-2 ring-offset-background"
        )}>
             <div className="absolute inset-0 bg-card"></div>
             <span className={cn(
                "absolute text-muted-foreground text-lg transition-transform duration-300 w-full text-center"
             )}>
                {label}
            </span>
        </div>
    );
}

export function OperationLineHistory({
  versions,
  onSelectVersion,
  currentVersionId,
}: OperationLineHistoryProps) {

  const containerStyle: React.CSSProperties = {
    width: '384px',
    height: '448px',
    position: 'relative',
    perspective: '1000px'
  };

  if (versions.length === 0) {
      const mockVersions = [{ id: "placeholder" }];
      return (
        <div style={containerStyle} className="relative flex items-center justify-center">
          {mockVersions.map((version, index) => (
            <div
              key={version.id}
              className="absolute w-full h-full cursor-pointer transition-transform duration-300 ease-in-out flex items-center justify-center"
              style={{
                transform: `translateY(-${140}px) scale(1) rotateX(60deg)`,
                transformOrigin: 'bottom center',
                zIndex: 1,
                willChange: 'transform, z-index'
              }}
            >
              <OperationLineCard
                label={"Operation line 1"}
                isVisible={true}
                isSelected={false}
              />
            </div>
          ))}
        </div>
      );
  }

  const reversedVersions = [...versions].reverse();
  const totalVersions = reversedVersions.length;

  const getTransform = (index: number, totalVisible: number) => {
    const isSelected = reversedVersions.some(v => v.id === currentVersionId) ? 
        (visibleVersions.length > index && visibleVersions[index].id === currentVersionId) :
        index === totalVisible - 1;

    const zIndex = isSelected ? totalVisible + 1 : index + 1;
    const scale = 1.1 - index * 0.04;
    
    const yOffset = -( (totalVisible - 1 - index) * 10 + 10);
    const rotationX = 60;

    return {
      transform: `translateY(${yOffset}px) scale(${scale}) rotateX(${rotationX}deg)`,
      transformOrigin: 'bottom center',
      zIndex
    };
  };

  let visibleVersions = reversedVersions;
  if (totalVersions > 4) {
    const currentIndex = reversedVersions.findIndex(v => v.id === currentVersionId);
    let startIndex = 0;
    if (currentIndex !== -1) {
      // We want to show the current index and the 3 after it.
      // Or if not enough after, then the last 4.
      startIndex = Math.min(currentIndex, totalVersions - 4);
    } else {
        // If nothing is selected, show the last 4 (newest)
        startIndex = Math.max(0, totalVersions - 4);
    }
    visibleVersions = reversedVersions.slice(startIndex, startIndex + 4);
  }
  const totalVisibleVersions = visibleVersions.length;


  return (
    <div
      className="relative flex items-center justify-center"
      style={containerStyle}
    >
      {visibleVersions.map((version, index) => {
        const globalIndex = reversedVersions.findIndex(v => v.id === version.id);
        const { transform, transformOrigin, zIndex } = getTransform(globalIndex - (totalVersions - totalVisibleVersions), totalVisibleVersions);
        const isSelected = version.id === currentVersionId;

        const originalIndex = versions.findIndex(v => v.id === version.id);
        const cardLabel = `Operation line ${originalIndex + 1}`;

        return (
          <div
            key={version.id}
            data-version-id={version.id}
            data-index={index}
            onClick={() => onSelectVersion(version)}
            className="absolute w-full h-full cursor-pointer transition-transform duration-300 ease-in-out flex items-center justify-center"
            style={{
              transform,
              transformOrigin,
              zIndex,
              willChange: 'transform, z-index'
            }}
          >
            <OperationLineCard label={cardLabel} isVisible={true} isSelected={isSelected} />
          </div>
        );
      })}
    </div>
  );
}
