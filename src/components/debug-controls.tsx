
'use client';

import { Button } from '@/components/ui/button';
import type { AnimationState } from '@/lib/types';
import React from 'react';

interface DebugControlsProps {
    setAnimationState: React.Dispatch<React.SetStateAction<AnimationState>>;
}

export function DebugControls({ setAnimationState }: DebugControlsProps) {
    const animations: AnimationState[] = ['neutral', 'blink', 'smile', 'mouthOpen', 'talking', 'thinking', 'angry', 'happy'];

    return (
        <div className="grid grid-cols-3 gap-2">
            {animations.map(anim => (
                <Button key={anim} variant="outline" size="sm" onClick={() => setAnimationState(anim)}>
                    {anim.charAt(0).toUpperCase() + anim.slice(1)}
                </Button>
            ))}
        </div>
    );
}
