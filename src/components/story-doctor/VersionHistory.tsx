import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Version } from "@/lib/types";
import { History } from "lucide-react";
import { cn } from "@/lib/utils";

interface VersionHistoryProps {
  versions: Version[];
  onSelectVersion: (version: Version) => void;
  currentVersionId: string | null;
}

export function VersionHistory({
  versions,
  onSelectVersion,
  currentVersionId,
}: VersionHistoryProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-base font-medium">Version History</CardTitle>
        <History className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="relative h-[150px]">
          {versions.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              No saved versions.
            </div>
          ) : (
            versions.map((version, index) => (
              <div
                key={version.id}
                onClick={() => onSelectVersion(version)}
                className={cn(
                  "absolute w-full cursor-pointer rounded-lg border bg-card p-3 shadow-sm transition-all duration-300 ease-in-out hover:-translate-y-1 hover:z-20",
                  version.id === currentVersionId && "ring-2 ring-primary"
                )}
                style={{
                  transform: `translateY(${index * 20}px) scale(${
                    1 - index * 0.05
                  })`,
                  zIndex: versions.length - index,
                  transformOrigin: "bottom center",
                }}
              >
                <h4 className="truncate text-sm font-semibold">
                  Version {versions.length - index}
                </h4>
                <p className="truncate text-xs text-muted-foreground">
                  {version.complaint}
                </p>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
