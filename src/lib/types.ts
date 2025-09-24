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
    id: 'zorp',
    name: 'Zorp',
    description: 'A classic, friendly robot with a curious gaze.',
    thumbnailUrl: 'https://picsum.photos/seed/robot1/200/200',
    thumbnailHint: 'robot face',
  },
  {
    id: 'glitch',
    name: 'Glitch',
    description: 'An edgy, digital entity with a fragmented reality.',
    thumbnailUrl: 'https://picsum.photos/seed/robot2/200/200',
    thumbnailHint: 'cyborg head',
  },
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
  | string;
  
export type ConversationHistory = {
  role: 'user' | 'model';
  text: string;
};
