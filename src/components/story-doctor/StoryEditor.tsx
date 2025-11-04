import {
  Card,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Version } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";

interface StoryEditorProps {
  story: Omit<Version, "id">;
  setStory: (story: Omit<Version, "id">) => void;
  onSubmit: (story: Omit<Version, "id">) => void;
  onCorrectionChange: (newCorrection: string) => void;
}

export function StoryEditor({
  story,
  setStory,
  onSubmit,
  onCorrectionChange,
}: StoryEditorProps) {
  const [correctionText, setCorrectionText] = useState(story.correction);
  const [causeText, setCauseText] = useState(story.cause);

  useEffect(() => {
    setCorrectionText(story.correction);
    setCauseText(story.cause);
  }, [story.correction, story.cause]);


  const handleCorrectionBlur = () => {
    if (correctionText !== story.correction) {
        onCorrectionChange(correctionText);
    }
  }

  const handleSubmit = () => {
    onSubmit({
      ...story,
      cause: causeText,
      correction: correctionText
    });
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
            className="text-sm border-0 border-b border-input rounded-none p-0 h-auto focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent resize-none leading-normal"
          />
        </div>
        
        <div className="grid w-full gap-1">
          <Label htmlFor="cause" className="font-bold">Cause:</Label>
          <Input
            id="cause"
            placeholder=""
            value={causeText}
            onChange={(e) => setCauseText(e.target.value)}
            className="text-sm border-0 border-b border-input rounded-none p-0 h-auto focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent"
           />
        </div>

        <div className="grid w-full gap-1">
          <Label htmlFor="correction" className="font-bold">Correction:</Label>
          <Input
            id="correction"
            placeholder=""
            value={correctionText}
            onChange={(e) => setCorrectionText(e.target.value)}
            onBlur={handleCorrectionBlur}
            className="text-sm border-0 border-b border-input rounded-none p-0 h-auto focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent"
          />
        </div>
      </CardContent>
      <CardFooter className="flex justify-center p-0 pt-4">
        <Button onClick={handleSubmit}>Submit</Button>
      </CardFooter>
    </Card>
  );
}
