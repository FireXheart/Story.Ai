import {
  Card,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import type { Version } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { refineCorrection } from "@/ai/flows/refine-correction-flow";
import { Textarea } from "@/components/ui/textarea";

interface StoryEditorProps {
  story: Omit<Version, "id">;
  setStory: (story: Omit<Version, "id">) => void;
  onSubmit: (story: Omit<Version, "id">) => void;
  onCorrectionChange: (newCorrection: string, currentCause: string, currentComplaint: string) => void;
}

export function StoryEditor({
  story,
  setStory,
  onSubmit,
  onCorrectionChange,
}: StoryEditorProps) {
  const [complaintText, setComplaintText] = useState(story.complaint);
  const [correctionText, setCorrectionText] = useState(story.correction);
  const [causeText, setCauseText] = useState(story.cause);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    setComplaintText(story.complaint);
    setCorrectionText(story.correction);
    setCauseText(story.cause);
  }, [story.complaint, story.correction, story.cause]);


  const handleRefineCorrection = async () => {
    if (correctionText !== story.correction && correctionText.trim() !== '') {
        setIsProcessing(true);
        try {
            const result = await refineCorrection({ text: correctionText });
            onCorrectionChange(result.refinedText, causeText, complaintText);
        } catch (error) {
            console.error("Failed to refine correction:", error);
            // Fallback to original text if AI fails
            onCorrectionChange(correctionText, causeText, complaintText);
        } finally {
            setIsProcessing(false);
        }
    }
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault(); // prevent form submission
      handleRefineCorrection();
    }
  };

  const handleSubmit = () => {
    onSubmit({
      complaint: complaintText,
      cause: causeText,
      correction: correctionText
    });
  }

  return (
    <Card className="w-80 h-96 shadow-lg flex flex-col p-4">
      <CardContent className="flex-1 space-y-4 text-left p-0">
        <div className="grid w-full gap-1.5">
          <Label htmlFor="complaint" className="font-bold">Complaint:</Label>
          <Textarea
            id="complaint"
            placeholder="e.g., Engine making a knocking sound"
            value={complaintText}
            onChange={(e) => setComplaintText(e.target.value)}
            className="text-sm border-0 border-b border-input rounded-none p-0 h-auto focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent min-h-[40px] resize-none"
           />
        </div>
        <div className="grid w-full gap-1.5">
          <Label htmlFor="cause" className="font-bold">Cause:</Label>
          <Textarea
            id="cause"
            placeholder=""
            value={causeText}
            onChange={(e) => setCauseText(e.target.value)}
            className="text-sm border-0 border-b border-input rounded-none p-0 h-auto focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent min-h-[40px] resize-none"
           />
        </div>

        <div className="grid w-full gap-1.5">
          <Label htmlFor="correction" className="font-bold">Correction:</Label>
          <Textarea
            id="correction"
            placeholder={isProcessing ? "Processing..." : ""}
            value={correctionText}
            onChange={(e) => setCorrectionText(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isProcessing}
            className="text-sm border-0 border-b border-input rounded-none p-0 h-auto focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent min-h-[40px] resize-none"
          />
        </div>
      </CardContent>
      <CardFooter className="flex justify-center p-0 pt-4">
        <Button onClick={handleSubmit}>Submit</Button>
      </CardFooter>
    </Card>
  );
}
