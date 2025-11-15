
"use client";
import { useRef } from "react";
import * as XLSX from "xlsx";
import { Button } from "../ui/button";
import { ThemeToggle } from "../theme-toggle";
import { useToast } from "@/hooks/use-toast";
import { Import, User, CircleHelp } from "lucide-react";

const DetailedCarIcon = () => (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 24 24" 
      fill="currentColor" 
      className="w-12 h-12 text-primary animate-pulse-subtle"
    >
        <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11C5.84 5 5.28 5.42 5.08 6.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"/>
    </svg>
);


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
        <DetailedCarIcon />
      </div>
      <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center space-x-2">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept=".xlsx, .xls"
        />
        <Button variant="outline" size="icon" onClick={handleImportClick} className="group relative transition-all duration-300 ease-in-out hover:w-28 overflow-hidden">
            <div className="flex items-center justify-center">
                <Import className="h-4 w-4 absolute left-1/2 -translate-x-1/2 transition-all duration-300 group-hover:left-3 group-hover:-translate-x-0" />
                <span className="opacity-0 w-0 transition-all duration-300 group-hover:opacity-100 group-hover:w-auto group-hover:ml-6 whitespace-nowrap">Import</span>
            </div>
        </Button>
        <ThemeToggle />
        <Button variant="outline" size="icon">
          <CircleHelp className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="icon">
          <User className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}
