"use client";

import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import type { Version, LogEntry } from "@/lib/types";
import { analyzeComplaintAndSuggestCorrection } from "@/ai/flows/analyze-complaint-and-suggest-correction";
import { StoryEditor } from "./StoryEditor";
import { VersionHistory } from "./VersionHistory";
import { OperationLog } from "./OperationLog";
import { Header } from "./Header";
import { CheckCircle, AlertCircle, FilePlus, Wand2, History, Trash2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

const initialStoryState: Omit<Version, "id"> = {
  complaint: "",
  cause: "",
  correction: "",
};

export function StoryDoctorClient() {
  const { toast } = useToast();
  const [currentStory, setCurrentStory] =
    useState<Omit<Version, "id">>(initialStoryState);
  const [currentVersionId, setCurrentVersionId] = useState<string | null>(null);
  const [history, setHistory] = useState<Version[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const addLog = (message: string, icon: LogEntry["icon"]) => {
    setLogs((prevLogs) => [
      {
        id: crypto.randomUUID(),
        timestamp: new Date().toLocaleTimeString(),
        message,
        icon,
      },
      ...prevLogs,
    ]);
  };

  const handleAnalyze = async () => {
    if (!currentStory.complaint) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please enter a complaint to analyze.",
      });
      return;
    }

    setIsLoading(true);
    setCurrentStory(prev => ({ ...prev, cause: '', correction: '' }));
    setCurrentVersionId(null);
    addLog("Analyzing complaint...", Wand2);

    try {
      const result = await analyzeComplaintAndSuggestCorrection({
        complaint: currentStory.complaint,
      });
      setCurrentStory((prev) => ({ ...prev, ...result }));
      addLog("Analysis successful.", CheckCircle);
    } catch (error) {
      console.error("AI analysis failed:", error);
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description:
          "Could not get a suggestion from the AI. Please try again.",
      });
      addLog("Analysis failed.", AlertCircle);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAccept = () => {
    const newVersion: Version = {
      id: crypto.randomUUID(),
      ...currentStory,
    };
    setHistory((prev) => [newVersion, ...prev]);
    addLog(`Work Order ${history.length + 1} saved.`, FilePlus);
    setCurrentStory(initialStoryState);
    setCurrentVersionId(null);
  };

  const handleClear = () => {
    setCurrentStory(initialStoryState);
    setCurrentVersionId(null);
    addLog("Editor cleared.", Trash2);
  };

  const handleSelectVersion = (version: Version) => {
    setCurrentStory({
      complaint: version.complaint,
      cause: version.cause,
      correction: version.correction,
    });
    setCurrentVersionId(version.id);
    const index = history.findIndex(v => v.id === version.id);
    const displayIndex = history.length - index;
    addLog(`Loaded Work Order ${displayIndex}.`, History);
  };

  return (
    <div className="flex flex-col items-center min-h-screen pt-8">
      <Header />
      <div className="w-full max-w-xs mb-4">
        <Select>
          <SelectTrigger>
            <SelectValue placeholder="Work Order" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="wo">Work Order</SelectItem>
            <SelectItem value="ol">Operation line</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center space-x-4 mb-8">
        <Button variant="link" className="text-muted-foreground hover:text-primary">Edit</Button>
        <Button variant="link" className="text-foreground font-bold hover:text-primary">Restore</Button>
        <Button variant="link" className="text-muted-foreground hover:text-primary">Suggest Alt.</Button>
        <Button variant="link" className="text-muted-foreground hover:text-primary" onClick={handleAccept}>Approve</Button>
      </div>
      
      <div className="relative w-full flex justify-center items-start h-96">
        <div className="absolute left-1/2 -translate-x-[250px]" style={{ transformStyle: 'preserve-3d', perspective: '1000px' }}>
          <VersionHistory
              versions={history}
              onSelectVersion={handleSelectVersion}
              currentVersionId={currentVersionId}
              side="left"
            />
        </div>

        <div className="z-10">
          <StoryEditor
            story={currentStory}
            setStory={setCurrentStory}
            onAnalyze={handleAnalyze}
            isLoading={isLoading}
          />
        </div>
        
        <div className="absolute right-1/2 translate-x-[250px]" style={{ transformStyle: 'preserve-3d', perspective: '1000px' }}>
          <VersionHistory
            versions={[]}
            onSelectVersion={() => {}}
            currentVersionId={null}
            side="right"
          />
        </div>
      </div>
      
      <div className="w-full max-w-lg mt-8">
        <OperationLog logs={logs} />
      </div>
    </div>
  );
}
