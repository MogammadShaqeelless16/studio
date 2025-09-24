
export type RobotId = 'cortex';

export type Robot = {
  id: RobotId;
  name: string;
  description: string;
  thumbnailUrl: string;
  thumbnailHint: string;
};

export const ROBOTS: Robot[] = [
  {
    id: 'cortex',
    name: 'Cortex',
    description: 'A cerebral android processing the world around it.',
    thumbnailUrl: 'https://picsum.photos/seed/robot3/200/200',
    thumbnailHint: 'android portrait',
  },
];

export type AnimationState =
  | 'neutral'
  | 'blink'
  | 'wink'
  | 'smile'
  | 'mouthOpen'
  | 'talking'
  | 'thinking'
  | 'angry'
  | 'happy'
  | 'offline'
  | 'curious'
  | 'sad'
  | 'shocked';
  
export type ConversationHistory = {
  role: 'user' | 'model';
  text: string;
};

export type Point = { x: number; y: number };
