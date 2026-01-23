import React from 'react';
import { StyleSheet, View, Animated, Dimensions } from 'react-native';
import { Cloud } from 'phosphor-react-native';
import { useTransition } from '../contexts/TransitionContext';
import { theme } from '../constants/theme';

const { width, height } = Dimensions.get('window');

// Cloud sizes
const CLOUD_LARGE = width * 2;
const CLOUD_MEDIUM = width * 1.5;
const CLOUD_SMALL = width * 0.8;

export function CloudOverlay() {
    const { animationValue, isTransitioning } = useTransition();

    if (!isTransitioning) return null;

    // Smooth opacity fade in/out
    const opacity = animationValue.interpolate({
        inputRange: [0, 0.4, 1, 1.6, 2],
        outputRange: [0, 1, 1, 1, 0],
    });

    // Main cloud slide from left
    const translateX1 = animationValue.interpolate({
        inputRange: [0, 1, 2],
        outputRange: [-width * 0.5, 0, width * 0.5],
    });

    // Secondary cloud slide from right
    const translateX2 = animationValue.interpolate({
        inputRange: [0, 1, 2],
        outputRange: [width * 0.3, 0, -width * 0.3],
    });

    // Small accent cloud floats up
    const translateY = animationValue.interpolate({
        inputRange: [0, 1, 2],
        outputRange: [height * 0.2, 0, -height * 0.2],
    });

    // Small cloud scale
    const scale = animationValue.interpolate({
        inputRange: [0, 0.5, 1, 1.5, 2],
        outputRange: [0.5, 1, 1.1, 1, 0.5],
    });

    return (
        <View style={[StyleSheet.absoluteFill, { zIndex: 9999 }]} pointerEvents="none">
            {/* Background fade */}
            <Animated.View
                style={[
                    StyleSheet.absoluteFill,
                    {
                        backgroundColor: theme.colors.backgroundMid,
                        opacity: opacity,
                    },
                ]}
            />

            {/* Main Cloud - large white */}
            <Animated.View
                style={[
                    styles.cloudBase,
                    {
                        top: height * 0.2,
                        left: -CLOUD_LARGE * 0.3,
                        opacity: opacity,
                        transform: [{ translateX: translateX1 }],
                    },
                ]}
            >
                <Cloud size={CLOUD_LARGE} color={theme.colors.surface} weight="fill" />
            </Animated.View>

            {/* Secondary Cloud - pink tint */}
            <Animated.View
                style={[
                    styles.cloudBase,
                    {
                        bottom: -CLOUD_MEDIUM * 0.2,
                        right: -CLOUD_MEDIUM * 0.3,
                        opacity: opacity,
                        transform: [{ translateX: translateX2 }],
                    },
                ]}
            >
                <Cloud size={CLOUD_MEDIUM} color={theme.colors.primary} weight="fill" />
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    cloudBase: {
        position: 'absolute',
        shadowColor: theme.colors.text,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
    },
});
