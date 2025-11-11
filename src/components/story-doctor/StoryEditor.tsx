import {
  Card,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import type { Version } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { useEffect, useState, useRef } from "react";
import { refineCorrection } from "@/app/actions";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

interface StoryEditorProps {
  story: Omit<Version, "id">;
  setStory: (story: Omit<Version, "id">) => void;
  onSubmit: (story: Omit<Version, "id">) => void;
  onCorrectionChange: (newCorrection: string, currentCause: string, currentComplaint: string) => void;
}

const useAutoResizeTextarea = (value: string) => {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const textarea = ref.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  }, [value]);
  return ref;
}

export function StoryEditor({
  story,
  setStory,
  onSubmit,
  onCorrectionChange,
}: StoryEditorProps) {
  const { toast } = useToast();
  const [complaintText, setComplaintText] = useState(story.complaint);
  const [correctionText, setCorrectionText] = useState(story.correction);
  const [causeText, setCauseText] = useState(story.cause);
  const [isProcessing, setIsProcessing] = useState(false);

  const complaintRef = useAutoResizeTextarea(complaintText);
  const causeRef = useAutoResizeTextarea(causeText);
  const correctionRef = useAutoResizeTextarea(correctionText);

  useEffect(() => {
    setComplaintText(story.complaint);
    setCorrectionText(story.correction);
    setCauseText(story.cause);
  }, [story.complaint, story.correction, story.cause]);


  const handleRefineCorrection = async () => {
    if (correctionText !== story.correction && correctionText.trim() !== '') {
        if (!complaintText || !causeText) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Please fill out Complaint and Cause before refining the Correction.",
            });
            return;
        }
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
      event.preventDefault();
      handleRefineCorrection();
    }
  };

  const handleBlur = () => {
    handleRefineCorrection();
  };

  const handleSubmit = () => {
    onSubmit({
      complaint: complaintText,
      cause: causeText,
      correction: correctionText
    });
  }

  return (
    <Card className="w-96 shadow-lg flex flex-col p-4 min-h-[400px]">
      <CardContent className="space-y-4 text-left p-0 flex-grow">
        <div className="grid w-full gap-1.5">
          <Label htmlFor="complaint" className="font-bold">Complaint:</Label>
          <Textarea
            ref={complaintRef}
            id="complaint"
            placeholder="e.g., Engine making a knocking sound"
            value={complaintText}
            onChange={(e) => {
              setComplaintText(e.target.value);
              setStory({ ...story, complaint: e.target.value });
            }}
            className="text-sm border-0 border-b border-input rounded-none p-0 h-auto focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent min-h-[24px] resize-none overflow-hidden"
            rows={3}
           />
        </div>
        <div className="grid w-full gap-1.5">
          <Label htmlFor="cause" className="font-bold">Cause:</Label>
          <Textarea
            ref={causeRef}
            id="cause"
            placeholder=""
            value={causeText}
            onChange={(e) => {
              setCauseText(e.target.value);
              setStory({ ...story, cause: e.target.value });
            }}
            className="text-sm border-0 border-b border-input rounded-none p-0 h-auto focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent min-h-[24px] resize-none overflow-hidden"
            rows={3}
           />
        </div>

        <div className="grid w-full gap-1.5">
          <Label htmlFor="correction" className="font-bold">Correction:</Label>
          <Textarea
            ref={correctionRef}
            id="correction"
            placeholder={isProcessing ? "Processing..." : ""}
            value={correctionText}
            onChange={(e) => setCorrectionText(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={handleBlur}
            disabled={isProcessing}
            className="text-sm border-0 border-b border-input rounded-none p-0 h-auto focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent min-h-[24px] resize-none overflow-hidden"
            rows={3}
          />
        </div>
      </CardContent>
      <CardFooter className="flex justify-center p-0 pt-4">
        <Button onClick={handleSubmit}>Submit</Button>
      </CardFooter>
    </Card>
  );
}
