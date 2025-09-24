
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BookOpen, Loader2 } from 'lucide-react';
import { Whiteboard } from './whiteboard';
import { FaceSelector } from './face-selector';
import type { RobotId } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface SidePanelProps {
  isOpen: boolean;
  isGenerating: boolean;
  isThinking: boolean;
  storyContent: string;
  selectedRobotId: RobotId;
  onSelectRobot: (id: RobotId) => void;
  onConversation: (query: string) => void;
}

export function SidePanel({
  isOpen,
  isGenerating,
  isThinking,
  storyContent,
  selectedRobotId,
  onSelectRobot,
  onConversation,
}: SidePanelProps) {
  const [userInput, setUserInput] = useState('');

  const handleAsk = () => {
    onConversation(userInput);
  };

  return (
    <aside
      className={cn(
        'flex flex-col bg-card border-l border-border transition-all duration-300 ease-in-out',
        isOpen ? 'w-full max-w-sm' : 'w-0'
      )}
    >
      <div className={cn('flex flex-col h-full overflow-hidden', !isOpen && 'invisible')}>
        <Tabs defaultValue="whiteboard" className="flex flex-col h-full">
          <TabsList className="grid w-full grid-cols-2 m-2">
            <TabsTrigger value="whiteboard">Whiteboard</TabsTrigger>
            <TabsTrigger value="faces">Faces</TabsTrigger>
          </TabsList>
          <TabsContent value="whiteboard" className="flex-1 flex flex-col gap-4 p-4 pt-0 overflow-y-auto">
             <div className="flex-1 min-h-0">
                <Whiteboard content={storyContent} isLoading={isGenerating} />
             </div>
             <div className="flex items-center gap-2">
                <Input
                  type="text"
                  placeholder="What do you want to learn about?"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
                  disabled={isThinking}
                  className="flex-grow"
                />
                <Button onClick={handleAsk} disabled={isThinking} size="lg">
                  {isThinking ? <Loader2 className="mr-2 animate-spin" /> : <BookOpen className="mr-2" />}
                  {isThinking ? 'Thinking...' : 'Ask'}
                </Button>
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
