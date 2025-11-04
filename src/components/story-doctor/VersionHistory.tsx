import type { Version } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useRef } from "react";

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
            "w-72 h-96 bg-card border rounded-lg shadow-md flex items-center justify-center relative overflow-hidden transition-all duration-300",
            !isVisible && "opacity-0"
        )}>
             <div className="absolute inset-0 bg-card"></div>
             <span className={cn(
                "absolute text-muted-foreground text-lg transition-transform duration-300 w-full text-center",
                 side === 'right' ? "rotate-90" : "-rotate-90",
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
  const containerRef = useRef<HTMLDivElement>(null);

  const containerStyle: React.CSSProperties = {
    width: '288px', 
    height: '384px',
    position: 'relative',
    perspective: '1000px'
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
  const totalVersions = reversedVersions.length;

  const getTransform = (index: number) => {
    const isSelected = reversedVersions[index].id === currentVersionId;
    const zIndex = isSelected ? totalVersions + 1 : totalVersions - index;
    const scale = 1 - (totalVersions - 1 - index) * 0.05;
    
    let xOffset = (index * 20);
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
      ref={containerRef}
      className="relative group/history flex items-center justify-center"
      style={containerStyle}
      onMouseMove={(e) => {
        if (!containerRef.current) return;
        const container = containerRef.current;
        const cards = container.querySelectorAll<HTMLElement>('[data-version-id]');
        const { left, top, width, height } = container.getBoundingClientRect();
        const x = e.clientX - left;
        const y = e.clientY - top;

        cards.forEach((el, index) => {
          const elIndex = Number(el.dataset.index) || 0;
          const { transform, zIndex } = getTransform(elIndex);
          if (!reversedVersions[elIndex]) return;

          const distance = Math.abs(index - (x / width) * totalVersions);
          const fanoutFactor = Math.pow(distance, 1.5);
          
          let xOffsetHover = (elIndex * 40) - (x/width * 40);
          if (side === 'left') {
            xOffsetHover = -xOffsetHover;
          }

          const hoverRotationY = side === 'left' ? 25 : -25;
          const selfHoverScale = 1.05;

          const baseScale = 1 - (totalVersions - 1 - elIndex) * 0.05;

          (el as HTMLElement).style.transform = `
            translateX(${xOffsetHover}px) 
            scale(${baseScale}) 
            rotateY(${hoverRotationY}deg)
          `;
           (el as HTMLElement).style.zIndex = `${totalVersions - elIndex}`;

          el.addEventListener('mouseenter', () => {
             if (reversedVersions[elIndex]) {
                 const isSelectedOnEnter = reversedVersions[elIndex].id === currentVersionId;
                (el as HTMLElement).style.transform = `
                    translateX(${xOffsetHover}px) 
                    scale(${selfHoverScale}) 
                    rotateY(0deg)
                `;
                (el as HTMLElement).style.zIndex = `${totalVersions + 2}`;
             }
          });
        });
      }}
      onMouseLeave={() => {
        if (!containerRef.current) return;
        const cards = containerRef.current.querySelectorAll<HTMLElement>('[data-version-id]');
        cards.forEach((el, elIndex) => {
            if (reversedVersions[elIndex]) {
                const { transform, zIndex } = getTransform(elIndex);
                (el as HTMLElement).style.transform = transform;
                (el as HTMLElement).style.zIndex = `${zIndex}`;
            }
        });
      }}
    >
      {reversedVersions.map((version, index) => {
        const { transform, zIndex } = getTransform(index);
        
        let cardLabel = '';
        if (side === 'left') {
            if (index === 0) {
                cardLabel = "Original";
            } else if (index === totalVersions - 1) {
                cardLabel = "Latest";
            } else {
                cardLabel = `${label} ${index}`;
            }
        } else {
            cardLabel = `${label} ${index + 1}`;
        }


        return (
          <div
            key={version.id}
            data-version-id={version.id}
            data-index={index}
            onClick={() => onSelectVersion(version)}
            className="absolute w-full h-full cursor-pointer transition-transform duration-300 ease-in-out flex items-center justify-center group/card"
            style={{
              transform,
              zIndex,
              willChange: 'transform, z-index'
            }}
          >
            <VersionCard label={cardLabel} isVisible={true} side={side}/>
          </div>
        );
      })}
    </div>
  );
}
