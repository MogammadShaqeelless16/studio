
'use client';

import type { AnimationState, RobotId } from '@/lib/types';
import { ZorpFace, GlitchFace, CortexFace } from './robot-faces';

interface RobotFaceProps {
  robotId: RobotId;
  animation: AnimationState;
  eyePosition?: { x: number; y: number };
}

export function RobotFace({ robotId, animation, eyePosition }: RobotFaceProps) {
  const faceProps = { animation, className: "w-full h-full", eyePosition };

  switch (robotId) {
    case 'cortex':
      return <CortexFace {...faceProps} />;
    default:
      // Fallback to Cortex if somehow another ID is selected
      return <CortexFace {...faceProps} />;
  }
}

    