import {
  Card,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import type { Version } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";

interface StoryEditorProps {
  story: Omit<Version, "id">;
  setStory: (story: Omit<Version, "id">) => void;
  onAnalyze: () => void;
  isLoading: boolean;
  onCorrectionChange: (newCorrection: string) => void;
}

export function StoryEditor({
  story,
  setStory,
  onAnalyze,
  isLoading,
  onCorrectionChange,
}: StoryEditorProps) {
  const [correctionText, setCorrectionText] = useState(story.correction);

  useEffect(() => {
    setCorrectionText(story.correction);
  }, [story.correction]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onAnalyze();
    }
  };

  const handleCorrectionBlur = () => {
    if (correctionText !== story.correction) {
        onCorrectionChange(correctionText);
    }
  }

  return (
    <Card className="w-80 h-auto shadow-lg flex flex-col p-4">
      <CardContent className="flex-1 space-y-4 text-left">
        <div className="grid w-full gap-1">
          <Label htmlFor="complaint" className="font-bold">Complaint:</Label>
          <Textarea
            id="complaint"
            placeholder="e.g. My car is making a weird rattling noise..."
            value={story.complaint}
            onChange={(e) => setStory({ ...story, complaint: e.target.value })}
            rows={3}
            className="text-sm border-0 resize-none focus-visible:ring-0 p-0"
            onBlur={onAnalyze}
            onKeyDown={handleKeyDown}
          />
        </div>
        
        <div className="grid w-full gap-1">
          <Label htmlFor="cause" className="font-bold">Cause:</Label>
          {isLoading && !story.cause ? (
             <div className="space-y-2 pt-1">
              <Skeleton className="h-4 w-full" />
            </div>
          ) : (
             <input
              id="cause"
              value={story.cause}
              readOnly
              className="text-sm border-b border-gray-300 focus:outline-none bg-transparent w-full"
             />
          )}
        </div>

        <div className="grid w-full gap-1">
          <Label htmlFor="correction" className="font-bold">Correction:</Label>
           {isLoading && !story.correction ? (
             <div className="space-y-2 pt-1">
               <Skeleton className="h-4 w-full" />
             </div>
           ) : (
            <input
              id="correction"
              value={correctionText}
              onChange={(e) => setCorrectionText(e.target.value)}
              onBlur={handleCorrectionBlur}
              className="text-sm border-b border-gray-300 focus:outline-none bg-transparent w-full"
            />
           )}
        </div>
      </CardContent>
      <CardFooter className="flex justify-center p-0 pt-4">
        <Button onClick={onAnalyze}>Submit</Button>
      </CardFooter>
    </Card>
  );
}
