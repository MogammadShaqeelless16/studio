
'use client';

import { Loader2 } from 'lucide-react';

interface WhiteboardProps {
  content: string;
  isLoading: boolean;
}

export function Whiteboard({ content, isLoading }: WhiteboardProps) {
  return (
    <div className="w-full h-full bg-card rounded-lg border border-border p-4 sm:p-6 relative overflow-y-auto">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-card/80 backdrop-blur-sm z-10">
          <div className="flex flex-col items-center gap-4 text-center px-4">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
            <p className="text-muted-foreground font-medium">Your lesson is being prepared...</p>
          </div>
        </div>
      )}
      {!isLoading && !content && (
        <div className="flex items-center justify-center h-full">
          <p className="text-muted-foreground text-center text-sm sm:text-base">
            Ask a question or enter a topic to start your lesson!
          </p>
        </div>
      )}
      {content && (
        <div className="prose prose-sm sm:prose-base dark:prose-invert max-w-none">
            <p>{content}</p>
        </div>
      )}
    </div>
  );
}
