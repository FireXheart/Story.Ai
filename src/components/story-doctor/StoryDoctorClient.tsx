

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
import { VersionHistory } from "./VersionHistory";
import { VersionHistorySheet } from "./VersionHistorySheet";
import { suggestCauseCorrection } from "@/app/actions";
import { EditVersionDialog } from "./EditVersionDialog";
import { WipVersionHistorySheet } from "./WipVersionHistorySheet";
import { cn } from "@/lib/utils";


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

const blankHistory: Version[] = Array.from({ length: 5 }, (_, i) => ({
  id: `blank-${i}-${Math.random()}`,
  complaint: '',
  cause: '',
  correction: '',
}));

export function StoryDoctorClient() {
  const { toast } = useToast();
  const [currentStory, setCurrentStory] =
    useState<Omit<Version, "id"> | Version>(initialStoryState);
  const [workOrderHistory, setWorkOrderHistory] = useState<Version[]>([]);
  const [wipWorkOrderHistory, setWipWorkOrderHistory] = useState<Version[]>([]);
  const [operationLines, setOperationLines] = useState<OperationLine[]>([]);
  const [currentOperationLine, setCurrentOperationLine] = useState<OperationLine | null>(null);
  const [isWipHistorySheetOpen, setIsWipHistorySheetOpen] = useState(false);
  const [isOpLineHistorySheetOpen, setIsOpLineHistorySheetOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [isApproving, setIsApproving] = useState(false);

  const [isUpdateMode, setIsUpdateMode] = useState(false);
  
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

    const newVersion: Version = {
        id: window.crypto.randomUUID(),
        ...story,
    };
    setWipWorkOrderHistory([newVersion, ...wipWorkOrderHistory]);
  };

  const handleUpdateVersion = (storyToUpdate: Version) => {
    if (typeof window === 'undefined') return;
    setWipWorkOrderHistory(prevHistory => {
        const versionIndex = prevHistory.findIndex(v => v.id === storyToUpdate.id);
        if (versionIndex === -1) {
            return prevHistory;
        }

        const updatedHistory = [...prevHistory];
        updatedHistory[versionIndex] = storyToUpdate;
        
        return updatedHistory;
    });
    setCurrentStory(storyToUpdate);
    setIsUpdateMode(false); 
    toast({
      title: "Updated",
      description: "Version has been updated successfully.",
    });
  }


  const handleApprove = () => {
    if (typeof window === 'undefined') return;
    setIsApproving(true);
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
    setIsApproving(false);
  };

  const handleSelectVersion = (version: Version) => {
    setCurrentStory(version);
    setIsWipHistorySheetOpen(false);
    setIsOpLineHistorySheetOpen(false);
    setIsEditDialogOpen(false);
    setIsUpdateMode(false);
  }

  const handleSelectVersionForEdit = (version: Version) => {
    setCurrentStory(version);
    setIsUpdateMode(true);
    setIsEditDialogOpen(false);
  };

  const handleSelectOperationLine = (opLine: OperationLine) => {
    setCurrentOperationLine(opLine);
    setWorkOrderHistory(opLine.history);
    setCurrentStory(opLine.finalVersion);
    setWipWorkOrderHistory([]);
    setIsUpdateMode(false);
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

    setIsSuggesting(true);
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
    } finally {
        setIsSuggesting(false);
    }
  };

  const currentVersionId = 'id' in currentStory ? currentStory.id : null;
  const isWipVersionSelected = wipWorkOrderHistory.some(v => v.id === currentVersionId);
  
  const handleWorkOrderSelect = (value: string) => {
    if (value === "current") {
      setCurrentOperationLine(null);
      setCurrentStory(initialStoryState);
      setWorkOrderHistory([]);
      setWipWorkOrderHistory([]);
      setIsUpdateMode(false);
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
  

  const activeHistoryForDisplay = currentOperationLine ? [...workOrderHistory].reverse() : [];
  const showOpLineHistoryButton = activeHistoryForDisplay.length > 5;
  const showWipHistoryButton = wipWorkOrderHistory.length > 5;
  const showBlankState = !currentOperationLine;
  const isOpLineVersionSelected = workOrderHistory.some(v => v.id === currentVersionId);
  
  return (
    <div className="flex flex-col items-center min-h-screen">
      <Header onImport={handleImport} />
      <div className="w-full max-w-xs mb-2">
        <Select onValueChange={handleWorkOrderSelect} value={currentOperationLine?.id || "current"}>
          <SelectTrigger className="transition-colors duration-200 hover:border-primary">
            <SelectValue placeholder="Select Work Order" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="current">Select Work Order</SelectItem>
            {operationLines.map((opLine, index) => (
                <SelectItem key={opLine.id} value={opLine.id}>
                    {`Work Order ${index + 1}`}
                </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center space-x-4 mt-3">
        <Button 
          variant="link" 
          className={cn(
              "hover:text-primary",
              isEditDialogOpen ? "text-foreground font-bold" : "text-muted-foreground"
          )}
          onClick={() => {
            if (wipWorkOrderHistory.length > 0) {
              setIsEditDialogOpen(true);
            }
          }} 
          disabled={wipWorkOrderHistory.length < 1}>
          Edit
        </Button>
        <Button variant="link" className="text-foreground font-bold hover:text-primary">Restore</Button>
        <Button 
            variant="link" 
            className={cn(
                "hover:text-primary",
                isSuggesting ? "text-foreground font-bold" : "text-muted-foreground"
            )}
            onClick={handleSuggestAlternate}
            disabled={isSuggesting}
        >
            Suggest Alt.
        </Button>
        {showOpLineHistoryButton && (
            <VersionHistorySheet 
                isOpen={isOpLineHistorySheetOpen}
                onOpenChange={setIsOpLineHistorySheetOpen}
                versions={activeHistoryForDisplay}
                onSelectVersion={handleSelectVersion}
                currentVersionId={currentVersionId}
            >
                <Button 
                  variant="link" 
                  className={cn(
                    "hover:text-primary",
                    isOpLineHistorySheetOpen ? "text-foreground font-bold" : "text-muted-foreground"
                  )}
                >
                  Operation Line List
                </Button>
            </VersionHistorySheet>
        )}
        {showWipHistoryButton && (
          <WipVersionHistorySheet
            isOpen={isWipHistorySheetOpen}
            onOpenChange={setIsWipHistorySheetOpen}
            versions={[...wipWorkOrderHistory].reverse()}
            onSelectVersion={handleSelectVersion}
            currentVersionId={currentVersionId}
          >
            <Button 
              variant="link" 
              className={cn(
                "hover:text-primary",
                isWipHistorySheetOpen ? "text-foreground font-bold" : "text-muted-foreground"
              )}
            >
              Version History
            </Button>
          </WipVersionHistorySheet>
        )}
        <Button 
            variant="link" 
            className={cn(
                "hover:text-primary",
                isApproving ? "text-foreground font-bold" : "text-muted-foreground"
            )}
            onClick={handleApprove}
            disabled={isApproving}
        >
            Approve
        </Button>
      </div>
      
      <div className="w-full flex justify-center items-start relative mt-14">
          {(wipWorkOrderHistory.length > 0 || showBlankState) && (
            <div className="absolute left-1/2 flex flex-col items-center" style={{ transform: 'translateX(calc(-50% - 18rem)) translateY(calc(2rem - 24px))' }}>
                <VersionHistory 
                    versions={wipWorkOrderHistory.length > 0 ? wipWorkOrderHistory : blankHistory}
                    onSelectVersion={handleSelectVersion}
                    currentVersionId={isWipVersionSelected ? currentVersionId : null}
                    side="left"
                    isBlank={showBlankState && wipWorkOrderHistory.length === 0}
                />
            </div>
          )}
          <div className="absolute right-1/2 flex flex-col items-center" style={{ transform: 'translateX(calc(50% + 18rem)) translateY(calc(2rem - 24px))' }}>
              {showBlankState && (
                  <VersionHistory 
                      versions={blankHistory}
                      onSelectVersion={() => {}}
                      currentVersionId={null}
                      side="right"
                      label="Operation Line"
                      isBlank={true}
                  />
              )}
              {currentOperationLine && activeHistoryForDisplay.length > 0 && (
                  <>
                      <VersionHistory 
                          versions={activeHistoryForDisplay}
                          onSelectVersion={handleSelectVersion}
                          currentVersionId={isOpLineVersionSelected ? currentVersionId : null}
                          side="right"
                          label="Operation Line"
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
                      isUpdateMode={isUpdateMode}
                      onUpdate={handleUpdateVersion}
                  />
              </div>
          </div>
        </div>
        <EditVersionDialog
            isOpen={isEditDialogOpen}
            onOpenChange={setIsEditDialogOpen}
            versions={[...wipWorkOrderHistory].reverse()}
            onSelectVersion={handleSelectVersionForEdit}
            currentVersionId={currentVersionId}
        />
    </div>
  );
}



    

    










    

    

    
