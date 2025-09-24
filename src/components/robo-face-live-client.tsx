
'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, CameraOff, Mic, MicOff, MessageSquare, PanelLeft, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { RobotFace } from './robot-face';
import type { RobotId, AnimationState, ConversationHistory } from '@/lib/types';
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
  const [conversationHistory, setConversationHistory] = useState<ConversationHistory[]>([]);
  const [transcript, setTranscript] = useState('');

  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const mousePosRef = useRef({ x: 0.5, y: 0.5 });
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const speechTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const { toast } = useToast();

  useEffect(() => {
    setIsMounted(true);
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      console.log('Speech Recognition API available.');
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onstart = () => {
        console.log('Speech recognition started.');
        setIsListening(true);
      };

      recognitionRef.current.onresult = (event) => {
        if (speechTimeoutRef.current) {
          clearTimeout(speechTimeoutRef.current);
        }

        let finalTranscript = '';
        let interimTranscript = '';
        for (let i = 0; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
                finalTranscript += event.results[i][0].transcript;
            } else {
                interimTranscript += event.results[i][0].transcript;
            }
        }
        console.log('Interim transcript:', interimTranscript);
        setTranscript(finalTranscript + interimTranscript);


        speechTimeoutRef.current = setTimeout(() => {
            console.log('User finished speaking.');
            handleConversation(finalTranscript.trim());
        }, 1500); // 1.5 seconds of silence
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        toast({
          variant: 'destructive',
          title: 'Speech Recognition Error',
          description: event.error,
        });
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        console.log('Speech recognition ended.');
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
        toggleListening();
      }
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await new Promise(resolve => videoRef.current!.onloadedmetadata = resolve);
          videoRef.current.play().catch(e => console.error("Video play failed", e));
        }
        setIsCameraOn(true);
        setIsDetecting(true);
        toggleListening(); 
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
      console.log('Stopping speech recognition manually.');
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        console.log('Starting speech recognition manually.');
        recognitionRef.current.start();
      } catch (e) {
        console.error("Could not start recognition (might already be running):", e);
      }
    }
  };

  const handleConversation = async (query?: string) => {
    if (!query || isThinking) {
      return;
    }
    
    console.log(`Handling conversation for query: "${query}"`);
    setTranscript('');
    if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
    if(recognitionRef.current && isListening) recognitionRef.current.stop();

    setIsThinking(true);
    setAudioUrl(null);
    setConversationHistory(prev => [...prev, { role: 'user', text: query }]);

    const isAnticipatingLesson = query.toLowerCase().includes('teach') || query.toLowerCase().includes('about');
    if (isAnticipatingLesson) {
      setIsGenerating(true);
      setStoryContent('');
    }

    try {
      const result = await getConversationalResponse({ query, history: conversationHistory });
      const responseText = result.response;
      setConversationHistory(prev => [...prev, { role: 'model', text: responseText }]);
      
      if (result.intent === 'teach') {
        setStoryContent(responseText);
        setIsGenerating(true);
      } else {
        toast({ title: "Robo Says:", description: responseText });
        setStoryContent('');
        setIsGenerating(false);
      }
      
      console.log("Generating audio for response...");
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
      console.log("Finished handling conversation.");
      setIsThinking(false);
    }
  };

  useEffect(() => {
    if(audioUrl && audioRef.current) {
        console.log("Playing audio...");
        audioRef.current.src = audioUrl;
        audioRef.current.play().catch(e => console.error("Audio play failed", e));
        if (isGenerating) {
            setIsGenerating(false);
        }
    }
  }, [audioUrl, isGenerating]);
  

  useEffect(() => {
    const audioEl = audioRef.current;
    if (audioEl) {
      const handlePlay = () => {
        console.log("Audio started playing.");
        setAnimationState('talking');
      }
      const handleEnded = () => {
        console.log("Audio finished playing.");
        setAnimationState('neutral');
        // Restart listening after AI is done talking
        if (isCameraOn) {
            toggleListening();
        }
      }
      
      audioEl.addEventListener('play', handlePlay);
      audioEl.addEventListener('ended', handleEnded);
      audioEl.addEventListener('pause', handleEnded); // Also treat pause as end of talking
      
      return () => {
        audioEl.removeEventListener('play', handlePlay);
        audioEl.removeEventListener('ended', handleEnded);
        audioEl.removeEventListener('pause', handleEnded);
      }
    }
  }, [audioRef, isCameraOn]);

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

      // Simulate smiling when mouse is on the right, and looking around
      const { x, y } = mousePosRef.current;
      const input = {
          blink: Math.random() < 0.05,
          smile: Math.max(0, (x - 0.5) * 2), // Smile when moving mouse to the right
          mouthOpen: 0,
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
                {transcript && <p className="absolute bottom-4 left-4 text-white bg-black/50 p-2 rounded">{transcript}</p>}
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
