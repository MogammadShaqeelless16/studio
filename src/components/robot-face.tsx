'use client';

import type { AnimationState, RobotId } from '@/lib/types';
import { ZorpFace, GlitchFace, CortexFace } from './robot-faces';

interface RobotFaceProps {
  robotId: RobotId;
  animation: AnimationState;
}

export function RobotFace({ robotId, animation }: RobotFaceProps) {
  const faceProps = { animation, className: "w-full h-full" };

  switch (robotId) {
    case 'zorp':
      return <ZorpFace {...faceProps} />;
    case 'glitch':
      return <GlitchFace {...faceProps} />;
    case 'cortex':
      return <CortexFace {...faceProps} />;
    default:
      return <ZorpFace {...faceProps} />;
  }
}
