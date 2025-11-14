
"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Version } from "@/lib/types";
import { cn } from "@/lib/utils";

interface EditVersionDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  versions: Version[];
  onSelectVersion: (version: Version) => void;
  currentVersionId: string | null;
}

export function EditVersionDialog({
  isOpen,
  onOpenChange,
  versions,
  onSelectVersion,
  currentVersionId,
}: EditVersionDialogProps) {
  const getVersionLabel = (index: number, total: number) => {
    if (index === total - 1 && total > 1) {
      return "Latest";
    }
    if (index === 0 && total > 1) {
      return "Original";
    }
    if (total === 1) {
      return "Original";
    }
    return `Version ${index}`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md md:max-w-lg lg:max-w-xl">
        <DialogHeader>
          <DialogTitle>Edit Version</DialogTitle>
          <DialogDescription>
            Select a version to edit. It will be loaded into the editor.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-[500px] pr-4 mt-4">
          <div className="space-y-4">
            {versions.map((version, index) => (
              <div
                key={version.id}
                className={cn(
                  "border p-4 rounded-lg cursor-pointer transition-all duration-200 shadow-sm hover:shadow-md hover:border-primary/50",
                  version.id === currentVersionId &&
                    "bg-accent ring-2 ring-primary shadow-lg"
                )}
                onClick={() => onSelectVersion(version)}
              >
                <h3 className="font-bold text-lg mb-2 text-primary-foreground">
                  {getVersionLabel(index, versions.length)}
                </h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <p className="font-semibold text-muted-foreground">
                      Complaint:
                    </p>
                    <p className="text-card-foreground/90">{version.complaint}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-muted-foreground">
                      Cause:
                    </p>
                    <p className="text-card-foreground/90">{version.cause}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-muted-foreground">
                      Correction:
                    </p>
                    <p className="text-card-foreground/90">{version.correction}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
