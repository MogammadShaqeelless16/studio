
'use client';

import { useRef, useEffect, useCallback } from 'react';

interface UseSilenceDetectionProps {
  onSilence: () => void;
  isListening: boolean;
  timeout?: number;
}

export function useSilenceDetection({ onSilence, isListening, timeout = 120000 }: UseSilenceDetectionProps) {
  const silenceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const resetTimer = useCallback(() => {
    if (silenceTimeoutRef.current) {
      clearTimeout(silenceTimeoutRef.current);
    }
    if (isListening) { // Only set timeout if we are supposed to be listening
        silenceTimeoutRef.current = setTimeout(() => {
            onSilence();
            // After triggering, we might want to wait for some user action to restart.
            // For now, it just fires once.
        }, timeout);
    }
  }, [onSilence, timeout, isListening]);

  // Effect to manage the lifecycle of the timer
  useEffect(() => {
    resetTimer(); // Reset timer whenever `isListening` state changes

    return () => {
      if (silenceTimeoutRef.current) {
        clearTimeout(silenceTimeoutRef.current);
      }
    };
  }, [isListening, resetTimer]);
  
  return { trigger: resetTimer };
}
