
"use client";

import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import type { Version } from "@/lib/types";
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
import { ChevronLeft, ChevronRight } from "lucide-react";
import { OperationLineHistory } from "./OperationLineHistory";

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
  const [operationLines, setOperationLines] = useState<Version[]>([]);
  
  const handleCreateNewVersion = (story: Omit<Version, "id">) => {
    if (!story.complaint || !story.cause || !story.correction) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please fill out all fields to create a work order.",
      });
      return;
    }
  
    const newVersion: Version = {
      id: crypto.randomUUID(),
      ...story,
    };
  
    const complaintExistsInHistory = history.some(v => v.complaint === newVersion.complaint);
    
    // If it's a new complaint, start a new history. Otherwise, add to existing.
    const newHistory = complaintExistsInHistory 
      ? [newVersion, ...history] 
      : [newVersion];
    
    // Only update if the content is actually different, or if it's a new complaint analysis.
    if (!complaintExistsInHistory || !history.some(v => v.complaint === newVersion.complaint && v.cause === newVersion.cause && v.correction === newVersion.correction)) {
      setHistory(newHistory);
      setCurrentVersionId(newVersion.id);
      setCurrentStory(newVersion);
      // For now, let's add a dummy operation line.
      setOperationLines([...operationLines, { ...newVersion, id: `ol-${newVersion.id}` }]);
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

  const handleCorrectionChange = (newCorrection: string, currentCause: string, currentComplaint: string) => {
    const newVersion: Version = {
        id: crypto.randomUUID(),
        complaint: currentComplaint,
        cause: currentCause,
        correction: newCorrection,
    };

    // Add new version to the top of the history without filtering
    setHistory(prev => [newVersion, ...prev]);
    setCurrentVersionId(newVersion.id);
    setCurrentStory(newVersion);
  }

  const navigateVersions = (direction: 'prev' | 'next', versionList: Version[], onSelect: (version: Version) => void) => {
    if (versionList.length < 2) return;
  
    const currentIndex = versionList.findIndex(v => v.id === currentVersionId);
    if (currentIndex === -1) {
      onSelect(versionList[0]);
      return;
    }
  
    let nextIndex;
    if (direction === 'next') { // Moving towards 'Original', which means higher index in reversed array (older)
        nextIndex = currentIndex - 1;
        if (nextIndex < 0) {
            nextIndex = versionList.length - 1; // Loop to original
        }
    } else { // direction === 'prev', moving towards 'Latest'
        nextIndex = currentIndex + 1;
        if (nextIndex >= versionList.length) {
            nextIndex = 0; // Loop to latest
        }
    }
    onSelect(versionList[nextIndex]);
  };


  return (
    <div className="flex flex-col items-center min-h-screen">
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
      
      <div className="relative w-full flex flex-col justify-center items-center">
        <div className="w-full flex justify-center items-center relative">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 flex items-center space-x-2" style={{left: 'calc(50% - 28rem)'}}>
                {history.length > 1 && (
                <Button variant="ghost" size="icon" onClick={() => navigateVersions('prev', history, handleSelectVersion)}>
                    <ChevronLeft />
                </Button>
                )}
                <VersionHistory
                versions={history}
                onSelectVersion={handleSelectVersion}
                currentVersionId={currentVersionId}
                side="left"
                />
                {history.length > 1 && (
                <Button variant="ghost" size="icon" onClick={() => navigateVersions('next', history, handleSelectVersion)}>
                    <ChevronRight />
                </Button>
                )}
            </div>

            <div className="z-10">
            <StoryEditor
                story={currentStory}
                setStory={setCurrentStory}
                onSubmit={handleCreateNewVersion}
                onCorrectionChange={handleCorrectionChange}
            />
            </div>
            
            <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center space-x-2" style={{right: 'calc(50% - 28rem)'}}>
            {approvedHistory.length > 1 && (
                <Button variant="ghost" size="icon" onClick={() => navigateVersions('prev', approvedHistory, handleSelectApprovedVersion)}>
                    <ChevronLeft />
                </Button>
                )}
            <VersionHistory
                versions={approvedHistory}
                onSelectVersion={handleSelectApprovedVersion}
                currentVersionId={currentVersionId}
                side="right"
                label="Approved W.O."
            />
            {approvedHistory.length > 1 && (
                <Button variant="ghost" size="icon" onClick={() => navigateVersions('next', approvedHistory, handleSelectApprovedVersion)}>
                    <ChevronRight />
                </Button>
                )}
            </div>
        </div>

        <div className="mt-8">
            <OperationLineHistory versions={operationLines} onSelectVersion={() => {}} currentVersionId={null} />
        </div>
      </div>
    </div>
  );
}

