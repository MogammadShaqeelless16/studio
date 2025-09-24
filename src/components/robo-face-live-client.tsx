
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
import { cn } from '@/lib/utils';


export function RoboFaceLiveClient() {
  const [isMounted, setIsMounted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [selectedRobotId, setSelectedRobotId] = useState<RobotId>('cortex');
  const [animationState, setAnimationState] = useState<AnimationState>('offline');
  const [storyContent, setStoryContent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(true);
  const [conversationHistory, setConversationHistory] = useState<ConversationHistory[]>([]);
  const [transcript, setTranscript] = useState('');
  const [eyePosition, setEyePosition] = useState({ x: 0, y: 0 });
  const [faceBoundingBox, setFaceBoundingBox] = useState<DOMRectReadOnly | null>(null);
  const [isEyeRolling, setIsEyeRolling] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const speechTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const animationFrameRef = useRef<number>();
  const lastBlinkTimeRef = useRef(0);
  const talkingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const eyeTargetRef = useRef({ x: 0, y: 0 });
  const lastEyeMoveTimeRef = useRef(0);
  const wakeUpSequenceRef = useRef<NodeJS.Timeout[]>([]);
  const faceDetectorRef = useRef<any>(null);
  const silenceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const eyeRollStartTimeRef = useRef<number | null>(null);


  const { toast } = useToast();

  const clearWakeUpSequence = useCallback(() => {
    wakeUpSequenceRef.current.forEach(clearTimeout);
    wakeUpSequenceRef.current = [];
  }, []);

  const resetSilenceTimeout = useCallback(() => {
    if (silenceTimeoutRef.current) {
        clearTimeout(silenceTimeoutRef.current);
    }
    if (isCameraOn) {
        silenceTimeoutRef.current = setTimeout(() => {
            console.log("1 minute of silence detected. Triggering annoyed state.");
            setAnimationState('angry');
            setIsEyeRolling(true);
            eyeRollStartTimeRef.current = performance.now();
        }, 60000); // 1 minute
    }
  }, [isCameraOn]);

  useEffect(() => {
    setIsMounted(true);
    // Initialize FaceDetector if supported
    if ('FaceDetector' in window) {
        try {
            const detector = new (window as any).FaceDetector({ fastMode: true });
            faceDetectorRef.current = detector;
            console.log('FaceDetector API is supported and initialized.');
        } catch (e) {
            console.error('FaceDetector initialization failed:', e);
        }
    } else {
        console.warn('FaceDetector API not supported. Falling back to AI for face presence detection.');
    }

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
        resetSilenceTimeout();
      };

      recognitionRef.current.onresult = (event) => {
        resetSilenceTimeout();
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
        if (silenceTimeoutRef.current) clearTimeout(silenceTimeoutRef.current);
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
        if (silenceTimeoutRef.current) {
            clearTimeout(silenceTimeoutRef.current);
        }
        clearWakeUpSequence();
    }

  }, [toast, clearWakeUpSequence, resetSilenceTimeout]);

  const endCall = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      (videoRef.current.srcObject as MediaStream).getTracks().forEach((track) => track.stop());
    }
    setIsCameraOn(false);
    setIsDetecting(false);
    setFaceBoundingBox(null);
    if (isListening) {
      stopListening();
    }
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    if (detectionIntervalRef.current) clearInterval(detectionIntervalRef.current);
    if (silenceTimeoutRef.current) clearTimeout(silenceTimeoutRef.current);

    // Sad then sleep sequence
    setAnimationState('sad');
    setTimeout(() => {
        setAnimationState('offline');
    }, 2000);
  };

  const toggleCamera = async () => {
    if (isCameraOn) {
        endCall();
    } else {
      try {
        clearWakeUpSequence();
        setAnimationState('neutral');
        await new Promise(r => setTimeout(r, 100));
        setAnimationState('blink');
        await new Promise(r => setTimeout(r, 200));
        setAnimationState('happy'); // Happy to see you!
        await new Promise(r => setTimeout(r, 1500));
        setAnimationState('neutral');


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
        setAnimationState('offline');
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

  const handleWakeUp = () => {
    if (animationState !== 'offline' || wakeUpSequenceRef.current.length > 0) return;
  
    const sequence = [
      () => setAnimationState('shocked'), // 1. Shocked
      () => { // 2. Look around
        eyeTargetRef.current = { x: -1.5, y: -0.5 };
        setTimeout(() => eyeTargetRef.current = { x: 1.5, y: 0 }, 500);
        setTimeout(() => eyeTargetRef.current = { x: 0, y: 0 }, 1000);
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

  const triggerEyeRoll = () => {
    if (isEyeRolling) return;
    setAnimationState('angry');
    setIsEyeRolling(true);
    eyeRollStartTimeRef.current = performance.now();
  }

  useEffect(() => {
    if(audioUrl && audioRef.current) {
        console.log("Playing audio...");
        audioRef.current.src = audioUrl;
        audioRef.current.play().catch(e => console.error("Audio play failed", e));
        resetSilenceTimeout();
    }
  }, [audioUrl, resetSilenceTimeout]);
  
  useEffect(() => {
    if (isThinking) {
      setAnimationState('thinking');
    } else if (animationState === 'thinking' && !isThinking) {
      setAnimationState('neutral');
    }
  }, [isThinking, animationState]);


  useEffect(() => {
    const audioEl = audioRef.current;
    if (audioEl) {
      const handlePlay = () => {
        console.log("Audio started playing, starting talking animation.");
        if (talkingIntervalRef.current) clearInterval(talkingIntervalRef.current);
        // Rapidly toggle between mouthOpen and a slightly-less-open state for talking
        talkingIntervalRef.current = setInterval(() => {
            setAnimationState(prev => prev === 'mouthOpen' ? 'talking' : 'mouthOpen');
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
    if (!isDetecting || !isCameraOn) {
         if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
         if (detectionIntervalRef.current) clearInterval(detectionIntervalRef.current);
         return;
    };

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

        let faceDetected = false;
        if (faceDetectorRef.current) {
            try {
                const faces = await faceDetectorRef.current.detect(canvas);
                if (faces.length > 0) {
                    faceDetected = true;
                    setFaceBoundingBox(faces[0].boundingBox);
                } else {
                    setFaceBoundingBox(null);
                }
            } catch (e) {
                // The detector can fail if the image source is not valid, e.g. on the first frame
                console.warn("FaceDetector failed:", e);
                setFaceBoundingBox(null);
            }
        } else {
            // Fallback for browsers that don't support FaceDetector API
            faceDetected = true; 
        }

        if (faceDetected) {
            const photoDataUri = canvas.toDataURL('image/jpeg');
            try {
              console.log("Detecting facial expression...");
              const result = await getRobotAnimation({ photoDataUri });
              if (result && result.animation) {
                 console.log("Detected animation state:", result.animation);
                 if (!talkingIntervalRef.current && !isEyeRolling) { // Don't override talking or eye roll
                    setAnimationState(result.animation);
                 }
              }
            } catch (error) {
              console.error("Facial expression detection failed:", error);
            }
        }
      }
    }, 2000); // Run every 2 seconds to avoid rate limiting


    // High-frequency updates (eye tracking, blinking)
    const animate = () => {
       if ((audioRef.current && !audioRef.current.paused) || isThinking) {
           animationFrameRef.current = requestAnimationFrame(animate);
           return;
       };
       
      const currentTime = performance.now();

      // --- Eye Rolling ---
      if (isEyeRolling) {
          const rollDuration = 2000; // 2 seconds
          const timeSinceRollStart = currentTime - (eyeRollStartTimeRef.current || 0);

          if (timeSinceRollStart < rollDuration) {
              const angle = (timeSinceRollStart / rollDuration) * 2 * Math.PI * 2; // two full rolls
              eyeTargetRef.current = {
                  x: Math.cos(angle) * 1.5,
                  y: Math.sin(angle) * 0.8,
              }
          } else {
              setIsEyeRolling(false);
              eyeRollStartTimeRef.current = null;
              setAnimationState('neutral');
              eyeTargetRef.current = { x: 0, y: 0 };
              resetSilenceTimeout(); // Restart the timer after the annoyance
          }
      } else {
        // --- Regular Eye Movement ---
        const timeSinceLastEyeMove = currentTime - lastEyeMoveTimeRef.current;
        if (timeSinceLastEyeMove > 2000 + Math.random() * 3000) { // every 2-5 seconds
            const isCentering = Math.random() > 0.3; // 70% chance to look forward
            if (isCentering) {
              eyeTargetRef.current = { x: 0, y: 0 };
            } else {
              eyeTargetRef.current = {
                  x: (Math.random() - 0.5) * 1.5,
                  y: (Math.random() - 0.5) * 0.5,
              };
            }
          lastEyeMoveTimeRef.current = currentTime;
        }
      }

      // Smoothly move eyes towards target
       setEyePosition(prev => ({
            x: prev.x + (eyeTargetRef.current.x - prev.x) * 0.1,
            y: prev.y + (eyeTargetRef.current.y - prev.y) * 0.1,
       }));
      
      // --- Blinking ---
      const timeSinceLastBlink = currentTime - lastBlinkTimeRef.current;
      const shouldBlink = timeSinceLastBlink > 3000 + Math.random() * 6000; // ~10 blinks/min
      
      if (shouldBlink && animationState !== 'blink' && animationState !== 'offline' && !isEyeRolling && !talkingIntervalRef.current) {
          const prevState = animationState;
          lastBlinkTimeRef.current = currentTime;
          setAnimationState('blink');
          setTimeout(() => setAnimationState(prevState), 200);
      }
      
      animationFrameRef.current = requestAnimationFrame(animate);
    }
    
    animate();

    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (detectionIntervalRef.current) clearInterval(detectionIntervalRef.current);
    };
  }, [isDetecting, isCameraOn, isThinking, animationState, isEyeRolling, resetSilenceTimeout]);
  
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
