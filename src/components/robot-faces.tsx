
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

export function ZorpFace({ animation, className }: RobotFaceProps) {
  const isLookingX = animation === 'lookLeft' || animation === 'lookRight';
  const isLookingY = animation === 'lookUp' || animation === 'lookDown';

  let mouthPath = "M 40 80 L 60 80"; // neutral
  if (animation === 'smile') {
    mouthPath = "M 35 78 Q 50 90, 65 78";
  } else if (animation === 'mouthOpen') {
    mouthPath = "M 40 80 C 45 85, 55 85, 60 80";
  } else if (animation === 'talking') {
    mouthPath = "M 40 80 Q 50 75 60 80";
  }

  let eyebrowLeft = "M 25 30 L 40 32";
  let eyebrowRight = "M 60 32 L 75 30";
  if(isLookingY) {
    if(animation === 'lookUp') {
        eyebrowLeft = "M 25 32 Q 32.5 28, 40 30";
        eyebrowRight = "M 60 30 Q 67.5 28, 75 32";
    }
  }


  return (
    <svg
      viewBox="0 0 100 100"
      className={cn('w-full h-full', className)}
      aria-label="Zorp robot face"
    >
      <defs>
        <filter id="zorp-glow">
          <feGaussianBlur stdDeviation="1.5" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Eyebrows */}
      <g stroke="hsl(var(--primary))" strokeWidth="2" fill="none" className={cn(transitionClass, animation === 'thinking' && 'animate-pulse')}>
        <path d={eyebrowLeft} />
        <path d={eyebrowRight} />
      </g>

      {/* Eyes */}
      <g
        className={transitionClass}
        transform={`translate(${isLookingX ? (animation === 'lookLeft' ? -5 : 5) : 0}, ${
          isLookingY ? (animation === 'lookUp' ? -4 : 4) : 0
        })`}
      >
        {/* Left Eye */}
        <g transform="translate(30, 45)" className={cn(animation === 'idle' && 'animate-pulse-subtle')}>
           <path d="M 0 0 C 5 -10, 15 -10, 20 0 S 15 10, 10 10 S 5 10, 0 0" fill="hsl(var(--primary))" className={transitionClass} style={{ transform: animation === 'blink' ? 'scaleY(0.1)' : 'scaleY(1)', transformOrigin: 'center 5px' }} filter={animation === 'thinking' ? 'url(#zorp-glow)' : 'none'}/>
        </g>
        {/* Right Eye */}
        <g transform="translate(70, 45)" className={cn(animation === 'idle' && 'animate-pulse-subtle')}>
           <path d="M 0 0 C 5 -10, 15 -10, 20 0 S 15 10, 10 10 S 5 10, 0 0" fill="hsl(var(--primary))" transform='scale(-1, 1)' className={transitionClass} style={{ transform: animation === 'blink' ? 'scaleY(0.1)' : 'scaleY(1)', transformOrigin: 'center 5px' }} filter={animation === 'thinking' ? 'url(#zorp-glow)' : 'none'}/>
        </g>
      </g>

      {/* Mouth */}
      <path
        d={mouthPath}
        stroke="hsl(var(--primary))"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
        className={animation === 'talking' ? 'animate-pulse-mouth' : transitionClass}
      />
    </svg>
  );
}

