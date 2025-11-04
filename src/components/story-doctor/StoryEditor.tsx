import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Lightbulb, Sparkles, Wand2, Trash2 } from "lucide-react";
import type { Version } from "@/lib/types";

interface StoryEditorProps {
  story: Omit<Version, "id">;
  setStory: (story: Omit<Version, "id">) => void;
  onAnalyze: () => void;
  onAccept: () => void;
  onClear: () => void;
  isLoading: boolean;
}

export function StoryEditor({
  story,
  setStory,
  onAnalyze,
  onAccept,
  onClear,
  isLoading,
}: StoryEditorProps) {
  return (
    <Card className="h-full flex flex-col shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl md:text-2xl">
          <Sparkles className="h-6 w-6 text-primary" />
          Story Editor
        </CardTitle>
        <CardDescription>
          Enter a complaint about your story, and let AI help you fix it.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 space-y-6">
        <div className="grid w-full gap-2">
          <Label htmlFor="complaint">Your Complaint</Label>
          <Textarea
            id="complaint"
            placeholder="e.g., 'My character feels flat and uninteresting.'"
            value={story.complaint}
            onChange={(e) => setStory({ ...story, complaint: e.target.value })}
            rows={4}
            className="text-base"
          />
        </div>

        <Button onClick={onAnalyze} disabled={isLoading || !story.complaint}>
          {isLoading ? (
            <Sparkles className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Wand2 className="mr-2 h-4 w-4" />
          )}
          Analyze Complaint
        </Button>

        {(isLoading || story.cause || story.correction) && (
          <div className="grid md:grid-cols-2 gap-6 pt-4 animate-in fade-in duration-500">
            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-muted-foreground">
                <Lightbulb className="h-4 w-4" />
                Underlying Cause
              </Label>
              {isLoading && !story.cause ? (
                <div className="space-y-2 pt-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-4/5" />
                </div>
              ) : (
                <p className="text-sm p-4 rounded-md border bg-muted/50 min-h-[104px]">
                  {story.cause}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="correction"
                className="flex items-center gap-2 text-muted-foreground"
              >
                <Wand2 className="h-4 w-4" />
                Suggested Correction
              </Label>
              {isLoading && !story.correction ? (
                <Skeleton className="h-[124px] w-full" />
              ) : (
                <Textarea
                  id="correction"
                  placeholder="AI-suggested correction will appear here..."
                  value={story.correction}
                  onChange={(e) =>
                    setStory({ ...story, correction: e.target.value })
                  }
                  rows={6}
                  className="bg-muted/50 text-base"
                />
              )}
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter className="justify-end gap-2 border-t pt-6">
        <Button variant="ghost" onClick={onClear} disabled={isLoading}>
          <Trash2 className="mr-2 h-4 w-4" />
          Clear
        </Button>
        <Button onClick={onAccept} disabled={isLoading || !story.correction}>
          Accept & Save Version
        </Button>
      </CardFooter>
    </Card>
  );
}
