
'use client';

import { Loader2 } from 'lucide-react';

interface WhiteboardProps {
  content: string;
  isLoading: boolean;
}

export function Whiteboard({ content, isLoading }: WhiteboardProps) {
  return (
    <div className="w-full h-full bg-background rounded-lg border border-border p-6 relative overflow-y-auto">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/50 z-10">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-12 h-12 animate-spin text-primary" />
            <p className="text-muted-foreground">Your lesson is being prepared...</p>
          </div>
        </div>
      )}
      {!isLoading && !content && (
        <div className="flex items-center justify-center h-full">
          <p className="text-muted-foreground text-center">
            Enter a topic below and click &quot;Teach Me&quot; to begin your lesson!
          </p>
        </div>
      )}
      {content && (
        <div className="prose prose-invert max-w-none">
            <p>{content}</p>
        </div>
      )}
    </div>
  );
}
