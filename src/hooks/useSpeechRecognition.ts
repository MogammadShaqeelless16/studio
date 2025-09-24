
'use client';

import { useState, useRef, useEffect, useCallback } from 'react';

interface UseSpeechRecognitionProps {
  onTranscript: (transcript: string) => void;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (error: string) => void;
}

export function useSpeechRecognition({ onTranscript, onStart, onEnd, onError }: UseSpeechRecognitionProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const speechTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const restartTimerRef = useRef<NodeJS.Timeout | null>(null);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  }, []);

  const startListening = useCallback(() => {
    if (recognitionRef.current && !isListening) {
      try {
        recognitionRef.current.start();
      } catch (e) {
        // It's common for start() to be called again before it has fully stopped,
        // which throws an error. We can often safely ignore it.
        console.warn("Could not start recognition (may already be starting):", e);
      }
    }
  }, [isListening]);


  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn('Speech Recognition not supported in this browser.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      console.log('Speech recognition started.');
      setIsListening(true);
      onStart?.();
    };

    recognition.onresult = (event) => {
      if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
      if (restartTimerRef.current) clearTimeout(restartTimerRef.current);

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
          onTranscript(finalTranscript.trim());
          setTranscript('');
          stopListening();
        }, 1500); // 1.5 seconds of silence
      }
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
       if (event.error === 'network') {
        onError?.('Network error. Speech recognition unavailable.');
      } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
        onError?.(event.error);
      }
      // Don't set isListening to false here, onend will handle it.
    };

    recognition.onend = () => {
      console.log('Speech recognition ended.');
      setIsListening(false);
      onEnd?.();
    };

    recognitionRef.current = recognition;
    
    return () => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }
        if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
        if (restartTimerRef.current) clearTimeout(restartTimerRef.current);
    }

  }, [onTranscript, onStart, onEnd, onError, stopListening]);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  return { isListening, transcript, startListening, stopListening, toggleListening };
}
