
'use client';

import type { AnimationState } from '@/lib/types';
import { cn } from '@/lib/utils';
import React from 'react';

interface RobotFaceProps {
  animation: AnimationState;
  className?: string;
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
      {/* Eyebrows */}
      <g stroke="hsl(var(--primary))" strokeWidth="2" fill="none" className={transitionClass}>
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
        <g transform="translate(30, 45)">
           <path d="M 0 0 C 5 -10, 15 -10, 20 0 S 15 10, 10 10 S 5 10, 0 0" fill="hsl(var(--primary))" className={transitionClass} style={{ transform: animation === 'blink' ? 'scaleY(0.1)' : 'scaleY(1)', transformOrigin: 'center 5px' }}/>
        </g>
        {/* Right Eye */}
        <g transform="translate(70, 45)">
           <path d="M 0 0 C 5 -10, 15 -10, 20 0 S 15 10, 10 10 S 5 10, 0 0" fill="hsl(var(--primary))" transform='scale(-1, 1)' className={transitionClass} style={{ transform: animation === 'blink' ? 'scaleY(0.1)' : 'scaleY(1)', transformOrigin: 'center 5px' }} />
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
  let eyeFilter = '';
  if (animation === 'lookLeft') eyeFilter = 'url(#glitch-look-left)';
  if (animation === 'lookRight') eyeFilter = 'url(#glitch-look-right)';

  return (
    <svg
      viewBox="0 0 100 100"
      className={cn('w-full h-full overflow-visible', className)}
      aria-label="Glitch robot face"
    >
      <defs>
        <filter id="glitch-main">
          <feTurbulence type="fractalNoise" baseFrequency="1.5" numOctaves="1" seed="5" result="turbulence" />
          <feDisplacementMap in="SourceGraphic" in2="turbulence" scale={isTalking ? 2 : 0.5} xChannelSelector="R" yChannelSelector="G" />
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


export function CortexFace({ animation, className }: RobotFaceProps) {
    const pupilTransform = 
    animation === 'lookLeft' ? 'translateX(-4px)' :
    animation === 'lookRight' ? 'translateX(4px)' :
    animation === 'lookUp' ? 'translateY(-4px)' :
    animation === 'lookDown' ? 'translateY(4px)' :
    '';

  const isTalking = animation === 'talking';
  let mouthHeight = 2;
  if(isTalking) mouthHeight = 8;
  else if (animation === 'mouthOpen') mouthHeight = 12;
  else if (animation === 'smile') mouthHeight = 4;


  return (
    <svg
      viewBox="0 0 100 100"
      className={cn('w-full h-full', className)}
      aria-label="Cortex robot face"
    >
      {/* Eyebrows */}
       <g fill="hsl(var(--primary))" className={transitionClass}>
        <rect x="25" y={animation === 'lookUp' ? 28 : 30} width="20" height="3" rx="1.5" />
        <rect x="55" y={animation === 'lookUp' ? 28 : 30} width="20" height="3" rx="1.5" />
      </g>

      {/* Eyes */}
      <g>
        {/* Left Eye */}
        <g transform="translate(25, 45)">
          <rect width="20" height={animation === 'blink' ? "1" : "12"} y={animation === 'blink' ? 5.5 : 0} fill="hsl(var(--primary))" rx="2" className={transitionClass} />
          <circle cx="10" cy="6" r="3" fill="hsl(var(--background))" className={transitionClass} style={{ transform: pupilTransform, opacity: animation === 'blink' ? 0 : 1 }} />
        </g>
        {/* Right Eye */}
        <g transform="translate(55, 45)">
          <rect width="20" height={animation === 'blink' ? "1" : "12"} y={animation === 'blink' ? 5.5 : 0} fill="hsl(var(--primary))" rx="2" className={transitionClass} />
          <circle cx="10" cy="6" r="3" fill="hsl(var(--background))" className={transitionClass} style={{ transform: pupilTransform, opacity: animation === 'blink' ? 0 : 1 }} />
        </g>
      </g>
      
      {/* Mouth */}
      <rect x="30" y={animation === 'smile' ? 73 : 75} width="40" height={mouthHeight} rx="2" fill="hsl(var(--primary))" className={isTalking ? 'animate-pulse-mouth-fill' : transitionClass} transformOrigin="center" />
    </svg>
  );
}
