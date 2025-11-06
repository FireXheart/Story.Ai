
"use client";

import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import type { Version } from "@/lib/types";
import { StoryEditor } from "./StoryEditor";
import { Header } from "./Header";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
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
  const [history, setHistory] = useState<Version[]>([]);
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
  
    setOperationLines((prev) => [newVersion, ...prev]);

    // Reset the editor for a new entry
    setCurrentStory(initialStoryState);
    setHistory([]);
  };
  

  const handleSubmit = () => {
    // Find the latest version, which should be at the top of the history stack
    const latestVersion = history[0];
    
    if (latestVersion) {
        
        // Clear the editor and the history for a new entry
        setCurrentStory(initialStoryState);
        setHistory([]);
    } else {
        toast({
            variant: "destructive",
            title: "Submission Failed",
            description: "No work order to submit.",
        });
    }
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
    setCurrentStory(newVersion);
  }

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
            <div className="z-10">
            <StoryEditor
                story={currentStory}
                setStory={setCurrentStory}
                onSubmit={handleCreateNewVersion}
                onCorrectionChange={handleCorrectionChange}
            />
            </div>
        </div>

        {operationLines.length > 0 && (
          <div className="relative" style={{ top: '-130px' }}>
              <OperationLineHistory versions={operationLines} onSelectVersion={() => {}} currentVersionId={null} />
          </div>
        )}
      </div>
    </div>
  );
}
