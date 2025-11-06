"use client";

interface TypingAnimationProps {
  text: string;
}

export function TypingAnimation({ text }: TypingAnimationProps) {
  return (
    <div className="inline-block">
      <span className="typing-animation">{text}</span>
    </div>
  );
}
