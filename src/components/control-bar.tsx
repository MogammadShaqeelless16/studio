
'use client';

import { Button } from '@/components/ui/button';
import { Camera, CameraOff, Mic, MicOff, PhoneOff } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface ControlBarProps {
  isCameraOn: boolean;
  isListening: boolean;
  toggleCamera: () => void;
  toggleListening: () => void;
  endCall: () => void;
}

export function ControlBar({ isCameraOn, isListening, toggleCamera, toggleListening, endCall }: ControlBarProps) {
  return (
    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 p-4 z-30">
        <div className="flex items-center justify-center gap-3 rounded-full bg-secondary/80 backdrop-blur-sm p-3 border border-secondary">
          <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button onClick={toggleListening} variant={isListening ? "default" : "destructive"} size="icon" className="rounded-full w-12 h-12" disabled={!isCameraOn}>
                        {isListening ? <Mic /> : <MicOff />}
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    <p>{isListening ? 'Mute' : 'Unmute'}</p>
                </TooltipContent>
            </Tooltip>
             <Tooltip>
                <TooltipTrigger asChild>
                    <Button onClick={toggleCamera} variant={isCameraOn ? "default" : "destructive"} size="icon" className="rounded-full w-12 h-12">
                        {isCameraOn ? <Camera /> : <CameraOff />}
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    <p>{isCameraOn ? 'Turn off camera' : 'Turn on camera'}</p>
                </TooltipContent>
            </Tooltip>
             <Tooltip>
                <TooltipTrigger asChild>
                    <Button onClick={endCall} variant="destructive" size="icon" className="rounded-full w-16 h-12">
                        <PhoneOff />
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    <p>End call</p>
                </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
    </div>
  );
}
