
'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { CameraOff, PanelLeft, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { RobotFace } from './robot-face';
import type { RobotId, AnimationState, ConversationHistory } from '@/lib/types';
import { getConversationalResponse, getAudio, getRobotAnimation } from '@/app/actions';
import { ControlBar } from './control-bar';
import { SidePanel } from './side-panel';
import { DebugControls } from './debug-controls';


export function RoboFaceLiveClient() {
  const [isMounted, setIsMounted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [selectedRobotId, setSelectedRobotId] = useState<RobotId>('cortex');
  const [animationState, setAnimationState] = useState<AnimationState>('neutral');
  const [storyContent, setStoryContent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(true);
  const [conversationHistory, setConversationHistory] = useState<ConversationHistory[]>([]);
  const [transcript, setTranscript] = useState('');
  const [eyePosition, setEyePosition] = useState({ x: 0, y: 0 });

  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const mousePosRef = useRef({ x: 0.5, y: 0.5 });
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const speechTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const animationFrameRef = useRef<number>();
  const lastBlinkTimeRef = useRef(0);
  const talkingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);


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
        setTranscript(finalTranscript + interimTranscript);


        if (finalTranscript.trim()) {
          speechTimeoutRef.current = setTimeout(() => {
              console.log('User finished speaking.');
              handleConversation(finalTranscript.trim());
          }, 1500); // 1.5 seconds of silence
        }
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        if (event.error !== 'no-speech' && event.error !== 'aborted') {
            toast({
              variant: 'destructive',
              title: 'Speech Recognition Error',
              description: event.error,
            });
        }
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        console.log('Speech recognition ended.');
        setIsListening(false);
      };
    } else {
      console.warn('Speech Recognition not supported in this browser.');
    }
    
    return () => {
        if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
        }
        if (talkingIntervalRef.current) {
            clearInterval(talkingIntervalRef.current);
        }
        if (detectionIntervalRef.current) {
            clearInterval(detectionIntervalRef.current);
        }
    }

  }, [toast]);

  const toggleCamera = async () => {
    if (isCameraOn) {
      if (videoRef.current && videoRef.current.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach((track) => track.stop());
      }
      setIsCameraOn(false);
      setIsDetecting(false);
      if (isListening) {
        stopListening();
      }
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (detectionIntervalRef.current) clearInterval(detectionIntervalRef.current);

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
        startListening();
        setError(null);
      } catch (err) {
        console.error('Camera access denied:', err);
        setError('Camera access denied. Please allow camera permissions in your browser settings.');
      }
    }
  };

  const startListening = () => {
     if (!recognitionRef.current || isListening) return;
      try {
        console.log('Starting speech recognition.');
        recognitionRef.current.start();
      } catch (e) {
        console.error("Could not start recognition (might already be running):", e);
      }
  };

  const stopListening = () => {
    if (!recognitionRef.current || !isListening) return;
    console.log('Stopping speech recognition.');
    recognitionRef.current.stop();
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
      stopListening();
    } else {
      startListening();
    }
  };

  const handleConversation = async (query?: string) => {
    if (!query || isThinking) {
      return;
    }
    
    console.log(`Handling conversation for query: "${query}"`);
    setTranscript('');
    if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
    if(isListening) stopListening();

    setIsThinking(true);
    setAudioUrl(null);
    setConversationHistory(prev => [...prev, { role: 'user', text: query }]);

    const isAnticipatingLesson = query.toLowerCase().includes('teach') || query.toLowerCase().includes('about');
    if (isAnticipatingLesson) {
      setIsGenerating(true);
      setStoryContent('');
    }

    try {
      console.log("Getting conversational response with history:", conversationHistory);
      const result = await getConversationalResponse({ query, history: conversationHistory });
      const responseText = result.response;
      console.log('AI Response:', responseText);
      setConversationHistory(prev => [...prev, { role: 'model', text: responseText }]);
      
      if (result.intent === 'teach') {
        setStoryContent(responseText);
      } else {
        setStoryContent('');
      }
      
      console.log("Generating audio for response...");
      const currentEmotion = animationState === 'angry' || animationState === 'happy' ? animationState : 'neutral';
      const audioResult = await getAudio({ text: responseText, emotion: currentEmotion });
      setAudioUrl(audioResult.audioDataUri);

    } catch (e: any) {
      console.error(e);
      toast({
        variant: 'destructive',
        title: 'Error during conversation',
        description: e.message || 'Could not get a response. Please try again.',
      });
      setConversationHistory(prev => [...prev, { role: 'model', text: "Sorry, I had trouble thinking of a response." }]);
      setIsGenerating(false);
    } finally {
      console.log("Finished handling conversation.");
      setIsThinking(false);
      if (isGenerating && isAnticipatingLesson) {
        setIsGenerating(false);
      }
    }
  };

  useEffect(() => {
    if(audioUrl && audioRef.current) {
        console.log("Playing audio...");
        audioRef.current.src = audioUrl;
        audioRef.current.play().catch(e => console.error("Audio play failed", e));
    }
  }, [audioUrl]);
  
  useEffect(() => {
    if (isThinking) {
      setAnimationState('thinking');
    } else if (animationState === 'thinking' && !isThinking) {
      setAnimationState('neutral');
    }
  }, [isThinking]);


  useEffect(() => {
    const audioEl = audioRef.current;
    if (audioEl) {
      const handlePlay = () => {
        console.log("Audio started playing, starting talking animation.");
        if (talkingIntervalRef.current) clearInterval(talkingIntervalRef.current);
        talkingIntervalRef.current = setInterval(() => {
            setAnimationState(prev => prev === 'mouthOpen' ? 'neutral' : 'mouthOpen');
        }, 150);
      }
      const handleEnded = () => {
        console.log("Audio finished playing, stopping talking animation.");
        if (talkingIntervalRef.current) {
            clearInterval(talkingIntervalRef.current);
            talkingIntervalRef.current = null;
        }
        setAnimationState('neutral');
        // Restart listening after AI is done talking
        if (isCameraOn && !isListening) {
            startListening();
        }
      }
      
      audioEl.addEventListener('play', handlePlay);
      audioEl.addEventListener('ended', handleEnded);
      audioEl.addEventListener('pause', handleEnded); // Also treat pause as end of talking
      
      return () => {
        audioEl.removeEventListener('play', handlePlay);
        audioEl.removeEventListener('ended', handleEnded);
        audioEl.removeEventListener('pause', handleEnded);
        if (talkingIntervalRef.current) {
            clearInterval(talkingIntervalRef.current);
        }
      }
    }
  }, [isCameraOn, isListening]);

  useEffect(() => {
    if (!isDetecting || !isCameraOn || !containerRef.current) {
         if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
         if (detectionIntervalRef.current) clearInterval(detectionIntervalRef.current);
         return;
    };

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

    // AI-based detection runs less frequently
    detectionIntervalRef.current = setInterval(async () => {
      if (!videoRef.current || !canvasRef.current || (audioRef.current && !audioRef.current.paused) || isThinking) {
        return;
      }
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const photoDataUri = canvas.toDataURL('image/jpeg');
        try {
          const result = await getRobotAnimation({ photoDataUri });
          if (result && result.animation) {
             if (!talkingIntervalRef.current) { // Don't override talking animation
                setAnimationState(result.animation);
             }
          }
        } catch (error) {
          console.error("Facial expression detection failed:", error);
        }
      }
    }, 2000); // Run every 2 seconds to avoid rate limiting


    // High-frequency updates (eye tracking, blinking)
    const animate = () => {
       if ((audioRef.current && !audioRef.current.paused) || isThinking) {
           animationFrameRef.current = requestAnimationFrame(animate);
           return;
       };

      const { x, y } = mousePosRef.current;
      setEyePosition({ x: (x - 0.5) * 2, y: (y - 0.5) * 2 });
      
      const currentTime = performance.now();
      const timeSinceLastBlink = currentTime - lastBlinkTimeRef.current;
      const shouldBlink = timeSinceLastBlink > 5000 + Math.random() * 2000;
      
      if (shouldBlink) {
          lastBlinkTimeRef.current = currentTime;
          setAnimationState('blink');
          setTimeout(() => setAnimationState('neutral'), 200); 
      }
      
      animationFrameRef.current = requestAnimationFrame(animate);
    }
    
    animate();

    return () => {
      if (currentContainer) {
        currentContainer.removeEventListener('mousemove', handleMouseMove);
      }
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (detectionIntervalRef.current) clearInterval(detectionIntervalRef.current);
    };
  }, [isDetecting, isCameraOn, isThinking]);
  
  if (!isMounted) {
    return (
      <div className="flex items-center justify-center h-full w-full">
        <Skeleton className="w-full max-w-4xl h-[600px]" />
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col">
      <audio ref={audioRef} src={audioUrl || undefined} />
      <canvas ref={canvasRef} className="hidden" />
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
            <div className="relative w-full h-full min-h-0 aspect-video bg-muted/20 rounded-lg overflow-hidden flex items-center justify-center">
                <video ref={videoRef} autoPlay playsInline muted className={`w-full h-full object-cover transition-opacity ${isCameraOn ? 'opacity-100' : 'opacity-0'}`} />
                {!isCameraOn && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground z-10">
                    <CameraOff size={64} />
                    <p className="mt-4">Your camera is off</p>
                </div>
                )}
            </div>
            
            <div className="relative w-full h-full min-h-0 aspect-video bg-muted/20 rounded-lg overflow-hidden flex items-center justify-center pointer-events-none">
                <RobotFace robotId={selectedRobotId} animation={animationState} eyePosition={eyePosition} />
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
          onConversation={handleConversation}
          conversationHistory={conversationHistory}
        >
            <DebugControls setAnimationState={setAnimationState} onSay={handleConversation} />
        </SidePanel>
      </div>
    </div>
  );
}
