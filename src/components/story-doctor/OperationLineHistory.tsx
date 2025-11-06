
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
                "absolute text-muted-foreground text-lg transition-transform duration-300 w-full text-center",
                "transform rotate-180"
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
                transform: `translateY(-${30}px) scale(1) rotateX(60deg)`,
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

  const getTransform = (index: number) => {
    const isSelected = reversedVersions[index].id === currentVersionId;
    const zIndex = isSelected ? totalVersions + 1 : totalVersions - index;
    const scale = 1 - (totalVersions - 1 - index) * 0.05;
    
    const yOffset = -(index * 10 + 30);
    const rotationX = 60;

    return {
      transform: `translateY(${yOffset}px) scale(${scale}) rotateX(${rotationX}deg)`,
      transformOrigin: 'bottom center',
      zIndex
    };
  };

  return (
    <div
      className="relative flex items-center justify-center"
      style={containerStyle}
    >
      {reversedVersions.map((version, index) => {
        const { transform, transformOrigin, zIndex } = getTransform(index);
        const isSelected = version.id === currentVersionId;

        const cardLabel = `Operation line ${index + 1}`;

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
