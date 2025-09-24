
'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { CameraOff, PanelLeft, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { RobotFace } from './robot-face';
import type { ConversationHistory } from '@/lib/types';
import { getConversationalResponse, getAudio } from '@/app/actions';
import { ControlBar } from './control-bar';
import { SidePanel } from './side-panel';
import { DebugControls } from './debug-controls';
import { cn } from '@/lib/utils';
import { useCamera } from '@/hooks/useCamera';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { useFaceAnimation } from '@/hooks/useFaceAnimation';
import { useSilenceDetection } from '@/hooks/useSilenceDetection';

export function RoboFaceLiveClient() {
  const [isMounted, setIsMounted] = useState(false);
  const [storyContent, setStoryContent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(true);
  const [conversationHistory, setConversationHistory] = useState<ConversationHistory[]>([]);

  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const talkingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const wakeUpSequenceRef = useRef<NodeJS.Timeout[]>([]);

  const { toast } = useToast();

  const handleConversationEnd = useCallback(() => {
    setIsThinking(false);
    if (isGenerating) {
        setIsGenerating(false);
    }
  }, [isGenerating]);

  const handleNewTranscript = (transcript: string) => {
    handleConversation(transcript);
  };
  
  const { isCameraOn, error: cameraError, toggleCamera, endCall } = useCamera(videoRef);
  const { isListening, transcript, toggleListening, startListening, stopListening } = useSpeechRecognition({
    onTranscript: handleNewTranscript,
    onStart: () => setIsListening(true),
    onEnd: () => setIsListening(false),
    onError: (e) => {
         toast({
            variant: 'destructive',
            title: 'Speech Recognition Error',
            description: e,
         });
    }
  });

  const { 
    animationState, 
    setAnimationState, 
    eyePosition, 
    faceBoundingBox, 
    isEyeRolling,
    triggerEyeRoll 
  } = useFaceAnimation({
    videoRef,
    isCameraOn,
    isThinking,
    isAudioPlaying: !!audioUrl,
  });

  const { trigger: triggerAnnoyed } = useSilenceDetection({
    onSilence: () => {
        console.log("1 minute of silence detected. Triggering annoyed state.");
        triggerEyeRoll();
    },
    isListening: isListening,
    timeout: 60000,
  });
  
  useEffect(() => {
    setIsMounted(true);
    return () => {
        wakeUpSequenceRef.current.forEach(clearTimeout);
        if (talkingIntervalRef.current) clearInterval(talkingIntervalRef.current);
    }
  }, []);

  // Sync isListening with silence detection
  useEffect(() => {
    triggerAnnoyed();
  }, [isListening, triggerAnnoyed]);


  const handleConversation = async (query?: string) => {
    if (!query || isThinking) {
      return;
    }
    
    console.log(`Handling conversation for query: "${query}"`);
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
      handleConversationEnd();
    }
  };

  const onCameraOn = async () => {
    wakeUpSequenceRef.current.forEach(clearTimeout);
    wakeUpSequenceRef.current = [];
    setAnimationState('neutral');
    await new Promise(r => setTimeout(r, 100));
    setAnimationState('blink');
    await new Promise(r => setTimeout(r, 200));
    setAnimationState('happy'); // Happy to see you!
    await new Promise(r => setTimeout(r, 1500));
    setAnimationState('neutral');
    startListening();
  }

  const onCameraOff = () => {
    if (isListening) {
      stopListening();
    }
    setAnimationState('sad');
    setTimeout(() => {
        setAnimationState('offline');
    }, 2000);
  }

  const handleWakeUp = () => {
    if (animationState !== 'offline' || wakeUpSequenceRef.current.length > 0) return;
  
    const sequence = [
      () => setAnimationState('shocked'), // 1. Shocked
      () => { // 2. Look around
        setEyePosition({ x: -1.5, y: -0.5 });
        setTimeout(() => setEyePosition({ x: 1.5, y: 0 }), 500);
        setTimeout(() => setEyePosition({ x: 0, y: 0 }), 1000);
      },
      () => setAnimationState('sad'), // 3. Sad
      () => setAnimationState('thinking'), // 4. Thinking bubble
      () => setAnimationState('offline'), // 5. Back to sleep
    ];
  
    const timeouts = [
      setTimeout(sequence[0], 0),
      setTimeout(sequence[1], 500),
      setTimeout(sequence[2], 2000),
      setTimeout(sequence[3], 4000),
      setTimeout(sequence[4], 7000),
    ];
    
    wakeUpSequenceRef.current = timeouts;
    setTimeout(() => {
        wakeUpSequenceRef.current = [];
    }, 7500);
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
  }, [isThinking, animationState, setAnimationState]);

  useEffect(() => {
    const audioEl = audioRef.current;
    if (audioEl) {
      const handlePlay = () => {
        if (talkingIntervalRef.current) clearInterval(talkingIntervalRef.current);
        talkingIntervalRef.current = setInterval(() => {
            setAnimationState(prev => prev === 'mouthOpen' ? 'talking' : 'mouthOpen');
        }, 150);
      }
      const handleEnded = () => {
        if (talkingIntervalRef.current) {
            clearInterval(talkingIntervalRef.current);
            talkingIntervalRef.current = null;
        }
        setAnimationState('neutral');
        handleConversationEnd();
        if (isCameraOn && !isListening) {
            startListening();
        }
      }
      
      audioEl.addEventListener('play', handlePlay);
      audioEl.addEventListener('ended', handleEnded);
      audioEl.addEventListener('pause', handleEnded);
      
      return () => {
        audioEl.removeEventListener('play', handlePlay);
        audioEl.removeEventListener('ended', handleEnded);
        audioEl.removeEventListener('pause', handleEnded);
        if (talkingIntervalRef.current) clearInterval(talkingIntervalRef.current);
      }
    }
  }, [isCameraOn, isListening, setAnimationState, startListening, handleConversationEnd]);
  
  if (!isMounted) {
    return (
      <div className="flex items-center justify-center h-full w-full">
        <Skeleton className="w-full max-w-4xl h-[600px]" />
      </div>
    );
  }
  
  const videoBorderColor = () => {
    if (!isCameraOn) return 'border-transparent';
    switch (animationState) {
        case 'happy':
        case 'smile':
            return 'border-green-500 shadow-green-500/50';
        case 'angry':
            return 'border-red-500 shadow-red-500/50';
        case 'curious':
        case 'thinking':
            return 'border-yellow-500 shadow-yellow-500/50';
        case 'shocked':
            return 'border-purple-500 shadow-purple-500/50';
        default:
            return 'border-blue-500 shadow-blue-500/50';
    }
    };

  const handleToggleCamera = async () => {
    const turningOn = !isCameraOn;
    await toggleCamera();
    if (turningOn) {
        onCameraOn();
    } else {
        onCameraOff();
    }
  }


  return (
    <div className="w-full h-full flex flex-col">
      <audio ref={audioRef} src={audioUrl || undefined} />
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
          className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 p-4 transition-all duration-300 ease-in-out relative bg-black/90"
        >
            <div className={cn("relative w-full h-full min-h-0 aspect-video bg-muted/20 rounded-lg overflow-hidden flex items-center justify-center border-4 transition-all shadow-lg", videoBorderColor())}>
                <video ref={videoRef} autoPlay playsInline muted className={`w-full h-full object-cover transition-opacity ${isCameraOn ? 'opacity-100' : 'opacity-0'}`} />
                {!isCameraOn && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground z-10">
                    <CameraOff size={64} />
                    <p className="mt-4">Your camera is off</p>
                </div>
                )}
                {faceBoundingBox && videoRef.current && (
                  <div
                    className="absolute border-2 border-green-500/80 rounded-md shadow-lg"
                    style={{
                      left: `${(faceBoundingBox.x / videoRef.current.videoWidth) * 100}%`,
                      top: `${(faceBoundingBox.y / videoRef.current.videoHeight) * 100}%`,
                      width: `${(faceBoundingBox.width / videoRef.current.videoWidth) * 100}%`,
                      height: `${(faceBoundingBox.height / videoRef.current.videoHeight) * 100}%`,
                      transition: 'all 0.2s ease-out'
                    }}
                  />
                )}
            </div>
            
            <div className="relative w-full h-full min-h-0 aspect-video bg-muted/20 rounded-lg overflow-hidden flex items-center justify-center" onClick={handleWakeUp}>
                <RobotFace robotId={'cortex'} animation={animationState} eyePosition={eyePosition} isEyeRolling={isEyeRolling} />
                {transcript && <p className="absolute bottom-4 left-4 text-white bg-black/50 p-2 rounded">{transcript}</p>}
            </div>
            
            {cameraError && (
              <Alert variant="destructive" className="absolute bottom-20 left-4 right-4 w-auto max-w-md mx-auto z-30">
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{cameraError}</AlertDescription>
              </Alert>
            )}

            <ControlBar
              isCameraOn={isCameraOn}
              isListening={isListening}
              toggleCamera={handleToggleCamera}
              toggleListening={toggleListening}
              endCall={endCall}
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
            <DebugControls 
              setAnimationState={setAnimationState} 
              onSay={handleConversation} 
              triggerEyeRoll={triggerEyeRoll} 
            />
        </SidePanel>
      </div>
    </div>
  );
}
