'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Bot, User, TestTube2 } from 'lucide-react';
import { Whiteboard } from './whiteboard';
import type { ConversationHistory } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from './ui/scroll-area';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';
import type { DebugControls } from './debug-controls';

interface SidePanelProps {
  isOpen: boolean;
  isGenerating: boolean;
  isThinking: boolean;
  storyContent: string;
  onConversation: (query: string) => void;
  conversationHistory: ConversationHistory[];
  children?: React.ReactElement<React.ComponentProps<typeof DebugControls>>;
}

export function SidePanel({
  isOpen,
  isGenerating,
  isThinking,
  storyContent,
  onConversation,
  conversationHistory,
  children
}: SidePanelProps) {
  const [userInput, setUserInput] = useState('');
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const handleAsk = () => {
    if (userInput.trim()) {
      onConversation(userInput);
      setUserInput('');
    }
  };

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [conversationHistory]);


  return (
    <aside
      className={cn(
        'flex flex-col bg-card border-l border-border transition-all duration-300 ease-in-out',
        isOpen ? 'w-full max-w-sm' : 'w-0'
      )}
    >
      <div className={cn('flex flex-col h-full overflow-hidden', !isOpen && 'invisible')}>
        <Tabs defaultValue="chat" className="flex flex-col h-full">
          <TabsList className="grid w-full grid-cols-2 m-2">
            <TabsTrigger value="chat">Chat</TabsTrigger>
            <TabsTrigger value="whiteboard">Whiteboard</TabsTrigger>
          </TabsList>
          <TabsContent value="chat" className="flex-1 flex flex-col gap-4 p-4 pt-0 overflow-y-auto">
             <ScrollArea className="flex-1 min-h-0 pr-4" ref={scrollAreaRef}>
                <div className="space-y-4">
                  {conversationHistory.map((entry, index) => (
                    <div key={index} className={cn(
                      "flex items-start gap-3",
                      entry.role === 'user' ? 'justify-end' : 'justify-start'
                    )}>
                      {entry.role === 'model' && (
                        <Avatar className="w-8 h-8">
                          <AvatarFallback><Bot size={18}/></AvatarFallback>
                        </Avatar>
                      )}
                      <div className={cn(
                        "rounded-lg px-3 py-2 max-w-xs text-sm",
                        entry.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'
                      )}>
                        <p>{entry.text}</p>
                      </div>
                       {entry.role === 'user' && (
                        <Avatar className="w-8 h-8">
                          <AvatarFallback><User size={18}/></AvatarFallback>
                        </Avatar>
                      )}
                    </div>
                  ))}
                  {isThinking && (
                     <div className="flex items-start gap-3 justify-start">
                        <Avatar className="w-8 h-8">
                           <AvatarFallback><Bot size={18}/></AvatarFallback>
                        </Avatar>
                        <div className="rounded-lg px-3 py-2 bg-muted flex items-center">
                           <Loader2 className="w-4 h-4 animate-spin"/>
                        </div>
                     </div>
                  )}
                </div>
             </ScrollArea>
             <div className="flex items-center gap-2">
                <Input
                  type="text"
                  placeholder="Ask a question..."
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
                  disabled={isThinking}
                  className="flex-grow"
                />
                <Button onClick={handleAsk} disabled={isThinking || !userInput.trim()} size="lg">
                  {isThinking ? <Loader2 className="animate-spin" /> : 'Send'}
                </Button>
              </div>
          </TabsContent>
          <TabsContent value="whiteboard" className="flex-1 flex flex-col gap-4 p-4 pt-0 overflow-y-auto">
             <div className="flex-1 min-h-0">
                <Whiteboard content={storyContent} isLoading={isGenerating} />
             </div>
          </TabsContent>
        </Tabs>
        
        {children && (
             <Collapsible className="border-t">
                <CollapsibleTrigger className="flex justify-between items-center w-full p-4 text-sm font-semibold">
                  <div className="flex items-center gap-2">
                    <TestTube2 className="w-4 h-4" />
                    <span>Debug Controls</span>
                  </div>
                </CollapsibleTrigger>
                <CollapsibleContent className="p-4 pt-0">
                  {React.cloneElement(children, { onSay: onConversation })}
                </CollapsibleContent>
             </Collapsible>
        )}

      </div>
    </aside>
  );
}