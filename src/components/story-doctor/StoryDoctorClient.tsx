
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
import { VersionHistory } from "./VersionHistory";

const initialStoryState: Omit<Version, "id"> = {
  complaint: "",
  cause: "",
  correction: "",
};

export function StoryDoctorClient() {
  const { toast } = useToast();
  const [currentStory, setCurrentStory] =
    useState<Omit<Version, "id">>(initialStoryState);
  const [workOrderHistory, setWorkOrderHistory] = useState<Version[]>([]);
  const [approvedWorkOrders, setApprovedWorkOrders] = useState<Version[]>([]);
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
    setWorkOrderHistory([]);
  };
  

  const handleApprove = () => {
    const latestVersion = workOrderHistory[0];
    
    if (latestVersion) {
        setApprovedWorkOrders(prev => [latestVersion, ...prev]);
        setOperationLines(prev => [latestVersion, ...prev]);
        setCurrentStory(initialStoryState);
        setWorkOrderHistory([]);
    } else {
        toast({
            variant: "destructive",
            title: "Approval Failed",
            description: "No work order to approve.",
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

    setWorkOrderHistory(prev => [newVersion, ...prev]);
    setCurrentStory(newVersion);
  }

  const handleSelectVersion = (version: Version) => {
    setCurrentStory(version);
  }

  const currentVersionId = workOrderHistory.find(v => 
      v.complaint === currentStory.complaint &&
      v.cause === currentStory.cause &&
      v.correction === currentStory.correction
  )?.id || workOrderHistory[0]?.id || null;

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
        <Button variant="link" className="text-muted-foreground hover:text-primary" onClick={handleApprove}>Approve</Button>
      </div>
      
      <div className="relative w-full flex flex-col justify-center items-center">
        <div className="w-full flex justify-center items-center relative">
          <div className="absolute left-1/2 -translate-x-1/2" style={{ transform: 'translateX(calc(-50% - 20rem))' }}>
              <VersionHistory 
                  versions={workOrderHistory}
                  onSelectVersion={handleSelectVersion}
                  currentVersionId={currentVersionId}
                  side="left"
                  label="W.O."
              />
          </div>
          <div className="z-10">
          <StoryEditor
              story={currentStory}
              setStory={setCurrentStory}
              onSubmit={handleCreateNewVersion}
              onCorrectionChange={handleCorrectionChange}
          />
          </div>
          <div className="absolute right-1/2 translate-x-1/2" style={{ transform: 'translateX(calc(50% + 20rem))' }}>
              <VersionHistory 
                  versions={approvedWorkOrders}
                  onSelectVersion={() => {}}
                  currentVersionId={null}
                  side="right"
                  label="Approved"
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
