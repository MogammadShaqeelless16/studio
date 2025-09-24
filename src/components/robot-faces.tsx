'use client';

import type { AnimationState } from '@/lib/types';
import { cn } from '@/lib/utils';
import React from 'react';

interface RobotFaceProps {
  animation: AnimationState;
  className?: string;
}

const transitionClass = 'transition-all duration-300 ease-in-out';

export function ZorpFace({ animation, className }: RobotFaceProps) {
  const isLookingX = animation === 'lookLeft' || animation === 'lookRight';
  const isLookingY = animation === 'lookUp' || animation === 'lookDown';

  let mouthPath = 'M 35 78 L 65 78'; // neutral
  if (animation === 'smile') {
    mouthPath = 'M 35 75 Q 50 85, 65 75';
  } else if (animation === 'mouthOpen' || animation === 'talking') {
    mouthPath = 'M 40 78 C 45 82, 55 82, 60 78';
  }


  return (
    <svg
      viewBox="0 0 100 100"
      className={cn('w-full h-full', className)}
      aria-label="Zorp robot face"
    >
      <defs>
        <radialGradient id="zorpGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.3" />
          <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="50" fill="url(#zorpGlow)" />
      <circle cx="50" cy="50" r="48" fill="transparent" stroke="hsl(var(--primary))" strokeWidth="1" />

      {/* Eyes */}
      <g
        className={transitionClass}
        transform={`translate(${isLookingX ? (animation === 'lookLeft' ? -5 : 5) : 0}, ${
          isLookingY ? (animation === 'lookUp' ? -4 : 4) : 0
        })`}
      >
        {/* Left Eye */}
        <g transform="translate(30, 40)">
          <circle r="10" fill="hsl(var(--background))" stroke="hsl(var(--primary))" strokeWidth="1.5" />
          <circle r="3" fill="hsl(var(--primary))" className={transitionClass} style={{ transform: animation === 'blink' ? 'scaleY(0)' : 'scaleY(1)' }} />
        </g>
        {/* Right Eye */}
        <g transform="translate(70, 40)">
          <circle r="10" fill="hsl(var(--background))" stroke="hsl(var(--primary))" strokeWidth="1.5" />
          <circle r="3" fill="hsl(var(--primary))" className={transitionClass} style={{ transform: animation === 'blink' ? 'scaleY(0)' : 'scaleY(1)' }} />
        </g>
      </g>

      {/* Mouth */}
      <path
        d={mouthPath}
        stroke="hsl(var(--primary))"
        strokeWidth="1.5"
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
  return (
    <svg
      viewBox="0 0 100 100"
      className={cn('w-full h-full', className)}
      aria-label="Glitch robot face"
    >
      <defs>
        <filter id="glitch-filter">
          <feTurbulence type="fractalNoise" baseFrequency="1.5" numOctaves="3" result="turbulence" />
          <feDisplacementMap in="SourceGraphic" in2="turbulence" scale={animation === 'mouthOpen' || isTalking ? 3 : 0.5} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
      
      <g style={{filter: 'url(#glitch-filter)'}} className={transitionClass}>
        <path d="M10 10 H90 V90 H10Z" fill="none" stroke="hsl(var(--accent))" strokeWidth="2"/>

        {/* Left Eye */}
        <line x1={animation === 'lookLeft' ? 20 : 25} y1="40" x2={animation === 'lookLeft' ? 35 : 40} y2="40" stroke="hsl(var(--accent))" strokeWidth="3" className={transitionClass} style={{ transform: isBlinking ? 'scaleY(0)' : 'scaleY(1)', transformOrigin: 'center' }} />
        
        {/* Right Eye */}
        <line x1={animation === 'lookRight' ? 75 : 60} y1="40" x2={animation === 'lookRight' ? 90 : 75} y2="40" stroke="hsl(var(--accent))" strokeWidth="3" className={transitionClass} style={{ transform: isBlinking ? 'scaleY(0)' : 'scaleY(1)', transformOrigin: 'center' }} />

        {/* Mouth */}
        <polyline points={animation === 'smile' ? "30 70, 40 80, 60 80, 70 70" : "30 75, 70 75"} stroke="hsl(var(--accent))" strokeWidth="3" fill="none" className={transitionClass} />
        
        {(animation === 'mouthOpen' || isTalking) && <rect x="35" y="70" width="30" height="10" fill="hsl(var(--accent))" className={isTalking ? 'animate-pulse-mouth-fill' : transitionClass} />}
      </g>
    </svg>
  );
}


export function CortexFace({ animation, className }: RobotFaceProps) {
  const pupilTransform = 
    animation === 'lookLeft' ? 'translateX(-3px)' :
    animation === 'lookRight' ? 'translateX(3px)' :
    animation === 'lookUp' ? 'translateY(-3px)' :
    animation === 'lookDown' ? 'translateY(3px)' :
    '';

  const isTalking = animation === 'talking';
  const mouthHeight = isTalking || animation === 'mouthOpen' ? 8 : (animation === 'smile' ? 3 : 1.5);

  return (
    <svg
      viewBox="0 0 100 100"
      className={cn('w-full h-full', className)}
      aria-label="Cortex robot face"
    >
      <path d="M50,2 C23.5,2 2,23.5 2,50 C2,76.5 23.5,98 50,98 C76.5,98 98,76.5 98,50 C98,23.5 76.5,2 50,2 Z" fill="none" stroke="hsl(var(--primary))" strokeWidth="1" />
      
      {/* Brain pattern */}
      <path d="M50,20 C30,20 30,50 50,50 C70,50 70,20 50,20 M50,50 C30,50 30,80 50,80 C70,80 70,50 50,50" fill="none" stroke="hsl(var(--primary))" strokeOpacity="0.2" strokeWidth="1" />
      <path d="M30,35 C20,45 20,55 30,65 M70,35 C80,45 80,55 70,65" fill="none" stroke="hsl(var(--primary))" strokeOpacity="0.2" strokeWidth="1" />

      {/* Eyes */}
      <g>
        {/* Left Eye */}
        <g transform="translate(35, 45)">
          <rect width="20" height={animation === 'blink' ? "1" : "10"} y={animation === 'blink' ? 4.5 : 0} fill="hsl(var(--primary))" rx="2" className={transitionClass} />
          <circle cx="10" cy="5" r="2" fill="hsl(var(--background))" className={transitionClass} style={{ transform: pupilTransform, opacity: animation === 'blink' ? 0 : 1 }} />
        </g>
        {/* Right Eye */}
        <g transform="translate(65, 45)">
          <rect width="20" height={animation === 'blink' ? "1" : "10"} y={animation === 'blink' ? 4.5 : 0} fill="hsl(var(--primary))" rx="2" className={transitionClass} />
          <circle cx="10" cy="5" r="2" fill="hsl(var(--background))" className={transitionClass} style={{ transform: pupilTransform, opacity: animation === 'blink' ? 0 : 1 }} />
        </g>
      </g>
      
      {/* Mouth */}
      <rect x="30" y="75" width="40" height={mouthHeight} rx="2" fill="hsl(var(--primary))" className={isTalking ? 'animate-pulse-mouth-fill' : transitionClass} transformOrigin="center" style={{ transform: animation === 'smile' ? 'scaleY(1.5)' : '' }} />
    </svg>
  );
}
