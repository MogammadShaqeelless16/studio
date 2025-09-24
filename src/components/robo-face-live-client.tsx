
'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, CameraOff, Mic, MicOff, MessageSquare, PanelLeft, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { RobotFace } from './robot-face';
import type { RobotId, AnimationState } from '@/lib/types';
import { ROBOTS } from '@/lib/types';
import { getRobotAnimation, getConversationalResponse, getAudio } from '@/app/actions';
import { cn } from '@/lib/utils';
import { ControlBar } from './control-bar';
import { SidePanel } from './side-panel';

export function RoboFaceLiveClient() {
  const [isMounted, setIsMounted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [selectedRobotId, setSelectedRobotId] = useState<RobotId>(ROBOTS[0].id);
  const [animationState, setAnimationState] = useState<AnimationState>('neutral');
  const [storyContent, setStoryContent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(true);

  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const mousePosRef = useRef({ x: 0.5, y: 0.5 });
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const { toast } = useToast();

  useEffect(() => {
    setIsMounted(true);
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        handleConversation(transcript);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error', event.error);
        toast({
          variant: 'destructive',
          title: 'Speech Recognition Error',
          description: event.error,
        });
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    } else {
      console.warn('Speech Recognition not supported in this browser.');
    }
  }, [toast]);

  const handleSelectRobot = useCallback((robotId: RobotId) => {
    setSelectedRobotId(robotId);
  }, []);

  const toggleCamera = async () => {
    if (isCameraOn) {
      if (videoRef.current && videoRef.current.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach((track) => track.stop());
      }
      setIsCameraOn(false);
      setIsDetecting(false);
      if (isListening) {
        toggleListening(); // Stop listening if camera is turned off
      }
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            videoRef.current?.play().catch(e => console.error("Video play failed", e));
          };
        }
        setIsCameraOn(true);
        setIsDetecting(true);
        toggleListening(); // Auto-start listening
        setError(null);
      } catch (err) {
        console.error('Camera access denied:', err);
        setError('Camera access denied. Please allow camera permissions in your browser settings.');
      }
    }
  };

  const toggleListening = () => {
    if (!recognitionRef.current) {
      toast({
        variant: 'destructive',
        title: 'Not Supported',
        description: 'Speech recognition is not supported in your browser.',
      });
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (e) {
        // Could be already started
      }
    }
  };

  const handleConversation = async (query?: string) => {
    if (!query) {
      toast({
        variant: 'destructive',
        title: 'No Input',
        description: 'Please say something or type a topic.',
      });
      return;
    }
    
    setIsThinking(true); // Shows thinking indicator on button
    setAudioUrl(null);
    
    // Only set the main loader for teaching intent
    const isAnticipatingLesson = query.toLowerCase().includes('teach') || query.toLowerCase().includes('about');
    if (isAnticipatingLesson) {
      setIsGenerating(true);
      setStoryContent('');
    }

    try {
      const result = await getConversationalResponse({ query });
      
      const responseText = result.response;
      if (result.intent === 'teach') {
        setStoryContent(responseText);
        setIsGenerating(true); // Keep it true until audio loads
      } else {
        toast({ title: "Robo Says:", description: responseText });
        setStoryContent('');
        setIsGenerating(false); // Not a lesson, so stop main loader
      }
      
      const audioResult = await getAudio({ text: responseText });
      setAudioUrl(audioResult.audioDataUri);

    } catch (e) {
      console.error(e);
      toast({
        variant: 'destructive',
        title: 'Error during conversation',
        description: 'Could not get a response. Please try again.',
      });
      setIsGenerating(false);
    } finally {
      setIsThinking(false);
    }
  };

  useEffect(() => {
    if(audioUrl && audioRef.current) {
        audioRef.current.src = audioUrl;
        audioRef.current.play().catch(e => console.error("Audio play failed", e));
        if (isGenerating) {
            // If we were in a loading state for a lesson, turn it off now that audio is ready.
            setIsGenerating(false);
        }
    }
  }, [audioUrl, isGenerating]);
  

  useEffect(() => {
    const audioEl = audioRef.current;
    if (audioEl) {
      const handlePlay = () => setAnimationState('talking');
      const handleEnded = () => setAnimationState('neutral');
      
      audioEl.addEventListener('play', handlePlay);
      audioEl.addEventListener('pause', handleEnded);
      audioEl.addEventListener('ended', handleEnded);
      
      return () => {
        audioEl.removeEventListener('play', handlePlay);
        audioEl.removeEventListener('pause', handleEnded);
        audioEl.removeEventListener('ended', handleEnded);
      }
    }
  }, [audioRef.current]);

  useEffect(() => {
    if (!isDetecting || !isCameraOn || !containerRef.current) return;

    const handleMouseMove = (event: MouseEvent) => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        mousePosRef.current = { x, y };
      }
    };
    const currentContainer = containerRef.current;
    currentContainer.addEventListener('mousemove', handleMouseMove);

    const detectionInterval = setInterval(async () => {
      if (audioRef.current && !audioRef.current.paused) return;

      const { x, y } = mousePosRef.current;
      const input = {
        blink: Math.random() < 0.05,
        smile: x > 0.6 ? (x - 0.6) * 2 : (x < 0.4 ? (0.4 - x) * 2 : 0),
        mouthOpen: Math.random() < 0.1 ? Math.random() : 0,
        eyeGazeX: (x - 0.5) * 2,
        eyeGazeY: (y - 0.5) * 2,
      };

      const result = await getRobotAnimation(input);
      setAnimationState(result.robotFaceAnimation);
    }, 200);

    return () => {
      clearInterval(detectionInterval);
      if (currentContainer) {
        currentContainer.removeEventListener('mousemove', handleMouseMove);
      }
    };
  }, [isDetecting, isCameraOn]);
  
  if (!isMounted) {
    return (
      <div className="flex items-center justify-center h-full w-full">
        <Skeleton className="w-full max-w-4xl h-[600px]" />
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col">
      <audio ref={audioRef} src={audioUrl ?? undefined} />
      <header className="p-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-r from-primary to-accent rounded-md flex items-center justify-center text-primary-foreground font-bold">R</div>
            <h1 className="font-headline text-xl font-bold tracking-tighter">
              RoboFace Live
            </h1>
        </div>
        <div>
          <Button variant="ghost" size="icon" onClick={() => setIsSidePanelOpen(p => !p)}>
            {isSidePanelOpen ? <X /> : <PanelLeft />}
          </Button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <main 
          ref={containerRef}
          className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 p-4 transition-all duration-300 ease-in-out relative bg-black/90"
        >
            <div className="relative w-full h-full aspect-video bg-muted/20 rounded-lg overflow-hidden flex items-center justify-center">
                <video ref={videoRef} autoPlay playsInline muted className={`w-full h-full object-cover transition-opacity ${isCameraOn ? 'opacity-100' : 'opacity-0'}`} />
                {!isCameraOn && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground z-10">
                    <CameraOff size={64} />
                    <p className="mt-4">Your camera is off</p>
                </div>
                )}
            </div>
            
            <div className="relative w-full h-full aspect-video bg-muted/20 rounded-lg overflow-hidden flex items-center justify-center pointer-events-none">
                <RobotFace robotId={selectedRobotId} animation={animationState} />
            </div>
            
            {error && (
              <Alert variant="destructive" className="absolute bottom-20 left-4 right-4 w-auto max-w-md mx-auto z-30">
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <ControlBar
              isCameraOn={isCameraOn}
              isListening={isListening}
              toggleCamera={toggleCamera}
              toggleListening={toggleListening}
            />
        </main>
        
        <SidePanel
          isOpen={isSidePanelOpen}
          isGenerating={isGenerating}
          isThinking={isThinking}
          storyContent={storyContent}
          selectedRobotId={selectedRobotId}
          onSelectRobot={handleSelectRobot}
          onConversation={handleConversation}
        />
      </div>
    </div>
  );
}
