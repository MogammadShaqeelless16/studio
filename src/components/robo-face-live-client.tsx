
'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, CameraOff, Mic, MicOff, Video, Share2, AlertTriangle, Loader2, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { FaceSelector } from './face-selector';
import { RobotFace } from './robot-face';
import type { RobotId, AnimationState } from '@/lib/types';
import { ROBOTS } from '@/lib/types';
import { getRobotAnimation, getConversationalResponse, getAudio } from '@/app/actions';
import { Whiteboard } from './whiteboard';
import { Input } from './ui/input';

export function RoboFaceLiveClient() {
  const [isMounted, setIsMounted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [selectedRobotId, setSelectedRobotId] = useState<RobotId>(ROBOTS[0].id);
  const [animationState, setAnimationState] = useState<AnimationState>('neutral');
  const [userInput, setUserInput] = useState('');
  const [storyContent, setStoryContent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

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
        setUserInput(transcript);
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
  
  const handleShare = () => {
    toast({
      title: 'Feature Coming Soon!',
      description: 'Recording and sharing will be available in a future update.',
    });
  };

  const handleConversation = async (query?: string) => {
    const currentQuery = query || userInput;
    if (!currentQuery) {
      toast({
        variant: 'destructive',
        title: 'No Input',
        description: 'Please say something or type a topic.',
      });
      return;
    }
    setIsGenerating(true);
    setStoryContent('');
    setAudioUrl(null);

    try {
      const result = await getConversationalResponse({ query: currentQuery });
      
      const responseText = result.response;
      if (result.intent === 'teach') {
        setStoryContent(responseText);
      } else {
        // For chat or introductions, we can just show it as a toast or a temporary message
        toast({ title: "Robo Says:", description: responseText });
        setStoryContent(''); // Clear whiteboard for non-teaching responses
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
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    if(audioUrl && audioRef.current) {
        audioRef.current.src = audioUrl;
        audioRef.current.play().catch(e => console.error("Audio play failed", e));
    }
  }, [audioUrl]);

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
        // Let's make smile more reactive to horizontal mouse movement
        smile: x > 0.6 ? (x - 0.6) * 2 : (x < 0.4 ? (0.4 - x) * 2 : 0),
        mouthOpen: Math.random() < 0.1 ? Math.random() : 0,
        eyeGazeX: (x - 0.5) * 2,
        eyeGazeY: (y - 0.5) * 2,
      };

      const result = await getRobotAnimation(input);
      setAnimationState(result.robotFaceAnimation);
    }, 200); // Increased frequency for smoother animation

    return () => {
      clearInterval(detectionInterval);
      if (currentContainer) {
        currentContainer.removeEventListener('mousemove', handleMouseMove);
      }
    };
  }, [isDetecting, isCameraOn]);
  
  if (!isMounted) {
    return <Skeleton className="w-full max-w-2xl h-[600px]" />;
  }

  return (
    <div className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-2 gap-8">
      <audio ref={audioRef} src={audioUrl ?? undefined} />
      <div className="w-full flex flex-col items-center gap-6">
        <Card className="w-full aspect-video overflow-hidden shadow-2xl shadow-primary/10 border-primary/20">
          <CardContent ref={containerRef} className="p-0 relative w-full h-full bg-black flex items-center justify-center">
            <video ref={videoRef} autoPlay playsInline muted className={`absolute top-0 left-0 w-full h-full object-cover transition-opacity ${isCameraOn ? 'opacity-10' : 'opacity-0'}`} />
            {!isCameraOn && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground z-10">
                <CameraOff size={64} />
                <p className="mt-4">Camera is off</p>
              </div>
            )}
            <div className="absolute inset-0 w-full h-full flex items-center justify-center pointer-events-none p-4 z-20">
                <div className="w-1/2 h-1/2">
                  <RobotFace robotId={selectedRobotId} animation={animationState} />
                </div>
              </div>
          </CardContent>
        </Card>
        
        {error && (
          <Alert variant="destructive" className="w-full">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button onClick={toggleCamera} variant="outline" size="lg">
            {isCameraOn ? <CameraOff className="mr-2" /> : <Camera className="mr-2" />}
            {isCameraOn ? 'End Call' : 'Start Call'}
          </Button>
           <Button onClick={toggleListening} variant={isListening ? "destructive" : "outline"} size="lg" disabled={!isCameraOn}>
            {isListening ? <MicOff className="mr-2" /> : <Mic className="mr-2" />}
            {isListening ? 'Stop Listening' : 'Start Listening'}
            {isListening && <span className="ml-2 w-3 h-3 bg-red-500 rounded-full animate-pulse" />}
          </Button>
          <Button onClick={handleShare} variant="secondary" size="lg" disabled>
            <Video className="mr-2" />
            Record
          </Button>
          <Button onClick={handleShare} variant="secondary" size="lg" disabled>
            <Share2 className="mr-2" />
            Share
          </Button>
        </div>

        <div className="w-full pt-4">
          <FaceSelector selectedRobotId={selectedRobotId} onSelectRobot={handleSelectRobot} disabled={isDetecting} />
        </div>

        <div className="text-xs text-muted-foreground mt-4 text-center">
          Note: Face detection is simulated. Smile by moving your mouse left or right. The AI listens automatically when the call starts.
        </div>
      </div>
      <div className="w-full flex flex-col items-center gap-6">
        <Card className="w-full h-full min-h-[400px] lg:min-h-0">
          <CardContent className="p-4 h-full">
            <Whiteboard content={storyContent} isLoading={isGenerating} />
          </CardContent>
        </Card>
        <div className="w-full flex items-center gap-2">
            <Input
              type="text"
              placeholder="What do you want to learn about?"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleConversation()}
              disabled={isGenerating}
              className="flex-grow"
            />
            <Button onClick={() => handleConversation()} disabled={isGenerating} size="lg">
              {isGenerating ? <Loader2 className="mr-2 animate-spin" /> : <BookOpen className="mr-2" />}
              {isGenerating ? 'Thinking...' : 'Ask'}
            </Button>
          </div>
      </div>
    </div>
  );
}
