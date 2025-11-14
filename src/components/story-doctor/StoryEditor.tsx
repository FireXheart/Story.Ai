
import {
  Card,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import type { Version } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { useEffect, useState, useRef } from "react";
import { Textarea } from "@/components/ui/textarea";
import { RefreshCcw } from "lucide-react";
import { refineCorrection } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";

interface StoryEditorProps {
  story: Omit<Version, "id"> | Version;
  setStory: (story: Omit<Version, "id"> | Version) => void;
  onSubmit: (story: Omit<Version, "id">) => void;
  isUpdateMode: boolean;
  onUpdate: (story: Version) => void;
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
  isUpdateMode,
  onUpdate,
}: StoryEditorProps) {
  const { toast } = useToast();
  const [complaintText, setComplaintText] = useState(story.complaint);
  const [correctionText, setCorrectionText] = useState(story.correction);
  const [causeText, setCauseText] = useState(story.cause);
  const [processingField, setProcessingField] = useState<keyof Omit<Version, "id"> | null>(null);

  const complaintRef = useAutoResizeTextarea(complaintText);
  const causeRef = useAutoResizeTextarea(causeText);
  const correctionRef = useAutoResizeTextarea(correctionText);

  useEffect(() => {
    setComplaintText(story.complaint);
    setCorrectionText(story.correction);
    setCauseText(story.cause);
  }, [story.complaint, story.correction, story.cause]);

  const handleLocalChange = (field: keyof Omit<Version, 'id'>, value: string) => {
    setStory({ ...story, [field]: value });
    if (field === 'complaint') setComplaintText(value);
    if (field === 'cause') setCauseText(value);
    if (field === 'correction') setCorrectionText(value);
  };

  const handleSubmitOrUpdate = () => {
    if (isUpdateMode && 'id' in story) {
      onUpdate({
        ...story,
        complaint: complaintText,
        cause: causeText,
        correction: correctionText,
      });
    } else {
      onSubmit({
        complaint: complaintText,
        cause: causeText,
        correction: correctionText
      });
    }
  }

  const handleRefine = async (
    text: string, 
    setter: (value: string) => void, 
    fieldName: keyof Omit<Version, "id">
  ) => {
    if (!text.trim()) {
      toast({
        variant: "destructive",
        title: `Cannot refine empty text`,
        description: `Please enter a ${fieldName} before refining.`,
      });
      return;
    }
    setProcessingField(fieldName);
    try {
      const result = await refineCorrection({ text });
      if (result.refinedText) {
        setter(result.refinedText);
        setStory({ ...story, [fieldName]: result.refinedText });
      }
    } catch (error) {
      console.error(`Error refining ${fieldName}:`, error);
      toast({
        variant: "destructive",
        title: "Refinement Failed",
        description: `Could not process the ${fieldName} text.`,
      });
    } finally {
      setProcessingField(null);
    }
  };

  return (
    <Card className="w-96 shadow-lg flex flex-col p-4 min-h-[400px] border-primary">
      <CardContent className="space-y-4 text-left p-0 flex-grow">
        <div className="grid w-full gap-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="complaint" className="font-bold">Complaint:</Label>
            <Button 
              variant="ghost" 
              onClick={() => handleRefine(complaintText, setComplaintText, 'complaint')} 
              disabled={!!processingField}
              className="group relative transition-all duration-300 ease-in-out h-6 w-6 hover:w-20 overflow-hidden"
            >
              <div className="flex items-center justify-center">
                <RefreshCcw className={`h-4 w-4 absolute left-1 transition-all duration-300 group-hover:left-1.5 ${processingField === 'complaint' ? 'animate-spin' : ''}`} />
                <span className="opacity-0 w-0 transition-all duration-300 group-hover:opacity-100 group-hover:w-auto group-hover:ml-5 whitespace-nowrap text-xs">Refine</span>
              </div>
            </Button>
          </div>
          <Textarea
            ref={complaintRef}
            id="complaint"
            placeholder="e.g., Engine making a knocking sound"
            value={complaintText}
            onChange={(e) => handleLocalChange('complaint', e.target.value)}
            className="text-sm border-0 border-b border-input rounded-none p-0 h-auto focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent min-h-[24px] resize-none overflow-hidden"
            rows={3}
           />
        </div>
        <div className="grid w-full gap-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="cause" className="font-bold">Cause:</Label>
            <Button 
              variant="ghost" 
              onClick={() => handleRefine(causeText, setCauseText, 'cause')} 
              disabled={!!processingField}
              className="group relative transition-all duration-300 ease-in-out h-6 w-6 hover:w-20 overflow-hidden"
            >
              <div className="flex items-center justify-center">
                <RefreshCcw className={`h-4 w-4 absolute left-1 transition-all duration-300 group-hover:left-1.5 ${processingField === 'cause' ? 'animate-spin' : ''}`} />
                <span className="opacity-0 w-0 transition-all duration-300 group-hover:opacity-100 group-hover:w-auto group-hover:ml-5 whitespace-nowrap text-xs">Refine</span>
              </div>
            </Button>
          </div>
          <Textarea
            ref={causeRef}
            id="cause"
            placeholder=""
            value={causeText}
            onChange={(e) => handleLocalChange('cause', e.target.value)}
            className="text-sm border-0 border-b border-input rounded-none p-0 h-auto focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent min-h-[24px] resize-none overflow-hidden"
            rows={3}
           />
        </div>

        <div className="grid w-full gap-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="correction" className="font-bold">Correction:</Label>
            <Button 
              variant="ghost" 
              onClick={() => handleRefine(correctionText, setCorrectionText, 'correction')} 
              disabled={!!processingField}
              className="group relative transition-all duration-300 ease-in-out h-6 w-6 hover:w-20 overflow-hidden"
            >
              <div className="flex items-center justify-center">
                <RefreshCcw className={`h-4 w-4 absolute left-1 transition-all duration-300 group-hover:left-1.5 ${processingField === 'correction' ? 'animate-spin' : ''}`} />
                <span className="opacity-0 w-0 transition-all duration-300 group-hover:opacity-100 group-hover:w-auto group-hover:ml-5 whitespace-nowrap text-xs">Refine</span>
              </div>
            </Button>
          </div>
          <Textarea
            ref={correctionRef}
            id="correction"
            placeholder=""
            value={correctionText}
            onChange={(e) => handleLocalChange('correction', e.target.value)}
            className="text-sm border-0 border-b border-input rounded-none p-0 h-auto focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent min-h-[24px] resize-none overflow-hidden"
            rows={3}
          />
        </div>
      </CardContent>
      <CardFooter className="flex justify-center p-0 pt-4 space-x-2">
        <Button onClick={handleSubmitOrUpdate} className="transition-transform duration-200 hover:scale-105 hover:shadow-lg">{isUpdateMode ? 'Update' : 'Submit'}</Button>
      </CardFooter>
    </Card>
  );
}
