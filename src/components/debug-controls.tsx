'use client';

import { Button } from '@/components/ui/button';
import type { AnimationState } from '@/lib/types';
import React from 'react';

interface DebugControlsProps {
    setAnimationState: React.Dispatch<React.SetStateAction<AnimationState>>;
    onSay: (text: string) => void;
    triggerEyeRoll: () => void;
}

export function DebugControls({ setAnimationState, onSay, triggerEyeRoll }: DebugControlsProps) {
    const animations: AnimationState[] = ['neutral', 'blink', 'smile', 'mouthOpen', 'talking', 'thinking', 'angry', 'happy'];
    const samplePhrases = [
        "Hello there!",
        "How are you?",
        "Tell me a joke.",
        "Teach me about space.",
        "What is the meaning of life?",
    ];

    const handleAnimationClick = (anim: AnimationState | 'eye-roll') => {
        if (anim === 'eye-roll') {
            triggerEyeRoll();
        } else {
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