
import { useRef } from "react";
import * as XLSX from "xlsx";
import { Button } from "../ui/button";
import { ThemeToggle } from "../theme-toggle";
import { useToast } from "@/hooks/use-toast";
import { Car, Import } from "lucide-react";

interface HeaderProps {
  onImport: (data: any[]) => void;
}

export function Header({ onImport }: HeaderProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: "array" });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const json = XLSX.utils.sheet_to_json(worksheet);
          onImport(json);
        } catch (error) {
          console.error("Error parsing Excel file:", error);
          toast({
            variant: "destructive",
            title: "Import Failed",
            description: "Could not read or parse the Excel file. Please ensure it is a valid .xlsx file.",
          });
        }
      };
      reader.onerror = () => {
        toast({
            variant: "destructive",
            title: "File Read Error",
            description: "There was an error reading the file.",
        });
      }
      reader.readAsArrayBuffer(file);
    }
    // Reset file input to allow importing the same file again
    if(fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  };

  return (
    <header className="w-full flex justify-center items-center text-center py-4 mb-4 relative">
      <div className="flex items-center space-x-2">
        <h1 className="text-4xl font-bold">
          Story.ai
        </h1>
        <Car className="h-8 w-8 animate-drive" />
      </div>
      <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center space-x-2">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept=".xlsx, .xls"
        />
        <Button variant="outline" onClick={handleImportClick} className="group relative transition-all duration-300 ease-in-out w-10 hover:w-28 overflow-hidden">
            <div className="flex items-center justify-center">
                <Import className="h-4 w-4 absolute left-2.5 transition-all duration-300 group-hover:left-3" />
                <span className="opacity-0 w-0 transition-all duration-300 group-hover:opacity-100 group-hover:w-auto group-hover:ml-6 whitespace-nowrap">Import</span>
            </div>
        </Button>
        <ThemeToggle />
      </div>
    </header>
  );
}
