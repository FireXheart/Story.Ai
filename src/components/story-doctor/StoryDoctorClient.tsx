
"use client";

import { useEffect, useState } from "react";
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
import { VersionHistory } from "./VersionHistory";
import { OperationLineHistory } from "./OperationLineHistory";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { VersionHistorySheet } from "./VersionHistorySheet";
import { suggestCauseCorrection } from "@/app/actions";

const initialStoryState: Omit<Version, "id"> = {
  complaint: "",
  cause: "",
  correction: "",
};

type OperationLine = {
    id: string;
    finalVersion: Version;
    history: Version[];
};

export function StoryDoctorClient() {
  const { toast } = useToast();
  const [currentStory, setCurrentStory] =
    useState<Omit<Version, "id">>(initialStoryState);
  const [workOrderHistory, setWorkOrderHistory] = useState<Version[]>([]);
  const [operationLines, setOperationLines] = useState<OperationLine[]>([]);
  const [currentOperationLine, setCurrentOperationLine] = useState<OperationLine | null>(null);
  const [showUpdateButton, setShowUpdateButton] = useState(false);
  const [isHistorySheetOpen, setIsHistorySheetOpen] = useState(false);
  
  const handleCreateNewVersion = (story: Omit<Version, "id">) => {
    if (typeof window === 'undefined') return;
    if (!story.complaint || !story.cause || !story.correction) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "Please fill out all fields.",
        });
        return;
    }

    const latestVersionInHistory = workOrderHistory[0];
    const complaintHasChanged = latestVersionInHistory && story.complaint !== latestVersionInHistory.complaint;

    if (complaintHasChanged) {
        // 1. Save current work order to a new operation line
        if (latestVersionInHistory) {
            const newOperationLine: OperationLine = {
                id: window.crypto.randomUUID(),
                finalVersion: latestVersionInHistory,
                history: [...workOrderHistory],
            };
            setOperationLines([newOperationLine, ...operationLines]);
            toast({
                title: "Operation Line Saved",
                description: "Previous work order saved. Starting a new one.",
            });
        }

        // 2. Create a new work order with the new complaint
        const newWorkOrder: Version = {
            id: window.crypto.randomUUID(),
            ...story,
        };
        setWorkOrderHistory([newWorkOrder]);
        setCurrentStory(newWorkOrder);
    } else {
        // Complaint is the same or it's the first version, so just add a new version.
        const newVersion: Version = {
            id: window.crypto.randomUUID(),
            ...story,
        };
        setWorkOrderHistory([newVersion, ...workOrderHistory]);
        setCurrentStory(newVersion);
    }
    setShowUpdateButton(false);
  };
  
  const handleUpdateVersion = () => {
    if (!currentStory || !('id' in currentStory)) return;

    setWorkOrderHistory(prevHistory => 
      prevHistory.map(version => 
        version.id === (currentStory as Version).id ? (currentStory as Version) : version
      )
    );

    toast({
      title: "Version Updated",
      description: "Your changes have been saved to this version.",
    });
    setShowUpdateButton(false);
  };


  const handleApprove = () => {
    if (typeof window === 'undefined') return;
    if (workOrderHistory.length > 0) {
        const finalVersion = workOrderHistory[0];
        const newOperationLine: OperationLine = {
            id: window.crypto.randomUUID(),
            finalVersion,
            history: [...workOrderHistory],
        };
        setOperationLines([newOperationLine, ...operationLines]);

        toast({
            title: "Approved",
            description: "Work order has been approved and added to operation line.",
        });
        setCurrentStory(initialStoryState);
        setWorkOrderHistory([]);
        setCurrentOperationLine(null);
    }
    else {
        toast({
            variant: "destructive",
            title: "Approval Failed",
            description: "No work order to approve.",
        });
    }
  };

  const handleSelectVersion = (version: Version) => {
    setCurrentStory(version);
    setShowUpdateButton(false);
    setIsHistorySheetOpen(false);
  }

  const handleSelectOperationLine = (opLine: OperationLine) => {
    setCurrentOperationLine(opLine);
    setWorkOrderHistory(opLine.history);
    setCurrentStory(opLine.finalVersion);
    setShowUpdateButton(false);
  };

  const handleSuggestAlternate = async () => {
    if (!currentStory.complaint) {
        toast({
            variant: "destructive",
            title: "Cannot Suggest",
            description: "Please enter a complaint before suggesting an alternative.",
        });
        return;
    }

    toast({
        title: "Generating Suggestions",
        description: "The AI is thinking...",
    });

    try {
        const result = await suggestCauseCorrection({ complaint: currentStory.complaint });
        if (result.cause && result.correction) {
            setCurrentStory(prev => ({
                ...prev,
                cause: result.cause,
                correction: result.correction,
            }));
            toast({
                title: "Suggestions Added",
                description: "Cause and correction have been updated.",
            });
        }
    } catch (error) {
        console.error("Error suggesting alternative:", error);
        toast({
            variant: "destructive",
            title: "Suggestion Failed",
            description: "Could not generate suggestions.",
        });
    }
  };

  const currentVersionId = 'id' in currentStory ? currentStory.id : null;

  const navigateVersion = (direction: 'next' | 'prev') => {
    if (workOrderHistory.length < 2) return;
  
    const currentIdx = workOrderHistory.findIndex(v => v.id === currentVersionId);
  
    if (currentIdx === -1) {
      setCurrentStory(workOrderHistory[0]);
      return;
    }
  
    let nextIdx;
    if (direction === 'next') {
      nextIdx = Math.max(0, currentIdx - 1);
    } else { // 'prev'
      nextIdx = Math.min(workOrderHistory.length - 1, currentIdx + 1);
    }
  
    if (nextIdx !== currentIdx) {
      setCurrentStory(workOrderHistory[nextIdx]);
      setShowUpdateButton(false);
    }
  };

  const navigateOperationLine = (direction: 'next' | 'prev') => {
    const lines = [null, ...operationLines];
    const currentIdx = lines.findIndex(v => v?.id === currentOperationLine?.id);
    
    let nextIdx;
    if (direction === 'next') {
        nextIdx = (currentIdx + 1) % lines.length;
    } else {
        nextIdx = (currentIdx - 1 + lines.length) % lines.length;
    }

    const nextOpLine = lines[nextIdx];
    if (nextOpLine) {
        handleSelectOperationLine(nextOpLine);
    } else {
        setCurrentOperationLine(null);
        setCurrentStory(workOrderHistory[0] || initialStoryState);
    }
  };
  
  const handleWorkOrderSelect = (value: string) => {
    if (value === "current") {
      setCurrentOperationLine(null);
      // This is tricky. We need to restore the state of the work-in-progress.
      // For now, let's just reset to the latest version of it. A more robust solution might need to save/restore WIP state.
      setCurrentStory(workOrderHistory[0] || initialStoryState);
    } else {
      const selectedOpLine = operationLines.find(op => op.id === value);
      if (selectedOpLine) {
        handleSelectOperationLine(selectedOpLine);
      }
    }
  };
  
  const isEditingOldVersion = currentVersionId !== null && workOrderHistory.length > 0 && workOrderHistory[0].id !== currentVersionId;

  const originalVersionForEdit = workOrderHistory.find(v => v.id === currentVersionId);

  useEffect(() => {
    if (isEditingOldVersion && originalVersionForEdit) {
      const hasChanged = originalVersionForEdit.cause !== currentStory.cause || originalVersionForEdit.correction !== currentStory.correction;
      setShowUpdateButton(hasChanged);
    } else {
      setShowUpdateButton(false);
    }
  }, [currentStory, isEditingOldVersion, originalVersionForEdit]);

  const showVersionHistoryButton = workOrderHistory.length > 5;

  return (
    <div className="flex flex-col items-center min-h-screen">
      <Header />
      <div className="w-full max-w-xs mb-4">
        <Select onValueChange={handleWorkOrderSelect} value={currentOperationLine?.id || "current"}>
          <SelectTrigger>
            <SelectValue placeholder="Select Work Order" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="current">Current Work Order</SelectItem>
            {operationLines.map((opLine, index) => (
                <SelectItem key={opLine.id} value={opLine.id}>
                    {`Work Order ${operationLines.length - index}`}
                </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center space-x-4">
        <Button variant="link" className="text-muted-foreground hover:text-primary">Edit</Button>
        <Button variant="link" className="text-foreground font-bold hover:text-primary">Restore</Button>
        <Button variant="link" className="text-muted-foreground hover:text-primary" onClick={handleSuggestAlternate}>Suggest Alt.</Button>
        {showVersionHistoryButton && (
            <VersionHistorySheet 
                isOpen={isHistorySheetOpen}
                onOpenChange={setIsHistorySheetOpen}
                versions={workOrderHistory}
                onSelectVersion={handleSelectVersion}
                currentVersionId={currentVersionId}
            >
                <Button variant="link" className="text-muted-foreground hover:text-primary">Version History</Button>
            </VersionHistorySheet>
        )}
        <Button variant="link" className="text-muted-foreground hover:text-primary" onClick={handleApprove}>Approve</Button>
      </div>
      
      <div className="w-full flex justify-center items-start relative mt-4">
          <div className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center" style={{ transform: 'translateX(calc(-50% - 18rem)) translateY(calc(2rem - 24px))' }}>
              <VersionHistory 
                  versions={workOrderHistory}
                  onSelectVersion={handleSelectVersion}
                  currentVersionId={currentVersionId}
                  side="left"
                  label="W.O."
              />
          </div>

          <div className="z-10 relative flex flex-col items-center">
              <div className="flex flex-row items-center">
                  <div className="relative">
                    <div className="flex items-center">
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
                      
                      <div className="relative z-10">
                          <StoryEditor
                              story={currentStory}
                              setStory={setCurrentStory}
                              onSubmit={handleCreateNewVersion}
                              onUpdate={handleUpdateVersion}
                              showUpdateButton={showUpdateButton}
                          />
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
                    {operationLines.length > 0 && (
                        <div className="absolute top-full left-1/2 -translate-x-1/2 flex items-center justify-center mt-[-108px] w-[528px]">
                            <div className="w-16 h-10 flex-shrink-0">
                                {operationLines.length > 1 && (
                                <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    className="rounded-full"
                                    onClick={() => navigateOperationLine('next')}
                                >
                                    <ChevronLeft className="h-6 w-6" />
                                </Button>
                                )}
                            </div>
                            <OperationLineHistory
                                versions={operationLines}
                                onSelectVersion={handleSelectOperationLine}
                                currentVersionId={currentOperationLine?.id || null}
                            />
                            <div className="w-16 h-10 flex-shrink-0 flex justify-end">
                                {operationLines.length > 1 && (
                                <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    className="rounded-full"
                                    onClick={() => navigateOperationLine('prev')}
                                >
                                    <ChevronRight className="h-6 w-6" />
                                </Button>
                                )}
                            </div>
                        </div>
                    )}
                  </div>
              </div>
          </div>
          <div className="absolute right-1/2 -translate-x-1/2 flex flex-col items-center" style={{ transform: 'translateX(calc(50% + 18rem)) translateY(calc(2rem - 24px))' }}>
                <VersionHistory
                    versions={operationLines.map(op => op.finalVersion)}
                    onSelectVersion={(version) => {
                        const opLine = operationLines.find(op => op.finalVersion.id === version.id);
                        if (opLine) handleSelectOperationLine(opLine);
                    }}
                    currentVersionId={currentOperationLine?.finalVersion.id || null}
                    side="right"
                    label="Approved"
                />
            </div>
        </div>
    </div>
  );
}
