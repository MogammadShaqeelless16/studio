
'use client';

import { useState, useRef, useEffect, useCallback, RefObject } from 'react';
import type { AnimationState, Point } from '@/lib/types';
import { getRobotAnimation } from '@/app/actions';

interface UseFaceAnimationProps {
  videoRef: RefObject<HTMLVideoElement>;
  isCameraOn: boolean;
  isThinking: boolean;
  isAudioPlaying: boolean;
  isListening: boolean;
  lastSpokenTime: number;
}

export function useFaceAnimation({ videoRef, isCameraOn, isThinking, isAudioPlaying, isListening, lastSpokenTime }: UseFaceAnimationProps) {
  const [animationState, setAnimationState] = useState<AnimationState>('offline');
  const [eyePosition, setEyePosition] = useState<Point>({ x: 0, y: 0 });
  const [faceBoundingBox, setFaceBoundingBox] = useState<DOMRectReadOnly | null>(null);
  const [isEyeRolling, setIsEyeRolling] = useState(false);

  const faceDetectorRef = useRef<any>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number>();
  const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastBlinkTimeRef = useRef(0);
  const eyeTargetRef = useRef<Point>({ x: 0, y: 0 });
  const lastEyeMoveTimeRef = useRef(0);
  const eyeRollStartTimeRef = useRef<number | null>(null);
  const winkTriggeredRef = useRef(false);
  const eyeRollTriggeredRef = useRef(false);

  // Initialize FaceDetector and canvas
  useEffect(() => {
    if (!canvasRef.current) {
        canvasRef.current = document.createElement('canvas');
    }
    
    if ('FaceDetector' in window && !faceDetectorRef.current) {
        try {
            faceDetectorRef.current = new (window as any).FaceDetector({ fastMode: true });
            console.log('FaceDetector API is supported and initialized.');
        } catch (e) {
            console.error('FaceDetector initialization failed:', e);
        }
    } else if (!faceDetectorRef.current) {
        console.warn('FaceDetector API not supported.');
    }
  }, []);

  const triggerEyeRoll = useCallback(() => {
    if (isEyeRolling) return;
    console.log("Triggering eye roll due to silence.");
    setAnimationState('angry');
    setIsEyeRolling(true);
    eyeRollStartTimeRef.current = performance.now();
    eyeRollTriggeredRef.current = true; // Mark as triggered for this silence period
  }, [isEyeRolling]);

  const triggerWink = useCallback(() => {
    console.log("Triggering wink due to silence.");
    const prevState = animationState;
    setAnimationState('wink');
    setTimeout(() => {
      // Only revert if the state hasn't changed to something else
      if (animationState === 'wink') {
        setAnimationState(prevState === 'wink' ? 'neutral' : prevState);
      }
    }, 500);
    winkTriggeredRef.current = true; // Mark as triggered for this silence period
  }, [animationState]);

  // Reset silence triggers when speech is detected
  useEffect(() => {
    winkTriggeredRef.current = false;
    eyeRollTriggeredRef.current = false;
  }, [lastSpokenTime]);


  // Main animation and detection loop
  useEffect(() => {
    if (!isCameraOn) {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (detectionIntervalRef.current) clearInterval(detectionIntervalRef.current);
      setFaceBoundingBox(null);
      return;
    }

    const video = videoRef.current;
    if (!video) return;

    // AI-based expression detection (less frequent)
    detectionIntervalRef.current = setInterval(async () => {
      if (!video || !canvasRef.current || isThinking || isAudioPlaying) {
        return;
      }
      
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (!context) return;
      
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
              console.warn("FaceDetector failed:", e);
              setFaceBoundingBox(null);
          }
      } else {
        // Fallback for browsers without FaceDetector
         faceDetected = true; 
      }
      
      if (faceDetected) {
          const photoDataUri = canvas.toDataURL('image/jpeg');
          try {
            const result = await getRobotAnimation({ photoDataUri });
            if (result && result.animation) {
               if (!isAudioPlaying && !isEyeRolling && animationState !== 'wink') {
                  setAnimationState(result.animation);
               }
            }
          } catch (error) {
            console.error("Facial expression detection failed:", error);
          }
      }
    }, 2000);

    // High-frequency updates (eye tracking, blinking)
    const animate = () => {
        animationFrameRef.current = requestAnimationFrame(animate);
        
        if (isAudioPlaying || isThinking || !isListening) {
            return;
        }
      
      const currentTime = performance.now();
      const silenceDuration = currentTime - lastSpokenTime;

      // --- IDLE ANIMATIONS ---
      // Eye-roll after 1 minute of silence
      if (silenceDuration > 60000 && !eyeRollTriggeredRef.current) {
        triggerEyeRoll();
      }
      // Wink after 30 seconds of silence
      else if (silenceDuration > 30000 && !winkTriggeredRef.current) {
        triggerWink();
      }


      // --- PASSIVE ANIMATIONS ---

      // Eye Rolling Logic
      if (isEyeRolling) {
        const rollDuration = 1500;
        const timeSinceRollStart = currentTime - (eyeRollStartTimeRef.current || 0);

        if (timeSinceRollStart < rollDuration) {
          const angle = (timeSinceRollStart / rollDuration) * Math.PI * 2; // one full roll
          eyeTargetRef.current = {
            x: Math.cos(angle) * 1.5,
            y: Math.sin(angle) * 0.8,
          };
        } else {
          setIsEyeRolling(false);
          eyeRollStartTimeRef.current = null;
          setAnimationState('neutral');
          eyeTargetRef.current = { x: 0, y: 0 };
        }
      } else {
        // Regular Eye Movement
        if (currentTime - lastEyeMoveTimeRef.current > 2000 + Math.random() * 3000) {
          eyeTargetRef.current = Math.random() > 0.3
            ? { x: 0, y: 0 }
            : { x: (Math.random() - 0.5) * 1.5, y: (Math.random() - 0.5) * 0.5 };
          lastEyeMoveTimeRef.current = currentTime;
        }
      }

      // Smooth eye movement
      setEyePosition(prev => ({
        x: prev.x + (eyeTargetRef.current.x - prev.x) * 0.1,
        y: prev.y + (eyeTargetRef.current.y - prev.y) * 0.1,
      }));

      // Blinking Logic
      if (
        currentTime - lastBlinkTimeRef.current > 3000 + Math.random() * 6000 &&
        animationState !== 'blink' &&
        animationState !== 'wink' &&
        animationState !== 'offline' &&
        !isEyeRolling &&
        !isAudioPlaying
      ) {
        const prevState = animationState;
        lastBlinkTimeRef.current = currentTime;
        setAnimationState('blink');
        setTimeout(() => setAnimationState(prevState === 'blink' ? 'neutral' : prevState), 200);
      }
      
    };
    
    animate();

    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (detectionIntervalRef.current) clearInterval(detectionIntervalRef.current);
    };
  }, [isCameraOn, videoRef, isThinking, isAudioPlaying, isListening, lastSpokenTime, animationState, isEyeRolling, triggerWink, triggerEyeRoll]);

  return { animationState, setAnimationState, eyePosition, setEyePosition, faceBoundingBox, isEyeRolling, triggerEyeRoll, triggerWink };
}
