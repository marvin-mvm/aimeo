
import { useState } from "react";
import { Button } from "@/components/ui/button";

export type SearchType = 'persona' | 'products' | 'services' | 'offers' | 'asks';

interface SearchTypeToggleProps {
  activeType: SearchType;
  onTypeChange: (type: SearchType) => void;
}

export const SearchTypeToggle = ({ activeType, onTypeChange }: SearchTypeToggleProps) => {
  const buttons = [
    { id: 'persona' as SearchType, label: 'Persona' },
    { id: 'products' as SearchType, label: 'Products' },
    { id: 'services' as SearchType, label: 'Services' },
    { id: 'offers' as SearchType, label: 'Offers' },
    { id: 'asks' as SearchType, label: 'Asks' }
  ];

  return (
    <div className="mb-4 -mx-1">
      <div className="flex gap-2 overflow-x-auto pb-1 px-1 md:overflow-visible [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        {buttons.map((button) => (
          <Button
            key={button.id}
            variant={activeType === button.id ? "default" : "secondary"}
            size="sm"
            onClick={() => onTypeChange(button.id)}
            className={`
              transition-all duration-200 text-xs px-2 py-1 rounded-full whitespace-nowrap flex-shrink-0 h-7
              ${activeType === button.id 
                ? 'bg-white text-slate-800 shadow-md hover:bg-gray-100' 
                : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50 border-slate-600/50'
              }
            `}
            disabled={false}
          >
            {button.label}
          </Button>
        ))}
      </div>
    </div>
  );
};
