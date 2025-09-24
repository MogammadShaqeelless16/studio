'use client';

import { Button } from '@/components/ui/button';
import type { AnimationState } from '@/lib/types';
import React from 'react';

interface DebugControlsProps {
    setAnimationState: React.Dispatch<React.SetStateAction<AnimationState>>;
    onSay: (text: string) => void;
    triggerEyeRoll: () => void;
    triggerWink: () => void;
}

export function DebugControls({ setAnimationState, onSay, triggerEyeRoll, triggerWink }: DebugControlsProps) {
    const animations: AnimationState[] = ['neutral', 'blink', 'smile', 'mouthOpen', 'talking', 'thinking', 'angry', 'happy', 'sad', 'curious'];
    const samplePhrases = [
        "Hello there!",
        "How are you?",
        "Teach me about space.",
        "What is the meaning of life?",
    ];

    const handleAnimationClick = (anim: AnimationState | 'eye-roll' | 'wink') => {
        if (anim === 'eye-roll') {
            triggerEyeRoll();
        } else if (anim === 'wink') {
            triggerWink();
        }
        else {
            setAnimationState(anim);
        }
    }

    return (
        <div className="space-y-4">
            <div>
                <h4 className="mb-2 text-sm font-medium text-muted-foreground">Animation States</h4>
                <div className="grid grid-cols-3 gap-2">
                    {animations.map(anim => (
                        <Button key={anim} variant="outline" size="sm" onClick={() => handleAnimationClick(anim)}>
                            {anim.charAt(0).toUpperCase() + anim.slice(1)}
                        </Button>
                    ))}
                     <Button variant="outline" size="sm" onClick={() => handleAnimationClick('eye-roll')}>
                        Eye Roll
                    </Button>
                     <Button variant="outline" size="sm" onClick={() => handleAnimationClick('wink')}>
                        Wink
                    </Button>
                </div>
            </div>
             <div>
                <h4 className="mb-2 text-sm font-medium text-muted-foreground">Pre-selected Speech</h4>
                <div className="flex flex-col gap-2">
                    {samplePhrases.map(phrase => (
                        <Button key={phrase} variant="outline" size="sm" onClick={() => onSay(phrase)} className="justify-start">
                           "{phrase}"
                        </Button>
                    ))}
                </div>
            </div>
        </div>
    );
}
