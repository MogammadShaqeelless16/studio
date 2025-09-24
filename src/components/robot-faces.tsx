
'use client';

import type { AnimationState } from '@/lib/types';
import { cn } from '@/lib/utils';
import React from 'react';

interface RobotFaceProps {
  animation: AnimationState;
  className?: string;
  eyePosition?: { x: number; y: number };
}

const transitionClass = 'transition-all duration-200 ease-in-out';

export function CortexFace({ animation, className, eyePosition = {x: 0, y: 0} }: RobotFaceProps) {
    const pupilX = Math.max(-1, Math.min(1, eyePosition.x)) * 3;
    const pupilY = Math.max(-1, Math.min(1, eyePosition.y)) * 2;
    const pupilTransform = `translate(${pupilX}px, ${pupilY}px)`;

  const isTalking = animation === 'talking';
  const isThinking = animation === 'thinking';
  const isAngry = animation === 'angry';
  const isHappy = animation === 'happy';
  const isOffline = animation === 'offline';
  const isCurious = animation === 'curious';

  let mouthHeight = 2;
  if(isTalking) mouthHeight = 8;
  else if (animation === 'mouthOpen') mouthHeight = 12;
  else if (animation === 'smile' || isHappy) mouthHeight = 4;
  else if (isAngry) mouthHeight = 2;


  let eyebrowLeftY = 30;
  let eyebrowRightY = 30;
  let eyebrowLeftRotation = 0;
  let eyebrowRightRotation = 0;

  if (isAngry) {
    eyebrowLeftY = 32;
    eyebrowRightY = 32;
    eyebrowLeftRotation = 10;
    eyebrowRightRotation = -10;
  } else if (isHappy) {
    eyebrowLeftY = 28;
    eyebrowRightY = 28;
  } else if (isCurious) {
    eyebrowLeftY = 28;
  }


  return (
    <svg
      viewBox="0 0 100 100"
      className={cn('w-full h-full', transitionClass, isOffline ? 'opacity-40' : 'opacity-100', className)}
      aria-label="Cortex robot face"
    >
      <defs>
        <filter id="cortex-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Eyebrows */}
       <g fill="hsl(var(--primary))" className={cn(transitionClass, isThinking && 'animate-pulse' )}>
        <rect x="25" y={eyebrowLeftY} width="20" height="3" rx="1.5" transform={`rotate(${eyebrowLeftRotation} 35 31.5)`} className={transitionClass} />
        <rect x="55" y={eyebrowRightY} width="20" height="3" rx="1.5" transform={`rotate(${eyebrowRightRotation} 65 31.5)`} className={transitionClass}/>
      </g>

      {/* Eyes */}
      <g>
        {/* Left Eye */}
        <g transform="translate(25, 45)" className={cn(animation === 'neutral' && !isOffline && 'animate-pulse-subtle')}>
          <rect width="20" height={animation === 'blink' || isOffline ? "1" : "12"} y={animation === 'blink' || isOffline ? 5.5 : 0} fill="hsl(var(--primary))" rx="2" className={transitionClass} filter={isThinking ? 'url(#cortex-glow)' : 'none'}/>
          <circle cx="10" cy="6" r="3" fill="hsl(var(--background))" className={transitionClass} style={{ transform: pupilTransform, opacity: animation === 'blink' || isOffline ? 0 : 1 }} />
        </g>
        {/* Right Eye */}
        <g transform="translate(55, 45)" className={cn(animation === 'neutral' && !isOffline && 'animate-pulse-subtle')}>
          <rect width="20" height={animation === 'blink' || isOffline ? "1" : "12"} y={animation === 'blink' || isOffline ? 5.5 : 0} fill="hsl(var(--primary))" rx="2" className={transitionClass} filter={isThinking ? 'url(#cortex-glow)' : 'none'}/>
          <circle cx="10" cy="6" r="3" fill="hsl(var(--background))" className={transitionClass} style={{ transform: pupilTransform, opacity: animation === 'blink' || isOffline ? 0 : 1 }} />
        </g>
      </g>
      
      {/* Mouth */}
       <g className={transitionClass}>
        {isHappy || animation === 'smile' ? (
            <path d={`M 30 75 Q 50 ${75 + (isHappy ? 10 : (eyePosition.x > 0 ? eyePosition.x * 10 : 0))} 70 75`} stroke="hsl(var(--primary))" strokeWidth="3" fill="none" className={transitionClass} />
        ) : (
            <rect x="30" y={75 - mouthHeight / 2} width="40" height={mouthHeight} rx="2" fill="hsl(var(--primary))" transformOrigin="center" className={transitionClass}/>
        )}
      </g>
    </svg>
  );
}
