"use client";

import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import type { Version } from "@/lib/types";
import { analyzeComplaintAndSuggestCorrection } from "@/ai/flows/analyze-complaint-and-suggest-correction";
import { StoryEditor } from "./StoryEditor";
import { VersionHistory } from "./VersionHistory";
import { Header } from "./Header";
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
  const [approvedHistory, setApprovedHistory] = useState<Version[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  
  useEffect(() => {
    // This effect now handles adding new versions to the history, including the original
    if (currentStory.cause && currentStory.correction && !isLoading) {
      const newVersion: Version = {
        id: crypto.randomUUID(),
        ...currentStory,
      };

      // If it's a new analysis, clear old history for that complaint
      const isNewAnalysis = !history.some(v => v.complaint === newVersion.complaint);
      
      const newHistory = isNewAnalysis 
        ? [newVersion] 
        : [newVersion, ...history.filter(v => v.id !== currentVersionId)];
      
      // Prevent adding exact duplicates
      if (!history.some(v => v.complaint === newVersion.complaint && v.cause === newVersion.cause && v.correction === newVersion.correction)) {
        setHistory(newHistory);
        setCurrentVersionId(newVersion.id);
      } else if (isNewAnalysis) {
        setHistory([newVersion]);
        setCurrentVersionId(newVersion.id);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStory.cause, currentStory.correction, isLoading]);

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
    // Clear everything except the complaint for a new analysis
    setCurrentStory(prev => ({ complaint: prev.complaint, cause: "", correction: "" }));
    // Clear previous history for this new complaint session
    setHistory([]);
    
    try {
      const result = await analyzeComplaintAndSuggestCorrection({
        complaint: currentStory.complaint,
      });
      setCurrentStory((prev) => ({ ...prev, ...result }));
    } catch (error) {
      console.error("AI analysis failed:", error);
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description:
          "Could not get a suggestion from the AI. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = () => {
    // Find the latest version, which should be at the top of the history stack
    const latestVersion = history[0];
    
    if (latestVersion) {
        setApprovedHistory((prev) => [latestVersion, ...prev]);
        
        // Clear the editor and the history for a new entry
        setCurrentStory(initialStoryState);
        setHistory([]);
        setCurrentVersionId(null);
    } else {
        toast({
            variant: "destructive",
            title: "Submission Failed",
            description: "No work order to submit.",
        });
    }
  };

  const handleSelectVersion = (version: Version) => {
    setCurrentStory({
      complaint: version.complaint,
      cause: version.cause,
      correction: version.correction,
    });
    setCurrentVersionId(version.id);
  };
  
  const handleSelectApprovedVersion = (version: Version) => {
    // This function can be used to view approved versions, but not edit them
    setCurrentStory({
      complaint: version.complaint,
      cause: version.cause,
      correction: version.correction,
    });
    setCurrentVersionId(version.id);
  };

  const handleCorrectionChange = (newCorrection: string) => {
    const newVersion: Version = {
        id: crypto.randomUUID(),
        complaint: currentStory.complaint,
        cause: currentStory.cause,
        correction: newCorrection,
    };

    // Add new version to the top of the history
    setHistory(prev => [newVersion, ...prev.filter(v => v.id !== currentVersionId)]);
    setCurrentVersionId(newVersion.id);
    setCurrentStory(newVersion);
  }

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
        <Button variant="link" className="text-muted-foreground hover:text-primary" onClick={handleSubmit}>Approve</Button>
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
            onCorrectionChange={handleCorrectionChange}
          />
        </div>
        
        <div className="absolute right-1/2 translate-x-[250px]" style={{ transformStyle: 'preserve-3d', perspective: '1000px' }}>
          <VersionHistory
            versions={approvedHistory}
            onSelectVersion={handleSelectApprovedVersion}
            currentVersionId={currentVersionId}
            side="right"
            label="Approved W.O."
          />
        </div>
      </div>
    </div>
  );
}
