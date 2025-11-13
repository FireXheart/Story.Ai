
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
  const [wipWorkOrderHistory, setWipWorkOrderHistory] = useState<Version[]>([]);
  const [operationLines, setOperationLines] = useState<OperationLine[]>([]);
  const [currentOperationLine, setCurrentOperationLine] = useState<OperationLine | null>(null);
  const [showUpdateButton, setShowUpdateButton] = useState(false);
  const [isHistorySheetOpen, setIsHistorySheetOpen] = useState(false);
  const [navigationMode, setNavigationMode] = useState<'version' | 'operations-line'>('operations-line');
  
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

    const latestVersionInHistory = wipWorkOrderHistory[0];
    const complaintHasChanged = latestVersionInHistory && story.complaint !== latestVersionInHistory.complaint;

    if (complaintHasChanged) {
        // 1. Save current work order to a new operation line
        if (latestVersionInHistory) {
            const newOperationLine: OperationLine = {
                id: window.crypto.randomUUID(),
                finalVersion: latestVersionInHistory,
                history: [...wipWorkOrderHistory],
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
        setWipWorkOrderHistory([newWorkOrder]);
        setCurrentStory(newWorkOrder);
    } else {
        // Complaint is the same or it's the first version, so just add a new version.
        const newVersion: Version = {
            id: window.crypto.randomUUID(),
            ...story,
        };
        setWipWorkOrderHistory([newVersion, ...wipWorkOrderHistory]);
        setCurrentStory(newVersion);
    }
    setShowUpdateButton(false);
  };
  
  const handleUpdateVersion = () => {
    if (!currentStory || !('id' in currentStory)) return;

    const currentVersion = currentStory as Version;
  
    // Determine which history to update
    if (currentOperationLine) {
      // We are editing a version from a past operation line
      setWorkOrderHistory(prevHistory => 
        prevHistory.map(version => 
          version.id === currentVersion.id ? currentVersion : version
        )
      );
      // Also update the history within the operationLines state
      setOperationLines(prevOpLines => prevOpLines.map(opLine => {
        if (opLine.id === currentOperationLine.id) {
          const updatedHistory = opLine.history.map(v => v.id === currentVersion.id ? currentVersion : v);
          return { ...opLine, history: updatedHistory };
        }
        return opLine;
      }));
    } else {
      // We are editing a version from the WIP history (left stack)
      setWipWorkOrderHistory(prevHistory => 
        prevHistory.map(version => 
          version.id === currentVersion.id ? currentVersion : version
        )
      );
    }
  
    toast({
      title: "Version Updated",
      description: "Your changes have been saved to this version.",
    });
    setShowUpdateButton(false);
  };


  const handleApprove = () => {
    if (typeof window === 'undefined') return;
    if (wipWorkOrderHistory.length > 0) {
        const finalVersion = wipWorkOrderHistory[0];
        const newOperationLine: OperationLine = {
            id: window.crypto.randomUUID(),
            finalVersion,
            history: [...wipWorkOrderHistory],
        };
        setOperationLines([newOperationLine, ...operationLines]);

        toast({
            title: "Approved",
            description: "Work order has been approved and added to operation line.",
        });
        setCurrentStory(initialStoryState);
        setWipWorkOrderHistory([]);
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
    setWipWorkOrderHistory([]);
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

  const navigate = (direction: 'next' | 'prev') => {
    if (navigationMode === 'operations-line') {
      if (operationLines.length < 2) return;
      const currentIdx = currentOperationLine ? operationLines.findIndex(op => op.id === currentOperationLine.id) : -1;
      let nextIdx;
      if (direction === 'prev') {
        nextIdx = currentIdx > 0 ? currentIdx - 1 : operationLines.length - 1;
      } else {
        nextIdx = currentIdx < operationLines.length - 1 ? currentIdx + 1 : 0;
      }
      handleSelectOperationLine(operationLines[nextIdx]);
    } else { // navigationMode === 'version'
      const history = currentOperationLine ? currentOperationLine.history : wipWorkOrderHistory;
      if (history.length < 2) return;
  
      const reversedHistory = [...history].reverse();
      const currentIdx = reversedHistory.findIndex(v => v.id === currentVersionId);
    
      if (currentIdx === -1) {
        setCurrentStory(reversedHistory[0]);
        return;
      }
    
      let nextIdx;
      if (direction === 'prev') {
        nextIdx = Math.max(0, currentIdx - 1);
      } else {
        nextIdx = Math.min(history.length - 1, currentIdx + 1);
      }
    
      if (nextIdx !== currentIdx) {
        setCurrentStory(reversedHistory[nextIdx]);
        setShowUpdateButton(false);
      }
    }
  };
  
  const handleWorkOrderSelect = (value: string) => {
    if (value === "current") {
      setCurrentOperationLine(null);
      setCurrentStory(wipWorkOrderHistory[0] || initialStoryState);
      setWorkOrderHistory([]);
    } else {
      const selectedOpLine = operationLines.find(op => op.id === value);
      if (selectedOpLine) {
        handleSelectOperationLine(selectedOpLine);
      }
    }
  };

  const handleImport = (data: any[]) => {
    if (typeof window === 'undefined') return;

    // Preserve the order of work orders as they appear in the sheet
    const orderedWorkOrderIds = Array.from(new Set(data.map(row => row['Work Order ID'])));

    const workOrders = new Map<string, Version[]>();
    data.forEach((row: any) => {
        const workOrderId = row['Work Order ID'];
        if (!workOrderId) return;
        
        if (!workOrders.has(workOrderId)) {
            workOrders.set(workOrderId, []);
        }

        const version: Version = {
            id: window.crypto.randomUUID(),
            complaint: row.Complaint || "",
            cause: row.Cause || "",
            correction: row.Correction || "",
        };

        workOrders.get(workOrderId)!.push(version);
    });

    const newOperationLines: OperationLine[] = orderedWorkOrderIds.map(workOrderId => {
        const versions = workOrders.get(workOrderId) || [];
        // Assuming the last entry for a work order in the sheet is the latest/final one.
        const reversedVersions = [...versions].reverse();
        const finalVersion = reversedVersions[0];

        return {
            id: window.crypto.randomUUID(),
            finalVersion: finalVersion,
            history: reversedVersions,
        };
    }).filter(ol => ol.finalVersion); // Filter out any empty/invalid work orders


    setOperationLines(prev => [...newOperationLines, ...prev]);
    setWipWorkOrderHistory([]);
    setCurrentOperationLine(null);
    setCurrentStory(initialStoryState);

    toast({
        title: "Import Successful",
        description: `${newOperationLines.length} work orders have been imported.`,
    });
  };
  
  const activeHistoryContext = currentOperationLine ? workOrderHistory : wipWorkOrderHistory;

  useEffect(() => {
    if (!currentVersionId) {
      setShowUpdateButton(false);
      return;
    }

    const historyToSearch = currentOperationLine ? workOrderHistory : wipWorkOrderHistory;
    
    // Find the original state of the version being viewed from the correct history context
    const originalVersionInState = historyToSearch.find(v => v.id === currentVersionId);

    if (!originalVersionInState) {
      setShowUpdateButton(false);
      return;
    }

    // Don't show update button for the latest, unsubmitted version
    if (!currentOperationLine && wipWorkOrderHistory.length > 0 && wipWorkOrderHistory[0].id === currentVersionId) {
        setShowUpdateButton(false);
        return;
    }
    
    // Compare current editor state with the original state of that specific version
    const hasCauseChanged = originalVersionInState.cause !== currentStory.cause;
    const hasCorrectionChanged = originalVersionInState.correction !== currentStory.correction;

    if (hasCauseChanged || hasCorrectionChanged) {
      setShowUpdateButton(true);
    } else {
      setShowUpdateButton(false);
    }
}, [currentStory, currentVersionId, workOrderHistory, wipWorkOrderHistory, currentOperationLine]);


  const showVersionHistoryButton = workOrderHistory.length > 5;
  const historyForDisplay = currentOperationLine ? [...currentOperationLine.history].reverse() : [];
  
  const activeHistory = navigationMode === 'version' 
    ? (currentOperationLine ? historyForDisplay : wipWorkOrderHistory)
    : operationLines.map(op => op.finalVersion);

  return (
    <div className="flex flex-col items-center min-h-screen">
      <Header onImport={handleImport} />
      <div className="w-full max-w-xs mb-4">
        <Select onValueChange={handleWorkOrderSelect} value={currentOperationLine?.id || "current"}>
          <SelectTrigger>
            <SelectValue placeholder="Select Work Order" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="current">Current Work Order</SelectItem>
            {operationLines.map((opLine, index) => (
                <SelectItem key={opLine.id} value={opLine.id}>
                    {`Work Order ${index + 1}`}
                </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center space-x-4">
        <Button variant="link" className="text-muted-foreground hover:text-primary">Edit</Button>
        <Button variant="link" className="text-foreground font-bold hover:text-primary">Restore</Button>
        <Button variant="link" className="text-muted-foreground hover.text-primary" onClick={handleSuggestAlternate}>Suggest Alt.</Button>
        {showVersionHistoryButton && (
            <VersionHistorySheet 
                isOpen={isHistorySheetOpen}
                onOpenChange={setIsHistorySheetOpen}
                versions={historyForDisplay}
                onSelectVersion={handleSelectVersion}
                currentVersionId={currentVersionId}
            >
                <Button variant="link" className="text-muted-foreground hover:text-primary">Version History</Button>
            </VersionHistorySheet>
        )}
        <Button variant="link" className="text-muted-foreground hover:text-primary" onClick={handleApprove}>Approve</Button>
      </div>
      
      <div className="w-full flex justify-center items-start relative mt-4">
          {wipWorkOrderHistory.length > 0 && (
            <div className="absolute left-1/2 flex flex-col items-center" style={{ transform: 'translateX(calc(-50% - 18rem)) translateY(calc(2rem - 24px))' }}>
                <VersionHistory 
                    versions={wipWorkOrderHistory}
                    onSelectVersion={handleSelectVersion}
                    currentVersionId={currentVersionId}
                    side="left"
                />
            </div>
          )}
          <div className="absolute right-1/2 flex flex-col items-center" style={{ transform: 'translateX(calc(50% + 18rem)) translateY(calc(2rem - 24px))' }}>
              {historyForDisplay.length > 1 && (
                  <>
                      <VersionHistory 
                          versions={historyForDisplay}
                          onSelectVersion={handleSelectVersion}
                          currentVersionId={currentVersionId}
                          side="right"
                      />
                  </>
              )}
          </div>
          

          <div className="z-10 relative flex flex-col items-center">
              <div className="relative z-10">
                  <StoryEditor
                      story={currentStory}
                      setStory={setCurrentStory}
                      onSubmit={handleCreateNewVersion}
                      onUpdate={handleUpdateVersion}
                      showUpdateButton={showUpdateButton}
                  />
              </div>

              {currentOperationLine && (
                <div className="mt-4 flex items-center space-x-2 w-full max-w-xs">
                  <div className="flex-shrink-0">
                    {activeHistory.length > 1 && (
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className="rounded-full"
                            onClick={() => navigate('prev')}
                        >
                            <ChevronLeft className="h-6 w-6" />
                        </Button>
                    )}
                  </div>
                  
                  <div className="flex-grow">
                      <Select 
                        value={navigationMode} 
                        onValueChange={(value) => setNavigationMode(value as 'version' | 'operations-line')}
                        defaultValue="operations-line"
                      >
                          <SelectTrigger>
                              <SelectValue placeholder="Select an option" />
                          </SelectTrigger>
                          <SelectContent>
                              <SelectItem value="version">Version</SelectItem>
                              <SelectItem value="operations-line">Operations line</SelectItem>
                          </SelectContent>
                      </Select>
                  </div>

                  <div className="flex-shrink-0">
                    {activeHistory.length > 1 && (
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className="rounded-full"
                            onClick={() => navigate('next')}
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
  );
}
 
    

    

    

    

    