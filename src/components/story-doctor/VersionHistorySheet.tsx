
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Version } from "@/lib/types";
import { cn } from "@/lib/utils";

interface VersionHistorySheetProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  versions: Version[];
  onSelectVersion: (version: Version) => void;
  currentVersionId: string | null;
  children: React.ReactNode;
}

export function VersionHistorySheet({
  isOpen,
  onOpenChange,
  versions,
  onSelectVersion,
  currentVersionId,
  children,
}: VersionHistorySheetProps) {
  const getVersionLabel = (index: number, total: number) => {
    // The versions are reversed for display (latest first)
    const originalIndex = total - 1 - index;
    if (originalIndex === total - 1 && total > 1) return "Latest";
    if (originalIndex === 0) return "Original";
    return `Version ${originalIndex}`;
  };


  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent side="left" className="w-[400px] sm:w-[540px]">
        <SheetHeader>
          <SheetTitle>Work Order Version History</SheetTitle>
        </SheetHeader>
        <ScrollArea className="h-[calc(100vh-80px)] pr-4 mt-4">
          <div className="space-y-4">
            {versions.map((version, index) => (
              <div
                key={version.id}
                className={cn(
                  "border p-4 rounded-lg cursor-pointer hover:bg-accent",
                  version.id === currentVersionId &&
                    "bg-accent ring-2 ring-primary"
                )}
                onClick={() => onSelectVersion(version)}
              >
                <h3 className="font-bold text-lg mb-2">
                  {getVersionLabel(index, versions.length)}
                </h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <p className="font-semibold text-muted-foreground">
                      Complaint:
                    </p>
                    <p>{version.complaint}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-muted-foreground">
                      Cause:
                    </p>
                    <p>{version.cause}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-muted-foreground">
                      Correction:
                    </p>
                    <p>{version.correction}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
