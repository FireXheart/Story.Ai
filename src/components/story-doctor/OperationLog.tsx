import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { LogEntry } from "@/lib/types";
import { List } from "lucide-react";

interface OperationLogProps {
  logs: LogEntry[];
}

export function OperationLog({ logs }: OperationLogProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-base font-medium">Operation Log</CardTitle>
        <List className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[200px] w-full">
          {logs.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              No operations yet.
            </div>
          ) : (
            <div className="space-y-4 pr-4">
              {logs.map((log) => (
                <div key={log.id} className="flex items-start gap-3 animate-in fade-in duration-300">
                  <log.icon className="h-4 w-4 flex-shrink-0 mt-0.5 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="text-sm leading-tight">{log.message}</p>
                    <p className="text-xs text-muted-foreground">
                      {log.timestamp}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
