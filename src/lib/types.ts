import type { LucideIcon } from "lucide-react";

export interface Version {
  id: string;
  complaint: string;
  cause: string;
  correction: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  message: string;
  icon: LucideIcon;
}
