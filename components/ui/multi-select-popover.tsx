'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface MultiSelectPopoverProps {
  label: string;
  options: string[];
  selected: string[];
  onChange: (selected: string[]) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export function MultiSelectPopover({
  label,
  options,
  selected,
  onChange,
  placeholder = 'All',
  className,
  disabled,
}: MultiSelectPopoverProps) {
  const [open, setOpen] = useState(false);

  const toggle = (option: string) => {
    if (selected.includes(option)) {
      onChange(selected.filter((s) => s !== option));
    } else {
      onChange([...selected, option]);
    }
  };

  const selectAll = () => onChange([...options]);
  const clearAll = () => onChange([]);

  const triggerLabel =
    selected.length === 0
      ? placeholder
      : selected.length === options.length
        ? 'All'
        : `${selected.length} selected`;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className={cn('min-w-[160px] justify-between font-normal', className)}
        >
          <span className="truncate">
            {label}: {triggerLabel}
          </span>
          <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-2" align="start">
        <div className="mb-2 flex gap-1 border-b border-gray-200 pb-2">
          <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={selectAll}>
            Select all
          </Button>
          <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={clearAll}>
            Clear
          </Button>
        </div>
        <div className="max-h-[240px] overflow-y-auto space-y-0.5">
          {options.map((option) => (
            <label
              key={option}
              className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-gray-100"
            >
              <input
                type="checkbox"
                checked={selected.includes(option)}
                onChange={() => toggle(option)}
                className="h-4 w-4 rounded border-gray-300"
              />
              <span className="truncate">{option}</span>
            </label>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
