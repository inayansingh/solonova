"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  defaultTab?: string;
  className?: string;
}

export function Tabs({ items, defaultTab, className }: TabsProps) {
  const [activeId, setActiveId] = useState(defaultTab ?? items[0]?.id ?? "");
  const activeItem = items.find((item) => item.id === activeId) ?? items[0];

  if (!items.length) return null;

  return (
    <div className={cn("w-full", className)}>
      <div
        role="tablist"
        aria-label="Content sections"
        className="flex gap-1 overflow-x-auto border-b border-border pb-px"
      >
        {items.map((item) => {
          const isActive = item.id === activeItem?.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveId(item.id)}
              className={cn(
                "relative whitespace-nowrap px-4 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "text-forest-deep after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-forest"
                  : "text-ink-secondary hover:text-forest-deep",
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" className="pt-5">
        {activeItem?.content}
      </div>
    </div>
  );
}
