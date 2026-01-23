import React, { createContext, useContext, useState, useRef, ReactNode } from 'react';
import { Animated, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

interface TransitionContextType {
    startTransition: (callback: () => void) => void;
    animationValue: Animated.Value;
    isTransitioning: boolean;
}

const TransitionContext = createContext<TransitionContextType | undefined>(undefined);

export function TransitionProvider({ children }: { children: ReactNode }) {
    const [isTransitioning, setIsTransitioning] = useState(false);
    const animationValue = useRef(new Animated.Value(0)).current;

    const startTransition = (callback: () => void) => {
        setIsTransitioning(true);

        // Phase 1: Fade in (Cover)
        Animated.timing(animationValue, {
            toValue: 1,
            duration: 350,
            useNativeDriver: true,
        }).start(({ finished }) => {
            if (finished) {
                // Execute navigation
                callback();

                // Short pause while covered
                setTimeout(() => {
                    // Phase 2: Fade out (Reveal)
                    Animated.timing(animationValue, {
                        toValue: 2,
                        duration: 350,
                        useNativeDriver: true,
                    }).start(() => {
                        // Reset
                        setIsTransitioning(false);
                        animationValue.setValue(0);
                    });
                }, 150);
            }
        });
    };

    return (
        <TransitionContext.Provider
            value={{
                startTransition,
                animationValue,
                isTransitioning,
            }}
        >
            {children}
        </TransitionContext.Provider>
    );
}

export function useTransition() {
    const context = useContext(TransitionContext);
    if (context === undefined) {
        throw new Error('useTransition must be used within a TransitionProvider');
    }
    return context;
}
