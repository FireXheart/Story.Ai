import { Button } from "../ui/button";
import { ThemeToggle } from "../theme-toggle";

export function Header() {
  return (
    <header className="w-full flex justify-center items-center text-center py-4 mb-4 relative">
      <h1 className="text-4xl font-bold">
        Story.ai
      </h1>
      <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center space-x-2">
        <Button variant="outline">Import</Button>
        <ThemeToggle />
      </div>
    </header>
  );
}
