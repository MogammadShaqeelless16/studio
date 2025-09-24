
'use client';

import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import type { Robot, RobotId } from '@/lib/types';
import { ROBOTS } from '@/lib/types';

interface FaceSelectorProps {
  selectedRobotId: RobotId;
  onSelectRobot: (robotId: RobotId) => void;
  disabled?: boolean;
}

export function FaceSelector({ selectedRobotId, onSelectRobot, disabled }: FaceSelectorProps) {
    if (ROBOTS.length <= 1) {
        return null;
    }
  return (
    <div className="w-full">
      <h3 className="font-headline text-lg font-medium mb-4 text-center">Choose Your Face</h3>
      <ScrollArea className="w-full whitespace-nowrap rounded-md">
        <div className="flex w-max space-x-4 p-4">
          {ROBOTS.map((robot) => (
            <figure
              key={robot.id}
              className={cn(
                'shrink-0 group relative',
                disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
              )}
              onClick={() => !disabled && onSelectRobot(robot.id)}
            >
              <div className="overflow-hidden rounded-md">
                <Card
                  className={cn(
                    'border-2 transition-all',
                    selectedRobotId === robot.id
                      ? 'border-accent shadow-lg shadow-accent/20'
                      : 'border-transparent hover:border-accent/50'
                  )}
                >
                  <CardContent className="p-0">
                    <Image
                      data-ai-hint={robot.thumbnailHint}
                      src={robot.thumbnailUrl}
                      alt={robot.name}
                      className="aspect-square h-auto w-auto object-cover transition-all group-hover:scale-105"
                      width={120}
                      height={120}
                    />
                  </CardContent>
                </Card>
              </div>
              <figcaption className="pt-2 text-xs text-center text-muted-foreground group-hover:text-foreground">
                {robot.name}
              </figcaption>
            </figure>
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}

    