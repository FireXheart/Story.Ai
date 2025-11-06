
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
import { ChevronLeft, ChevronRight } from "lucide-react";

const initialStoryState: Omit<Version, "id"> = {
  complaint: "",
  cause: "",
  correction: "",
};

type OperationLine = {
  id: string;
  finalVersion: Version;
  history: Version[];
}

export function StoryDoctorClient() {
  const { toast } = useToast();
  const [currentStory, setCurrentStory] =
    useState<Omit<Version, "id">>(initialStoryState);
  const [workOrderHistory, setWorkOrderHistory] = useState<Version[]>([]);
  const [approvedWorkOrders, setApprovedWorkOrders] = useState<Version[]>([]);
  const [operationLines, setOperationLines] = useState<OperationLine[]>([]);
  const [selectedOperationLineId, setSelectedOperationLineId] = useState<string | null>(null);
  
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
  
    const newWorkOrderHistory = [newVersion, ...workOrderHistory];
    setWorkOrderHistory(newWorkOrderHistory);

    const newOperationLine: OperationLine = {
        id: crypto.randomUUID(),
        finalVersion: newVersion,
        history: newWorkOrderHistory,
    };

    setOperationLines(prev => [newOperationLine, ...prev]);

    // Reset the editor for a new entry
    setCurrentStory(initialStoryState);
    setWorkOrderHistory([]);
    setSelectedOperationLineId(null);
  };
  

  const handleApprove = () => {
    const latestVersion = workOrderHistory[0];
    
    if (latestVersion) {
        setApprovedWorkOrders(prev => [latestVersion, ...prev]);
        
        // Don't add to operationLines here, it's already added on creation
        
        setCurrentStory(initialStoryState);
        setWorkOrderHistory([]);
        setSelectedOperationLineId(null);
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

  const handleSelectOperationLine = (opLine: OperationLine) => {
    setWorkOrderHistory(opLine.history);
    setCurrentStory(opLine.finalVersion);
    setSelectedOperationLineId(opLine.id);
  }

  const currentVersionId = workOrderHistory.find(v => 
      v.id === (currentStory as Version).id
  )?.id || workOrderHistory[0]?.id || null;

  const navigateVersion = (direction: 'next' | 'prev') => {
    if (workOrderHistory.length < 2) return;

    const currentIdx = workOrderHistory.findIndex(v => v.id === currentVersionId);
    if (currentIdx === -1 && workOrderHistory.length > 0) {
        setCurrentStory(workOrderHistory[0]);
        return;
    }

    if (direction === 'next') {
      const nextIdx = Math.max(0, currentIdx - 1);
      setCurrentStory(workOrderHistory[nextIdx]);
    } else {
      const prevIdx = Math.min(workOrderHistory.length - 1, currentIdx + 1);
      setCurrentStory(workOrderHistory[prevIdx]);
    }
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
          <div className="z-10 relative">
            <Button 
                variant="ghost" 
                size="icon" 
                className="absolute -left-16 top-1/2 -translate-y-1/2 rounded-full disabled:opacity-50"
                onClick={() => navigateVersion('prev')}
                disabled={workOrderHistory.length < 2}
            >
                <ChevronLeft className="h-6 w-6" />
            </Button>
            <StoryEditor
                story={currentStory}
                setStory={setCurrentStory}
                onSubmit={handleCreateNewVersion}
                onCorrectionChange={handleCorrectionChange}
            />
            <Button 
                variant="ghost" 
                size="icon" 
                className="absolute -right-16 top-1/2 -translate-y-1/2 rounded-full disabled:opacity-50"
                onClick={() => navigateVersion('next')}
                disabled={workOrderHistory.length < 2}
            >
                <ChevronRight className="h-6 w-6" />
            </Button>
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
            <div className="relative" style={{ top: '-110px' }}>
                <OperationLineHistory versions={operationLines} onSelectVersion={handleSelectOperationLine} currentVersionId={selectedOperationLineId} />
            </div>
        )}
      </div>
    </div>
  );
}
