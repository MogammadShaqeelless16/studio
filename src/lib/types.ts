
export type RobotId = 'zorp' | 'glitch' | 'cortex';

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
  | 'smile'
  | 'mouthOpen'
  | 'lookLeft'
  | 'lookRight'
  | 'lookUp'
  | 'lookDown'
  | 'talking'
  | 'thinking'
  | 'idle'
  | 'angry'
  | 'happy'
  | string;
  
export type ConversationHistory = {
  role: 'user' | 'model';
  text: string;
};

    