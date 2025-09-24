
'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, CameraOff, Play, Pause, Video, Share2, AlertTriangle, Loader2, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { FaceSelector } from './face-selector';
import { RobotFace } from './robot-face';
import type { RobotId, AnimationState } from '@/lib/types';
import { ROBOTS } from '@/lib/types';
import { getRobotAnimation, getStory } from '@/app/actions';
import { Whiteboard } from './whiteboard';
import { Input } from './ui/input';

export function RoboFaceLiveClient() {
  const [isMounted, setIsMounted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [selectedRobotId, setSelectedRobotId] = useState<RobotId>(ROBOTS[0].id);
  const [animationState, setAnimationState] = useState<AnimationState>('neutral');
  const [storyTopic, setStoryTopic] = useState('');
  const [storyContent, setStoryContent] = useState('');
  const [isGeneratingStory, setIsGeneratingStory] = useState(false);


  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const mousePosRef = useRef({ x: 0.5, y: 0.5 });
  const { toast } = useToast();

  useEffect(() => {
    setIsMounted(true);
  }, []);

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
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setIsCameraOn(true);
        setError(null);
      } catch (err) {
        console.error('Camera access denied:', err);
        setError('Camera access denied. Please allow camera permissions in your browser settings.');
      }
    }
  };

  const toggleDetection = () => {
    if (!isCameraOn) {
      toast({
        variant: 'destructive',
        title: 'Camera is Off',
        description: 'Please turn on the camera first to start detection.',
      });
      return;
    }
    setIsDetecting(!isDetecting);
  };
  
  const handleShare = () => {
    toast({
      title: 'Feature Coming Soon!',
      description: 'Recording and sharing will be available in a future update.',
    });
  };

    const handleGenerateStory = async () => {
    if (!storyTopic) {
      toast({
        variant: 'destructive',
        title: 'No Topic',
        description: 'Please enter a topic to learn about.',
      });
      return;
    }
    setIsGeneratingStory(true);
    setStoryContent('');
    try {
      const result = await getStory({ topic: storyTopic });
      setStoryContent(result.story);
    } catch (e) {
      console.error(e);
      toast({
        variant: 'destructive',
        title: 'Error Generating Story',
        description: 'Could not generate a story. Please try again.',
      });
    } finally {
      setIsGeneratingStory(false);
    }
  };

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
      const { x, y } = mousePosRef.current;
      const input = {
        blink: Math.random() < 0.05,
        smile: Math.random() * 0.7,
        mouthOpen: Math.random() < 0.1 ? Math.random() : 0,
        eyeGazeX: (x - 0.5) * 2,
        eyeGazeY: (y - 0.5) * 2,
      };

      const result = await getRobotAnimation(input);
      setAnimationState(result.robotFaceAnimation);
    }, 500);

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
      <div className="w-full flex flex-col items-center gap-6">
        <Card className="w-full aspect-video overflow-hidden shadow-2xl shadow-primary/10 border-primary/20">
          <CardContent ref={containerRef} className="p-0 relative w-full h-full bg-black flex items-center justify-center">
            <video ref={videoRef} autoPlay playsInline muted className={`w-full h-full object-cover transition-opacity ${isCameraOn ? 'opacity-100' : 'opacity-0'}`} />
            {!isCameraOn && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground z-10">
                <CameraOff size={64} />
                <p className="mt-4">Camera is off</p>
              </div>
            )}
            {isCameraOn && (
              <div className="absolute inset-0 w-full h-full flex items-center justify-center pointer-events-none p-4">
                <div className="w-1/2 h-1/2">
                  <RobotFace robotId={selectedRobotId} animation={animationState} />
                </div>
              </div>
            )}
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
            {isCameraOn ? 'Turn Off Camera' : 'Turn On Camera'}
          </Button>
          <Button onClick={toggleDetection} disabled={!isCameraOn} size="lg" className="bg-accent hover:bg-accent/80 text-accent-foreground">
            {isDetecting ? <Pause className="mr-2" /> : <Play className="mr-2" />}
            {isDetecting ? 'Pause Detection' : 'Start Detection'}
            {isDetecting && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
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
          Note: Face detection is simulated using mouse position for eye gaze and random values for other expressions.
        </div>
      </div>
      <div className="w-full flex flex-col items-center gap-6">
        <Card className="w-full h-full min-h-[400px] lg:min-h-0">
          <CardContent className="p-4 h-full">
            <Whiteboard content={storyContent} isLoading={isGeneratingStory} />
          </CardContent>
        </Card>
        <div className="w-full flex items-center gap-2">
            <Input
              type="text"
              placeholder="What do you want to learn about?"
              value={storyTopic}
              onChange={(e) => setStoryTopic(e.target.value)}
              disabled={isGeneratingStory}
              className="flex-grow"
            />
            <Button onClick={handleGenerateStory} disabled={isGeneratingStory} size="lg">
              {isGeneratingStory ? <Loader2 className="mr-2 animate-spin" /> : <BookOpen className="mr-2" />}
              {isGeneratingStory ? 'Teaching...' : 'Teach Me'}
            </Button>
          </div>
      </div>
    </div>
  );
}
