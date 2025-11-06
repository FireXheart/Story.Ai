import { ThemeToggle } from "../theme-toggle";
import { TypingAnimation } from "./TypingAnimation";

export function Header() {
  return (
    <header className="w-full flex justify-center items-center text-center py-4 mb-4 relative">
      <TypingAnimation text="Story.ai" />
      <div className="absolute right-4 top-1/2 -translate-y-1/2">
        <ThemeToggle />
      </div>
    </header>
  );
}
