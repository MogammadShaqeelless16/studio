
'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BookOpen, Loader2, Bot, User } from 'lucide-react';
import { Whiteboard } from './whiteboard';
import { FaceSelector } from './face-selector';
import type { RobotId, ConversationHistory } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from './ui/scroll-area';
import { Avatar, AvatarFallback } from './ui/avatar';

interface SidePanelProps {
  isOpen: boolean;
  isGenerating: boolean;
  isThinking: boolean;
  storyContent: string;
  selectedRobotId: RobotId;
  onSelectRobot: (id: RobotId) => void;
  onConversation: (query: string) => void;
  conversationHistory: ConversationHistory[];
}

export function SidePanel({
  isOpen,
  isGenerating,
  isThinking,
  storyContent,
  selectedRobotId,
  onSelectRobot,
  onConversation,
  conversationHistory,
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
          <TabsList className="grid w-full grid-cols-3 m-2">
            <TabsTrigger value="chat">Chat</TabsTrigger>
            <TabsTrigger value="whiteboard">Whiteboard</TabsTrigger>
            <TabsTrigger value="faces">Faces</TabsTrigger>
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
          <TabsContent value="faces" className="p-4 overflow-y-auto">
             <FaceSelector selectedRobotId={selectedRobotId} onSelectRobot={onSelectRobot} disabled={false} />
          </TabsContent>
        </Tabs>
      </div>
    </aside>
  );
}

    