export function GlitchFace({ animation, className }: RobotFaceProps) {
  const isBlinking = animation === 'blink';
  const isTalking = animation === 'talking';
  const isThinking = animation === 'thinking';
  const isIdle = animation === 'idle';

  let eyeFilter = '';
  if (animation === 'lookLeft') eyeFilter = 'url(#glitch-look-left)';
  if (animation === 'lookRight') eyeFilter = 'url(#glitch-look-right)';

  return (
    <svg
      viewBox="0 0 100 100"
      className={cn('w-full h-full overflow-visible', className, isThinking && 'animate-glitch-fast')}
      aria-label="Glitch robot face"
    >
      <defs>
        <filter id="glitch-main">
          <feTurbulence type="fractalNoise" baseFrequency={isIdle ? '0.8' : '1.5'} numOctaves="1" seed="5" result="turbulence" />
          <feDisplacementMap in="SourceGraphic" in2="turbulence" scale={isTalking || isIdle ? 2 : 0.5} xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="glitch-look-left">
            <feOffset in="SourceGraphic" dx="-5" dy="0" />
        </filter>
        <filter id="glitch-look-right">
            <feOffset in="SourceGraphic" dx="5" dy="0" />
        </filter>
      </defs>
      
      <g style={{filter: 'url(#glitch-main)'}} className={transitionClass}>
        {/* Eyebrows */}
         <line x1="25" y1={animation === 'lookUp' ? "33" : "35"} x2="40" y2={animation === 'lookUp' ? "35" : "33"} stroke="hsl(var(--accent))" strokeWidth="3" />
         <line x1="60" y1={animation === 'lookUp' ? "35" : "33"} x2="75" y2={animation === 'lookUp' ? "33" : "35"} stroke="hsl(var(--accent))" strokeWidth="3" />
        
        {/* Left Eye */}
        <line x1="25" y1="45" x2="40" y2="45" stroke="hsl(var(--accent))" strokeWidth="4" className={transitionClass} style={{ transform: isBlinking ? 'scaleY(0)' : 'scaleY(1)', transformOrigin: 'center', filter: eyeFilter }} />
        
        {/* Right Eye */}
        <line x1="60" y1="45" x2="75" y2="45" stroke="hsl(var(--accent))" strokeWidth="4" className={transitionClass} style={{ transform: isBlinking ? 'scaleY(0)' : 'scaleY(1)', transformOrigin: 'center', filter: eyeFilter }} />

        {/* Mouth */}
        <g className={animation === 'talking' ? 'animate-pulse-mouth' : ''}>
          <polyline points={animation === 'smile' ? "30 70, 40 80, 60 80, 70 70" : "30 75, 70 75"} stroke="hsl(var(--accent))" strokeWidth="4" fill="none" className={transitionClass} />
          {(animation === 'mouthOpen' || isTalking) && <rect x="35" y="72" width="30" height={isTalking ? 8 : (animation === 'mouthOpen' ? 6 : 4)} fill="hsl(var(--accent))" className={transitionClass} />}
        </g>
      </g>
    </svg>
  );
}


export function CortexFace({ animation, className, eyePosition = {x: 0, y: 0} }: RobotFaceProps) {
    const pupilX = Math.max(-1, Math.min(1, eyePosition.x)) * 3;
    const pupilY = Math.max(-1, Math.min(1, eyePosition.y)) * 2;
    const pupilTransform = `translate(${pupilX}px, ${pupilY}px)`;

  const isTalking = animation === 'talking';
  const isThinking = animation === 'thinking';
  const isAngry = animation === 'angry';
  const isHappy = animation === 'happy';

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
  } else if (animation === 'lookUp') {
    eyebrowLeftY = 28;
    eyebrowRightY = 28;
  }


  return (
    <svg
      viewBox="0 0 100 100"
      className={cn('w-full h-full', className)}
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
        <g transform="translate(25, 45)" className={cn(animation === 'idle' && 'animate-pulse-subtle')}>
          <rect width="20" height={animation === 'blink' ? "1" : "12"} y={animation === 'blink' ? 5.5 : 0} fill="hsl(var(--primary))" rx="2" className={transitionClass} filter={isThinking ? 'url(#cortex-glow)' : 'none'}/>
          <circle cx="10" cy="6" r="3" fill="hsl(var(--background))" className={transitionClass} style={{ transform: pupilTransform, opacity: animation === 'blink' ? 0 : 1 }} />
        </g>
        {/* Right Eye */}
        <g transform="translate(55, 45)" className={cn(animation === 'idle' && 'animate-pulse-subtle')}>
          <rect width="20" height={animation === 'blink' ? "1" : "12"} y={animation === 'blink' ? 5.5 : 0} fill="hsl(var(--primary))" rx="2" className={transitionClass} filter={isThinking ? 'url(#cortex-glow)' : 'none'}/>
          <circle cx="10" cy="6" r="3" fill="hsl(var(--background))" className={transitionClass} style={{ transform: pupilTransform, opacity: animation === 'blink' ? 0 : 1 }} />
        </g>
      </g>
      
      {/* Mouth */}
       <g className={isTalking ? 'animate-pulse-mouth-fill' : transitionClass}>
        {isHappy ? (
            <path d="M 30 75 Q 50 85, 70 75" stroke="hsl(var(--primary))" strokeWidth="3" fill="none" />
        ) : (
            <rect x="30" y={animation === 'smile' ? 73 : 75} width="40" height={mouthHeight} rx="2" fill="hsl(var(--primary))" transformOrigin="center" />
        )}
      </g>
    </svg>
  );
}

    