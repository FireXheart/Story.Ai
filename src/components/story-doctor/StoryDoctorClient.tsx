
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
import { ChevronLeft, ChevronRight, ChevronUp, ChevronDown } from "lucide-react";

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
    setSelectedOperationLineId(newOperationLine.id);

    // Reset the editor for a new entry
    setCurrentStory(initialStoryState);
    setWorkOrderHistory([]);
  };
  

  const handleApprove = () => {
    const selectedOpLine = operationLines.find(op => op.id === selectedOperationLineId);

    if (selectedOpLine) {
        setApprovedWorkOrders(prev => [selectedOpLine.finalVersion, ...prev]);
        setOperationLines(prev => prev.filter(op => op.id !== selectedOperationLineId));
        
        setCurrentStory(initialStoryState);
        setWorkOrderHistory([]);
        setSelectedOperationLineId(null);
    } else if (workOrderHistory.length > 0) {
        setApprovedWorkOrders(prev => [workOrderHistory[0], ...prev]);
        setCurrentStory(initialStoryState);
        setWorkOrderHistory([]);
        setSelectedOperationLineId(null);
    }
    else {
        toast({
            variant: "destructive",
            title: "Approval Failed",
            description: "No work order or operation line to approve.",
        });
    }
  };

  const handleCorrectionChange = (newCorrection: string, currentCause: string, currentComplaint: string) => {
    if (!currentComplaint || !currentCause) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "Please fill out Complaint and Cause before refining the Correction.",
        });
        
        const currentCorrection = (currentStory as Version)?.correction || workOrderHistory[0]?.correction || '';
        setCurrentStory({
            complaint: currentComplaint,
            cause: currentCause,
            correction: currentCorrection,
        });
        return;
    }
    
    const newVersion: Version = {
        id: crypto.randomUUID(),
        complaint: currentComplaint,
        cause: currentCause,
        correction: newCorrection,
    };
    
    const newHistory = [newVersion, ...workOrderHistory];
    setWorkOrderHistory(newHistory);
    setCurrentStory(newVersion);

    if (selectedOperationLineId) {
        setOperationLines(prev => prev.map(opLine => {
            if (opLine.id === selectedOperationLineId) {
                return { ...opLine, finalVersion: newVersion, history: newHistory };
            }
            return opLine;
        }));
    }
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

  const navigateOperationLine = (direction: 'prev' | 'next') => {
    if (operationLines.length < 2) return;

    const currentIdx = operationLines.findIndex(op => op.id === selectedOperationLineId);
    
    let nextIdx;
    if (direction === 'next') {
        nextIdx = (currentIdx + 1) % operationLines.length;
    } else {
        nextIdx = (currentIdx - 1 + operationLines.length) % operationLines.length;
    }
    
    const nextOpLine = operationLines[nextIdx];
    handleSelectOperationLine(nextOpLine);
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
        <Button variant="link" className="text-muted-foreground hover:text-primary">Version History</Button>
        <Button variant="link" className="text-muted-foreground hover:text-primary" onClick={handleApprove}>Approve</Button>
      </div>
      
      <div className="w-full flex justify-center items-start relative">
          <div className="absolute left-1/2 -translate-x-1/2" style={{ transform: 'translateX(calc(-50% - 18rem)) translateY(2rem)' }}>
              <VersionHistory 
                  versions={workOrderHistory}
                  onSelectVersion={handleSelectVersion}
                  currentVersionId={currentVersionId}
                  side="left"
                  label="W.O."
              />
          </div>

          <div className="z-10 relative flex flex-row items-center">
              {workOrderHistory.length > 1 && (
                  <Button 
                      variant="ghost" 
                      size="icon" 
                      className="rounded-full mx-4"
                      onClick={() => navigateVersion('prev')}
                  >
                      <ChevronLeft className="h-6 w-6" />
                  </Button>
              )}
              
              <div className="flex flex-col items-center">
                <StoryEditor
                    story={currentStory}
                    setStory={setCurrentStory}
                    onSubmit={handleCreateNewVersion}
                    onCorrectionChange={handleCorrectionChange}
                />

                {operationLines.length > 0 && (
                  <div className="relative group pt-2">
                      <OperationLineHistory versions={operationLines} onSelectVersion={handleSelectOperationLine} currentVersionId={selectedOperationLineId} />
                      {operationLines.length > 1 && (
                          <>
                              <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-full rounded-full bg-background/50 opacity-0 group-hover:opacity-100 transition-opacity"
                                  onClick={() => navigateOperationLine('prev')}
                              >
                                  <ChevronUp className="h-6 w-6" />
                              </Button>
                              <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-full rounded-full bg-background/50 opacity-0 group-hover:opacity-100 transition-opacity"
                                  onClick={() => navigateOperationLine('next')}
                              >
                                  <ChevronDown className="h-6 w-6" />
                              </Button>
                          </>
                      )}
                  </div>
                )}
              </div>

              {workOrderHistory.length > 1 && (
                  <Button 
                      variant="ghost" 
                      size="icon" 
                      className="rounded-full mx-4"
                      onClick={() => navigateVersion('next')}
                  >
                      <ChevronRight className="h-6 w-6" />
                  </Button>
              )}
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
    </div>
  );
}
