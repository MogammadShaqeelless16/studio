
'use client';

import { useState, useCallback, RefObject } from 'react';

export function useCamera(videoRef: RefObject<HTMLVideoElement>) {
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const endCall = useCallback(() => {
    if (videoRef.current && videoRef.current.srcObject) {
      (videoRef.current.srcObject as MediaStream).getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraOn(false);
  }, [videoRef]);

  const toggleCamera = useCallback(async () => {
    if (isCameraOn) {
      endCall();
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await new Promise(resolve => videoRef.current!.onloadedmetadata = resolve);
          videoRef.current.play().catch(e => console.error("Video play failed", e));
        }
        setIsCameraOn(true);
        setError(null);
      } catch (err) {
        console.error('Camera access denied:', err);
        setError('Camera access denied. Please allow camera permissions in your browser settings.');
        setIsCameraOn(false);
      }
    }
  }, [isCameraOn, endCall, videoRef]);

  return { isCameraOn, error, toggleCamera, endCall };
}
