"use client";

import { useState, useEffect } from "react";

interface TypingAnimationProps {
  text: string;
  speed?: number;
}

export function TypingAnimation({ text, speed = 150 }: TypingAnimationProps) {
  const [displayedText, setDisplayedText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [loopNum, setLoopNum] = useState(0);

  useEffect(() => {
    let ticker: NodeJS.Timeout;
    const handleTyping = () => {
      const fullText = text;
      setDisplayedText(
        fullText.substring(
          0,
          isDeleting ? displayedText.length - 1 : displayedText.length + 1
        )
      );

      if (!isDeleting && displayedText === fullText) {
        // Pause at the end
        setTimeout(() => setIsDeleting(true), 2000);
      } else if (isDeleting && displayedText === "") {
        setIsDeleting(false);
        setLoopNum(loopNum + 1);
      }
    };

    ticker = setTimeout(handleTyping, isDeleting ? speed / 2 : speed);

    return () => clearTimeout(ticker);
  }, [displayedText, isDeleting, loopNum, speed, text]);

  return (
    <div className="flex items-center">
      <h1 className="text-4xl font-bold">
        {displayedText}
        <span className="border-r-2 border-foreground animate-pulse">&nbsp;</span>
      </h1>
    </div>
  );
}
